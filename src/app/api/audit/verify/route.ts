import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { verifyAuditChain, type AuditLogEntry } from '@/lib/audit-chain';
import {
  getSheetsConfig,
  readAuditLogsFromSheet,
  verifyFirebaseIdTokenFromRequest,
} from '@/lib/google-sheets-server';
import { getSessionFromRequest } from '@/lib/server/portal-session';
import { verifySameOrigin } from '@/lib/server/security-guards';

const AUDIT_VERIFY_ROLES = new Set([
  'zet_couple',
  'zet_priest',
  'pillar_weekend',
  'pillar_teams',
  'pillar_community',
  'pillar_structure',
  'pillar_structure_secretariat',
  'pillar_structure_finance',
  'pillar_structure_governance',
]);

function nodeSha256(payload: string): string {
  return createHash('sha256').update(payload, 'utf8').digest('hex');
}

/**
 * POST /api/audit/verify
 * Recalculates the entire SHA-256 hash chain on the server using node:crypto.
 */
export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: 'Invalid origin.' }, { status: 403 });
  }
  const session = getSessionFromRequest(request);
  const firebaseCaller = session ? null : await verifyFirebaseIdTokenFromRequest(request);

  if (session && !AUDIT_VERIFY_ROLES.has(session.role)) {
    return NextResponse.json(
      { ok: false, error: 'Only ZET and Pillar Coordinators can verify the audit log.' },
      { status: 403 }
    );
  }
  if (!session && !firebaseCaller) {
    return NextResponse.json(
      { ok: false, error: 'Authentication required to verify the audit log.' },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      logs?: AuditLogEntry[];
      preferSheet?: boolean;
    };

    let logsToVerify: AuditLogEntry[] = Array.isArray(body.logs)
      ? body.logs.slice(0, 2000)
      : [];
    let source: 'google_sheets' | 'client_chain' = 'client_chain';

    const { isConfigured } = getSheetsConfig();
    if ((body.preferSheet || logsToVerify.length === 0) && isConfigured) {
      const sheetLogs = await readAuditLogsFromSheet();
      if (sheetLogs && sheetLogs.length > 0) {
        logsToVerify = sheetLogs;
        source = 'google_sheets';
      }
    }

    const result = verifyAuditChain(logsToVerify, nodeSha256);

    return NextResponse.json({
      ok: true,
      source,
      ...result,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Failed to verify audit log integrity.' },
      { status: 400 }
    );
  }
}
