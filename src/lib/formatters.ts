/**
 * Global WWME Philippines (Diocese of Parañaque) Display Formatters
 *
 * Enforces the universal couple-name rule across all screen modes
 * (Desktop, Tablet Landscape, Tablet Portrait, Phone Portrait):
 * always display `❤️` with clean spacing between husband and wife names
 * (e.g., "Jonathan ❤️ Eden" and "Jonathan ❤️ Eden Catalla" — never "&").
 */

export interface CoupleNameLike {
  displayName?: string | null;
  entityType?: 'couple' | 'clergy_religious';
  maritalStatus?: 'active_married' | 'widowed' | 'separated';
  deceasedPartner?: 'none' | 'husband' | 'wife';
  husbandNickname?: string | null;
  husbandFirstName?: string | null;
  husbandLastName?: string | null;
  wifeNickname?: string | null;
  wifeFirstName?: string | null;
  wifeLastName?: string | null;
  religiousTitle?: string | null;
  clergyNickname?: string | null;
  clergyFirstName?: string | null;
  clergyLastName?: string | null;
  clergyFullName?: string | null;
}

/**
 * Normalizes any couple name string or pair of spouse names so `&` (and tight `❤️`)
 * between husband and wife names is always rendered as ` ❤️ `.
 *
 * Examples:
 * - formatCoupleName("Jonathan & Eden")           -> "Jonathan ❤️ Eden"
 * - formatCoupleName("Jonathan❤️Eden Catalla")   -> "Jonathan ❤️ Eden Catalla"
 * - formatCoupleName("Jonathan", "Eden")          -> "Jonathan ❤️ Eden"
 * - formatCoupleName("Jonathan", "Eden", "Catalla") -> "Jonathan ❤️ Eden Catalla"
 * - formatCoupleName("Fr. Jun Santos")            -> "Fr. Jun Santos"
 */
export function formatCoupleName(
  nameOrHusband?: string | null,
  wife?: string | null,
  surname?: string | null
): string {
  const first = (nameOrHusband ?? '').trim();
  const second = (wife ?? '').trim();
  const last = (surname ?? '').trim();

  if (second) {
    if (!first) return last ? `${second} ${last}` : second;
    const pair = `${first} ❤️ ${second}`;
    return last ? `${pair} ${last}` : pair;
  }

  if (!first) return '';

  // Normalize any ampersand or heart separator between spouse names to spaced ` ❤️ `
  const normalized = first
    .replace(/\s*(?:&amp;|&)\s*/g, ' ❤️ ')
    .replace(/\s*(?:❤️|❤|♥)\s*/g, ' ❤️ ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return last ? `${normalized} ${last}` : normalized;
}

/**
 * Formats a couple's greeting names (first names / nicknames only) with ` ❤️ `,
 * or a clergy/widowed member's warm personal greeting name.
 *
 * Examples:
 * - Couple: "Jonathan ❤️ Eden"
 * - Priest/Religious: "Fr. Jun"
 * - Widowed: "Nena"
 */
export function formatCoupleFirstNames(profile?: CoupleNameLike | null): string {
  if (!profile) return 'Beloved Family';

  if (profile.entityType === 'clergy_religious') {
    const title = (profile.religiousTitle || 'Fr.').trim();
    const first = (
      profile.clergyNickname ||
      profile.clergyFirstName ||
      profile.clergyFullName ||
      profile.displayName ||
      ''
    ).trim();
    if (!first) return 'Beloved Shepherd';
    if (/^(fr\.|rev\.|sr\.|bro\.|msgr\.|bp\.)/i.test(first)) {
      return first;
    }
    return `${title} ${first}`.trim();
  }

  const hName = (profile.husbandNickname || profile.husbandFirstName || '').trim();
  const wName = (profile.wifeNickname || profile.wifeFirstName || '').trim();

  if (
    profile.maritalStatus === 'widowed' &&
    (profile.deceasedPartner === 'husband' || profile.deceasedPartner === 'wife')
  ) {
    return profile.deceasedPartner === 'husband'
      ? wName || formatCoupleName(profile.displayName)
      : hName || formatCoupleName(profile.displayName);
  }

  if (hName && wName) {
    return `${hName} ❤️ ${wName}`;
  }

  if (profile.displayName) {
    const formatted = formatCoupleName(profile.displayName);
    // Strip trailing shared surname when displayName matches "First1 ❤️ First2 Surname"
    const match = formatted.match(/^(.+?)\s❤️\s([^\s]+)(?:\s+.+)?$/);
    if (match) {
      return `${match[1].trim()} ❤️ ${match[2].trim()}`;
    }
    return formatted;
  }

  return 'Beloved Couple';
}

/**
 * Extracts compact 2-letter initials for circular avatar badges (e.g. "JE" for Jonathan ❤️ Eden).
 */
export function getMemberAvatarInitials(
  profile?: CoupleNameLike | null,
  fallbackLabel = 'WW'
): string {
  if (profile) {
    if (profile.entityType === 'clergy_religious') {
      const first = (profile.clergyFirstName || profile.clergyNickname || '').trim();
      const last = (profile.clergyLastName || '').trim();
      if (first && last) return `${first[0]}${last[0]}`.toUpperCase();
      if (first) return first.slice(0, 2).toUpperCase();
    } else {
      const h = (profile.husbandNickname || profile.husbandFirstName || '').trim();
      const w = (profile.wifeNickname || profile.wifeFirstName || '').trim();
      if (h && w) return `${h[0]}${w[0]}`.toUpperCase();
    }
    if (profile.displayName) {
      const clean = formatCoupleName(profile.displayName)
        .replace(/❤️/g, ' ')
        .replace(/[^a-zA-Z\s]/g, ' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      if (clean.length >= 2) return `${clean[0][0]}${clean[1][0]}`.toUpperCase();
      if (clean.length === 1) return clean[0].slice(0, 2).toUpperCase();
    }
  }
  return fallbackLabel.slice(0, 2).toUpperCase();
}

/**
 * Returns a warm time-of-day greeting based on local clock hour.
 */
export function getTimeOfDayGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
}

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/**
 * Formats an ISO weekend startDate (e.g. "2019-03-15") into compact "Mar '19".
 */
export function formatCompactWeekendMonthYear(startDateStr?: string | null): string {
  const trimmed = (startDateStr ?? '').trim();
  const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})/);
  if (isoMatch) {
    const yy = isoMatch[1].slice(-2);
    const mIdx = Math.max(0, Math.min(11, Number(isoMatch[2]) - 1));
    return `${SHORT_MONTHS[mIdx]} '${yy}`;
  }
  return trimmed || 'Original Weekend';
}
