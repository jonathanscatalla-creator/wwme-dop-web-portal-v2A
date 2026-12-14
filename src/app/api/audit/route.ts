import { createHash } from 'node:crypto';
import { connection, NextResponse } from 'next/server';
import {
  buildAuditHashPayload,
  type AuditAction,
  type AuditLogEntry,
} from '@/lib/audit-chain';
import {
  appendAuditLogToSheet,
  getSheetsConfig,
  readAuditLogsFromSheet,
  verifyFirebaseIdTokenFromRequest,
} from '@/lib/google-sheets-server';
import { getSessionFromRequest } from '@/lib/server/portal-session';
import { verifySameOrigin } from '@/lib/server/security-guards';

const AUDIT_READ_ROLES = new Set([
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
 * GET /api/audit
 * Reads append-only Audit_Logs from Google Sheets reporting bridge (when configured) or client chain.
 */
export async function GET(request: Request) {
  await connection();
  const session = getSessionFromRequest(request);
  const firebaseCaller = session ? null : await verifyFirebaseIdTokenFromRequest(request);
  if (!session && !firebaseCaller) {
    return NextResponse.json(
      { ok: false, error: 'Authentication required to view audit logs.' },
      { status: 401 }
    );
  }
  if (session && !AUDIT_READ_ROLES.has(session.role)) {
    return NextResponse.json(
      { ok: false, error: 'Only ZET and Pillar Coordinators can view audit logs.' },
      { status: 403 }
    );
  }

  const { isConfigured, spreadsheetId } = getSheetsConfig();
  if (isConfigured) {
    const sheetLogs = await readAuditLogsFromSheet();
    if (sheetLogs) {
      return NextResponse.json({
        ok: true,
        source: 'google_sheets',
        spreadsheetId,
        logs: sheetLogs.sort((a, b) => b.sequence_num - a.sequence_num),
      });
    }
  }

  return NextResponse.json({
    ok: true,
    source: 'cloud_firestore_chain',
    spreadsheetId,
    logs: [] as AuditLogEntry[],
  });
}

/**
 * POST /api/audit
 * STRICTLY APPEND-ONLY: Appends a hash-chained SHA-256 audit record.
 */
export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: 'Cross-origin audit writes are not allowed.' },
      { status: 403 }
    );
  }
  const session = getSessionFromRequest(request);
  const firebaseCaller = session ? null : await verifyFirebaseIdTokenFromRequest(request);
  if (!session && !firebaseCaller) {
    return NextResponse.json(
      { ok: false, error: 'Authentication required to record audit entries.' },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as {
      tab_name?: string;
      entity_type?: string;
      record_id?: string;
      entry_id?: string;
      parent_record_id?: string | null;
      action?: AuditAction;
      changed_by?: string;
      old_data?: Record<string, unknown> | null;
      new_data?: Record<string, unknown> | null;
      sequence_num?: number;
      prev_hash?: string;
      changed_at?: string;
    };

    const recordId = (body.record_id ?? body.entry_id ?? '').trim();
    const action = body.action;
    const changedBy = session?.email ?? firebaseCaller?.email ?? 'portal';
    const tabName = (body.tab_name ?? body.entity_type ?? 'Couples').trim();
    const parentRecordId = body.parent_record_id ?? null;

    if (!recordId || !action || !['CREATE', 'UPDATE', 'DELETE'].includes(action)) {
      return NextResponse.json(
        { ok: false, error: 'Missing required record_id or valid action (CREATE|UPDATE|DELETE).' },
        { status: 400 }
      );
    }

    const oldData = action === 'CREATE' ? null : (body.old_data ?? null);
    const newData = action === 'DELETE' ? null : (body.new_data ?? null);

    const { isConfigured } = getSheetsConfig();
    if (isConfigured) {
      const sheetRecord = await appendAuditLogToSheet({
        tab_name: tabName,
        record_id: recordId,
        parent_record_id: parentRecordId,
        action,
        changed_by: changedBy,
        old_data: oldData,
        new_data: newData,
        changed_at: body.changed_at,
      });
      if (sheetRecord) {
        return NextResponse.json({
          ok: true,
          source: 'google_sheets',
          record: sheetRecord,
        });
      }
    }

    const seq = body.sequence_num ?? 1;
    const prevHash = body.prev_hash ?? 'GENESIS';
    const changedAt = body.changed_at ?? new Date().toISOString();
    const recordHash = nodeSha256(
      buildAuditHashPayload({
        sequence_num: seq,
        tab_name: tabName,
        entity_type: tabName,
        entry_id: recordId,
        parent_record_id: parentRecordId,
        action,
        changed_by: changedBy,
        changed_at: changedAt,
        old_data: oldData,
        new_data: newData,
        prev_hash: prevHash,
      })
    );

    const record: AuditLogEntry = {
      id: `audit-${seq}-${Date.now()}`,
      sequence_num: seq,
      entity_type: tabName,
      tab_name: tabName,
      entry_id: recordId,
      parent_record_id: parentRecordId,
      action,
      changed_by: changedBy,
      changed_at: changedAt,
      old_data: oldData,
      new_data: newData,
      prev_hash: prevHash,
      record_hash: recordHash,
    };

    return NextResponse.json({ ok: true, source: 'server_attestation', record });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Failed to append audit record.' },
      { status: 400 }
    );
  }
}
