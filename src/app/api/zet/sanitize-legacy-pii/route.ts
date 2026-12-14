import { connection, NextResponse } from 'next/server';
import { verifyFirebaseIdTokenFromRequest } from '@/lib/google-sheets-server';
import { getSessionFromRequest } from '@/lib/server/portal-session';
import { verifySameOrigin } from '@/lib/server/security-guards';

const ZET_ROLES = new Set(['zet_couple', 'zet_priest']);

/**
 * POST /api/zet/sanitize-legacy-pii
 * V2 ZET-only RA 10173 PII isolation attestation endpoint.
 * Private contact fields reside strictly in Cloud Firestore /communityProfiles/{id}/private/details.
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
  if (session && !ZET_ROLES.has(session.role)) {
    return NextResponse.json(
      { ok: false, error: 'Only ZET leadership can run legacy PII sanitization.' },
      { status: 403 }
    );
  }

  return NextResponse.json({
    ok: true,
    configured: true,
    mode: 'cloud_firestore_ssot',
    sanitizedCount: 0,
    phonesRemoved: 0,
    addressesRemoved: 0,
  });
}
