'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  CalendarDays,
  CalendarHeart,
  ChevronRight,
  History,
  Maximize2,
  Users,
} from 'lucide-react';
import { OriginalWeekendBanner } from '@/components/weekend/OriginalWeekendBanner';
import { WeekendDetailModal } from '@/components/weekend/WeekendDetailModal';
import { DailyDialogueGeneratorCard } from '@/components/portal/DailyDialogueGeneratorCard';
import { MemberEncouragementWidget } from '@/components/portal/MemberEncouragementWidget';
import { SustainWeekendCard } from '@/components/SustainWeekendCard';
import { MemberEventsCalendarModal } from '@/components/calendar/MemberEventsCalendarModal';
import { PastWeekendsDirectory } from '@/components/weekend/PastWeekendsDirectory';
import { AdaptiveWidgetCard } from '@/components/AdaptiveWidgetCard';
import { BentoThreePanelShell } from '@/components/hub/BentoThreePanelShell';
import { useScreenAdaptation } from '@/components/providers/ScreenAdaptationProvider';
import { useCommunioStore } from '@/store/useCommunioStore';
import { SEED_WEEKENDS } from '@/lib/seed-data';
import {
  buildMemberCalendarEvents,
  formatReadableDate,
  resolveMemberPortalContext,
  type MemberPortalTier,
} from '@/lib/member-portal-tier';
import { buildHydratedVigilGrid } from '@/lib/sustain-weekend-sync';
import { ROLE_METADATA } from '@/lib/rbac';
import { BYPASS_AUTH_FOR_TESTING, isZetSuperAdminRole } from '@/lib/testing-auth';
import {
  cn,
  formatWeekendName,
  getDaysUntilWeekend,
  getNextUpcomingWeekend,
} from '@/lib/utils';
import type { WeekendBatch } from '@/types/communio';

interface UnifiedMemberPortalViewProps {
  /** Optional tier override (e.g., `/team-portal` forces `presenting_team`). */
  forcedTier?: MemberPortalTier;
}

/**
 * Unified, Relational 3-Tier Member Portal (Presenting Team · Discerned Pre-Team · Encountered Member)
 * seamlessly adapted across all 4 responsive screen modes via `ScreenAdaptationProvider` + CSS:
 *
 * - Phone Portrait: ~1/6 Our Weekend Banner → Role Encouragement Widget → Minimalist 10/10 DQ Widget,
 *   followed by a 1-column stack of Sustain the Next Weekend → Minimalist Calendar → Our Shared History → Community Roster.
 * - Tablet Portrait: Roomier 1-column hero stack above the fold, followed by a 2x2 grid below the fold.
 * - Tablet Landscape: Full-width slim panoramic banner (~100px), 2-col side-by-side Hero bordered Pop-Up Widgets
 *   (Left 45–50% Role Encouragement, Right 50–55% DQ Generator), followed by a 2x2 grid below the fold.
 * - Desktop (1024px+): Expanded sidebar, panoramic banner (~110px), 2-col side-by-side inline borderless Hero
 *   (Role Encouragement + Full 10/10 DQ Generator), followed by a 2-column grid of Sustain (compact bordered),
 *   Minimalist Calendar, Our Shared History, and Community Roster.
 */
export function UnifiedMemberPortalView({ forcedTier }: UnifiedMemberPortalViewProps) {
  const { screenMode } = useScreenAdaptation();
  const isTabletLandscape = screenMode === 'tablet-landscape';
  const isLandscapeThreePanel = screenMode === 'desktop' || isTabletLandscape;

  const activeRole = useCommunioStore((s) => s.activeRole);
  const authenticatedRole = useCommunioStore((s) => s.authenticatedRole);
  const claimedProfileId = useCommunioStore((s) => s.claimedProfileId);
  const testingProfileOverride = useCommunioStore((s) => s.testingProfileOverride);
  const communityProfiles = useCommunioStore((s) => s.communityProfiles);
  const weekends = useCommunioStore((s) => s.weekends);
  const weekendTeams = useCommunioStore((s) => s.weekendTeams);
  const presentingTeamsManifest = useCommunioStore((s) => s.presentingTeamsManifest);
  const deeperWeekends = useCommunioStore((s) => s.deeperWeekends);
  const deeperWeekendParticipants = useCommunioStore((s) => s.deeperWeekendParticipants);
  const weekendPreTeamDiscernments = useCommunioStore((s) => s.weekendPreTeamDiscernments);
  const rookieWeekendRecords = useCommunioStore((s) => s.rookieWeekendRecords);
  const loveCircles = useCommunioStore((s) => s.loveCircles);
  const communityEvents = useCommunioStore((s) => s.communityEvents);
  const prayerVigilSlots = useCommunioStore((s) => s.prayerVigilSlots);

  const [detailWeekendId, setDetailWeekendId] = useState<string | null>(null);
  const [calendarModalOpen, setCalendarModalOpen] = useState(false);
  const [calendarInitialEventId, setCalendarInitialEventId] = useState<string | null>(null);

  const myProfile = useMemo(() => {
    const canUseTestingOverride =
      BYPASS_AUTH_FOR_TESTING || isZetSuperAdminRole(authenticatedRole);
    if (canUseTestingOverride && testingProfileOverride) {
      return testingProfileOverride;
    }
    if (claimedProfileId) {
      const claimed = communityProfiles.find((p) => p.id === claimedProfileId);
      if (claimed) return claimed;
    }
    return communityProfiles[0] ?? null;
  }, [authenticatedRole, communityProfiles, claimedProfileId, testingProfileOverride]);

  const mergedWeekends = useMemo<WeekendBatch[]>(() => {
    const map = new Map<string, WeekendBatch>();
    for (const s of SEED_WEEKENDS) map.set(s.id, s);
    for (const w of weekends) map.set(w.id, w);
    return Array.from(map.values());
  }, [weekends]);

  const originalWeekend = useMemo<WeekendBatch>(() => {
    if (myProfile) {
      if (myProfile.weekendDate) {
        const byDate = mergedWeekends.find((w) => w.startDate === myProfile.weekendDate);
        if (byDate) return byDate;
      }
      if (typeof myProfile.batchNumber === 'number' && myProfile.batchNumber > 0) {
        const byBatch = mergedWeekends.find((w) => w.batchNumber === myProfile.batchNumber);
        if (byBatch) return byBatch;
      }
    }
    const completed = mergedWeekends
      .filter((w) => w.status === 'completed')
      .sort((a, b) => b.startDate.localeCompare(a.startDate));
    return completed[0] ?? mergedWeekends[0] ?? SEED_WEEKENDS[0];
  }, [myProfile, mergedWeekends]);

  const memberContext = useMemo(
    () =>
      resolveMemberPortalContext({
        activeRole,
        forcedTier,
        profile: myProfile,
        weekends: mergedWeekends,
        weekendTeams,
        presentingTeamsManifest,
        deeperWeekends,
        deeperWeekendParticipants,
        weekendPreTeamDiscernments,
        rookieWeekendRecords,
        loveCircles,
        originalWeekend,
      }),
    [
      activeRole,
      forcedTier,
      myProfile,
      mergedWeekends,
      weekendTeams,
      presentingTeamsManifest,
      deeperWeekends,
      deeperWeekendParticipants,
      weekendPreTeamDiscernments,
      rookieWeekendRecords,
      loveCircles,
      originalWeekend,
    ]
  );

  // Calendar events (upcoming WWME DOP events, enrichments, Deeper Weekends)
  const allCalendarEvents = useMemo(
    () => buildMemberCalendarEvents(mergedWeekends, communityEvents, deeperWeekends),
    [mergedWeekends, communityEvents, deeperWeekends]
  );

  const todayKey = new Date().toISOString().slice(0, 10);
  const upcomingCalendarEvents = useMemo(
    () => allCalendarEvents.filter((ev) => (ev.endDateStr || ev.dateStr) >= todayKey),
    [allCalendarEvents, todayKey]
  );
  const previewCalendarEvents = (
    upcomingCalendarEvents.length > 0 ? upcomingCalendarEvents : allCalendarEvents
  ).slice(0, 3);

  const completedWeekendsCount = useMemo(
    () => mergedWeekends.filter((w) => w.status === 'completed').length,
    [mergedWeekends]
  );

  const rosterMetrics = useMemo(() => {
    const totalMembers = communityProfiles.length;
    const parishSet = new Set(
      communityProfiles.map((p) => p.homeParish?.trim().toLowerCase()).filter(Boolean)
    );
    return {
      totalMembers,
      parishCount: parishSet.size,
    };
  }, [communityProfiles]);

  const activeWeekendsFirstId =
    mergedWeekends.find((w) => w.status !== 'completed')?.id ?? mergedWeekends[0]?.id ?? 'wknd-feb-27';

  const stewardshipQuickLinks = useMemo(() => {
    if (activeRole === 'zet_couple' || activeRole === 'zet_priest') {
      return [
        { label: "Shepherd's Dashboard", href: '/zet' },
        { label: 'Pillar 1 · Weekends', href: `/weekends/${activeWeekendsFirstId}` },
        { label: 'Pillar 2 · Teams', href: '/teams' },
        { label: 'Pillar 3 · Community', href: '/community' },
        { label: 'Pillar 4 · Structure & Finance', href: '/structure' },
      ];
    }
    if (activeRole === 'pillar_weekend') {
      return [
        { label: 'Pillar 1 · Weekend Pipeline', href: `/weekends/${activeWeekendsFirstId}` },
        { label: 'Staging Cockpit', href: `/weekends/${activeWeekendsFirstId}/staging` },
        { label: 'Weekend Scheduler', href: '/weekend-scheduler' },
      ];
    }
    if (activeRole === 'pillar_teams') {
      return [
        { label: 'Pillar 2 · Teams Studio', href: '/teams' },
        { label: 'Pre-Team Discernment', href: '/teams/pre-teams' },
        { label: 'Deeper Weekend', href: '/teams/deeper' },
      ];
    }
    if (activeRole === 'pillar_community') {
      return [
        { label: 'Pillar 3 · Community Care', href: '/community' },
        { label: 'Community Roster', href: '/roster' },
        { label: 'Diocesan Scheduler', href: '/scheduler' },
      ];
    }
    if (
      activeRole === 'pillar_structure' ||
      activeRole === 'pillar_structure_secretariat' ||
      activeRole === 'pillar_structure_finance' ||
      activeRole === 'pillar_structure_governance'
    ) {
      return [
        { label: 'Pillar 4 · Structure & Finance', href: '/structure' },
        { label: 'Weekend Financial Pulse', href: '/structure/finance/weekends' },
        { label: 'Audit Trail', href: '/audit-log' },
      ];
    }
    return [];
  }, [activeRole, activeWeekendsFirstId]);

  const handleOpenCalendar = (eventId?: string) => {
    setCalendarInitialEventId(eventId ?? upcomingCalendarEvents[0]?.id ?? null);
    setCalendarModalOpen(true);
  };

  const nextUpcomingWeekend = useMemo<WeekendBatch | null>(
    () => getNextUpcomingWeekend(mergedWeekends) ?? mergedWeekends[0] ?? null,
    [mergedWeekends]
  );

  const nextWeekendVigilCovered = useMemo(() => {
    if (!nextUpcomingWeekend) return 0;
    const grid = buildHydratedVigilGrid(nextUpcomingWeekend.id, prayerVigilSlots);
    return grid.filter((h) => h.isCovered).length;
  }, [nextUpcomingWeekend, prayerVigilSlots]);

  const resolvedBannerRoleLabel =
    memberContext.isPriest && memberContext.tier === 'presenting_team'
      ? activeRole === 'zet_priest'
        ? ROLE_METADATA.zet_priest.shortLabel
        : 'Presenting Team · Priest'
      : memberContext.tier === 'discerned_pre_team'
        ? 'Discerned Pre-Team'
        : ROLE_METADATA[activeRole]?.shortLabel ??
          (memberContext.tier === 'presenting_team'
            ? 'Presenting Team'
            : 'Encountered Member');

  // Strictly non-financial community summary stats for the compact top banner
  const nonBoardBannerStats = [
    ...(nextUpcomingWeekend
      ? [
          {
            value: `${Math.max(0, getDaysUntilWeekend(nextUpcomingWeekend.startDate))}d`,
            label: nextUpcomingWeekend.batchNumber
              ? `Weekend #${nextUpcomingWeekend.batchNumber}`
              : formatWeekendName(nextUpcomingWeekend.startDate),
          },
        ]
      : []),
    {
      value: loveCircles.length,
      label: 'Love Circles',
    },
    {
      value: upcomingCalendarEvents.length,
      label: 'Upcoming Events',
    },
    {
      value: rosterMetrics.parishCount,
      label: 'Parishes Reached',
    },
  ];

  const upcomingWeekendHeading = nextUpcomingWeekend?.batchNumber
    ? `upcoming weekend #${nextUpcomingWeekend.batchNumber}`
    : nextUpcomingWeekend
      ? `upcoming ${formatWeekendName(nextUpcomingWeekend.startDate).toLowerCase()}`
      : 'upcoming weekend';

  const presentingCouplesCount = nextUpcomingWeekend
    ? [
        nextUpcomingWeekend.presentingCouple1,
        nextUpcomingWeekend.presentingCouple2,
        nextUpcomingWeekend.presentingCouple3,
      ].filter(Boolean).length || 3
    : 3;

  // Read-only community snapshot card for Non-Board Top-Right (strictly ZERO financial data)
  const memberTopRightWeekendSnapshotCard = (
    <button
      type="button"
      onClick={() => {
        if (nextUpcomingWeekend) setDetailWeekendId(nextUpcomingWeekend.id);
      }}
      aria-label={`Open ${upcomingWeekendHeading} community details`}
      className={cn(
        'group flex h-full min-h-0 w-full min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-[#00A3AD]/45 bg-white text-left shadow-xs transition-all hover:border-[#00A3AD] hover:shadow-sm active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A3AD]',
        isTabletLandscape ? 'gap-2 p-3' : 'gap-2.5 p-3.5 xl:p-4'
      )}
    >
      <div className="flex shrink-0 min-w-0 items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <CalendarHeart className="h-4 w-4 shrink-0 text-[#00A3AD]" aria-hidden="true" />
            <h2 className="truncate font-heading text-sm font-medium lowercase text-[#53565A] transition-colors group-hover:text-[#007a82]">
              {upcomingWeekendHeading}
            </h2>
          </div>
          <p className="mt-0.5 truncate text-[11px] font-normal text-[#53565A]/80">
            Community Snapshot • Diocese of Parañaque
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {nextUpcomingWeekend && (
            <span className="rounded-full border border-[#00A3AD]/35 bg-[#F0FAFB] px-2 py-0.5 text-[10px] font-semibold tabular-nums text-[#007a82]">
              {Math.max(0, getDaysUntilWeekend(nextUpcomingWeekend.startDate))}d
            </span>
          )}
          <ArrowUpRight
            className="h-4 w-4 shrink-0 text-[#00A3AD] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* 3 Side-by-Side Read-Only Community Sub-Cards (ZERO Financial Data) */}
      <div
        className={cn(
          'grid min-h-0 min-w-0 flex-1 grid-cols-3',
          isTabletLandscape ? 'gap-1.5' : 'gap-2.5'
        )}
      >
        <div
          className={cn(
            'flex h-full min-h-0 min-w-0 flex-col justify-center gap-1 rounded-xl border border-[#00A3AD]/25 bg-[#F4FBFB]',
            isTabletLandscape ? 'px-2 py-1.5' : 'px-2.5 py-2'
          )}
        >
          <p className="truncate text-[10px] font-medium text-[#007a82]">Schedule</p>
          <p className="truncate font-heading text-sm font-semibold leading-tight text-[#53565A] tabular-nums">
            {nextUpcomingWeekend ? formatReadableDate(nextUpcomingWeekend.startDate) : 'TBA'}
          </p>
          <p className="truncate text-[10px] font-normal text-[#53565A]/75">
            {nextUpcomingWeekend?.venueName?.split(',')[0] || 'Retreat House'}
          </p>
        </div>

        <div
          className={cn(
            'flex h-full min-h-0 min-w-0 flex-col justify-center gap-1 rounded-xl border border-[#F0B323]/40 bg-[#FFFDF4]',
            isTabletLandscape ? 'px-2 py-1.5' : 'px-2.5 py-2'
          )}
        >
          <p className="truncate text-[10px] font-medium text-[#8C6400]">Presenting Team</p>
          <p className="truncate font-heading text-sm font-semibold leading-tight text-[#53565A] tabular-nums">
            {presentingCouplesCount}C + 1P
          </p>
          <p className="truncate text-[10px] font-normal text-[#53565A]/75">
            Serving in Love
          </p>
        </div>

        <div
          className={cn(
            'flex h-full min-h-0 min-w-0 flex-col justify-center gap-1 rounded-xl border border-[#CB333B]/25 bg-[#FFF7F7]',
            isTabletLandscape ? 'px-2 py-1.5' : 'px-2.5 py-2'
          )}
        >
          <p className="truncate text-[10px] font-medium text-[#CB333B]">Prayer Vigil</p>
          <p className="truncate font-heading text-sm font-semibold leading-tight text-[#53565A] tabular-nums">
            {nextWeekendVigilCovered}/48 hrs
          </p>
          <p className="truncate text-[10px] font-normal text-[#53565A]/75">
            Salubong Sun 3:30 PM
          </p>
        </div>
      </div>
    </button>
  );

  // Shared below-the-fold Community cards (Calendar · Shared History · Community Roster)
  const sharedCommunityLowerCards = (
    <>
      {/* Minimalist Calendar */}
      <div className="min-w-0">
        <div
          role="button"
          tabIndex={0}
          onClick={() => handleOpenCalendar()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenCalendar();
            }
          }}
          aria-label="Open WWME DOP Community Calendar"
          className="group relative flex h-full min-h-[156px] min-w-0 cursor-pointer flex-col justify-between gap-3 rounded-2xl border-2 border-[#00A3AD]/65 bg-white p-4 text-left shadow-xs transition-all duration-150 hover:border-[#00A3AD] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A3AD] sm:p-5"
        >
          <span
            aria-hidden="true"
            className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#00A3AD]/12 text-[#007a82] transition-colors group-hover:bg-[#00A3AD] group-hover:text-white"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </span>

          <div className="space-y-1 pr-10">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#007a82]">
              <CalendarDays className="h-3.5 w-3.5 shrink-0" />
              <span>Minimalist Calendar</span>
            </p>
            <h2 className="font-heading text-base font-medium lowercase text-[#53565A] sm:text-lg">
              upcoming wwme dop events
            </h2>
          </div>

          {previewCalendarEvents.length === 0 ? (
            <p className="text-xs font-montserrat-light text-[#53565A]/75">
              Tap to explore Weekends, Pre-Salubong Enrichments, and Deeper Weekends.
            </p>
          ) : (
            <ul className="space-y-2">
              {previewCalendarEvents.map((ev) => (
                <li
                  key={ev.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenCalendar(ev.id);
                  }}
                  className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-gray-100 bg-[#FAFAF8] px-3 py-2 transition-colors hover:border-[#00A3AD]/45 hover:bg-white"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-[#53565A]">
                      {ev.title}
                    </p>
                    <p className="truncate text-[11px] font-montserrat-light text-[#53565A]/75 tabular-nums">
                      {formatReadableDate(ev.dateStr)} · {ev.venueName}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#00A3AD]" />
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center justify-between border-t border-gray-100 pt-2.5 text-xs">
            <span className="font-montserrat-light text-[#53565A]/75 tabular-nums">
              {upcomingCalendarEvents.length} upcoming{' '}
              {upcomingCalendarEvents.length === 1 ? 'event' : 'events'}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#007a82]">
              <span>Open month calendar</span>
              <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </div>

      {/* Our Shared History (opens Past Weekends Directory inside a clean modal) */}
      <div className="min-w-0">
        <AdaptiveWidgetCard
          mode="always-widget"
          title="our shared history"
          category="Past Weekends Archive"
          subtitle="Revisit WWME Diocese of Parañaque Original Weekends, presenting teams, and class memories."
          icon={<History className="h-5 w-5" />}
          iconContainerClass="bg-[#CB333B]/10 text-[#CB333B]"
          accent="red"
          metrics={[
            {
              value: completedWeekendsCount,
              label: 'Archived Weekends',
              tone: 'red',
            },
          ]}
          modalMaxWidthClass="sm:max-w-4xl"
        >
          <div className="min-w-0">
            <PastWeekendsDirectory
              canEdit={false}
              embedded
              onSelectWeekend={(id) => setDetailWeekendId(id)}
            />
          </div>
        </AdaptiveWidgetCard>
      </div>

      {/* Community Roster (opens /roster) */}
      <div className="min-w-0">
        <Link
          href="/roster"
          className="group relative flex h-full min-h-[156px] min-w-0 flex-col justify-between gap-3 rounded-2xl border-2 border-[#53565A]/45 bg-white p-4 text-left shadow-xs transition-all duration-150 hover:border-[#CB333B] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CB333B] sm:p-5"
        >
          <span
            aria-hidden="true"
            className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#53565A]/10 text-[#53565A] transition-colors group-hover:bg-[#CB333B] group-hover:text-white"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </span>

          <div className="space-y-1 pr-10">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#53565A]/75">
              <Users className="h-3.5 w-3.5 shrink-0 text-[#CB333B]" />
              <span>Diocesan Directory</span>
            </p>
            <h2 className="font-heading text-base font-medium lowercase text-[#53565A] sm:text-lg">
              community roster
            </h2>
            <p className="text-xs font-montserrat-light leading-relaxed text-[#53565A]/80">
              Connect with encountered couples, priests, and religious across the Diocese of
              Parañaque.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-gray-200/80 bg-[#FAFAF8] px-3 py-2">
              <p className="text-lg font-bold leading-tight text-[#53565A] tabular-nums">
                {rosterMetrics.totalMembers}
              </p>
              <p className="text-[11px] text-[#53565A]/75">Community Records</p>
            </div>
            <div className="rounded-xl border border-gray-200/80 bg-[#FAFAF8] px-3 py-2">
              <p className="text-lg font-bold leading-tight text-[#007a82] tabular-nums">
                {rosterMetrics.parishCount}
              </p>
              <p className="text-[11px] text-[#53565A]/75">Parishes Reached</p>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-gray-100 pt-2.5 text-xs">
            <span className="font-montserrat-light text-[#53565A]/75">
              RA 10173 privacy-protected directory
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#CB333B]">
              <span>Open Roster</span>
              <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </Link>
      </div>
    </>
  );

  return (
    <div
      className={cn(
        'min-w-0 overflow-x-clip',
        isLandscapeThreePanel ? '' : 'space-y-2.5 sm:space-y-5'
      )}
    >
      {isLandscapeThreePanel ? (
        /* =================================================================== */
        /* DESKTOP & TABLET LANDSCAPE: STRICT 6×2 BENTO GRID                   */
        /* Left (2×2): Role Encouragement & Journey Panel (Zero Financial)     */
        /* Middle (2×2): Full-height Daily 10/10 DQ Widget (No Vocation Toggle)*/
        /* Right (2×1 + 2×1): Upcoming Weekend Snapshot + Sustain 3×2          */
        /* =================================================================== */
        <BentoThreePanelShell
          screenMode={screenMode}
          ariaLabel="Member Portal 6x2 Bento Workspace"
          banner={
            <OriginalWeekendBanner
              originalWeekend={originalWeekend}
              profile={myProfile}
              roleLabel={resolvedBannerRoleLabel}
              variant="zet-desktop-merged"
              summaryStats={nonBoardBannerStats}
              onOpenWeekendDetail={(id) => setDetailWeekendId(id)}
            />
          }
          leftPanel={
            <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden [&>*]:h-full [&>*]:min-h-0">
              <MemberEncouragementWidget
                key={`${myProfile?.id ?? 'none'}-${activeRole}-${String(
                  myProfile?.hasWrittenTalks ?? 'auto'
                )}`}
                context={memberContext}
                profile={myProfile}
                inlineAlways
                compactPadding={isTabletLandscape}
              />
            </div>
          }
          middlePanel={
            <DailyDialogueGeneratorCard
              myProfile={myProfile}
              compactOnPhone={false}
              borderlessDesktop={false}
            />
          }
          topRightPanel={memberTopRightWeekendSnapshotCard}
          bottomRightPanel={<SustainWeekendCard profile={myProfile} pillarDesktop3x2 />}
          belowGrid={
            <>
              {stewardshipQuickLinks.length > 0 && !forcedTier && (
                <nav
                  aria-label="Stewardship Pillar Quick Links"
                  className="flex flex-wrap items-center gap-2 rounded-2xl border border-gray-200/80 bg-white px-3.5 py-2.5 shadow-2xs"
                >
                  <span className="pr-1 text-[11px] font-montserrat-medium lowercase text-[#CB333B]">
                    stewardship workspace:
                  </span>
                  {stewardshipQuickLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-gray-200 bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#53565A] transition-colors hover:border-[#CB333B]/45 hover:bg-white hover:text-[#CB333B]"
                    >
                      <span>{item.label}</span>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-70" />
                    </Link>
                  ))}
                </nav>
              )}

              <section
                aria-label="Community Calendar, Shared History, and Directory"
                className={cn(
                  'grid min-w-0 grid-cols-3',
                  isTabletLandscape ? 'gap-3' : 'gap-4'
                )}
              >
                {sharedCommunityLowerCards}
              </section>
            </>
          }
        />
      ) : (
        <>
          {/* =================================================================== */}
          {/* PHONE & TABLET PORTRAIT LAYOUT (Preserved Intact)                   */}
          {/* =================================================================== */}
          <OriginalWeekendBanner
            originalWeekend={originalWeekend}
            profile={myProfile}
            roleLabel={resolvedBannerRoleLabel}
            onOpenWeekendDetail={(id) => setDetailWeekendId(id)}
          />

          {stewardshipQuickLinks.length > 0 && !forcedTier && (
            <nav
              aria-label="Stewardship Pillar Quick Links"
              className="flex flex-wrap items-center gap-2 rounded-2xl border border-gray-200/80 bg-white px-3.5 py-2.5 shadow-2xs"
            >
              <span className="pr-1 text-[11px] font-montserrat-medium lowercase text-[#CB333B]">
                stewardship workspace:
              </span>
              {stewardshipQuickLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-gray-200 bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#53565A] transition-colors hover:border-[#CB333B]/45 hover:bg-white hover:text-[#CB333B]"
                >
                  <span>{item.label}</span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-70" />
                </Link>
              ))}
            </nav>
          )}

          <section
            aria-label="Personal Encouragement and Daily Dialogue"
            className="member-hero-grid grid min-w-0 grid-cols-1 gap-2.5 sm:gap-4"
          >
            <div className="min-w-0">
              <MemberEncouragementWidget
                key={`${myProfile?.id ?? 'none'}-${activeRole}-${String(
                  myProfile?.hasWrittenTalks ?? 'auto'
                )}`}
                context={memberContext}
                profile={myProfile}
              />
            </div>

            <div className="min-w-0">
              <DailyDialogueGeneratorCard
                myProfile={myProfile}
                compactOnPhone
                borderlessDesktop
              />
            </div>
          </section>

          <section
            aria-label="Community Stewardship and Shared History"
            className="member-below-grid grid min-w-0 grid-cols-1 gap-3.5 sm:gap-4 md:grid-cols-2 lg:gap-5"
          >
            <div className="min-w-0">
              <SustainWeekendCard borderedWidget />
            </div>
            {sharedCommunityLowerCards}
          </section>
        </>
      )}

      {/* Modals (auto-stacked via ModalStacker) */}
      <MemberEventsCalendarModal
        open={calendarModalOpen}
        onClose={() => setCalendarModalOpen(false)}
        events={allCalendarEvents}
        initialEventId={calendarInitialEventId}
      />

      <WeekendDetailModal
        weekendId={detailWeekendId}
        canEdit={false}
        onClose={() => setDetailWeekendId(null)}
      />
    </div>
  );
}
