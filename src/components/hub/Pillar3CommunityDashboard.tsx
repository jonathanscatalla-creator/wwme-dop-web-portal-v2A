'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Bell,
  Camera,
  CheckCircle2,
  Heart,
  HeartHandshake,
  Megaphone,
  Plus,
  Search,
  Sparkles,
  Upload,
  Users,
} from 'lucide-react';
import { useCommunioStore } from '@/store/useCommunioStore';
import { useScreenAdaptation } from '@/components/providers/ScreenAdaptationProvider';
import { DailyDialogueGeneratorCard } from '@/components/portal/DailyDialogueGeneratorCard';
import { SustainWeekendCard } from '@/components/SustainWeekendCard';
import { MobileQuickGlanceModal } from '@/components/ui/MobileQuickGlanceModal';
import { BentoThreePanelShell } from '@/components/hub/BentoThreePanelShell';
import {
  formatCoupleFirstNames,
  formatCoupleName,
  getTimeOfDayGreeting,
} from '@/lib/formatters';
import { cn, formatProfileDirectoryName } from '@/lib/utils';
import type {
  CommunityProfile,
  EventPhotoCategory,
  OnboardingStage,
  PastoralCareCategory,
} from '@/types/communio';

interface Pillar3CommunityDashboardProps {
  myProfile: CommunityProfile | null;
}

const BRIDGING_STAGE_LABELS: Record<OnboardingStage, string> = {
  sunday_night_grad: 'Sunday Graduate',
  reunion_attended: '4th-Night Attended',
  love_circle_assigned: 'In Love Circle',
  active_dialoguing: '90-Day DJ Active',
};

const PASTORAL_CATEGORY_LABELS: Record<PastoralCareCategory, string> = {
  bereavement: 'Bereavement',
  illness: 'Illness & Healing',
  jubilee: 'Wedding Jubilee',
  check_in: 'Pastoral Check-In',
};

function getProfileInitials(profile: CommunityProfile | null): string {
  if (!profile) return 'JA';
  const h = profile.husbandNickname?.trim() || profile.husbandFirstName?.trim();
  const w = profile.wifeNickname?.trim() || profile.wifeFirstName?.trim();
  if (h && w) return `${h[0]}${w[0]}`.toUpperCase();
  const parts = (profile.displayName || 'JA')
    .replace(/[❤️&]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (parts[0]?.slice(0, 2) || 'JA').toUpperCase();
}

/**
 * Dedicated Pillar 3 (Community Life) Workspace.
 *
 * - Phone Portrait (`mode === 'phone'`):
 *     Compact Community Banner -> 2x2 Square Bento Matrix -> Quick Action Strip
 *     -> Daily 10/10 Dialogue Question Widget (no vocation toggle).
 * - Tablet Portrait (`mode === 'tablet-portrait'`):
 *     Centered `max-w-3xl mx-auto px-6` scaled vertical Bento layout matching Phone Portrait.
 * - Desktop (`mode === 'desktop'` / `tablet-landscape`):
 *     Top Compact Banner -> 3-Zone Bento Grid:
 *       Left (2 wide): 2x2 Square Pillar 3 Matrix
 *       Middle (1 wide x 2 tall): Daily 10/10 Dialogue Question Sacred Space Widget
 *       Right (2 wide x 2 tall): Stacked Bridging & Community Pulse + Sustain the Next Weekend (6-tile suite)
 */
export function Pillar3CommunityDashboard({ myProfile }: Pillar3CommunityDashboardProps) {
  const { screenMode } = useScreenAdaptation();
  const isPhone = screenMode === 'phone';
  const isTabletPortrait = screenMode === 'tablet-portrait';
  const isTabletLandscape = screenMode === 'tablet-landscape';
  const isPortraitBento = isPhone || isTabletPortrait;

  // Zustand Modal Slice
  const activeModal = useCommunioStore((s) => s.activeModal);
  const openModal = useCommunioStore((s) => s.openModal);
  const closeModal = useCommunioStore((s) => s.closeModal);

  // Pillar 3 Live Store Slices (backed by Firestore onSnapshot named DB)
  const loveCircles = useCommunioStore((s) => s.loveCircles);
  const postWeekendBridging = useCommunioStore((s) => s.postWeekendBridging);
  const weekendGraduates = useCommunioStore((s) => s.weekendGraduates);
  const pastoralCareAlerts = useCommunioStore((s) => s.pastoralCareAlerts);
  const pastoralCareNotes = useCommunioStore((s) => s.pastoralCareNotes);
  const communityProfiles = useCommunioStore((s) => s.communityProfiles);
  const eventPhotos = useCommunioStore((s) => s.eventPhotos);
  const portalNotifications = useCommunioStore((s) => s.portalNotifications);
  const activeRole = useCommunioStore((s) => s.activeRole);

  // Pillar 3 Store Actions
  const addLoveCircle = useCommunioStore((s) => s.addLoveCircle);
  const toggleLoveCircleBabyDj = useCommunioStore((s) => s.toggleLoveCircleBabyDj);
  const advanceBridgingStage = useCommunioStore((s) => s.advanceBridgingStage);
  const upsertWeekendGraduate = useCommunioStore((s) => s.upsertWeekendGraduate);
  const resolvePastoralCareAlert = useCommunioStore((s) => s.resolvePastoralCareAlert);
  const upsertPastoralCareNote = useCommunioStore((s) => s.upsertPastoralCareNote);
  const addEventPhoto = useCommunioStore((s) => s.addEventPhoto);

  // Local Form & Filter States
  const [rosterSearch, setRosterSearch] = useState('');
  const [formNotice, setFormNotice] = useState<string | null>(null);
  const [circleForm, setCircleForm] = useState({
    name: '',
    parishCluster: '',
    leaderCouple: '',
    meetingCadence: 'Every 3rd Saturday • 6:30 PM',
    currentLcdjTopic: 'Growing in Trust & Sacramental Presence',
    isBabyDialogueJourney: false,
  });
  const [careForm, setCareForm] = useState({
    memberDisplayName: '',
    homeParish: '',
    category: 'check_in' as PastoralCareCategory,
    summary: '',
    caregiverAssigned: 'Jay ❤️ Ana Mangussad',
  });
  const [photoForm, setPhotoForm] = useState({
    eventLabel: '',
    category: 'community' as EventPhotoCategory,
    eventDate: new Date().toISOString().slice(0, 10),
    caption: '',
  });

  // Live Diocesan Pillar 3 Metrics (grounded DOP baselines when fresh)
  const metrics = useMemo(() => {
    const activeCirclesCount = Math.max(12, loveCircles.length);
    const babyDjCirclesCount = loveCircles.filter((lc) => lc.isBabyDialogueJourney).length;

    const bridgingCount = postWeekendBridging.length + weekendGraduates.length;
    const graduatesCount = Math.max(26, bridgingCount);
    const placedGraduatesCount =
      postWeekendBridging.filter(
        (b) =>
          b.currentStage === 'love_circle_assigned' ||
          b.currentStage === 'active_dialoguing'
      ).length +
      weekendGraduates.filter((g) => g.bridgeStatus === 'in_love_circle').length;
    const awaitingWelcomeCount = Math.max(
      4,
      postWeekendBridging.filter(
        (b) => b.currentStage === 'sunday_night_grad' || b.currentStage === 'reunion_attended'
      ).length +
        weekendGraduates.filter((g) => g.bridgeStatus !== 'in_love_circle').length
    );

    const openAlerts = pastoralCareAlerts.filter((a) => !a.isResolved);
    const openNotes = pastoralCareNotes.filter((n) => !n.isResolved);
    const activeAlertsCount = Math.max(3, openAlerts.length + openNotes.length);

    const membersCount = Math.max(320, communityProfiles.length);
    const distinctParishesCount = Math.max(
      14,
      new Set(communityProfiles.map((p) => p.homeParish?.trim()).filter(Boolean)).size
    );
    const photosCount = Math.max(18, eventPhotos.length);

    return {
      activeCirclesCount,
      babyDjCirclesCount,
      graduatesCount,
      placedGraduatesCount,
      awaitingWelcomeCount,
      activeAlertsCount,
      openAlerts,
      openNotes,
      membersCount,
      distinctParishesCount,
      photosCount,
    };
  }, [
    loveCircles,
    postWeekendBridging,
    weekendGraduates,
    pastoralCareAlerts,
    pastoralCareNotes,
    communityProfiles,
    eventPhotos,
  ]);

  const unreadAlertsCount = useMemo(
    () =>
      portalNotifications.filter((n) => !n.readByRoles?.includes(activeRole as never)).length,
    [portalNotifications, activeRole]
  );

  // Greeting & Identity (Global ❤️ Couple Name Rule)
  const greetingPrefix = getTimeOfDayGreeting();
  const greetingName = useMemo(() => {
    if (myProfile) return formatCoupleFirstNames(myProfile);
    return 'Jay ❤️ Ana';
  }, [myProfile]);
  const avatarInitials = useMemo(() => getProfileInitials(myProfile), [myProfile]);

  const filteredRosterProfiles = useMemo(() => {
    const q = rosterSearch.trim().toLowerCase();
    const list = communityProfiles.filter((p) => {
      if (!q) return true;
      return (
        formatProfileDirectoryName(p).toLowerCase().includes(q) ||
        (p.homeParish || '').toLowerCase().includes(q)
      );
    });
    return list.slice(0, 12);
  }, [communityProfiles, rosterSearch]);

  // 2×2 Bento Matrix Cards (Clean White Surface with WWME Brand Accents)
  const matrixCards = [
    {
      id: 'love_circles' as const,
      title: 'Love Circles',
      metric: `${metrics.activeCirclesCount} Love Circles`,
      phoneMetric: `${metrics.activeCirclesCount} Circles`,
      subtext: 'Parish-Based Groups • Baby DJ Ready',
      phoneMeta: 'Baby DJ',
      pill: `${metrics.activeCirclesCount} Groups Active`,
      phonePill: 'LCDJ Ready',
      icon: <Heart className="h-4 w-4" aria-hidden="true" />,
      cardClass: 'bg-white text-[#53565A] border border-[#00A3AD]/35 hover:border-[#00A3AD] hover:bg-[#F7FCFD]',
      badgeClass: 'bg-[#00A3AD]/12 text-[#007a82]',
      subtextClass: 'text-[#53565A]/75',
      pillClass: 'bg-[#00A3AD]/10 text-[#007a82]',
      arrowClass: 'text-[#007a82]',
      onClick: () => openModal('love_circles'),
    },
    {
      id: 'bridging_welcome' as const,
      title: 'Bridging & 4th-Night',
      metric: `${metrics.graduatesCount} Graduates`,
      phoneMetric: `${metrics.graduatesCount} Grads`,
      subtext: 'Post-Weekend Welcome • 4th-Night Prep',
      phoneMeta: '4th-Night',
      pill: 'Next: Jan 28 Reunion',
      phonePill: 'Jan 28',
      icon: <HeartHandshake className="h-4 w-4" aria-hidden="true" />,
      cardClass: 'bg-white text-[#53565A] border border-[#F0B323]/55 hover:border-[#D89E1A] hover:bg-[#FFFDF5]',
      badgeClass: 'bg-[#F0B323]/18 text-[#8C6400]',
      subtextClass: 'text-[#53565A]/75',
      pillClass: 'bg-[#F0B323]/18 text-[#8C6400]',
      arrowClass: 'text-[#8C6400]',
      onClick: () => openModal('bridging_welcome'),
    },
    {
      id: 'pastoral_care' as const,
      title: 'Pastoral Care',
      metric: `${metrics.activeAlertsCount} Active Alerts`,
      phoneMetric: `${metrics.activeAlertsCount} Alerts`,
      subtext: 'Ongoing Support • Care & Bereavement',
      phoneMeta: 'Outreach',
      pill: 'All Outreach Covered',
      phonePill: 'Covered',
      icon: <Megaphone className="h-4 w-4" aria-hidden="true" />,
      cardClass: 'bg-white text-[#53565A] border border-[#E06D5E]/40 hover:border-[#E06D5E] hover:bg-[#FFF9F8]',
      badgeClass: 'bg-[#E06D5E]/15 text-[#B84A3B]',
      subtextClass: 'text-[#53565A]/75',
      pillClass: 'bg-[#E06D5E]/12 text-[#B84A3B]',
      arrowClass: 'text-[#B84A3B]',
      onClick: () => openModal('pastoral_care'),
    },
    {
      id: 'roster_photos' as const,
      title: 'Roster & Photos',
      metric: `${metrics.membersCount} Members`,
      phoneMetric: `${metrics.membersCount} Members`,
      subtext: 'Parish Directory • Photo Gallery Vault',
      phoneMeta: 'Gallery',
      pill: 'Gallery Updated',
      phonePill: 'Updated',
      icon: <Camera className="h-4 w-4" aria-hidden="true" />,
      cardClass: 'bg-white text-[#53565A] border border-[#CB333B]/35 hover:border-[#CB333B] hover:bg-[#FFF8F8]',
      badgeClass: 'bg-[#CB333B]/10 text-[#CB333B]',
      subtextClass: 'text-[#53565A]/75',
      pillClass: 'bg-[#CB333B]/10 text-[#CB333B]',
      arrowClass: 'text-[#CB333B]',
      onClick: () => openModal('roster_photos'),
    },
  ];

  // Form Submit Handlers
  const handleAddCircleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!circleForm.name.trim()) return;
    const formattedLeader = formatCoupleName(
      circleForm.leaderCouple.trim() || 'Jay ❤️ Ana Mangussad'
    );
    addLoveCircle({
      name: circleForm.name.trim(),
      parishCluster: circleForm.parishCluster.trim() || 'Diocese of Parañaque',
      leaderCouple: formattedLeader,
      meetingCadence: circleForm.meetingCadence.trim() || 'Monthly Gathering',
      nextGatheringDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      currentLcdjTopic:
        circleForm.currentLcdjTopic.trim() || 'Growing in Trust & Sacramental Presence',
      memberCount: 6,
      isBabyDialogueJourney: circleForm.isBabyDialogueJourney,
    });
    setFormNotice(`Created Love Circle "${circleForm.name.trim()}" led by ${formattedLeader}.`);
    setCircleForm({
      name: '',
      parishCluster: '',
      leaderCouple: '',
      meetingCadence: 'Every 3rd Saturday • 6:30 PM',
      currentLcdjTopic: 'Growing in Trust & Sacramental Presence',
      isBabyDialogueJourney: false,
    });
  };

  const handleAddCareNoteSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!careForm.memberDisplayName.trim() || !careForm.summary.trim()) return;
    const formattedMember = formatCoupleName(careForm.memberDisplayName.trim());
    const formattedCaregiver = formatCoupleName(
      careForm.caregiverAssigned.trim() || 'Jay ❤️ Ana Mangussad'
    );
    upsertPastoralCareNote({
      profileId: `care-${Date.now()}`,
      memberDisplayName: formattedMember,
      homeParish: careForm.homeParish.trim() || 'Diocese of Parañaque',
      category: careForm.category,
      summary: careForm.summary.trim(),
      caregiverAssigned: formattedCaregiver,
      isResolved: false,
    });
    setFormNotice(`Logged pastoral care alert for ${formattedMember}.`);
    setCareForm({
      memberDisplayName: '',
      homeParish: '',
      category: 'check_in',
      summary: '',
      caregiverAssigned: 'Jay ❤️ Ana Mangussad',
    });
  };

  const handleUploadPhotoSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!photoForm.eventLabel.trim()) return;
    addEventPhoto({
      path: '/images/wwme-aug26-class-photo.jpg',
      category: photoForm.category,
      eventLabel: photoForm.eventLabel.trim(),
      eventDate: photoForm.eventDate,
      caption: photoForm.caption.trim() || 'WWME Diocese of Parañaque Community Gathering',
      uploadedByEmail: 'community@wwmedop.org',
      uploadedByName: formatCoupleName(myProfile?.displayName || 'Jay ❤️ Ana Mangussad'),
      uploadedByRole: activeRole,
    });
    setFormNotice(`Added "${photoForm.eventLabel.trim()}" to the Photo Gallery Vault.`);
    setPhotoForm({
      eventLabel: '',
      category: 'community',
      eventDate: new Date().toISOString().slice(0, 10),
      caption: '',
    });
  };

  // =========================================================================
  // SUB-SECTIONS: Hero Banner (Portrait vs Desktop), 2x2 Matrix, Quick Strip
  // =========================================================================
  const portraitHeroBanner = isPhone ? (
    <div
      role="button"
      tabIndex={0}
      onClick={() => openModal('love_circles')}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal('love_circles');
        }
      }}
      aria-label="Open Pillar 3 Community Life Overview"
      className="group relative flex min-h-[88px] w-full min-w-0 cursor-pointer items-center justify-between gap-2.5 overflow-hidden rounded-2xl border border-amber-900/20 p-3.5 text-left text-white shadow-sm transition-transform active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CB333B]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/wwme-aug26-class-photo.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#241306]/92 via-[#4E260B]/80 to-[#824512]/52"
      />
      <div className="relative z-10 min-w-0 flex-1 space-y-1">
        <p className="truncate font-heading text-[15px] font-semibold leading-tight text-white">
          {greetingPrefix}, {greetingName}!
        </p>
        <p className="truncate text-[11px] font-normal leading-tight text-amber-100/95 tabular-nums">
          {metrics.activeCirclesCount} Love Circles • {metrics.membersCount} Encountered Couples
        </p>
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[#F0B323] px-2 py-0.5 text-[10px] font-semibold leading-none text-[#231907]">
            Pillar 3 • Community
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
      onClick={() => openModal('love_circles')}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal('love_circles');
        }
      }}
      aria-label="Open Pillar 3 Community Life Overview"
      className="group relative flex min-h-[128px] w-full min-w-0 cursor-pointer flex-col justify-between gap-2 overflow-hidden rounded-2xl border border-amber-900/20 p-5 text-left shadow-sm transition-transform active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CB333B]"
    >
      {/* Community Gathering Photograph + Dark-Amber Gradient Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-[1.03]"
        style={{ backgroundImage: "url('/images/wwme-aug26-class-photo.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#241306]/92 via-[#4E260B]/80 to-[#824512]/52"
      />

      <div className="relative z-10 flex min-w-0 items-center justify-between gap-2">
        <span className="inline-flex max-w-full items-center truncate rounded-full border border-[#F0B323]/45 bg-[#241306]/55 px-3 py-1 text-xs font-medium text-[#FCE6A6] backdrop-blur-xs">
          Pillar 3 • Community Life Workspace
        </span>
        <ArrowUpRight
          className="h-4 w-4 shrink-0 text-amber-200/90 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 min-w-0 space-y-0.5">
        <h1 className="truncate font-heading text-xl font-semibold leading-tight text-white normal-case">
          {greetingPrefix}, {greetingName}!
        </h1>
        <p className="truncate text-sm font-normal text-amber-100/95">
          Love Circles &amp; Community Pulse • Diocese of Parañaque
        </p>
      </div>

      <p className="relative z-10 truncate text-xs font-medium tabular-nums text-[#FCE6A6]">
        {metrics.activeCirclesCount} Active Love Circles • {metrics.membersCount} Encountered Couples • Next LCDJ Ready
      </p>
    </div>
  );

  // Desktop Top Merged Banner (~3/4 single square pillar height)
  const desktopMergedBanner = (
    <section
      aria-label="Pillar 3 Community Life Header"
      className="relative flex min-h-[108px] w-full min-w-0 items-center justify-between gap-4 overflow-hidden rounded-2xl border border-amber-900/20 px-5 py-3 shadow-sm"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/wwme-aug26-class-photo.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#241306]/93 via-[#4E260B]/82 to-[#824512]/55"
      />

      <div className="relative z-10 min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-[#F0B323]/55 bg-[#F0B323]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#FCE6A6]">
            Pillar 3 Lead • Community Life
          </span>
          <span className="inline-flex items-center rounded-full border border-white/25 bg-white/12 px-2.5 py-0.5 text-[11px] font-medium text-white/95">
            Diocese of Parañaque
          </span>
        </div>

        <h1 className="truncate font-heading text-2xl font-semibold leading-tight text-white">
          {greetingPrefix}, {greetingName}!
        </h1>

        <p className="truncate text-xs sm:text-sm font-normal text-amber-100/95 tabular-nums">
          Love Circles &amp; Community Pulse • {metrics.activeCirclesCount} Active Love Circles •{' '}
          {metrics.membersCount} Encountered Couples • Next LCDJ Ready
        </p>
      </div>

      <div className="relative z-10 flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => openModal('roster_photos')}
          aria-label="Search Parish Roster and Photos"
          className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/12 text-white backdrop-blur-xs transition-colors hover:bg-white/22"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
        </button>

        <Link
          href="/notifications"
          aria-label="Notifications"
          className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/25 bg-white/12 text-white backdrop-blur-xs transition-colors hover:bg-white/22"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          {unreadAlertsCount > 0 && (
            <span className="absolute right-2 top-2 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#CB333B] px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-[#241306]">
              {unreadAlertsCount > 9 ? '9+' : unreadAlertsCount}
            </span>
          )}
        </Link>

        <Link
          href="/my-profile"
          aria-label={`Open profile for ${greetingName}`}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border-2 border-[#F0B323] bg-[#CB333B] font-heading text-xs font-semibold text-white shadow-sm transition-transform hover:scale-105"
        >
          {avatarInitials}
        </Link>
      </div>
    </section>
  );

  // 2×2 Bento Matrix (Compact Rectangles on Phone; Square on Tablet Portrait; 6×2 on Desktop)
  const squareBentoMatrix = (
    <section
      aria-label="Pillar 3 Community Life Bento Matrix"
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
      {matrixCards.map((card) =>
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
                  'inline-flex max-w-[54%] shrink-0 items-center truncate rounded-full px-1.5 py-0.5 text-[10px] font-medium tabular-nums',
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

            <div className="min-w-0 space-y-0.5">
              <p
                className={cn(
                  'truncate font-medium leading-tight opacity-95',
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

  // Quick Action Strip (Phone, Tablet Portrait, & Desktop shortcut bar)
  const quickActionStrip = (
    <section aria-label="Pillar 3 Quick Community Actions" className="min-w-0">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
        <button
          type="button"
          onClick={() => {
            setFormNotice(null);
            openModal('add_love_circle');
          }}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#00A3AD]/40 bg-[#00A3AD] px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#008C95] active:scale-[0.98]"
        >
          <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Add Circle</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setFormNotice(null);
            openModal('bridging_welcome');
          }}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-[#53565A] shadow-2xs transition-colors hover:border-[#F0B323] hover:text-[#8C6400] active:scale-[0.98]"
        >
          <HeartHandshake className="h-3.5 w-3.5 shrink-0 text-[#D49A14]" aria-hidden="true" />
          <span>Welcome Funnel</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setFormNotice(null);
            openModal('pastoral_care');
          }}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-[#53565A] shadow-2xs transition-colors hover:border-[#E06D5E] hover:text-[#C25344] active:scale-[0.98]"
        >
          <Megaphone className="h-3.5 w-3.5 shrink-0 text-[#E06D5E]" aria-hidden="true" />
          <span>Pastoral Alert</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setFormNotice(null);
            openModal('upload_photo');
          }}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-[#53565A] shadow-2xs transition-colors hover:border-[#CB333B] hover:text-[#CB333B] active:scale-[0.98]"
        >
          <Camera className="h-3.5 w-3.5 shrink-0 text-[#CB333B]" aria-hidden="true" />
          <span>Upload Photo</span>
        </button>
      </div>
    </section>
  );

  // Desktop Right Zone Top Widget (2 Wide × 1 Tall): Bridging & Community Pulse ↗
  const bridgingPulseWidget = (
    <section
      role="button"
      tabIndex={0}
      onClick={() => openModal('bridging_welcome')}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal('bridging_welcome');
        }
      }}
      aria-label="Open Bridging and Community Pulse"
      className={cn(
        'group flex h-full min-h-0 min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-[#00A3AD]/35 bg-white text-left shadow-xs transition-all hover:border-[#00A3AD] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A3AD]',
        isTabletLandscape ? 'gap-2 p-3' : 'gap-2.5 p-3.5 xl:p-4'
      )}
    >
      <div className="flex shrink-0 min-w-0 items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 shrink-0 text-[#00A3AD]" aria-hidden="true" />
            <h2 className="truncate font-heading text-sm font-medium lowercase text-[#53565A] group-hover:text-[#007a82] transition-colors">
              bridging &amp; community pulse
            </h2>
          </div>
          <p className="mt-0.5 truncate text-[11px] font-normal text-[#53565A]/80">
            New Graduates • 4th-Night Reunion Countdown • Parish Welcoming Pipeline
          </p>
        </div>
        <ArrowUpRight
          className="h-4 w-4 shrink-0 text-[#00A3AD] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      </div>

      <div
        className={cn(
          'grid min-h-0 min-w-0 flex-1',
          isPortraitBento ? 'grid-cols-1 gap-2 sm:grid-cols-3' : isTabletLandscape ? 'grid-cols-3 gap-1.5' : 'grid-cols-3 gap-2.5'
        )}
      >
        <div
          className={cn(
            'flex h-full min-h-0 min-w-0 flex-col justify-center gap-1 rounded-xl border border-[#00A3AD]/25 bg-[#F0FAFB]',
            isTabletLandscape ? 'px-2 py-1.5' : 'px-2.5 py-2'
          )}
        >
          <p className="truncate text-[10px] font-medium text-[#007a82]">New Graduates</p>
          <p className="truncate font-heading text-sm font-semibold tabular-nums text-[#53565A]">
            {metrics.graduatesCount} Couples
          </p>
          <p className="line-clamp-2 text-[10px] font-normal leading-snug text-[#53565A]/80">
            {metrics.awaitingWelcomeCount} awaiting parish Love Circle match
          </p>
        </div>

        <div
          className={cn(
            'flex h-full min-h-0 min-w-0 flex-col justify-center gap-1 rounded-xl border border-[#F0B323]/40 bg-[#FFFDF4]',
            isTabletLandscape ? 'px-2 py-1.5' : 'px-2.5 py-2'
          )}
        >
          <p className="truncate text-[10px] font-medium text-[#8C6400]">4th-Night Reunion</p>
          <p className="truncate font-heading text-sm font-semibold tabular-nums text-[#53565A]">
            Jan 28 • Ready
          </p>
          <p className="line-clamp-2 text-[10px] font-normal leading-snug text-[#53565A]/80">
            Post-Weekend welcome &amp; Baby DJ orientation
          </p>
        </div>

        <div
          className={cn(
            'flex h-full min-h-0 min-w-0 flex-col justify-center gap-1 rounded-xl border border-[#E06D5E]/35 bg-[#FFF7F6]',
            isTabletLandscape ? 'px-2 py-1.5' : 'px-2.5 py-2'
          )}
        >
          <p className="truncate text-[10px] font-medium text-[#B84A3B]">Parish Pipeline</p>
          <p className="truncate font-heading text-sm font-semibold tabular-nums text-[#53565A]">
            {metrics.distinctParishesCount} Parishes
          </p>
          <p className="line-clamp-2 text-[10px] font-normal leading-snug text-[#53565A]/80">
            {metrics.activeCirclesCount} active Love Circles • {metrics.activeAlertsCount} care notes
          </p>
        </div>
      </div>
    </section>
  );

  return (
    <div
      className={cn(
        'min-w-0 w-full overflow-x-clip',
        isTabletPortrait
          ? 'mx-auto max-w-3xl space-y-4 px-6'
          : isPhone
            ? 'space-y-2.5'
            : ''
      )}
    >
      {/* ================================================================= */}
      {/* PHONE PORTRAIT & TABLET PORTRAIT LAYOUT                           */}
      {/* ================================================================= */}
      {isPortraitBento ? (
        <>
          {portraitHeroBanner}
          {squareBentoMatrix}
          {!isPhone && quickActionStrip}

          {/* Bottom Anchor Widget: Daily 10/10 Dialogue Question (Above the Fold) */}
          <DailyDialogueGeneratorCard myProfile={myProfile} compactOnPhone />

          {/* Below-the-fold Quick Actions (Phone) + Bridging Pulse & Sustain Card */}
          <div className="space-y-3 sm:space-y-4 pt-0.5">
            {isPhone && quickActionStrip}
            {bridgingPulseWidget}
            <SustainWeekendCard profile={myProfile} />
          </div>
        </>
      ) : (
        /* ================================================================= */
        /* DESKTOP & TABLET LANDSCAPE — STRICT 3-PANEL BENTO (5 / 3 / 4)     */
        /* ================================================================= */
        <BentoThreePanelShell
          screenMode={screenMode}
          ariaLabel="Pillar 3 Community Life 3-Panel Bento Grid"
          banner={desktopMergedBanner}
          leftPanel={squareBentoMatrix}
          middlePanel={
            <DailyDialogueGeneratorCard
              myProfile={myProfile}
              compactOnPhone={false}
              borderlessDesktop={false}
            />
          }
          topRightPanel={bridgingPulseWidget}
          bottomRightPanel={<SustainWeekendCard profile={myProfile} pillarDesktop3x2 />}
          belowGrid={quickActionStrip}
        />
      )}

      {/* =================================================================== */}
      {/* RADIX UI DIALOG MODALS (Driven by Zustand modalSlice)               */}
      {/* =================================================================== */}

      {/* 1. LOVE CIRCLES & BABY DJ MODAL */}
      <MobileQuickGlanceModal
        open={activeModal === 'love_circles'}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        title="Love Circles & Baby DJ"
        category="Pillar 3 • Community Life"
        subtitle={`${metrics.activeCirclesCount} Active Parish Groups • Next LCDJ Ready`}
        icon={<Heart className="h-5 w-5" />}
        iconContainerClass="bg-[#00A3AD]/15 text-[#007a82]"
        primaryHref="/community"
        primaryCtaLabel="Open Full Community Home"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#00A3AD]/30 bg-[#F0FAFB] p-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#007a82]">
                {metrics.activeCirclesCount} Parish Love Circles Active
              </p>
              <p className="text-[11px] font-normal text-[#53565A]">
                Toggle Baby Dialogue Journey circles for newly encountered graduates.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFormNotice(null);
                openModal('add_love_circle');
              }}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#00A3AD] px-3 py-2 text-xs font-semibold text-white hover:bg-[#008C95]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Circle
            </button>
          </div>

          <div className="space-y-2">
            {loveCircles.length === 0 ? (
              <p className="rounded-xl border border-gray-200 bg-[#FAF9F6] p-4 text-center text-xs text-[#53565A]/75">
                No Love Circles recorded yet. Tap Add Circle to register a parish group.
              </p>
            ) : (
              loveCircles.map((circle) => (
                <div
                  key={circle.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-heading text-sm font-semibold text-[#53565A]">
                      {circle.name}
                    </p>
                    <p className="text-[11px] text-[#53565A]/80">
                      {circle.parishCluster} • Host: {formatCoupleName(circle.leaderCouple)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#007a82]">
                      LCDJ: {circle.currentLcdjTopic} ({circle.memberCount} couples)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleLoveCircleBabyDj(circle.id)}
                    className={cn(
                      'inline-flex min-h-[44px] shrink-0 cursor-pointer items-center rounded-lg border px-2.5 text-[11px] font-semibold transition-colors',
                      circle.isBabyDialogueJourney
                        ? 'border-[#00A3AD] bg-[#00A3AD]/12 text-[#007a82]'
                        : 'border-gray-200 bg-[#FAF9F6] text-[#53565A] hover:border-[#00A3AD]'
                    )}
                  >
                    {circle.isBabyDialogueJourney ? 'Baby DJ Active' : 'Mark Baby DJ'}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </MobileQuickGlanceModal>

      {/* 2. ADD LOVE CIRCLE MODAL */}
      <MobileQuickGlanceModal
        open={activeModal === 'add_love_circle'}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        title="Create Parish Love Circle"
        category="Pillar 3 • Community Life"
        subtitle="Register a new parish-based Love Circle or Baby Dialogue Journey group."
        icon={<Plus className="h-5 w-5" />}
        iconContainerClass="bg-[#00A3AD]/15 text-[#007a82]"
        primaryHref="/community"
        primaryCtaLabel="View All Love Circles"
      >
        <form onSubmit={handleAddCircleSubmit} className="space-y-3">
          {formNotice && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{formNotice}</span>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#53565A]">Love Circle Name</label>
            <input
              type="text"
              required
              value={circleForm.name}
              onChange={(e) => setCircleForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g., BF Homes St. Andrew Love Circle"
              className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-[#53565A] focus:border-[#00A3AD] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#53565A]">Parish Cluster</label>
              <input
                type="text"
                value={circleForm.parishCluster}
                onChange={(e) => setCircleForm((p) => ({ ...p, parishCluster: e.target.value }))}
                placeholder="e.g., Presentation of the Child Jesus"
                className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-[#53565A] focus:border-[#00A3AD] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[#53565A]">Host / Leader Couple</label>
              <input
                type="text"
                value={circleForm.leaderCouple}
                onChange={(e) => setCircleForm((p) => ({ ...p, leaderCouple: e.target.value }))}
                placeholder="e.g., Jay ❤️ Ana Mangussad"
                className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-[#53565A] focus:border-[#00A3AD] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#53565A]">Next LCDJ Topic</label>
            <input
              type="text"
              value={circleForm.currentLcdjTopic}
              onChange={(e) => setCircleForm((p) => ({ ...p, currentLcdjTopic: e.target.value }))}
              className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-[#53565A] focus:border-[#00A3AD] focus:outline-none"
            />
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-gray-200 bg-[#FAF9F6] px-3 text-xs font-medium text-[#53565A]">
            <input
              type="checkbox"
              checked={circleForm.isBabyDialogueJourney}
              onChange={(e) =>
                setCircleForm((p) => ({ ...p, isBabyDialogueJourney: e.target.checked }))
              }
              className="h-4 w-4 accent-[#00A3AD]"
            />
            <span>Designate as Baby Dialogue Journey (90-Day Post-Weekend Cohort)</span>
          </label>

          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#00A3AD] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#008C95]"
          >
            <Plus className="h-4 w-4" />
            Save Love Circle
          </button>
        </form>
      </MobileQuickGlanceModal>

      {/* 3. BRIDGING & 4TH-NIGHT WELCOME FUNNEL MODAL */}
      <MobileQuickGlanceModal
        open={activeModal === 'bridging_welcome'}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        title="Bridging & 4th-Night Welcome Funnel"
        category="Pillar 3 • Post-Weekend Continuity"
        subtitle={`${metrics.graduatesCount} Graduates • Next: Jan 28 Reunion`}
        icon={<HeartHandshake className="h-5 w-5" />}
        iconContainerClass="bg-[#F0B323]/20 text-[#8C6400]"
        primaryHref="/community"
        primaryCtaLabel="Open Community Bridging Studio"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
            <div className="rounded-xl border border-[#F0B323]/35 bg-[#FFFDF4] p-2.5">
              <p className="font-heading text-lg font-semibold text-[#53565A]">
                {metrics.graduatesCount}
              </p>
              <p className="text-[11px] text-[#53565A]/75">Graduates</p>
            </div>
            <div className="rounded-xl border border-[#00A3AD]/30 bg-[#F0FAFB] p-2.5">
              <p className="font-heading text-lg font-semibold text-[#007a82]">Jan 28</p>
              <p className="text-[11px] text-[#53565A]/75">4th-Night Reunion</p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-[#FAF9F6] p-2.5">
              <p className="font-heading text-lg font-semibold text-[#CB333B]">
                {metrics.awaitingWelcomeCount}
              </p>
              <p className="text-[11px] text-[#53565A]/75">To Welcome</p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[#53565A]">
              Post-Weekend Bridging Records ({postWeekendBridging.length + weekendGraduates.length})
            </h3>
            {postWeekendBridging.map((record) => {
              const nextStage: OnboardingStage =
                record.currentStage === 'sunday_night_grad'
                  ? 'reunion_attended'
                  : record.currentStage === 'reunion_attended'
                    ? 'love_circle_assigned'
                    : 'active_dialoguing';
              return (
                <div
                  key={record.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-heading text-sm font-semibold text-[#53565A]">
                      {formatCoupleName(record.coupleDisplayName)}
                    </p>
                    <p className="text-[11px] text-[#53565A]/80">
                      {record.weekendLabel} • {record.homeParish}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#F0B323]/20 px-2.5 py-1 text-[11px] font-semibold text-[#8C6400]">
                      {BRIDGING_STAGE_LABELS[record.currentStage]}
                    </span>
                    {record.currentStage !== 'active_dialoguing' && (
                      <button
                        type="button"
                        onClick={() => advanceBridgingStage(record.id, nextStage)}
                        className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg border border-gray-200 px-2.5 text-[11px] font-medium text-[#53565A] hover:border-[#00A3AD] hover:text-[#007a82]"
                      >
                        Advance →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {weekendGraduates.map((grad) => (
              <div
                key={grad.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-[#FAF9F6] p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-heading text-sm font-semibold text-[#53565A]">
                    {formatCoupleName(grad.coupleDisplayName)}
                  </p>
                  <p className="text-[11px] text-[#53565A]/80">
                    {grad.weekendLabel} • {grad.homeParish}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    upsertWeekendGraduate({
                      ...grad,
                      bridgeStatus:
                        grad.bridgeStatus === 'sunday_graduate'
                          ? 'reunion_attended'
                          : 'in_love_circle',
                      reunionAttended: true,
                    })
                  }
                  className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg border border-gray-200 bg-white px-2.5 text-[11px] font-semibold text-[#53565A] hover:border-[#00A3AD] hover:text-[#007a82]"
                >
                  {grad.bridgeStatus === 'in_love_circle'
                    ? 'Welcomed in Circle'
                    : 'Advance Stage →'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </MobileQuickGlanceModal>

      {/* 4. PASTORAL CARE & ALERTS MODAL */}
      <MobileQuickGlanceModal
        open={activeModal === 'pastoral_care'}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        title="Pastoral Care & Bereavement Alerts"
        category="Pillar 3 • Community Care"
        subtitle={`${metrics.activeAlertsCount} Active Alerts • All Outreach Covered`}
        icon={<Megaphone className="h-5 w-5" />}
        iconContainerClass="bg-[#E06D5E]/15 text-[#C25344]"
        primaryHref="/community"
        primaryCtaLabel="Open Pastoral Care Log"
      >
        <div className="space-y-4">
          {formNotice && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{formNotice}</span>
            </div>
          )}

          {/* Active Alerts & Notes */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[#53565A]">Active Pastoral Outreach</h3>
            {metrics.openAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E06D5E]/35 bg-[#FFF7F6] p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-heading text-sm font-semibold text-[#53565A]">
                    {formatCoupleName(alert.coupleDisplayName)}
                  </p>
                  <p className="text-[11px] text-[#53565A]/85 break-words">{alert.message}</p>
                </div>
                <button
                  type="button"
                  onClick={() => resolvePastoralCareAlert(alert.id)}
                  className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center rounded-lg border border-emerald-300 bg-white px-3 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
                >
                  Mark Covered
                </button>
              </div>
            ))}

            {metrics.openNotes.map((note) => (
              <div
                key={note.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-heading text-sm font-semibold text-[#53565A]">
                    {formatCoupleName(note.memberDisplayName)} •{' '}
                    <span className="font-normal text-[#E06D5E]">
                      {PASTORAL_CATEGORY_LABELS[note.category]}
                    </span>
                  </p>
                  <p className="text-[11px] text-[#53565A]/85 break-words">{note.summary}</p>
                  <p className="text-[10px] text-[#53565A]/65">
                    Assigned: {formatCoupleName(note.caregiverAssigned)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => upsertPastoralCareNote({ ...note, isResolved: true })}
                  className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center rounded-lg border border-gray-200 px-3 text-[11px] font-semibold text-[#53565A] hover:border-emerald-400 hover:text-emerald-700"
                >
                  Resolve
                </button>
              </div>
            ))}
          </div>

          {/* Log New Pastoral Care Alert */}
          <form
            onSubmit={handleAddCareNoteSubmit}
            className="space-y-2.5 rounded-xl border border-gray-200 bg-[#FAF9F6] p-3"
          >
            <p className="text-xs font-semibold text-[#53565A]">Log New Pastoral Alert</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                required
                value={careForm.memberDisplayName}
                onChange={(e) =>
                  setCareForm((p) => ({ ...p, memberDisplayName: e.target.value }))
                }
                placeholder="Couple / Member Name"
                className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-xs text-[#53565A] focus:border-[#E06D5E] focus:outline-none"
              />
              <select
                value={careForm.category}
                onChange={(e) =>
                  setCareForm((p) => ({
                    ...p,
                    category: e.target.value as PastoralCareCategory,
                  }))
                }
                className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-xs text-[#53565A] focus:border-[#E06D5E] focus:outline-none"
              >
                <option value="check_in">Pastoral Check-In</option>
                <option value="illness">Illness &amp; Healing</option>
                <option value="bereavement">Bereavement Care</option>
                <option value="jubilee">Wedding Jubilee</option>
              </select>
            </div>
            <input
              type="text"
              required
              value={careForm.summary}
              onChange={(e) => setCareForm((p) => ({ ...p, summary: e.target.value }))}
              placeholder="Outreach details or prayer intention"
              className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-xs text-[#53565A] focus:border-[#E06D5E] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#E06D5E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C95B4D]"
            >
              <Megaphone className="h-3.5 w-3.5" />
              Save Pastoral Alert
            </button>
          </form>
        </div>
      </MobileQuickGlanceModal>

      {/* 5. ROSTER & PHOTO GALLERY VAULT MODAL */}
      <MobileQuickGlanceModal
        open={activeModal === 'roster_photos'}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        title="Parish Roster & Photo Gallery Vault"
        category="Pillar 3 • Community Directory"
        subtitle={`${metrics.membersCount} Encountered Members • ${metrics.photosCount} Shared Photos`}
        icon={<Users className="h-5 w-5" />}
        iconContainerClass="bg-[#CB333B]/12 text-[#CB333B]"
        primaryHref="/roster"
        primaryCtaLabel="Open Full Parish Roster"
        secondaryHref="/photos"
        secondaryCtaLabel="Open Photo Gallery"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#53565A]/55"
                aria-hidden="true"
              />
              <input
                type="search"
                value={rosterSearch}
                onChange={(e) => setRosterSearch(e.target.value)}
                placeholder="Filter couples, priests, or parish…"
                className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white pl-9 pr-3 text-xs text-[#53565A] focus:border-[#CB333B] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                setFormNotice(null);
                openModal('upload_photo');
              }}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#CB333B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#AD262D]"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload
            </button>
          </div>

          <div className="space-y-1.5">
            {filteredRosterProfiles.map((profile) => (
              <div
                key={profile.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-gray-100 bg-[#FAF9F6] px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#53565A]">
                    {formatCoupleName(formatProfileDirectoryName(profile))}
                  </p>
                  <p className="truncate text-[11px] text-[#53565A]/75">
                    {profile.homeParish || 'Diocese of Parañaque'}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-[#53565A] border border-gray-200">
                  {profile.entityType === 'clergy_religious' ? 'Clergy' : 'Couple'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </MobileQuickGlanceModal>

      {/* 6. UPLOAD PHOTO MODAL */}
      <MobileQuickGlanceModal
        open={activeModal === 'upload_photo'}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        title="Upload Community Photo"
        category="Pillar 3 • Photo Gallery Vault"
        subtitle="Archive Weekend class photos, 4th-Night Reunions, and Love Circle memories."
        icon={<Camera className="h-5 w-5" />}
        iconContainerClass="bg-[#CB333B]/12 text-[#CB333B]"
        primaryHref="/photos"
        primaryCtaLabel="Open Full Photo Vault"
      >
        <form onSubmit={handleUploadPhotoSubmit} className="space-y-3">
          {formNotice && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{formNotice}</span>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#53565A]">Event / Album Title</label>
            <input
              type="text"
              required
              value={photoForm.eventLabel}
              onChange={(e) => setPhotoForm((p) => ({ ...p, eventLabel: e.target.value }))}
              placeholder="e.g., Jan 28 4th-Night Reunion & Salubong"
              className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-[#53565A] focus:border-[#CB333B] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#53565A]">Album Category</label>
              <select
                value={photoForm.category}
                onChange={(e) =>
                  setPhotoForm((p) => ({
                    ...p,
                    category: e.target.value as EventPhotoCategory,
                  }))
                }
                className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-[#53565A] focus:border-[#CB333B] focus:outline-none"
              >
                <option value="community">Community Gathering</option>
                <option value="weekend">Original Weekend</option>
                <option value="enrichment">LCDJ / Enrichment</option>
                <option value="deeper_weekend">Deeper Weekend</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#53565A]">Event Date</label>
              <input
                type="date"
                value={photoForm.eventDate}
                onChange={(e) => setPhotoForm((p) => ({ ...p, eventDate: e.target.value }))}
                className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-[#53565A] focus:border-[#CB333B] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#53565A]">Caption</label>
            <input
              type="text"
              value={photoForm.caption}
              onChange={(e) => setPhotoForm((p) => ({ ...p, caption: e.target.value }))}
              placeholder="Optional caption honoring our couples and clergy"
              className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-[#53565A] focus:border-[#CB333B] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#CB333B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#AD262D]"
          >
            <Camera className="h-4 w-4" />
            Save to Photo Vault
          </button>
        </form>
      </MobileQuickGlanceModal>
    </div>
  );
}
