import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { attachSessionCookie } from '@/lib/server/portal-session';
import { isMasterZetEmail } from '@/lib/auth-security';

function safeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function fail(error: string, status = 401) {
  return NextResponse.json({ ok: false, error }, { status });
}

function succeed(
  payload: { email: string; role: string; profileId: string; isMasterZet: boolean },
  request?: Request
) {
  const res = NextResponse.json({ ok: true, verified: true, isNewAccount: false, ...payload });
  return attachSessionCookie(
    res,
    {
      email: payload.email,
      role: payload.role,
      profileId: payload.profileId,
    },
    request
  );
}

/**
 * V2 Server-side Master ZET bootstrap credential verification.
 * Standard member & officer authentication runs strictly through Firebase Authentication
 * (Project: iconic-summit-9dtd0) as the Single Source of Truth.
 */
export async function authenticateMember(input: {
  email?: string;
  profileId?: string;
  password: string;
  request?: Request;
}): Promise<NextResponse> {
  const email = (input.email ?? '').trim().toLowerCase();
  const password = input.password;

  if (!password) return fail('Please enter your password.', 400);

  const masterZetEmail = (process.env.MASTER_ZET_EMAIL ?? '').trim().toLowerCase();
  const rawMasterZetPassword = process.env.MASTER_ZET_INITIAL_PASSWORD ?? '';
  const trimmedMasterZetPassword = rawMasterZetPassword.trim();
  const unquotedMasterZetPassword =
    (trimmedMasterZetPassword.startsWith('"') && trimmedMasterZetPassword.endsWith('"')) ||
    (trimmedMasterZetPassword.startsWith("'") && trimmedMasterZetPassword.endsWith("'"))
      ? trimmedMasterZetPassword.slice(1, -1)
      : trimmedMasterZetPassword;

  const matchesMasterEmail =
    Boolean(email) && (email === masterZetEmail || isMasterZetEmail(email));

  if (matchesMasterEmail && rawMasterZetPassword) {
    const matchesMasterPassword =
      safeStringEqual(password, rawMasterZetPassword) ||
      (Boolean(trimmedMasterZetPassword) && safeStringEqual(password, trimmedMasterZetPassword)) ||
      (Boolean(unquotedMasterZetPassword) && safeStringEqual(password, unquotedMasterZetPassword));

    if (matchesMasterPassword) {
      return succeed(
        { email, role: 'zet_couple', profileId: 'cp-master-zet', isMasterZet: true },
        input.request
      );
    }

    if (masterZetEmail && email === masterZetEmail) {
      return fail('Incorrect password for the Master ZET account.');
    }
  }

  return fail(
    'Please sign in with Firebase Authentication (Google Sign-In, Email & Password, or Magic Link).'
  );
}
