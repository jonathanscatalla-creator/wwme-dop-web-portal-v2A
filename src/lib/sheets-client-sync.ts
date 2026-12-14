'use client';

import { auth } from '@/lib/firebase';
import { formatWeekendName, formatWeekendTitleName } from '@/lib/utils';
import type {
  CommunityProfile,
  WeekendBatch,
  WeekendRegistration,
} from '@/types/communio';

async function buildSheetAuthHeaders(googleAccessToken?: string | null): Promise<Record<string, string>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (googleAccessToken?.trim()) {
    headers.Authorization = `Bearer ${googleAccessToken.trim()}`;
  }
  const user = auth.currentUser;
  if (user) {
    const idToken = await user.getIdToken().catch(() => null);
    if (idToken) {
      headers['x-firebase-id-token'] = idToken;
    }
  }
  return headers;
}

function formatSheetsTimestampNow(): string {
  const now = new Date();
  return `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()} ${now.getHours()}:${String(
    now.getMinutes()
  ).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
}

/**
 * Syncs a WeekendRegistration created or edited in a Pillar 1 modal directly to
 * `Form responses 1` in the WWME DOP Master Directory Google Sheet (upsert-enabled).
 */
export async function syncRegistrationModalToSheet(params: {
  weekend: WeekendBatch;
  registration: WeekendRegistration;
  actorEmail?: string | null;
  googleAccessToken?: string | null;
}): Promise<{ ok: boolean; updated?: boolean; appended?: boolean }> {
  if (typeof window === 'undefined') return { ok: false };
  const { weekend, registration, actorEmail, googleAccessToken } = params;
  const isCouple = registration.applicantType === 'couple';
  const weekendCode = formatWeekendName(weekend.startDate);
  const titleName = formatWeekendTitleName(weekend.startDate);
  const scheduleLabel = `${titleName} (${weekend.startDate} to ${weekend.endDate}) at ${weekend.venueName}`;

  const formsRowValues: string[] = [
    formatSheetsTimestampNow(),
    'I/We give my/our consent',
    registration.registeredBy || registration.husbandName,
    registration.remarks || 'WWME DOP Web Portal',
    scheduleLabel,
    isCouple
      ? 'Couple (Church-Wed)'
      : registration.applicantType === 'priest'
        ? 'Priest'
        : 'Religious',
    registration.anniversaryDate || '',
    registration.husbandName,
    registration.husbandNickname || '',
    '',
    '',
    registration.cellphoneNumber || '',
    registration.messengerName || '',
    registration.homeParish || 'Diocese of Parañaque',
    '',
    isCouple ? registration.wifeName || '' : '',
    isCouple ? registration.wifeNickname || '' : '',
    '',
    '',
    '',
    '',
    '',
  ];

  try {
    const headers = await buildSheetAuthHeaders(googleAccessToken);
    const res = await fetch('/api/sheets/registrations', {
      method: 'POST',
      credentials: 'same-origin',
      headers,
      body: JSON.stringify({
        applicantType: isCouple ? 'couple' : 'clergy_religious',
        registrationId: registration.id,
        weekendId: weekend.id,
        changedBy: actorEmail || 'pillar_weekend',
        husbandName: registration.husbandName,
        wifeName: isCouple ? registration.wifeName || '' : '',
        scheduleYearMonth: weekend.startDate.slice(0, 7),
        formsRowValues,
        upsertExisting: true,
        recordSummary: {
          registration_id: registration.id,
          weekend_code: weekendCode,
          applicant: isCouple
            ? `${registration.husbandName} & ${registration.wifeName}`
            : registration.husbandName,
        },
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      formsSyncedCount?: number;
      formsUpdatedCount?: number;
    };
    return {
      ok: Boolean(res.ok && data.ok),
      appended: (data.formsSyncedCount ?? 0) > 0,
      updated: (data.formsUpdatedCount ?? 0) > 0,
    };
  } catch {
    return { ok: false };
  }
}

/**
 * Syncs a Weekend CREATE, UPDATE, or DELETE from a modal directly to the `Weekends` tab
 * in the WWME DOP Master Directory Google Sheet.
 */
export async function syncWeekendMutationToSheet(params: {
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  weekend: WeekendBatch;
  actorEmail?: string | null;
  googleAccessToken?: string | null;
}): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const { action, weekend, actorEmail, googleAccessToken } = params;
  try {
    const headers = await buildSheetAuthHeaders(googleAccessToken);
    const res = await fetch('/api/sheets/weekends', {
      method: 'POST',
      credentials: 'same-origin',
      headers,
      body: JSON.stringify({
        operation: 'weekend_mutation',
        action,
        record_id: weekend.id,
        changed_by: actorEmail || 'pillar_weekend',
        weekendRow: {
          weekend_id: weekend.id,
          weekend_code: formatWeekendName(weekend.startDate),
          title: weekend.title || `${formatWeekendName(weekend.startDate)} Weekend`,
          format: weekend.format ?? 'Compressed 2-Day',
          start_date: weekend.startDate,
          end_date: weekend.endDate,
          venue_name: weekend.venueName,
          venue_address: weekend.venueAddress,
          status: weekend.sheetStatus ?? weekend.status,
          notes: weekend.notes ?? '',
          created_at: new Date().toISOString().slice(0, 10),
          conducted_mode: weekend.mode ?? weekend.formatMode ?? '',
        },
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Syncs a CommunityProfile CREATE, UPDATE, or DELETE from a modal/drawer directly to
 * `Couples Directory` or `Priests & Religious` in the WWME DOP Master Directory Google Sheet.
 */
export async function syncRosterMutationToSheet(params: {
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  profile: Partial<CommunityProfile> & { id: string; entityType?: 'couple' | 'clergy_religious' };
  actorEmail?: string | null;
  googleAccessToken?: string | null;
}): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const { action, profile, actorEmail, googleAccessToken } = params;
  try {
    const headers = await buildSheetAuthHeaders(googleAccessToken);
    const res = await fetch('/api/sheets/roster', {
      method: 'POST',
      credentials: 'same-origin',
      headers,
      body: JSON.stringify({
        action,
        record_id: profile.id,
        entityType: profile.entityType === 'clergy_religious' ? 'clergy_religious' : 'couple',
        changed_by: actorEmail || 'community_steward',
        profile,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
