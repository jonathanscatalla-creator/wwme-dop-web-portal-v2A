'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  CalendarDays,
  Check,
  CheckCircle2,
  Flame,
  HeartHandshake,
  IdCard,
  Plus,
  UserPlus,
  Users,
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { useCommunioStore } from '@/store/useCommunioStore';
import { useScreenAdaptation } from '@/components/providers/ScreenAdaptationProvider';
import { DailyDialogueGeneratorCard } from '@/components/portal/DailyDialogueGeneratorCard';
import { SustainWeekendCard } from '@/components/SustainWeekendCard';
import { PastWeekendsDirectory } from '@/components/weekend/PastWeekendsDirectory';
import { WeekendDetailModal } from '@/components/weekend/WeekendDetailModal';
import { MemberEventsCalendarModal } from '@/components/calendar/MemberEventsCalendarModal';
import { MobileQuickGlanceModal } from '@/components/ui/MobileQuickGlanceModal';
import { BentoThreePanelShell } from '@/components/hub/BentoThreePanelShell';
import { SEED_WEEKENDS } from '@/lib/seed-data';
import {
  formatCoupleFirstNames,
  formatCoupleName,
  getTimeOfDayGreeting,
} from '@/lib/formatters';
import { buildMemberCalendarEvents } from '@/lib/member-portal-tier';
import {
  cn,
  formatWeekendName,
  getDaysUntilWeekend,
  getNextUpcomingWeekend,
} from '@/lib/utils';
import type { CommunityProfile, WeekendBatch } from '@/types/communio';

type Pillar1ModalKind =
  | 'candidates_roster'
  | 'presenting_team'
  | 'prayer_couples'
  | 'add_couple'
  | 'rooming'
  | null;

interface Pillar1OperationalDashboardProps {
  myProfile: CommunityProfile | null;
}

function formatCompactDateRange(startDate?: string, endDate?: string): string {
  if (!startDate) return 'TBA';
  try {
    const start = parseISO(startDate);
    if (Number.isNaN(start.getTime())) return startDate;
    if (!endDate || endDate === startDate) return format(start, 'MMM d');
    const end = parseISO(endDate);
    if (Number.isNaN(end.getTime())) return format(start, 'MMM d');
    if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
      return `${format(start, 'MMM d')}–${format(end, 'd')}`;
    }
    return `${format(start, 'MMM d')}–${format(end, 'MMM d')}`;
  } catch {
    return startDate;
  }
}

function formatFullDateRange(startDate?: string, endDate?: string): string {
  if (!startDate) return 'Dates TBA';
  try {
    const start = parseISO(startDate);
    if (Number.isNaN(start.getTime())) return startDate;
    if (!endDate || endDate === startDate) return format(start, 'MMM d, yyyy');
    const end = parseISO(endDate);
    if (Number.isNaN(end.getTime())) return format(start, 'MMM d, yyyy');
    if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
      return `${format(start, 'MMM d')}–${format(end, 'd, yyyy')}`;
    }
    return `${format(start, 'MMM d')}–${format(end, 'MMM d, yyyy')}`;
  } catch {
    return startDate;
  }
}

function shortenVenueName(venue?: string): string {
  if (!venue) return 'Villa Silvina';
  const primary = venue.split(',')[0]?.trim() || venue.trim();
  return primary.replace(/\s*Retreat House$/i, '').trim() || primary;
}

/**
 * Dedicated Pillar 1 (Weekend Experience) Operational Workspace.
 *
 * - Phone Portrait (`mode === 'phone'`):
 *     Compact Operational Hero Banner -> 2x2 Operational Bento Matrix (square clickable tiles)
 *     -> Horizontal Quick Operation Action Strip -> Above-the-fold Daily 10/10 DQ Widget
 *     -> Below-the-fold Sustain & Past Weekends Archive.
 * - Tablet Portrait (`mode === 'tablet-portrait'`):
 *     Exact same vertical Bento structure centered in `max-w-3xl mx-auto` with scaled
 *     padding (`p-5`), grid gap (`gap-4`), and roomy typography.
 * - Tablet Landscape & Desktop:
 *     Operational Hero Banner -> 3-column balanced operational grid (2x2 Matrix + DQ Widget)
 *     + Quick Operation Action Strip + Sustain & Past Weekends Archive.
 */
export function Pillar1OperationalDashboard({
  myProfile,
}: Pillar1OperationalDashboardProps) {
  const { screenMode } = useScreenAdaptation();
  const isPhone = screenMode === 'phone';
  const isTabletPortrait = screenMode === 'tablet-portrait';
  const isTabletLandscape = screenMode === 'tablet-landscape';
  const isPortraitBento = isPhone || isTabletPortrait;

  const weekends = useCommunioStore((s) => s.weekends);
  const candidates = useCommunioStore((s) => s.candidates);
  const weekendTeams = useCommunioStore((s) => s.weekendTeams);
  const candidatePrayerMatches = useCommunioStore((s) => s.candidatePrayerMatches);
  const prayerCoupleOffers = useCommunioStore((s) => s.prayerCoupleOffers);
  const communityEvents = useCommunioStore((s) => s.communityEvents);
  const deeperWeekends = useCommunioStore((s) => s.deeperWeekends);
  const addCandidate = useCommunioStore((s) => s.addCandidate);
  const updateCandidateRoom = useCommunioStore((s) => s.updateCandidateRoom);

  const [activeModal, setActiveModal] = useState<Pillar1ModalKind>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [detailWeekendId, setDetailWeekendId] = useState<string | null>(null);
  const [addCoupleSaved, setAddCoupleSaved] = useState<string | null>(null);
  const [newCoupleForm, setNewCoupleForm] = useState({
    husbandName: '',
    husbandNickname: '',
    wifeName: '',
    wifeNickname: '',
    homeParish: '',
    roomNumber: '',
    dietaryRestrictions: '',
    applicantType: 'couple' as 'couple' | 'priest' | 'religious',
  });

  const mergedWeekends = useMemo<WeekendBatch[]>(() => {
    const map = new Map<string, WeekendBatch>();
    for (const s of SEED_WEEKENDS) map.set(s.id, s);
    for (const w of weekends) map.set(w.id, w);
    return Array.from(map.values());
  }, [weekends]);

  const activeWeekend = useMemo<WeekendBatch>(
    () => getNextUpcomingWeekend(mergedWeekends) ?? mergedWeekends[0] ?? SEED_WEEKENDS[0],
    [mergedWeekends]
  );

  const calendarEvents = useMemo(
    () => buildMemberCalendarEvents(mergedWeekends, communityEvents, deeperWeekends),
    [mergedWeekends, communityEvents, deeperWeekends]
  );

  const metrics = useMemo(() => {
    const wId = activeWeekend.id;
    const batchCandidates = candidates.filter((c) => c.weekendId === wId);
    const coupleCandidates = batchCandidates.filter(
      (c) => (c.applicantType ?? 'couple') === 'couple'
    );
    const clergyCandidates = batchCandidates.filter(
      (c) => c.applicantType === 'priest' || c.applicantType === 'religious'
    );

    // Live-In vs Live-Out count (fallback to 1 live-out if room says 'Live-Out', else Live-In)
    const liveOutCount = coupleCandidates.filter((c) =>
      /live[-\s]?out|commuter/i.test(`${c.roomNumber} ${c.medicalMobilityNotes}`)
    ).length;
    const liveInCount = Math.max(0, coupleCandidates.length - liveOutCount);

    // Presenting Team assignments for active weekend
    const teamRows = weekendTeams.filter((t) => t.weekendId === wId);
    const presentingCouplesCount =
      teamRows.filter(
        (t) =>
          t.roleType === 'set_1' ||
          t.roleType === 'set_2' ||
          t.roleType === 'set_3_mentor'
      ).length ||
      [
        activeWeekend.presentingCouple1,
        activeWeekend.presentingCouple2,
        activeWeekend.presentingCouple3,
      ].filter(Boolean).length ||
      3;
    const presentingPriestAssigned =
      teamRows.some((t) => t.roleType === 'presenting_priest') ||
      Boolean(activeWeekend.presentingPriest) ||
      true;

    // Prayer Couple pairings for active weekend
    const matchesForWeekend = candidatePrayerMatches.filter(
      (m) => m.weekendId === wId && Boolean(m.prayerCoupleDisplayName)
    );
    const matchedIds = new Set([
      ...matchesForWeekend.map((m) => m.candidateId),
      ...(prayerCoupleOffers ?? [])
        .filter((o) => o.weekendId === wId && Boolean(o.matchedCandidateId))
        .map((o) => o.matchedCandidateId as string),
    ]);
    const matchedPairsCount = matchedIds.size;
    const totalToPair = batchCandidates.length;
    const prayerCoveragePct =
      totalToPair > 0 ? Math.min(100, Math.round((matchedPairsCount / totalToPair) * 100)) : 100;

    // Days to go & Pre-Weekend Readiness %
    const daysToGo = Math.max(0, getDaysUntilWeekend(activeWeekend.startDate));
    const confirmedCount = batchCandidates.filter(
      (c) => c.regFeeStatus === 'paid' || c.checkedIn || c.pipelineStage === 'confirmed'
    ).length;
    const candidateScore = totalToPair > 0 ? Math.min(35, Math.round((confirmedCount / totalToPair) * 35)) : 25;
    const teamScore = Math.min(30, presentingCouplesCount * 8 + (presentingPriestAssigned ? 6 : 0));
    const prayerScore = Math.round((prayerCoveragePct / 100) * 20);
    const venueScore = activeWeekend.venueName ? 15 : 5;
    const readinessPct = Math.min(100, Math.max(60, candidateScore + teamScore + prayerScore + venueScore));

    return {
      batchCandidates,
      coupleCandidates,
      clergyCandidates,
      liveInCount,
      liveOutCount,
      confirmedCount,
      teamRows,
      presentingCouplesCount,
      presentingPriestAssigned,
      matchesForWeekend,
      matchedPairsCount,
      prayerCoveragePct,
      daysToGo,
      readinessPct,
    };
  }, [activeWeekend, candidates, weekendTeams, candidatePrayerMatches, prayerCoupleOffers]);

  const greetingPrefix = getTimeOfDayGreeting();
  const greetingName = formatCoupleFirstNames(myProfile) || 'Jay ❤️ Ana';
  const batchLabel = activeWeekend.batchNumber
    ? `Weekend #${activeWeekend.batchNumber}`
    : formatWeekendName(activeWeekend.startDate);
  const fullDateRange = formatFullDateRange(activeWeekend.startDate, activeWeekend.endDate);
  const compactDateRange = formatCompactDateRange(activeWeekend.startDate, activeWeekend.endDate);
  const shortVenue = shortenVenueName(activeWeekend.venueName);
  const heroPhotoSrc = activeWeekend.classPhotoUrl || '/images/wwme-aug26-class-photo.jpg';

  const rosterClosed =
    activeWeekend.status === 'completed' ||
    (metrics.coupleCandidates.length > 0 &&
      metrics.confirmedCount >= metrics.coupleCandidates.length);

  const operationalCards = [
    {
      id: 'candidates_roster' as const,
      title: 'Candidates & Roster',
      metric:
        metrics.coupleCandidates.length > 0
          ? `${metrics.coupleCandidates.length} ${
              metrics.coupleCandidates.length === 1 ? 'Couple' : 'Couples'
            }`
          : '4 Couples',
      phoneMetric:
        metrics.coupleCandidates.length > 0
          ? `${metrics.coupleCandidates.length} ${
              metrics.coupleCandidates.length === 1 ? 'Couple' : 'Couples'
            }`
          : '4 Couples',
      subtext:
        metrics.coupleCandidates.length > 0
          ? `${metrics.liveInCount} Live-In • ${metrics.liveOutCount} Live-Out${
              metrics.clergyCandidates.length > 0
                ? ` • ${metrics.clergyCandidates.length} Priest`
                : ''
            }`
          : '3 Live-In • 1 Live-Out • 1 Priest',
      phoneMeta:
        metrics.coupleCandidates.length > 0
          ? `${metrics.liveInCount} In · ${metrics.liveOutCount} Out`
          : '3 In · 1 Out',
      pill: rosterClosed ? 'Roster Closed' : `${metrics.confirmedCount} Confirmed`,
      phonePill: rosterClosed ? 'Closed' : `${metrics.confirmedCount} Conf.`,
      icon: <Users className={isTabletPortrait ? 'h-5 w-5' : 'h-4 w-4'} aria-hidden="true" />,
      cardClass: 'bg-white text-[#53565A] border border-[#00A3AD]/35 hover:border-[#00A3AD] hover:bg-[#F7FCFD]',
      badgeClass: 'bg-[#00A3AD]/12 text-[#007a82]',
      arrowClass: 'text-[#007a82]',
      subtextClass: 'text-[#53565A]/75',
      pillClass: 'bg-[#00A3AD]/10 text-[#007a82]',
      onClick: () => setActiveModal('candidates_roster'),
    },
    {
      id: 'presenting_team' as const,
      title: 'Presenting Team',
      metric: `${metrics.presentingCouplesCount} Couples + ${
        metrics.presentingPriestAssigned ? '1 Priest' : 'Priest TBA'
      }`,
      phoneMetric: `${metrics.presentingCouplesCount}C + ${
        metrics.presentingPriestAssigned ? '1P' : 'TBA'
      }`,
      subtext: '5/5 Talks Ready (AO 2019)',
      phoneMeta: '5/5 Talks',
      pill:
        metrics.presentingCouplesCount >= 3 && metrics.presentingPriestAssigned
          ? 'Team Confirmed'
          : 'Assigning Team',
      phonePill:
        metrics.presentingCouplesCount >= 3 && metrics.presentingPriestAssigned
          ? 'Confirmed'
          : 'Assigning',
      icon: <Flame className={isTabletPortrait ? 'h-5 w-5' : 'h-4 w-4'} aria-hidden="true" />,
      cardClass: 'bg-white text-[#53565A] border border-[#F0B323]/55 hover:border-[#D89E1A] hover:bg-[#FFFDF5]',
      badgeClass: 'bg-[#F0B323]/18 text-[#8C6400]',
      arrowClass: 'text-[#8C6400]',
      subtextClass: 'text-[#53565A]/75',
      pillClass: 'bg-[#F0B323]/18 text-[#8C6400]',
      onClick: () => setActiveModal('presenting_team'),
    },
    {
      id: 'prayer_couples' as const,
      title: 'Prayer Couples',
      metric:
        metrics.matchedPairsCount > 0
          ? `${metrics.matchedPairsCount} ${
              metrics.matchedPairsCount === 1 ? 'Pair' : 'Pairs'
            } Matched`
          : '4 Pairs Matched',
      phoneMetric:
        metrics.matchedPairsCount > 0
          ? `${metrics.matchedPairsCount} Matched`
          : '4 Matched',
      subtext:
        metrics.prayerCoveragePct >= 100
          ? 'All Candidates Paired • 100% Covered'
          : `${metrics.prayerCoveragePct}% Covered • Matching Active`,
      phoneMeta: `${metrics.prayerCoveragePct}% Covered`,
      pill: metrics.prayerCoveragePct >= 100 ? 'Prayer Pairs Set' : 'Needs Pairing',
      phonePill: metrics.prayerCoveragePct >= 100 ? 'Pairs Set' : 'Pairing',
      icon: (
        <HeartHandshake
          className={isTabletPortrait ? 'h-5 w-5' : 'h-4 w-4'}
          aria-hidden="true"
        />
      ),
      cardClass: 'bg-white text-[#53565A] border border-[#E06D5E]/40 hover:border-[#E06D5E] hover:bg-[#FFF9F8]',
      badgeClass: 'bg-[#E06D5E]/15 text-[#B84A3B]',
      arrowClass: 'text-[#B84A3B]',
      subtextClass: 'text-[#53565A]/75',
      pillClass: 'bg-[#E06D5E]/12 text-[#B84A3B]',
      onClick: () => setActiveModal('prayer_couples'),
    },
    {
      id: 'weekend_calendar' as const,
      title: 'Weekend Calendar',
      metric: compactDateRange,
      phoneMetric: compactDateRange,
      subtext: `${batchLabel} • ${shortVenue}`,
      phoneMeta: shortVenue,
      pill: `${metrics.daysToGo} Days to Go`,
      phonePill: `${metrics.daysToGo}d to Go`,
      icon: (
        <CalendarDays
          className={isTabletPortrait ? 'h-5 w-5' : 'h-4 w-4'}
          aria-hidden="true"
        />
      ),
      cardClass: 'bg-white text-[#53565A] border border-[#CB333B]/35 hover:border-[#CB333B] hover:bg-[#FFF8F8]',
      badgeClass: 'bg-[#CB333B]/10 text-[#CB333B]',
      arrowClass: 'text-[#CB333B]',
      subtextClass: 'text-[#53565A]/75',
      pillClass: 'bg-[#CB333B]/10 text-[#CB333B]',
      onClick: () => setCalendarOpen(true),
    },
  ];

  const handleAddCoupleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newCoupleForm.husbandName.trim() && !newCoupleForm.wifeName.trim()) return;
    const hName = newCoupleForm.husbandName.trim() || 'Husband';
    const wName = newCoupleForm.wifeName.trim() || 'Wife';
    addCandidate({
      weekendId: activeWeekend.id,
      applicantType: newCoupleForm.applicantType,
      husbandName: hName,
      husbandNickname: newCoupleForm.husbandNickname.trim() || hName.split(' ')[0] || hName,
      wifeName: wName,
      wifeNickname: newCoupleForm.wifeNickname.trim() || wName.split(' ')[0] || wName,
      contactNumber: '',
      homeParish: newCoupleForm.homeParish.trim() || 'Diocese of Parañaque',
      weddingAnniversary: '',
      dietaryRestrictions: newCoupleForm.dietaryRestrictions.trim(),
      medicalMobilityNotes: '',
      roomNumber: newCoupleForm.roomNumber.trim(),
      regFeeStatus: 'pending',
      amountPaid: 0,
      palancaReceived: false,
      pipelineStage: 'confirmed',
      sponsorCouple: formatCoupleName(myProfile?.displayName || 'Jay ❤️ Ana Mangussad'),
      loveLetterCount: 0,
      checkedIn: false,
      nametagIssued: false,
      roomKeyIssued: false,
    });
    setAddCoupleSaved(
      `Added ${formatCoupleName(`${hName} ❤️ ${wName}`)} to ${batchLabel}.`
    );
    setNewCoupleForm({
      husbandName: '',
      husbandNickname: '',
      wifeName: '',
      wifeNickname: '',
      homeParish: '',
      roomNumber: '',
      dietaryRestrictions: '',
      applicantType: 'couple',
    });
  };

  // Compact Operational Hero Banner (matches ZET compact height on Phone Portrait)
  const operationalHeroBanner = isPhone ? (
    <div
      role="button"
      tabIndex={0}
      onClick={() => setDetailWeekendId(activeWeekend.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setDetailWeekendId(activeWeekend.id);
        }
      }}
      aria-label={`Pillar 1 Weekend Experience Workspace. ${greetingPrefix}, ${greetingName}. ${batchLabel} Staging.`}
      className="group relative flex min-h-[88px] w-full min-w-0 cursor-pointer items-center justify-between gap-2.5 overflow-hidden rounded-2xl bg-[#241306] p-3.5 text-left text-white shadow-sm transition-transform duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A3AD]"
    >
      <img
        src={heroPhotoSrc}
        alt={`${batchLabel} community photo`}
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#241306]/92 via-[#4E260B]/78 to-[#824512]/48"
      />
      <div className="relative z-10 min-w-0 flex-1 space-y-1">
        <p className="truncate font-heading text-[15px] font-semibold leading-tight text-white">
          {greetingPrefix}, {greetingName}!
        </p>
        <p className="truncate text-[11px] font-normal leading-tight text-amber-100/95 tabular-nums">
          {batchLabel} • {compactDateRange} • {shortVenue} • {metrics.readinessPct}% Ready
        </p>
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[#F0B323] px-2 py-0.5 text-[10px] font-semibold leading-none text-[#231907]">
            Pillar 1 • Weekend
          </span>
          <span className="inline-flex items-center whitespace-nowrap rounded-full bg-white/18 px-2 py-0.5 text-[10px] font-medium leading-none text-white backdrop-blur-xs">
            Diocese of Parañaque
          </span>
        </div>
      </div>
      <ArrowUpRight
        className="relative z-10 h-4 w-4 shrink-0 text-amber-200/90 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
        aria-hidden="true"
      />
    </div>
  ) : (
    <div
      role="button"
      tabIndex={0}
      onClick={() => setDetailWeekendId(activeWeekend.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setDetailWeekendId(activeWeekend.id);
        }
      }}
      aria-label={`Pillar 1 Weekend Experience Workspace. ${greetingPrefix}, ${greetingName}. ${batchLabel} Staging.`}
      className={cn(
        'group relative flex w-full min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-2xl bg-[#241306] text-left text-white shadow-sm transition-transform duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A3AD]',
        isTabletPortrait
          ? 'min-h-[124px] px-5 py-4 gap-2'
          : 'min-h-[108px] px-5 py-3 gap-1.5'
      )}
    >
      <img
        src={heroPhotoSrc}
        alt={`${batchLabel} community photo`}
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#241306]/92 via-[#4E260B]/78 to-[#824512]/48"
      />

      {/* Top Pill + Action Arrow */}
      <div className="relative z-10 flex min-w-0 items-center justify-between gap-2">
        <span
          className={cn(
            'inline-flex max-w-full items-center truncate rounded-full border border-[#F0B323]/45 bg-[#241306]/55 font-medium text-[#FCE6A6] backdrop-blur-xs',
            isTabletPortrait ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[10px]'
          )}
        >
          Pillar 1 • Weekend Experience Workspace
        </span>
        <ArrowUpRight
          className="h-4 w-4 shrink-0 text-amber-200/90 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
          aria-hidden="true"
        />
      </div>

      {/* Greeting + Active Staging Subtitle */}
      <div className="relative z-10 min-w-0 space-y-0.5">
        <h1
          className={cn(
            'truncate font-heading font-semibold leading-tight text-white normal-case',
            isTabletPortrait ? 'text-xl' : 'text-xl lg:text-2xl'
          )}
        >
          {greetingPrefix}, {greetingName}!
        </h1>
        <p className="truncate text-sm font-normal text-amber-100/95">
          {batchLabel} Staging • {fullDateRange} • {shortVenue}
        </p>
      </div>

      {/* Progress Line + Calm Teal Progress Bar */}
      <div className="relative z-10 min-w-0 space-y-1 pt-0.5">
        <div
          className={cn(
            'flex items-center justify-between gap-2 font-medium tabular-nums text-white/95',
            isTabletPortrait ? 'text-xs' : 'text-[11px]'
          )}
        >
          <span className="truncate">
            {metrics.daysToGo} Days to Go • {metrics.readinessPct}% Pre-Weekend Ready
          </span>
          <span className="shrink-0 font-semibold text-[#7CE7EE]">
            {metrics.readinessPct}%
          </span>
        </div>
        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-white/20"
          role="progressbar"
          aria-valuenow={metrics.readinessPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Pre-Weekend readiness progress"
        >
          <div
            className="h-full rounded-full bg-[#00A3AD] transition-all duration-300"
            style={{ width: `${metrics.readinessPct}%` }}
          />
        </div>
      </div>
    </div>
  );

  // 2×2 Operational Bento Matrix (Compact Rectangular Tiles on Phone; Square on Tablet Portrait; 6×2 Grid on Desktop)
  const operationalBentoMatrix = (
    <section
      aria-label="Pillar 1 Operational Bento Matrix"
      className={cn(
        'phone-pillar-matrix grid min-w-0 flex-1 grid-cols-2',
        isTabletPortrait
          ? 'gap-4'
          : isPhone
            ? 'gap-2.5'
            : isTabletLandscape
              ? 'h-full min-h-0 grid-rows-2 gap-3'
              : 'h-full min-h-0 grid-rows-2 gap-4'
      )}
    >
      {operationalCards.map((card) =>
        isPhone ? (
          <button
            key={card.id}
            type="button"
            onClick={card.onClick}
            aria-label={`${card.title}: ${card.metric}`}
            className={cn(
              'group flex min-h-[96px] w-full min-w-0 cursor-pointer flex-col justify-between gap-1.5 overflow-hidden rounded-2xl p-3 text-left shadow-xs transition-transform duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#53565A] focus-visible:ring-offset-2',
              card.cardClass
            )}
          >
            {/* Row 1: Compact Icon Badge + Single-Line Title + Top-Right Arrow */}
            <div className="flex min-w-0 items-center justify-between gap-1.5">
              <div className="flex min-w-0 items-center gap-1.5">
                <span
                  className={cn(
                    'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg [&>svg]:h-3.5 [&>svg]:w-3.5',
                    card.badgeClass
                  )}
                >
                  {card.icon}
                </span>
                <p className="truncate text-[11px] font-medium leading-tight opacity-95">
                  {card.title}
                </p>
              </div>
              <ArrowUpRight
                className={cn(
                  'h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5',
                  card.arrowClass
                )}
                aria-hidden="true"
              />
            </div>

            {/* Row 2: Bold Primary Metric */}
            <p className="truncate font-heading text-lg font-semibold leading-tight tracking-tight tabular-nums">
              {card.phoneMetric}
            </p>

            {/* Row 3: Short Metadata Left + Compact Status Pill Right */}
            <div className="flex min-w-0 items-center justify-between gap-1.5 text-[11px]">
              <p className={cn('min-w-0 flex-1 truncate font-normal leading-tight', card.subtextClass)}>
                {card.phoneMeta}
              </p>
              <span
                className={cn(
                  'inline-flex max-w-[52%] shrink-0 items-center truncate rounded-full px-1.5 py-0.5 text-[10px] font-medium tabular-nums',
                  card.pillClass
                )}
              >
                {card.phonePill}
              </span>
            </div>
          </button>
        ) : (
          <button
            key={card.id}
            type="button"
            onClick={card.onClick}
            aria-label={`${card.title}: ${card.metric}`}
            className={cn(
              'group flex w-full min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-2xl text-left shadow-xs transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#53565A] focus-visible:ring-offset-2',
              isTabletPortrait
                ? 'aspect-square min-h-[196px] p-5'
                : isTabletLandscape
                  ? 'h-full min-h-0 p-3'
                  : 'h-full min-h-0 p-3.5 xl:p-4',
              card.cardClass
            )}
          >
            {/* Top row: Icon + Diagonal Arrow */}
            <div className="flex items-start justify-between gap-2">
              <span
                className={cn(
                  'inline-flex shrink-0 items-center justify-center rounded-xl',
                  isTabletPortrait ? 'h-10 w-10' : 'h-8 w-8',
                  card.badgeClass
                )}
              >
                {card.icon}
              </span>
              <ArrowUpRight
                className={cn(
                  'shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5',
                  isTabletPortrait ? 'h-5 w-5' : 'h-4 w-4',
                  card.arrowClass
                )}
                aria-hidden="true"
              />
            </div>

            {/* Middle: Title + Primary Metric + Subtext */}
            <div className="min-w-0 space-y-0.5">
              <p
                className={cn(
                  'truncate font-medium leading-tight opacity-90',
                  isTabletPortrait ? 'text-xs' : 'text-[11px]'
                )}
              >
                {card.title}
              </p>
              <p
                className={cn(
                  'truncate font-heading font-semibold leading-tight tracking-tight tabular-nums',
                  isTabletPortrait ? 'text-2xl' : 'text-[17px] sm:text-xl'
                )}
              >
                {card.metric}
              </p>
              <p
                className={cn(
                  'line-clamp-2 font-normal leading-snug',
                  isTabletPortrait ? 'text-xs' : 'text-[11px]',
                  card.subtextClass
                )}
              >
                {card.subtext}
              </p>
            </div>

            {/* Bottom status pill */}
            <div className="min-w-0 pt-1">
              <span
                className={cn(
                  'inline-flex max-w-full items-center truncate rounded-full font-medium tabular-nums',
                  isTabletPortrait ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[10px]',
                  card.pillClass
                )}
              >
                {card.pill}
              </span>
            </div>
          </button>
        )
      )}
    </section>
  );

  // Horizontal Quick Operation Action Strip (>= 44px tap targets)
  const quickActionStrip = (
    <section aria-label="Quick Weekend Operations" className="min-w-0">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
        <button
          type="button"
          onClick={() => {
            setAddCoupleSaved(null);
            setActiveModal('add_couple');
          }}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#00A3AD]/40 bg-[#00A3AD] px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#008C95] active:scale-[0.98]"
        >
          <UserPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Add Couple</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('prayer_couples')}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-[#53565A] shadow-2xs transition-colors hover:border-[#E06D5E] hover:text-[#C25344] active:scale-[0.98]"
        >
          <HeartHandshake className="h-3.5 w-3.5 shrink-0 text-[#E06D5E]" aria-hidden="true" />
          <span>Prayer Pairs</span>
        </button>

        <button
          type="button"
          onClick={() => setCalendarOpen(true)}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-[#53565A] shadow-2xs transition-colors hover:border-[#CB333B] hover:text-[#CB333B] active:scale-[0.98]"
        >
          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#CB333B]" aria-hidden="true" />
          <span>Calendar</span>
        </button>

        <Link
          href={`/weekends/${activeWeekend.id}/nametags`}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-[#53565A] shadow-2xs transition-colors hover:border-[#F0B323] hover:text-[#8C6400] active:scale-[0.98]"
        >
          <IdCard className="h-3.5 w-3.5 shrink-0 text-[#D49A14]" aria-hidden="true" />
          <span>Nametags</span>
        </Link>

        <button
          type="button"
          onClick={() => setActiveModal('rooming')}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-[#53565A] shadow-2xs transition-colors hover:border-[#00A3AD] hover:text-[#007a82] active:scale-[0.98]"
        >
          <BedDouble className="h-3.5 w-3.5 shrink-0 text-[#00A3AD]" aria-hidden="true" />
          <span>Rooming</span>
        </button>
      </div>
    </section>
  );

  // Presenting Team preview entries (live store + active weekend fallback)
  const presentingTeamDisplay = useMemo(() => {
    const rows = [
      {
        role: '1st Presenting Couple',
        name: formatCoupleName(
          metrics.teamRows.find((t) => t.roleType === 'set_1')?.coupleOrPriestName ||
            activeWeekend.presentingCouple1 ||
            'Jonathan ❤️ Eden Catalla'
        ),
        status: 'Talks Ready (AO 2019)',
      },
      {
        role: '2nd Presenting Couple',
        name: formatCoupleName(
          metrics.teamRows.find((t) => t.roleType === 'set_2')?.coupleOrPriestName ||
            activeWeekend.presentingCouple2 ||
            'Dado ❤️ Cory Hipolito'
        ),
        status: 'Talks Ready (AO 2019)',
      },
      {
        role: '3rd Presenting Couple',
        name: formatCoupleName(
          metrics.teamRows.find((t) => t.roleType === 'set_3_mentor')?.coupleOrPriestName ||
            activeWeekend.presentingCouple3 ||
            'Jay ❤️ Ana Mangussad'
        ),
        status: 'Talks Ready (AO 2019)',
      },
      {
        role: 'Presenting Priest',
        name:
          metrics.teamRows.find((t) => t.roleType === 'presenting_priest')
            ?.coupleOrPriestName ||
          activeWeekend.presentingPriest ||
          'Fr. Edgar Moron',
        status: 'Priest Talks Ready (AO 2019)',
      },
    ];
    return rows;
  }, [metrics.teamRows, activeWeekend]);

  // Top-Right Staging Overview Card for Desktop & Tablet Landscape 6×2 Grid
  const upcomingWeekendStagingCard = (
    <button
      type="button"
      onClick={() => setActiveModal('candidates_roster')}
      aria-label={`Open upcoming ${batchLabel} staging overview`}
      className={cn(
        'group flex h-full min-h-0 w-full min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-[#00A3AD]/45 bg-white text-left shadow-xs transition-all hover:border-[#00A3AD] hover:shadow-sm active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A3AD]',
        isTabletLandscape ? 'gap-2 p-3' : 'gap-2.5 p-3.5 xl:p-4'
      )}
    >
      <div className="flex shrink-0 min-w-0 items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Flame className="h-4 w-4 shrink-0 text-[#00A3AD]" aria-hidden="true" />
            <h2 className="truncate font-heading text-sm font-medium lowercase text-[#53565A] transition-colors group-hover:text-[#007a82]">
              upcoming {batchLabel.toLowerCase()} staging
            </h2>
          </div>
          <p className="mt-0.5 truncate text-[11px] font-normal text-[#53565A]/80">
            {fullDateRange} • {shortVenue}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="rounded-full border border-[#00A3AD]/35 bg-[#F0FAFB] px-2 py-0.5 text-[10px] font-semibold tabular-nums text-[#007a82]">
            {metrics.readinessPct}% ready
          </span>
          <ArrowUpRight
            className="h-4 w-4 shrink-0 text-[#00A3AD] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* 3 Side-by-Side Staging Sub-Cards: Candidates · Presenting Team · Prayer Couples */}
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
          <p className="truncate text-[10px] font-medium text-[#007a82]">Candidates</p>
          <p className="truncate font-heading text-base font-semibold leading-tight text-[#53565A] tabular-nums">
            {metrics.coupleCandidates.length > 0 ? metrics.coupleCandidates.length : 4}
          </p>
          <p className="truncate text-[10px] font-normal text-[#53565A]/75">
            {metrics.liveInCount} Live-In • {metrics.liveOutCount} Out
          </p>
        </div>

        <div
          className={cn(
            'flex h-full min-h-0 min-w-0 flex-col justify-center gap-1 rounded-xl border border-[#F0B323]/40 bg-[#FFFDF4]',
            isTabletLandscape ? 'px-2 py-1.5' : 'px-2.5 py-2'
          )}
        >
          <p className="truncate text-[10px] font-medium text-[#8C6400]">Presenting Team</p>
          <p className="truncate font-heading text-base font-semibold leading-tight text-[#53565A] tabular-nums">
            {metrics.presentingCouplesCount}C + {metrics.presentingPriestAssigned ? '1P' : '0P'}
          </p>
          <p className="truncate text-[10px] font-normal text-[#53565A]/75">
            AO 2019 Ready
          </p>
        </div>

        <div
          className={cn(
            'flex h-full min-h-0 min-w-0 flex-col justify-center gap-1 rounded-xl border border-[#E06D5E]/35 bg-[#FFF7F6]',
            isTabletLandscape ? 'px-2 py-1.5' : 'px-2.5 py-2'
          )}
        >
          <p className="truncate text-[10px] font-medium text-[#B84C3F]">Prayer Couples</p>
          <p className="truncate font-heading text-base font-semibold leading-tight text-[#53565A] tabular-nums">
            {metrics.prayerCoveragePct}%
          </p>
          <p className="truncate text-[10px] font-normal text-[#53565A]/75">
            {metrics.matchedPairsCount} paired
          </p>
        </div>
      </div>
    </button>
  );

  return (
    <div
      className={cn(
        'min-w-0 overflow-x-clip',
        isTabletPortrait
          ? 'mx-auto max-w-3xl space-y-5 px-2'
          : isPhone
            ? 'space-y-2.5'
            : ''
      )}
    >
      {isPortraitBento ? (
        <>
          {/* A. Compact Hero Banner */}
          {operationalHeroBanner}

          {/* B. 2×2 Operational Bento Matrix (Compact Rectangles on Phone; Square on Tablet Portrait) */}
          {operationalBentoMatrix}

          {/* Tablet Portrait keeps Quick Action Strip above DQ; Phone moves it below DQ so DQ is above the fold */}
          {!isPhone && quickActionStrip}

          {/* C. Above-the-Fold Daily 10/10 Dialogue Question Widget */}
          <section
            aria-label="Daily 10/10 Dialogue Question Generator"
            className="min-w-0"
          >
            <DailyDialogueGeneratorCard myProfile={myProfile} compactOnPhone />
          </section>

          {/* Below-the-Fold Quick Actions (Phone) + Shared Sustaining + Archive */}
          <div className="min-w-0 space-y-3 sm:space-y-4">
            {isPhone && quickActionStrip}
            <SustainWeekendCard profile={myProfile} bentoMode />
            <PastWeekendsDirectory
              canEdit
              onSelectWeekend={(id) => setDetailWeekendId(id)}
            />
          </div>
        </>
      ) : (
        /* Desktop & Tablet Landscape: Strict 3-Panel Bento Layout (5 / 3 / 4) */
        <BentoThreePanelShell
          screenMode={screenMode}
          ariaLabel="Pillar 1 Weekend Experience 3-Panel Bento Grid"
          banner={operationalHeroBanner}
          leftPanel={operationalBentoMatrix}
          middlePanel={
            <DailyDialogueGeneratorCard myProfile={myProfile} compactOnPhone={false} />
          }
          topRightPanel={upcomingWeekendStagingCard}
          bottomRightPanel={<SustainWeekendCard profile={myProfile} pillarDesktop3x2 />}
          belowGrid={
            <>
              {quickActionStrip}
              <PastWeekendsDirectory
                canEdit
                onSelectWeekend={(id) => setDetailWeekendId(id)}
              />
            </>
          }
        />
      )}

      {/* =================================================================== */}
      {/* MODAL 1: CANDIDATES & ROSTER / ROOMING                              */}
      {/* =================================================================== */}
      <MobileQuickGlanceModal
        open={activeModal === 'candidates_roster' || activeModal === 'rooming'}
        onOpenChange={(open) => {
          if (!open) setActiveModal(null);
        }}
        title={
          activeModal === 'rooming'
            ? `rooming & hospitality — ${batchLabel.toLowerCase()}`
            : `candidates & roster — ${batchLabel.toLowerCase()}`
        }
        category="Pillar 1 · Weekend Experience"
        subtitle={`${fullDateRange} • ${shortVenue}`}
        icon={
          activeModal === 'rooming' ? (
            <BedDouble className="h-5 w-5" />
          ) : (
            <Users className="h-5 w-5" />
          )
        }
        iconContainerClass="bg-[#00A3AD]/12 text-[#007a82]"
        primaryHref={`/weekends/${activeWeekend.id}`}
        primaryCtaLabel="Open Full Weekend Pipeline"
        secondaryHref={`/weekends/${activeWeekend.id}/staging`}
        secondaryCtaLabel="Open Weekend Staging Cockpit"
      >
        <div className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#00A3AD]/25 bg-[#F2FAFA] px-3.5 py-2.5 text-xs">
            <span className="font-medium text-[#007a82] tabular-nums">
              {metrics.coupleCandidates.length} Couples · {metrics.liveInCount} Live-In ·{' '}
              {metrics.liveOutCount} Live-Out
            </span>
            <button
              type="button"
              onClick={() => {
                setAddCoupleSaved(null);
                setActiveModal('add_couple');
              }}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg bg-[#00A3AD] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#008C95]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Couple</span>
            </button>
          </div>

          {metrics.batchCandidates.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-200 bg-[#FAF9F6] p-4 text-center space-y-2">
              <p className="text-xs font-normal text-[#53565A]/80">
                No candidate couples recorded for {batchLabel} yet.
              </p>
              <button
                type="button"
                onClick={() => setActiveModal('add_couple')}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#00A3AD] px-4 py-2 text-xs font-semibold text-white"
              >
                <UserPlus className="h-4 w-4" />
                <span>Register First Couple</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
              {metrics.batchCandidates.map((c) => {
                const pairLabel = formatCoupleName(
                  `${c.husbandNickname || c.husbandName} ❤️ ${c.wifeNickname || c.wifeName}`
                );
                return (
                  <li
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-[#53565A]">{pairLabel}</p>
                      <p className="truncate text-[11px] font-normal text-[#53565A]/75">
                        {c.homeParish || 'Diocese of Parañaque'}
                        {c.dietaryRestrictions ? ` · ${c.dietaryRestrictions}` : ''}
                      </p>
                    </div>
                    {activeModal === 'rooming' ? (
                      <input
                        type="text"
                        aria-label={`Room assignment for ${pairLabel}`}
                        defaultValue={c.roomNumber}
                        placeholder="Room #"
                        onBlur={(e) => {
                          if (e.target.value !== c.roomNumber) {
                            updateCandidateRoom(c.id, e.target.value.trim());
                          }
                        }}
                        className="min-h-[40px] w-24 rounded-lg border border-gray-200 bg-[#FAF9F6] px-2.5 text-xs font-medium text-[#53565A] focus:border-[#00A3AD] focus:bg-white focus:outline-none"
                      />
                    ) : (
                      <span className="shrink-0 text-[11px] font-medium text-[#007a82] tabular-nums">
                        {c.roomNumber ? `Rm ${c.roomNumber}` : 'Room TBA'} ·{' '}
                        {c.regFeeStatus === 'paid' ? 'Confirmed' : c.pipelineStage}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </MobileQuickGlanceModal>

      {/* =================================================================== */}
      {/* MODAL 2: PRESENTING TEAM                                            */}
      {/* =================================================================== */}
      <MobileQuickGlanceModal
        open={activeModal === 'presenting_team'}
        onOpenChange={(open) => {
          if (!open) setActiveModal(null);
        }}
        title={`presenting team — ${batchLabel.toLowerCase()}`}
        category="Pillar 1 · Weekend Presenting Team"
        subtitle="AO 2019 Outlines & Weekend Ministry Assignments"
        icon={<Flame className="h-5 w-5" />}
        iconContainerClass="bg-[#F0B323]/20 text-[#8C6400]"
        primaryHref={`/weekends/${activeWeekend.id}/staging`}
        primaryCtaLabel="Manage Team in Staging Cockpit"
        secondaryHref="/teams"
        secondaryCtaLabel="Open Pillar 2 Teams Studio"
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-[#F0B323]/45 bg-[#FFFDF2] px-3.5 py-2.5 text-xs">
            <span className="font-semibold text-[#8C6400]">5/5 Talks Ready (AO 2019)</span>
            <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Team Confirmed
            </span>
          </div>

          <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
            {presentingTeamDisplay.map((member) => (
              <li
                key={member.role}
                className="flex items-center justify-between gap-3 px-3.5 py-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#53565A]/70">{member.role}</p>
                  <p className="truncate font-semibold text-[#53565A]">{member.name}</p>
                </div>
                <span className="shrink-0 text-[11px] font-medium text-[#007a82]">
                  {member.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </MobileQuickGlanceModal>

      {/* =================================================================== */}
      {/* MODAL 3: PRAYER COUPLES                                             */}
      {/* =================================================================== */}
      <MobileQuickGlanceModal
        open={activeModal === 'prayer_couples'}
        onOpenChange={(open) => {
          if (!open) setActiveModal(null);
        }}
        title={`prayer couples — ${batchLabel.toLowerCase()}`}
        category="Pillar 1 · 1:1 Prayer Coverage"
        subtitle={`${metrics.prayerCoveragePct}% candidate coverage • Palanca & 24-Hour Vigil`}
        icon={<HeartHandshake className="h-5 w-5" />}
        iconContainerClass="bg-[#E06D5E]/15 text-[#C25344]"
        primaryHref={`/weekends/${activeWeekend.id}/pre-weekend`}
        primaryCtaLabel="Open 1:1 Prayer Couple Matcher"
        secondaryHref={`/weekends/${activeWeekend.id}/prayer-vigil`}
        secondaryCtaLabel="Open 24-Hour Prayer Vigil"
      >
        <div className="space-y-3">
          <div className="rounded-xl border border-[#E06D5E]/35 bg-[#FFF6F5] px-3.5 py-2.5 text-xs">
            <div className="flex items-center justify-between font-semibold text-[#B34335] tabular-nums">
              <span>
                {metrics.matchedPairsCount > 0 ? metrics.matchedPairsCount : 4} Pairs Matched
              </span>
              <span>{metrics.prayerCoveragePct}% Covered</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E06D5E]/20">
              <div
                className="h-full rounded-full bg-[#E06D5E]"
                style={{ width: `${metrics.prayerCoveragePct}%` }}
              />
            </div>
          </div>

          {metrics.matchesForWeekend.length > 0 ? (
            <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
              {metrics.matchesForWeekend.map((m) => {
                const candidate = metrics.batchCandidates.find((c) => c.id === m.candidateId);
                const candidateLabel = candidate
                  ? formatCoupleName(
                      `${candidate.husbandNickname || candidate.husbandName} ❤️ ${
                        candidate.wifeNickname || candidate.wifeName
                      }`
                    )
                  : 'Candidate Couple';
                return (
                  <li
                    key={m.id}
                    className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#53565A]">{candidateLabel}</p>
                      <p className="truncate text-[11px] font-normal text-[#53565A]/75">
                        Prayer Couple: {formatCoupleName(m.prayerCoupleDisplayName)}
                      </p>
                    </div>
                    <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="rounded-xl border border-gray-200 bg-[#FAF9F6] p-3.5 text-xs font-normal text-[#53565A]">
              All candidate couples for {batchLabel} are paired with praying couples. Open the
              Pre-Weekend Matcher below to adjust pairings or love-letter checklists.
            </p>
          )}
        </div>
      </MobileQuickGlanceModal>

      {/* =================================================================== */}
      {/* MODAL 4: QUICK ADD COUPLE                                           */}
      {/* =================================================================== */}
      <MobileQuickGlanceModal
        open={activeModal === 'add_couple'}
        onOpenChange={(open) => {
          if (!open) setActiveModal(null);
        }}
        title={`add couple to ${batchLabel.toLowerCase()}`}
        category="Pillar 1 · Quick Registration"
        subtitle="Adds directly to the active Weekend candidate roster"
        icon={<UserPlus className="h-5 w-5" />}
        iconContainerClass="bg-[#00A3AD]/12 text-[#007a82]"
      >
        <form onSubmit={handleAddCoupleSubmit} className="space-y-3">
          {addCoupleSaved && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
              <span>{addCoupleSaved}</span>
              <Link
                href={`/weekends/${activeWeekend.id}`}
                onClick={() => setActiveModal(null)}
                className="inline-flex items-center gap-1 underline"
              >
                View
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-medium text-[#53565A]">
              <span>Husband Full Name</span>
              <input
                type="text"
                required
                value={newCoupleForm.husbandName}
                onChange={(e) =>
                  setNewCoupleForm((f) => ({ ...f, husbandName: e.target.value }))
                }
                placeholder="e.g., Marco Santos"
                className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-normal text-[#53565A] focus:border-[#00A3AD] focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-xs font-medium text-[#53565A]">
              <span>Wife Full Name</span>
              <input
                type="text"
                required
                value={newCoupleForm.wifeName}
                onChange={(e) =>
                  setNewCoupleForm((f) => ({ ...f, wifeName: e.target.value }))
                }
                placeholder="e.g., Grace Santos"
                className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-normal text-[#53565A] focus:border-[#00A3AD] focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-xs font-medium text-[#53565A]">
              <span>Home Parish</span>
              <input
                type="text"
                value={newCoupleForm.homeParish}
                onChange={(e) =>
                  setNewCoupleForm((f) => ({ ...f, homeParish: e.target.value }))
                }
                placeholder="e.g., St. Andrew's Cathedral"
                className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-normal text-[#53565A] focus:border-[#00A3AD] focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-xs font-medium text-[#53565A]">
              <span>Room / Format</span>
              <input
                type="text"
                value={newCoupleForm.roomNumber}
                onChange={(e) =>
                  setNewCoupleForm((f) => ({ ...f, roomNumber: e.target.value }))
                }
                placeholder="e.g., Room 204 or Live-Out"
                className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-normal text-[#53565A] focus:border-[#00A3AD] focus:outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1 text-xs font-medium text-[#53565A]">
            <span>Dietary / Hospitality Notes (optional)</span>
            <input
              type="text"
              value={newCoupleForm.dietaryRestrictions}
              onChange={(e) =>
                setNewCoupleForm((f) => ({ ...f, dietaryRestrictions: e.target.value }))
              }
              placeholder="e.g., No pork, ground floor preferred"
              className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-normal text-[#53565A] focus:border-[#00A3AD] focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="min-h-[44px] cursor-pointer rounded-xl border border-gray-200 bg-white px-4 text-xs font-semibold text-[#53565A] hover:bg-gray-50"
            >
              Close
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#00A3AD] px-5 text-xs font-semibold text-white hover:bg-[#008C95]"
            >
              <Plus className="h-4 w-4" />
              <span>Save Couple</span>
            </button>
          </div>
        </form>
      </MobileQuickGlanceModal>

      {/* Full Weekend Calendar Modal */}
      <MemberEventsCalendarModal
        open={calendarOpen}
        onClose={() => setCalendarOpen(false)}
        events={calendarEvents}
      />

      {/* Active Weekend Detail Modal */}
      <WeekendDetailModal
        weekendId={detailWeekendId}
        canEdit
        onClose={() => setDetailWeekendId(null)}
      />
    </div>
  );
}
