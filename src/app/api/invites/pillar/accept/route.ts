import { NextResponse } from 'next/server';
import { verifyPillarInviteToken } from '@/lib/pillar-invite-token';
import { attachSessionCookie } from '@/lib/server/portal-session';
import {
  checkRateLimit,
  getClientIp,
  verifySameOrigin,
} from '@/lib/server/security-guards';

/**
 * POST /api/invites/pillar/accept
 * Verifies the cryptographic HMAC-SHA256 Pillar invitation token and confirms
 * the assigned Canonical Pillar role for Firebase Authentication / Firestore onboarding.
 */
export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: 'Invalid origin.' }, { status: 403 });
  }
  const ip = getClientIp(request);
  const limit = checkRateLimit('pillar-invite-accept', ip, 10, 15 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: 'Too many acceptance attempts. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const body = (await request.json()) as {
      token?: string;
      mode?: 'new_account' | 'existing_account';
      email?: string;
      password?: string;
      displayName?: string;
      homeParish?: string;
      phone?: string;
      acceptedTerms?: boolean;
    };

    const token = (body.token ?? '').trim();
    const mode = body.mode === 'existing_account' ? 'existing_account' : 'new_account';
    const password = body.password ?? '';

    if (!token) {
      return NextResponse.json(
        { ok: false, error: 'Missing invitation token.' },
        { status: 400 }
      );
    }

    const verified = verifyPillarInviteToken(token);
    if (!verified.valid) {
      return NextResponse.json({ ok: false, error: verified.reason }, { status: 400 });
    }

    if (!body.acceptedTerms) {
      return NextResponse.json(
        { ok: false, error: 'Please confirm acceptance of the Pillar assignment and access rights.' },
        { status: 400 }
      );
    }

    const email = (body.email ?? verified.payload.email).trim().toLowerCase();
    const allowedInviteEmails = [
      verified.payload.email.trim().toLowerCase(),
      verified.payload.secondaryEmail?.trim().toLowerCase(),
    ].filter((e): e is string => Boolean(e));

    if (!allowedInviteEmails.includes(email)) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Please use the exact email address that received this Pillar invitation.',
        },
        { status: 403 }
      );
    }

    const displayName = (body.displayName ?? verified.payload.inviteeName).trim();
    const homeParish = (body.homeParish ?? verified.payload.homeParish).trim();
    const assignedRole = verified.payload.assignedRole;
    const entityType = verified.payload.entityType;

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { ok: false, error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    if (mode === 'new_account' && password.length < 8) {
      return NextResponse.json(
        { ok: false, error: 'Please create a password with at least 8 characters.' },
        { status: 400 }
      );
    }

    if (mode === 'existing_account' && !password) {
      return NextResponse.json(
        { ok: false, error: 'Please enter your existing account password.' },
        { status: 400 }
      );
    }

    const resolvedProfileId = `pillar-${verified.payload.id.slice(0, 8)}`;

    const res = NextResponse.json({
      ok: true,
      assignedRole,
      email,
      displayName,
      homeParish,
      entityType,
      profileId: resolvedProfileId,
      acceptedAt: new Date().toISOString(),
    });

    return attachSessionCookie(
      res,
      {
        email,
        role: assignedRole,
        profileId: resolvedProfileId,
      },
      request
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Unable to complete Pillar invitation acceptance.' },
      { status: 400 }
    );
  }
}
