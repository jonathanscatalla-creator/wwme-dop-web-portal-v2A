import { NextResponse } from 'next/server';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { attachSessionCookie } from '@/lib/server/portal-session';
import { isMasterZetEmail } from '@/lib/auth-security';

export const PRIMARY_MASTER_ZET_EMAIL = 'jonathanedenwwmedop@gmail.com';

interface ClaimedMasterZetCredential {
  email: string;
  saltHex: string;
  hashHex: string;
  claimedAt: string;
}

const globalForMasterZet = globalThis as unknown as {
  __wwmeClaimedMasterZet?: ClaimedMasterZetCredential | null;
};

function getEnvMasterZetConfig() {
  const masterZetEmail = (process.env.MASTER_ZET_EMAIL ?? '').trim().toLowerCase();
  const rawMasterZetPassword = process.env.MASTER_ZET_INITIAL_PASSWORD ?? '';
  const trimmedMasterZetPassword = rawMasterZetPassword.trim();
  const unquotedMasterZetPassword =
    (trimmedMasterZetPassword.startsWith('"') && trimmedMasterZetPassword.endsWith('"')) ||
    (trimmedMasterZetPassword.startsWith("'") && trimmedMasterZetPassword.endsWith("'"))
      ? trimmedMasterZetPassword.slice(1, -1)
      : trimmedMasterZetPassword;

  return {
    masterZetEmail,
    rawMasterZetPassword,
    trimmedMasterZetPassword,
    unquotedMasterZetPassword,
    hasEnvPassword: Boolean(rawMasterZetPassword),
  };
}

function safeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function hashPasswordScrypt(password: string, saltHex: string): string {
  return scryptSync(password, saltHex, 64).toString('hex');
}

function verifyScryptCredential(
  candidatePassword: string,
  cred: ClaimedMasterZetCredential
): boolean {
  const derivedHex = hashPasswordScrypt(candidatePassword, cred.saltHex);
  const a = Buffer.from(derivedHex, 'hex');
  const b = Buffer.from(cred.hashHex, 'hex');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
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
 * Reports whether the one-time Master ZET password claim form should be offered.
 * Returns `needsClaim: false` immediately whenever `MASTER_ZET_INITIAL_PASSWORD`
 * is set in `process.env` or once the first-run Master ZET password has been claimed.
 */
export function getMasterZetBootstrapStatus(): {
  needsClaim: boolean;
  configuredViaEnv: boolean;
  masterEmail: string;
} {
  const { hasEnvPassword, masterZetEmail } = getEnvMasterZetConfig();
  const hasClaimedHash = Boolean(globalForMasterZet.__wwmeClaimedMasterZet);
  return {
    needsClaim: !hasEnvPassword && !hasClaimedHash,
    configuredViaEnv: hasEnvPassword,
    masterEmail: masterZetEmail || PRIMARY_MASTER_ZET_EMAIL,
  };
}

/**
 * One-time atomic first-run Master ZET password setup.
 * Locks itself permanently once claimed or whenever `MASTER_ZET_INITIAL_PASSWORD` is configured.
 * Hashes the chosen password with scrypt + random 16-byte salt (never stored in plaintext).
 */
export function claimMasterZetPassword(input: {
  email: string;
  password: string;
  request?: Request;
}): NextResponse {
  const { hasEnvPassword, masterZetEmail } = getEnvMasterZetConfig();
  if (hasEnvPassword || globalForMasterZet.__wwmeClaimedMasterZet) {
    return fail(
      'Master ZET password setup is already locked. Please sign in with your configured password.',
      409
    );
  }

  const normalizedEmail = input.email.trim().toLowerCase();
  const matchesMasterEmail =
    Boolean(normalizedEmail) &&
    (normalizedEmail === masterZetEmail || isMasterZetEmail(normalizedEmail));

  if (!matchesMasterEmail) {
    return fail(
      `Only the designated Master ZET email (${PRIMARY_MASTER_ZET_EMAIL}) can complete initial ZET setup.`,
      403
    );
  }

  if (!input.password || input.password.length < 8) {
    return fail('Please choose a ZET password of at least 8 characters.', 400);
  }

  const saltHex = randomBytes(16).toString('hex');
  const hashHex = hashPasswordScrypt(input.password, saltHex);

  globalForMasterZet.__wwmeClaimedMasterZet = {
    email: normalizedEmail,
    saltHex,
    hashHex,
    claimedAt: new Date().toISOString(),
  };

  return succeed(
    {
      email: normalizedEmail,
      role: 'zet_couple',
      profileId: 'cp-master-zet',
      isMasterZet: true,
    },
    input.request
  );
}

/**
 * V2 Server-side Master ZET credential verification.
 * 1. If `process.env.MASTER_ZET_INITIAL_PASSWORD` is configured, it ALWAYS takes precedence.
 * 2. Otherwise, if the Master ZET admin completed one-time first-run password setup, verifies
 *    against the server-side salted scrypt hash.
 * Standard member & officer authentication runs through Firebase Authentication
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

  const {
    masterZetEmail,
    rawMasterZetPassword,
    trimmedMasterZetPassword,
    unquotedMasterZetPassword,
    hasEnvPassword,
  } = getEnvMasterZetConfig();

  const matchesMasterEmail =
    Boolean(email) && (email === masterZetEmail || isMasterZetEmail(email));

  if (matchesMasterEmail) {
    // 1. Server environment secret ALWAYS overrides any claimed fallback hash
    if (hasEnvPassword) {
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

      return fail('Incorrect password for the Master ZET account.');
    }

    // 2. One-time first-run claimed scrypt credential (when env secret is not set in preview)
    const claimed = globalForMasterZet.__wwmeClaimedMasterZet;
    if (claimed) {
      if (verifyScryptCredential(password, claimed)) {
        return succeed(
          { email, role: 'zet_couple', profileId: 'cp-master-zet', isMasterZet: true },
          input.request
        );
      }
      return fail('Incorrect password for the Master ZET account.');
    }
  }

  return fail(
    'Please sign in with Firebase Authentication (Google Sign-In, Email & Password, or Magic Link).'
  );
}
