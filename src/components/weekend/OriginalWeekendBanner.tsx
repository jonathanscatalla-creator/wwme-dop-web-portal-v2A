'use client';

import Link from 'next/link';
import { ChevronRight, Heart, Pencil } from 'lucide-react';
import { EntityTagButton } from '@/components/ui/EntityTagButton';
import {
  cn,
  formatProfileDirectoryName,
  formatWeekendTitleName,
} from '@/lib/utils';
import {
  formatCompactWeekendMonthYear,
  formatCoupleFirstNames,
  getTimeOfDayGreeting,
} from '@/lib/formatters';
import type { CommunityProfile, WeekendBatch } from '@/types/communio';

export interface OriginalWeekendBannerProps {
  originalWeekend: WeekendBatch;
  profile?: CommunityProfile | null;
  roleLabel?: string;
  onOpenWeekendDetail?: (weekendId: string) => void;
  /** Shows the "Edit My Profile" action button (defaults to true; hide on /my-profile). */
  showEditProfileButton?: boolean;
  className?: string;
}

/**
 * Unified, responsive "Our Original Weekend" banner shared across
 * BentoHubDashboard (/, /member-portal), RoleDashboardHero (all Pillars & ZET),
 * and /my-profile.
 *
 * - Phone mode (`data-screen-mode="phone"` or `< md`): Compact merged Weekend Banner
 *   sized to half the height of a square Pillar card (~92px) with warm dark-amber
 *   gradient overlay, time-of-day ❤️ couple greeting, Original Weekend subtitle,
 *   and compact role + diocese pills.
 * - Tablet & Desktop mode (`>= md`): Full-bleed scenic class photo banner with
 *   structured Flexbox and high-contrast scrim.
 */
export function OriginalWeekendBanner({
  originalWeekend,
  profile,
  roleLabel,
  onOpenWeekendDetail,
  showEditProfileButton = true,
  className,
}: OriginalWeekendBannerProps) {
  const isSoloOrClergy =
    profile?.entityType === 'clergy_religious' ||
    profile?.maritalStatus === 'widowed';
  const dateRangeLabel =
    originalWeekend.endDate && originalWeekend.endDate !== originalWeekend.startDate
      ? `${originalWeekend.startDate} – ${originalWeekend.endDate}`
      : originalWeekend.startDate;
  const venueLabel = originalWeekend.venueName?.trim() || '';
  const memberName = profile ? formatProfileDirectoryName(profile) : '';
  const greetingName = formatCoupleFirstNames(profile);
  const greetingPrefix = getTimeOfDayGreeting();
  const compactMonthYear = formatCompactWeekendMonthYear(originalWeekend.startDate);
  const weekendTitle = formatWeekendTitleName(originalWeekend.startDate);
  const classPhotoSrc =
    originalWeekend.classPhotoUrl || '/images/wwme-aug26-class-photo.jpg';

  const detailSegments = [dateRangeLabel, venueLabel].filter(Boolean);
  const compactSubtitle = [
    `${isSoloOrClergy ? 'My' : 'Our'} Original Weekend: ${compactMonthYear}`,
    venueLabel,
  ]
    .filter(Boolean)
    .join(' • ');

  return (
    <>
      {/* ================================================================= */}
      {/* PHONE MODE: Compact Merged Weekend Banner (Full Width × ½ Pillar) */}
      {/* ================================================================= */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenWeekendDetail?.(originalWeekend.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenWeekendDetail?.(originalWeekend.id);
          }
        }}
        aria-label={`${greetingPrefix}, ${greetingName}. ${compactSubtitle}`}
        className={cn(
          'app-mobile-only-card group relative flex md:hidden min-h-[92px] w-full min-w-0 cursor-pointer items-center justify-between gap-2.5 overflow-hidden rounded-2xl bg-[#2A1708] px-3.5 py-2.5 text-left text-white shadow-sm transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CB333B]',
          className
        )}
      >
        <img
          src={classPhotoSrc}
          alt={`${weekendTitle} Weekend`}
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#261407]/92 via-[#52290B]/78 to-[#8A4A12]/42"
        />

        {/* Greeting, Original Weekend Subtitle & Compact Metadata */}
        <div className="relative z-10 min-w-0 flex-1 space-y-1">
          <p className="truncate font-heading text-[15px] font-semibold leading-tight text-white">
            {greetingPrefix}, {greetingName}!
          </p>
          <p className="truncate text-[11px] font-normal leading-tight text-amber-100/95">
            {compactSubtitle}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {roleLabel && (
              <span className="inline-flex items-center rounded-full bg-[#F0B323] px-2 py-0.5 text-[10px] font-semibold leading-none text-[#231907] whitespace-nowrap">
                {roleLabel}
              </span>
            )}
            <span className="inline-flex items-center rounded-full bg-white/18 px-2 py-0.5 text-[10px] font-medium leading-none text-white backdrop-blur-xs whitespace-nowrap">
              Diocese of Parañaque
            </span>
          </div>
        </div>

        {/* Trailing Chevron Affordance */}
        <div className="relative z-10 flex shrink-0 items-center">
          <ChevronRight
            aria-hidden="true"
            className="h-4 w-4 text-amber-200/90 transition-transform group-hover:translate-x-0.5 group-hover:text-white"
          />
        </div>
      </div>

      {/* ================================================================= */}
      {/* TABLET & DESKTOP MODE: Full-Width Panoramic Banner (~100-110px)   */}
      {/* ================================================================= */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenWeekendDetail?.(originalWeekend.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenWeekendDetail?.(originalWeekend.id);
          }
        }}
        className={cn(
          'app-desktop-only-flex hidden md:flex group relative min-h-[100px] lg:min-h-[110px] w-full min-w-0 cursor-pointer flex-col justify-between gap-2 overflow-hidden rounded-2xl border border-gray-200/80 bg-slate-900 px-4 py-3 text-left text-white shadow-sm transition-all hover:border-[#CB333B]/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CB333B] sm:px-6 sm:py-3.5',
          className
        )}
      >
        {/* Full-bleed Background Class Photo */}
        <img
          src={classPhotoSrc}
          alt={`${weekendTitle} Weekend Class Photo`}
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
        />

        {/* Consistent High-Contrast Scrim for WCAG AA White Text Legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#261407]/88 via-black/55 to-black/35"
        />

        {/* Row 1: Badge + Member Name on left, Edit Profile on right */}
        <div className="relative z-10 flex min-w-0 flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2.5">
            <EntityTagButton
              variant="gold"
              icon={<Heart className="h-3 w-3 shrink-0 text-[#CB333B]" />}
              showChevron
              className="border-[#F0B323] bg-[#F0B323] text-slate-900 hover:bg-[#D89E1A] hover:text-slate-950"
              target={{ kind: 'weekend', weekendId: originalWeekend.id }}
            >
              {isSoloOrClergy ? 'My Original Weekend' : 'Our Original Weekend'}
            </EntityTagButton>
            {memberName && (
              <span className="text-xs font-medium text-white/95 break-words">
                {memberName}
              </span>
            )}
          </div>

          {showEditProfileButton && (
            <div
              className="shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <Link
                href="/my-profile"
                className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full border border-white/30 bg-white/95 px-3.5 py-2 text-xs font-semibold text-[#53565A] shadow-xs transition-colors hover:bg-white hover:text-[#CB333B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0B323]"
              >
                <Pencil className="h-3.5 w-3.5 shrink-0 text-[#CB333B]" />
                <span>Edit My Profile</span>
              </Link>
            </div>
          )}
        </div>

        {/* Row 2: Weekend Title & Metadata Details */}
        <div className="relative z-10 flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="font-heading text-base font-medium leading-snug tracking-tight text-white break-words sm:text-lg lg:text-xl">
            {weekendTitle} Weekend — Live Your Best Life in Love
          </h2>

          {detailSegments.length > 0 && (
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-normal text-white/90 tabular-nums sm:text-sm">
              {detailSegments.map((segment, index) => (
                <span
                  key={`${segment}-${index}`}
                  className="inline-flex min-w-0 items-center gap-2 break-words"
                >
                  {index > 0 && (
                    <span aria-hidden="true" className="text-white/55">
                      ·
                    </span>
                  )}
                  <span className="break-words">{segment}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
