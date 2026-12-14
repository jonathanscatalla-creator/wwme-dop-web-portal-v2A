import { connection, NextResponse } from 'next/server';
import {
  claimMasterZetPassword,
  getMasterZetBootstrapStatus,
} from '@/lib/server/member-auth';
import {
  checkRateLimit,
  getClientIp,
  verifySameOrigin,
} from '@/lib/server/security-guards';

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };

/**
 * GET /api/auth/master-zet-bootstrap
 * Reports whether the one-time Master ZET password setup is available
 * (only when MASTER_ZET_INITIAL_PASSWORD is unset and no password has been claimed yet).
 */
export async function GET() {
  await connection();
  const status = getMasterZetBootstrapStatus();
  return NextResponse.json({ ok: true, ...status }, { headers: NO_STORE });
}

/**
 * POST /api/auth/master-zet-bootstrap
 * Atomically hashes and stores the first-run Master ZET password (scrypt + random salt)
 * for jonathanedenwwmedop@gmail.com when MASTER_ZET_INITIAL_PASSWORD is not yet set,
 * then locks itself permanently and issues an HttpOnly ZET session cookie.
 */
export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: 'Cross-origin setup requests are not allowed.' },
      { status: 403 }
    );
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit('master-zet-bootstrap', ip, 10, 15 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many setup attempts. Please wait ${Math.ceil(limit.retryAfterSeconds / 60)} minute(s).`,
      },
      {
        status: 429,
        headers: { 'Retry-After': String(limit.retryAfterSeconds) },
      }
    );
  }

  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    const email = (body.email ?? '').trim().toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { ok: false, error: 'Please enter a valid Master ZET email address.' },
        { status: 400 }
      );
    }

    return claimMasterZetPassword({ email, password, request });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid setup request.' },
      { status: 400 }
    );
  }
}
