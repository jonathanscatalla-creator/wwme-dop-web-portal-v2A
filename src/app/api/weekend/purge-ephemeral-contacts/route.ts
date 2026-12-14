import { connection, NextResponse } from 'next/server';
import { verifyFirebaseIdTokenFromRequest } from '@/lib/google-sheets-server';
import { getSessionFromRequest } from '@/lib/server/portal-session';
import { verifySameOrigin } from '@/lib/server/security-guards';

const PURGE_AUTHORIZED_ROLES = new Set([
  'zet_couple',
  'zet_priest',
  'pillar_weekend',
  'weekend_admin',
]);

/**
 * POST /api/weekend/purge-ephemeral-contacts
 * V2 RA 10173 Data Minimization attestation endpoint:
 * Ephemeral contacts reside in Cloud Firestore (/communityProfiles/{id}/private/details
 * and /weekends/{id}/registrations) and are purged directly through Firestore rules.
 */
export async function POST(request: Request) {
  await connection();

  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: 'Cross-origin requests are not allowed.' },
      { status: 403 }
    );
  }

  const session = getSessionFromRequest(request);
  const firebaseCaller = session ? null : await verifyFirebaseIdTokenFromRequest(request);

  if (!session && !firebaseCaller) {
    return NextResponse.json({ ok: false, error: 'Authentication required.' }, { status: 401 });
  }
  if (session && !PURGE_AUTHORIZED_ROLES.has(session.role)) {
    return NextResponse.json(
      { ok: false, error: 'Only Pillar 1 (Weekend), Weekend Admin, or ZET can purge Weekend contacts.' },
      { status: 403 }
    );
  }

  let weekendId = '';
  try {
    const body = (await request.json()) as { weekendId?: string };
    weekendId = typeof body.weekendId === 'string' ? body.weekendId.trim() : '';
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request payload.' }, { status: 400 });
  }

  if (!weekendId) {
    return NextResponse.json({ ok: false, error: 'Missing weekendId.' }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    configured: true,
    mode: 'cloud_firestore_ssot',
    weekendId,
    purgedCandidates: 0,
    purgedProfiles: 0,
  });
}
