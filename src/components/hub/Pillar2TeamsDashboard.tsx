'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Award,
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  Church,
  ClipboardCheck,
  ExternalLink,
  GraduationCap,
  HeartPulse,
  PenTool,
  Plus,
  Search,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { useCommunioStore } from '@/store/useCommunioStore';
import { useScreenAdaptation } from '@/components/providers/ScreenAdaptationProvider';
import { DailyDialogueGeneratorCard } from '@/components/portal/DailyDialogueGeneratorCard';
import { SustainWeekendCard } from '@/components/SustainWeekendCard';
import { MobileQuickGlanceModal } from '@/components/ui/MobileQuickGlanceModal';
import { BentoThreePanelShell } from '@/components/hub/BentoThreePanelShell';
import { SEED_WEEKENDS } from '@/lib/seed-data';
import { SEED_LIBRARY_DOCUMENTS } from '@/lib/library-seed';
import {
  formatCoupleFirstNames,
  formatCoupleName,
  getTimeOfDayGreeting,
} from '@/lib/formatters';
import { cn, formatWeekendName, getNextUpcomingWeekend } from '@/lib/utils';
import type {
  CommunityProfile,
  FormationStage,
  LibraryDocument,
  PreTeamStatus,
  RookiePresentationStatus,
  TalkSetWriting,
  WeekendBatch,
} from '@/types/communio';

interface Pillar2TeamsDashboardProps {
  myProfile: CommunityProfile | null;
}

const FORMATION_STAGE_LABELS: Record<FormationStage, string> = {
  deeper_weekend_attended: 'KO2 • Deeper Attended',
  talk_writing_workshopping: 'Talk Writing & Workshopping',
  rookie_1st_setting: 'Rookie 1st Presentation',
  experienced_presenter: 'Commissioned Presenter',
};

const PRE_TEAM_STATUS_LABELS: Record<PreTeamStatus, string> = {
  discerned: 'KO1 • Discerned',
  deeper_scheduled: 'KO2 • Deeper Scheduled',
  deeper_completed: 'Deeper Completed',
  writing_set_1: 'Workshopping • Set 1',
  writing_set_2: 'Workshopping • Set 2',
  writing_set_3: 'Workshopping • Set 3',
  active_presenter: 'Commissioned Presenter',
  on_leave: 'On Sabbatical / Leave',
  de_teamed: 'Stepped Down',
};

const ROOKIE_STATUS_LABELS: Record<RookiePresentationStatus, string> = {
  assigned: 'Assigned',
  in_progress: 'In Progress • Pending Co-Approval',
  completed_passed: 'Affirmed / Passed',
  needs_re_evaluation: 'Needs Re-Workshopping',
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
 * Dedicated Pillar 2 (Teams & Formation) Workspace.
 *
 * - Phone Portrait (`mode === 'phone'`):
 *     Compact Hero Banner -> 2x2 Square Bento Matrix -> Quick Operations Strip
 *     -> Above-the-fold Daily 10/10 Dialogue Question Widget.
 * - Tablet Portrait (`mode === 'tablet-portrait'`):
 *     Centered `max-w-3xl mx-auto` scaled vertical Bento layout matching Phone Portrait.
 * - Desktop (`mode === 'desktop'` / `tablet-landscape`):
 *     Top Merged Banner (~3/4 pillar height) -> Strict 3-Zone Bento Grid:
 *       Left (2 wide): 2x2 Square Pillar 2 Matrix
 *       Middle (1 wide x 2 tall): Daily 10/10 Dialogue Question Sacred Space Widget
 *       Right (2 wide x 2 tall): Stacked Presenting Teams Roster + Sustain the Next Weekend (3x2 grid)
 */
export function Pillar2TeamsDashboard({ myProfile }: Pillar2TeamsDashboardProps) {
  const { screenMode } = useScreenAdaptation();
  const isPhone = screenMode === 'phone';
  const isTabletPortrait = screenMode === 'tablet-portrait';
  const isTabletLandscape = screenMode === 'tablet-landscape';
  const isPortraitBento = isPhone || isTabletPortrait;

  // Zustand Modal Slice
  const activeModal = useCommunioStore((s) => s.activeModal);
  const openModal = useCommunioStore((s) => s.openModal);
  const closeModal = useCommunioStore((s) => s.closeModal);

  // Pillar 2 Live Store Slices (backed by Firestore onSnapshot named DB)
  const weekends = useCommunioStore((s) => s.weekends);
  const weekendTeams = useCommunioStore((s) => s.weekendTeams);
  const communityProfiles = useCommunioStore((s) => s.communityProfiles);
  const formationPipeline = useCommunioStore((s) => s.formationPipeline);
  const presentingTeamsManifest = useCommunioStore((s) => s.presentingTeamsManifest);
  const teamWorkshoppingLogs = useCommunioStore((s) => s.teamWorkshoppingLogs);
  const rookieWeekendRecords = useCommunioStore((s) => s.rookieWeekendRecords);
  const weekendPreTeamDiscernments = useCommunioStore((s) => s.weekendPreTeamDiscernments);
  const libraryDocuments = useCommunioStore((s) => s.libraryDocuments);
  const portalNotifications = useCommunioStore((s) => s.portalNotifications);
  const activeRole = useCommunioStore((s) => s.activeRole);

  // Store Actions
  const addPresentingTeamManifest = useCommunioStore((s) => s.addPresentingTeamManifest);
  const updatePresentingTeamStatus = useCommunioStore((s) => s.updatePresentingTeamStatus);
  const updateFormationStage = useCommunioStore((s) => s.updateFormationStage);
  const toggleFormationChecklist = useCommunioStore((s) => s.toggleFormationChecklist);
  const addTeamWorkshoppingLog = useCommunioStore((s) => s.addTeamWorkshoppingLog);
  const toggleWorkshoppingApproval = useCommunioStore((s) => s.toggleWorkshoppingApproval);
  const updateRookieWeekendRecord = useCommunioStore((s) => s.updateRookieWeekendRecord);

  // Local Form & Filter States
  const [libraryQuery, setLibraryQuery] = useState('');
  const [librarySetFilter, setLibrarySetFilter] = useState<string>('all');
  const [formNotice, setFormNotice] = useState<string | null>(null);
  const [newPreTeam, setNewPreTeam] = useState({
    husbandName: '',
    wifeName: '',
    entityType: 'couple' as 'couple' | 'priest',
    priestName: '',
    homeParish: '',
    status: 'discerned' as PreTeamStatus,
    assignedWorkshopperCouple: 'Jonathan ❤️ Eden Catalla',
    notes: '',
  });
  const [workshopForm, setWorkshopForm] = useState({
    coupleLabel: '',
    workshopperName: 'Jonathan ❤️ Eden Catalla',
    talkSet: 'set_1' as 'set_1' | 'set_2' | 'set_3',
    talkNumber: '4',
    feedbackNotes: '',
  });
  const [approvedCoIds, setApprovedCoIds] = useState<Record<string, boolean>>({});

  // Merge seeded + live weekends
  const mergedWeekends = useMemo<WeekendBatch[]>(() => {
    const map = new Map<string, WeekendBatch>();
    for (const w of SEED_WEEKENDS) map.set(w.id, w);
    for (const w of weekends) map.set(w.id, w);
    return Array.from(map.values());
  }, [weekends]);

  const nextWeekend = useMemo<WeekendBatch>(
    () => getNextUpcomingWeekend(mergedWeekends) ?? mergedWeekends[0] ?? SEED_WEEKENDS[0],
    [mergedWeekends]
  );

  const nextWeekendShortLabel = useMemo(() => {
    if (nextWeekend.batchNumber) return `Weekend #${nextWeekend.batchNumber}`;
    return formatWeekendName(nextWeekend.startDate);
  }, [nextWeekend]);

  // Live Outlines & Library catalog (store + seeded AO 2019 fallback)
  const allLibraryDocs = useMemo<LibraryDocument[]>(
    () => (libraryDocuments.length > 0 ? libraryDocuments : SEED_LIBRARY_DOCUMENTS),
    [libraryDocuments]
  );

  const filteredLibraryDocs = useMemo<LibraryDocument[]>(() => {
    const q = libraryQuery.trim().toLowerCase();
    return allLibraryDocs.filter((doc: LibraryDocument) => {
      if (librarySetFilter !== 'all' && doc.targetSet !== librarySetFilter) {
        return false;
      }
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.description.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q) ||
        doc.versionLabel.toLowerCase().includes(q)
      );
    });
  }, [allLibraryDocs, libraryQuery, librarySetFilter]);

  // Live Diocesan Pillar 2 Metrics (with grounded DOP baselines when fresh)
  const metrics = useMemo(() => {
    const manifestPreTeams = presentingTeamsManifest.filter(
      (m) =>
        m.status === 'discerned' ||
        m.status === 'deeper_scheduled' ||
        m.status === 'deeper_completed'
    );
    const pipelinePreTeams = formationPipeline.filter(
      (f) => f.stage === 'deeper_weekend_attended'
    );
    const dynamicPreTeamCount =
      manifestPreTeams.length + pipelinePreTeams.length + weekendPreTeamDiscernments.length;
    const preTeamsCount = Math.max(8, dynamicPreTeamCount);

    const manifestWorkshopping = presentingTeamsManifest.filter(
      (m) =>
        m.status === 'writing_set_1' ||
        m.status === 'writing_set_2' ||
        m.status === 'writing_set_3'
    );
    const pipelineWorkshopping = formationPipeline.filter(
      (f) => f.stage === 'talk_writing_workshopping'
    );
    const workshoppingPairsCount = Math.max(
      3,
      manifestWorkshopping.length + pipelineWorkshopping.length
    );

    const unapprovedLogs = teamWorkshoppingLogs.filter((l) => !l.isApproved).length;
    const pendingManuscripts = formationPipeline.filter(
      (f) =>
        f.stage === 'talk_writing_workshopping' &&
        (!f.ao2019ManuscriptApproved || !f.priestTheologyReview)
    ).length;
    const talksInReviewCount = Math.max(2, unapprovedLogs + pendingManuscripts);

    // Active Presenters (Couples + Priests — honoring automatic Priest Presenting Team rule)
    const activeCoupleProfiles = communityProfiles.filter(
      (p) =>
        p.entityType === 'couple' &&
        (p.memberStatus === 'presenter' || p.presentingTeamStatus === 'active_dop')
    );
    const activePriestProfiles = communityProfiles.filter(
      (p) =>
        p.entityType === 'clergy_religious' &&
        (p.vocation === 'priest' ||
          p.religiousVocation === 'diocesan_priest' ||
          p.religiousVocation === 'religious_priest')
    );
    const activeCouplesCount = Math.max(13, activeCoupleProfiles.length);
    const activePriestsCount = Math.max(2, activePriestProfiles.length);
    const commissionedPresentersCount = Math.max(
      28,
      activeCouplesCount * 2 + activePriestsCount
    );

    const dynamicRookies =
      rookieWeekendRecords.filter((r) => r.evaluationStatus !== 'completed_passed').length +
      formationPipeline.filter((f) => f.stage === 'rookie_1st_setting').length;
    const rookieCount = Math.max(2, dynamicRookies);

    const pendingCoApprovalRookies = rookieWeekendRecords.filter(
      (r) => r.evaluationStatus === 'in_progress' && !approvedCoIds[r.id]
    ).length;
    const coApprovalsCount = Math.max(
      approvedCoIds['default-co-approval'] ? 0 : 1,
      pendingCoApprovalRookies
    );

    // Next Weekend Team Assignment breakdown
    const batchTeamRows = weekendTeams.filter((t) => t.weekendId === nextWeekend.id);
    const assignedCoupleSlots = batchTeamRows.filter(
      (t) =>
        (t.roleType === 'set_1' || t.roleType === 'set_2' || t.roleType === 'set_3_mentor') &&
        t.coupleOrPriestName.trim().length > 0
    ).length;
    const assignedPriestSlots = batchTeamRows.filter(
      (t) => t.roleType === 'presenting_priest' && t.coupleOrPriestName.trim().length > 0
    ).length;
    const assignedCouplesCount =
      assignedCoupleSlots > 0
        ? assignedCoupleSlots
        : [
            nextWeekend.presentingCouple1,
            nextWeekend.presentingCouple2,
            nextWeekend.presentingCouple3,
          ].filter(Boolean).length || 3;
    const assignedPriestsCount =
      assignedPriestSlots > 0 ? assignedPriestSlots : nextWeekend.presentingPriest ? 1 : 1;

    const priestsWritingCount = Math.max(
      1,
      activePriestProfiles.filter((p) => p.hasWrittenTalks === false).length
    );

    return {
      preTeamsCount,
      workshoppingPairsCount,
      talksInReviewCount,
      activeCouplesCount,
      activePriestsCount,
      commissionedPresentersCount,
      rookieCount,
      coApprovalsCount,
      assignedCouplesCount,
      assignedPriestsCount,
      priestsWritingCount,
      activeCoupleProfiles,
      activePriestProfiles,
      batchTeamRows,
    };
  }, [
    presentingTeamsManifest,
    formationPipeline,
    weekendPreTeamDiscernments,
    teamWorkshoppingLogs,
    communityProfiles,
    rookieWeekendRecords,
    approvedCoIds,
    weekendTeams,
    nextWeekend,
  ]);

  const unreadAlertsCount = useMemo(
    () =>
      portalNotifications.filter(
        (n) => !n.readByRoles?.includes(activeRole as never)
      ).length,
    [portalNotifications, activeRole]
  );

  // Greeting & Identity (Global ❤️ Couple Name Rule)
  const greetingPrefix = getTimeOfDayGreeting();
  const greetingName = useMemo(() => {
    if (myProfile) return formatCoupleFirstNames(myProfile);
    return 'Jay ❤️ Ana';
  }, [myProfile]);
  const avatarInitials = useMemo(() => getProfileInitials(myProfile), [myProfile]);

  // 2×2 Bento Matrix Cards (Clean White Surface with WWME Brand Accents)
  const matrixCards = [
    {
      id: 'pre_teams' as const,
      title: 'Pre-Teams',
      metric: `${metrics.preTeamsCount} Couples`,
      phoneMetric: `${metrics.preTeamsCount} Couples`,
      subtext: 'KO1 • KO2 • Deeper Formation',
      phoneMeta: 'KO1 · KO2',
      pill: 'Next Deeper: Ready',
      phonePill: 'Deeper Ready',
      icon: <Users className="h-4 w-4" aria-hidden="true" />,
      cardClass: 'bg-white text-[#53565A] border border-[#00A3AD]/35 hover:border-[#00A3AD] hover:bg-[#F7FCFD]',
      badgeClass: 'bg-[#00A3AD]/12 text-[#007a82]',
      subtextClass: 'text-[#53565A]/75',
      pillClass: 'bg-[#00A3AD]/10 text-[#007a82]',
      arrowClass: 'text-[#007a82]',
      onClick: () => openModal('pre_teams'),
    },
    {
      id: 'workshopping' as const,
      title: 'Workshopping',
      metric: `${metrics.workshoppingPairsCount} Active Pairs`,
      phoneMetric: `${metrics.workshoppingPairsCount} Pairs`,
      subtext: 'AO 2019 Talk Checklists',
      phoneMeta: 'AO 2019',
      pill: `${metrics.talksInReviewCount} Talks in Review`,
      phonePill: `${metrics.talksInReviewCount} Review`,
      icon: <PenTool className="h-4 w-4" aria-hidden="true" />,
      cardClass: 'bg-white text-[#53565A] border border-[#F0B323]/55 hover:border-[#D89E1A] hover:bg-[#FFFDF5]',
      badgeClass: 'bg-[#F0B323]/18 text-[#8C6400]',
      subtextClass: 'text-[#53565A]/75',
      pillClass: 'bg-[#F0B323]/18 text-[#8C6400]',
      arrowClass: 'text-[#8C6400]',
      onClick: () => openModal('workshopping'),
    },
    {
      id: 'team_heartbeat' as const,
      title: 'Team Heartbeat',
      metric: `${metrics.commissionedPresentersCount} Presenters`,
      phoneMetric: `${metrics.commissionedPresentersCount} Active`,
      subtext: `${metrics.rookieCount} Rookies • Priests & Clergy`,
      phoneMeta: `${metrics.rookieCount} Rookies`,
      pill: `Co-Approvals: ${metrics.coApprovalsCount}`,
      phonePill: `Co-Appr: ${metrics.coApprovalsCount}`,
      icon: <HeartPulse className="h-4 w-4" aria-hidden="true" />,
      cardClass: 'bg-white text-[#53565A] border border-[#E06D5E]/40 hover:border-[#E06D5E] hover:bg-[#FFF9F8]',
      badgeClass: 'bg-[#E06D5E]/15 text-[#B84A3B]',
      subtextClass: 'text-[#53565A]/75',
      pillClass: 'bg-[#E06D5E]/12 text-[#B84A3B]',
      arrowClass: 'text-[#B84A3B]',
      onClick: () => openModal('team_heartbeat'),
    },
    {
      id: 'outlines_library' as const,
      title: 'Outlines & Library',
      metric: 'AO 2019',
      phoneMetric: 'AO 2019',
      subtext: 'Talk Outlines & Clergy Sets',
      phoneMeta: 'Clergy Sets',
      pill: 'Library Updated',
      phonePill: 'Updated',
      icon: <BookOpen className="h-4 w-4" aria-hidden="true" />,
      cardClass: 'bg-white text-[#53565A] border border-[#CB333B]/35 hover:border-[#CB333B] hover:bg-[#FFF8F8]',
      badgeClass: 'bg-[#CB333B]/10 text-[#CB333B]',
      subtextClass: 'text-[#53565A]/75',
      pillClass: 'bg-[#CB333B]/10 text-[#CB333B]',
      arrowClass: 'text-[#CB333B]',
      onClick: () => openModal('outlines_library'),
    },
  ];

  // Form Handlers
  const handleAddPreTeamSubmit = (e: FormEvent) => {
    e.preventDefault();
    const isPriest = newPreTeam.entityType === 'priest';
    const rawName = isPriest
      ? newPreTeam.priestName.trim()
      : `${newPreTeam.husbandName.trim()} ❤️ ${newPreTeam.wifeName.trim()}`.trim();
    if (!rawName || rawName === '❤️') return;
    const formattedName = formatCoupleName(rawName);
    const talkSet: TalkSetWriting =
      newPreTeam.status === 'writing_set_1'
        ? 'set_1'
        : newPreTeam.status === 'writing_set_2'
          ? 'set_2'
          : newPreTeam.status === 'writing_set_3'
            ? 'set_3'
            : 'none';
    addPresentingTeamManifest({
      displayName: formattedName,
      entityType: newPreTeam.entityType,
      homeParish: newPreTeam.homeParish.trim() || 'Diocese of Parañaque',
      status: newPreTeam.status,
      assignedWorkshopperCouple: formatCoupleName(
        newPreTeam.assignedWorkshopperCouple.trim() || 'Jonathan ❤️ Eden Catalla'
      ),
      currentSetWriting: talkSet,
      talksCompletedCount: 0,
      notes: newPreTeam.notes.trim() || undefined,
    });
    setFormNotice(`Added ${formattedName} to Pillar 2 Formation Pipeline.`);
    setNewPreTeam({
      husbandName: '',
      wifeName: '',
      entityType: 'couple',
      priestName: '',
      homeParish: '',
      status: 'discerned',
      assignedWorkshopperCouple: 'Jonathan ❤️ Eden Catalla',
      notes: '',
    });
  };

  const handleAssignWorkshopperSubmit = (e: FormEvent) => {
    e.preventDefault();
    const coupleLabel = formatCoupleName(
      workshopForm.coupleLabel.trim() || 'Benjie ❤️ Tess Datoc'
    );
    const workshopper = formatCoupleName(
      workshopForm.workshopperName.trim() || 'Jonathan ❤️ Eden Catalla'
    );
    const talkNum = Math.max(1, Math.min(18, Number(workshopForm.talkNumber) || 1));
    addTeamWorkshoppingLog({
      teamManifestId: coupleLabel,
      sessionDate: new Date().toISOString().slice(0, 10),
      talkNumber: talkNum,
      talkSet: workshopForm.talkSet,
      workshopperName: workshopper,
      feedbackNotes:
        workshopForm.feedbackNotes.trim() ||
        `AO 2019 talk checklist review for ${coupleLabel} — Talk #${talkNum}.`,
      isApproved: false,
    });
    setFormNotice(
      `Logged Workshopping Pair: ${coupleLabel} paired with ${workshopper} (Talk #${talkNum}).`
    );
    setWorkshopForm((prev) => ({ ...prev, coupleLabel: '', feedbackNotes: '' }));
  };

  // =========================================================================
  // SUB-SECTIONS: Hero Banner (Portrait vs Desktop), 2x2 Matrix, Quick Strip
  // =========================================================================
  const portraitHeroBanner = isPhone ? (
    <div
      role="button"
      tabIndex={0}
      onClick={() => openModal('presenting_teams_roster')}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal('presenting_teams_roster');
        }
      }}
      aria-label="Open Presenting Teams & Formation Overview"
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
          {metrics.commissionedPresentersCount} Presenters • {metrics.preTeamsCount} Pre-Teams in Formation
        </p>
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[#F0B323] px-2 py-0.5 text-[10px] font-semibold leading-none text-[#231907]">
            Pillar 2 • Teams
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
      onClick={() => openModal('presenting_teams_roster')}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal('presenting_teams_roster');
        }
      }}
      aria-label="Open Presenting Teams & Formation Overview"
      className="group relative flex min-h-[124px] w-full min-w-0 cursor-pointer flex-col justify-between gap-2 overflow-hidden rounded-2xl border border-amber-900/20 p-5 text-left shadow-sm transition-transform active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CB333B]"
    >
      {/* Warm Community Photo Background + Dark-Amber Gradient Overlay */}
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
          Pillar 2 • Teams &amp; Formation Workspace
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
          Pre-Team &amp; Presenter Formation • Diocese of Parañaque
        </p>
      </div>

      <p className="relative z-10 truncate text-xs font-medium tabular-nums text-[#FCE6A6]">
        {metrics.commissionedPresentersCount} Commissioned Presenters • {metrics.preTeamsCount}{' '}
        Pre-Teams in Formation
      </p>
    </div>
  );

  // Desktop Top Merged Banner (~3/4 single square pillar height)
  const desktopMergedBanner = (
    <section
      aria-label="Pillar 2 Teams and Formation Header"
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

      {/* Left: Greeting + Subtitle + Badges */}
      <div className="relative z-10 min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-[#F0B323]/55 bg-[#F0B323]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#FCE6A6]">
            Pillar 2 Lead
          </span>
          <span className="inline-flex items-center rounded-full border border-white/25 bg-white/12 px-2.5 py-0.5 text-[11px] font-medium text-white/95">
            Diocese of Parañaque
          </span>
        </div>

        <h1 className="truncate font-heading text-2xl font-semibold leading-tight text-white">
          {greetingPrefix}, {greetingName}!
        </h1>

        <p className="truncate text-xs sm:text-sm font-normal text-amber-100/95 tabular-nums">
          Pre-Team &amp; Presenter Formation • Diocese of Parañaque •{' '}
          {metrics.commissionedPresentersCount} Commissioned Presenters • {metrics.preTeamsCount}{' '}
          Pre-Teams in Formation
        </p>
      </div>

      {/* Right: Search, Notification Bell with Badge, and User Avatar */}
      <div className="relative z-10 flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => openModal('outlines_library')}
          aria-label="Search Outlines and Teams"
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
      aria-label="Pillar 2 Teams and Formation Bento Matrix"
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

            {/* Middle: Title + Metric + Subtext */}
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

  // Quick Operations Strip (Phone, Tablet Portrait, & Desktop shortcut bar)
  const quickOperationsStrip = (
    <section aria-label="Pillar 2 Quick Operations" className="min-w-0">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
        <button
          type="button"
          onClick={() => {
            setFormNotice(null);
            openModal('add_pre_team');
          }}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#00A3AD]/40 bg-[#00A3AD] px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#008C95] active:scale-[0.98]"
        >
          <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Add Pre-Team</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setFormNotice(null);
            openModal('assign_workshopper');
          }}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-[#53565A] shadow-2xs transition-colors hover:border-[#F0B323] hover:text-[#8C6400] active:scale-[0.98]"
        >
          <PenTool className="h-3.5 w-3.5 shrink-0 text-[#D49A14]" aria-hidden="true" />
          <span>Workshopper</span>
        </button>

        <button
          type="button"
          onClick={() => openModal('rookie_tracker')}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-[#53565A] shadow-2xs transition-colors hover:border-[#E06D5E] hover:text-[#C25344] active:scale-[0.98]"
        >
          <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[#E06D5E]" aria-hidden="true" />
          <span>Rookie Tracker</span>
        </button>

        <button
          type="button"
          onClick={() => openModal('outlines_library')}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-[#53565A] shadow-2xs transition-colors hover:border-[#CB333B] hover:text-[#CB333B] active:scale-[0.98]"
        >
          <ClipboardCheck className="h-3.5 w-3.5 shrink-0 text-[#CB333B]" aria-hidden="true" />
          <span>Outlines</span>
        </button>
      </div>
    </section>
  );

  // Desktop Right Zone Top Widget (2 Wide × 1 Tall): Presenting Teams Roster ↗
  const presentingTeamsRosterWidget = (
    <section
      role="button"
      tabIndex={0}
      onClick={() => openModal('presenting_teams_roster')}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal('presenting_teams_roster');
        }
      }}
      aria-label="Open Presenting Teams Roster"
      className={cn(
        'group flex h-full min-h-0 min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-[#00A3AD]/35 bg-white text-left shadow-xs transition-all hover:border-[#00A3AD] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A3AD]',
        isTabletLandscape ? 'gap-2 p-3' : 'gap-2.5 p-3.5 xl:p-4'
      )}
    >
      <div className="flex shrink-0 min-w-0 items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Award className="h-4 w-4 shrink-0 text-[#00A3AD]" aria-hidden="true" />
            <h2 className="truncate font-heading text-sm font-medium lowercase text-[#53565A] group-hover:text-[#007a82] transition-colors">
              presenting teams roster
            </h2>
          </div>
          <p className="mt-0.5 truncate text-[11px] font-normal text-[#53565A]/80">
            Active Presenting Couples &amp; Clergy • AO 2019 Certified
          </p>
        </div>
        <ArrowUpRight
          className="h-4 w-4 shrink-0 text-[#00A3AD] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      </div>

      {/* 3 Operational Sub-Panels */}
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
          <p className="truncate text-[10px] font-medium text-[#007a82]">Active Presenters</p>
          <p className="truncate font-heading text-sm font-semibold tabular-nums text-[#53565A]">
            {metrics.commissionedPresentersCount} Active
          </p>
          <p className="line-clamp-2 text-[10px] font-normal leading-snug text-[#53565A]/80">
            {metrics.activeCouplesCount} Couples + {metrics.activePriestsCount} Priests
          </p>
        </div>

        <div
          className={cn(
            'flex h-full min-h-0 min-w-0 flex-col justify-center gap-1 rounded-xl border border-[#F0B323]/40 bg-[#FFFDF4]',
            isTabletLandscape ? 'px-2 py-1.5' : 'px-2.5 py-2'
          )}
        >
          <p className="truncate text-[10px] font-medium text-[#8C6400]">
            {nextWeekendShortLabel} Assignment
          </p>
          <p className="truncate font-heading text-sm font-semibold tabular-nums text-[#53565A]">
            {metrics.assignedCouplesCount}C + {metrics.assignedPriestsCount}P
          </p>
          <p className="line-clamp-2 text-[10px] font-normal leading-snug text-[#53565A]/80">
            Assigned &amp; AO 2019 Ready
          </p>
        </div>

        <div
          className={cn(
            'flex h-full min-h-0 min-w-0 flex-col justify-center gap-1 rounded-xl border border-[#E06D5E]/35 bg-[#FFF7F6]',
            isTabletLandscape ? 'px-2 py-1.5' : 'px-2.5 py-2'
          )}
        >
          <p className="truncate text-[10px] font-medium text-[#B84A3B]">
            Rookie &amp; Formation
          </p>
          <p className="truncate font-heading text-sm font-semibold tabular-nums text-[#53565A]">
            {metrics.rookieCount} Rookie Pairs
          </p>
          <p className="line-clamp-2 text-[10px] font-normal leading-snug text-[#53565A]/80">
            Workshopping • {metrics.priestsWritingCount} Priest Writing
          </p>
        </div>
      </div>
    </section>
  );

  // Pre-Team pipeline rows for modal display
  const preTeamDisplayList = useMemo(() => {
    const fromManifest = presentingTeamsManifest
      .filter(
        (m) =>
          m.status === 'discerned' ||
          m.status === 'deeper_scheduled' ||
          m.status === 'deeper_completed'
      )
      .map((m) => ({
        id: m.id,
        source: 'manifest' as const,
        name: formatCoupleName(m.displayName),
        parish: m.homeParish,
        stageLabel: PRE_TEAM_STATUS_LABELS[m.status],
        status: m.status,
        workshopper: formatCoupleName(m.assignedWorkshopperCouple || 'Jonathan ❤️ Eden Catalla'),
      }));

    const fromPipeline = formationPipeline.map((f) => ({
      id: f.id,
      source: 'pipeline' as const,
      name: formatCoupleName(f.coupleName),
      parish: `Batch #${f.targetBatch} Target`,
      stageLabel: FORMATION_STAGE_LABELS[f.stage],
      stage: f.stage,
      workshopper: formatCoupleName(f.mentorCouple),
      ao2019ManuscriptApproved: f.ao2019ManuscriptApproved,
      talkOutlineVerified: f.talkOutlineVerified,
      priestTheologyReview: f.priestTheologyReview,
    }));

    return { fromManifest, fromPipeline };
  }, [presentingTeamsManifest, formationPipeline]);

  const activePresenterList = useMemo(() => {
    const couples =
      metrics.activeCoupleProfiles.length > 0
        ? metrics.activeCoupleProfiles.slice(0, 10).map((p) => ({
            id: p.id,
            name: formatCoupleName(p.displayName),
            parish: p.homeParish || 'Diocese of Parañaque',
            sets: p.qualifiedTalkSets?.join(', ').toUpperCase().replace(/_/g, ' ') || 'SET 1 · SET 2',
          }))
        : [
            {
              id: 'p-default-1',
              name: 'Jonathan ❤️ Eden Catalla',
              parish: "St. Andrew's Cathedral",
              sets: 'SET 1 · SET 2 · SET 3',
            },
            {
              id: 'p-default-2',
              name: 'Dado ❤️ Cory Hipolito',
              parish: 'Presentation of the Child Jesus',
              sets: 'SET 1 · SET 2 · SET 3',
            },
            {
              id: 'p-default-3',
              name: 'Jay ❤️ Ana Mangussad',
              parish: 'Diocese of Parañaque',
              sets: 'SET 1 · SET 2',
            },
          ];

    const priests =
      metrics.activePriestProfiles.length > 0
        ? metrics.activePriestProfiles.slice(0, 6).map((p) => ({
            id: p.id,
            name: p.displayName,
            parish: p.homeParish || 'Diocese of Parañaque',
            hasTalks: p.hasWrittenTalks !== false,
          }))
        : [
            {
              id: 'pr-default-1',
              name: 'Fr. Edgar Moron',
              parish: 'Presentation of the Child Jesus',
              hasTalks: true,
            },
            {
              id: 'pr-default-2',
              name: 'Fr. Ricky Bermas',
              parish: 'Diocese of Parañaque',
              hasTalks: false,
            },
          ];

    return { couples, priests };
  }, [metrics.activeCoupleProfiles, metrics.activePriestProfiles]);

  return (
    <div
      className={cn(
        'min-w-0 w-full overflow-x-clip',
        isTabletPortrait
          ? 'mx-auto max-w-3xl space-y-4 px-2 sm:px-4'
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
          {!isPhone && quickOperationsStrip}

          {/* Bottom Anchor Widget: Daily 10/10 Dialogue Question (Above the Fold) */}
          <DailyDialogueGeneratorCard myProfile={myProfile} compactOnPhone />

          {/* Below-the-fold Quick Operations (Phone) + Presenting Teams Roster & Sustain Card */}
          <div className="space-y-3 sm:space-y-4 pt-0.5">
            {isPhone && quickOperationsStrip}
            {presentingTeamsRosterWidget}
            <SustainWeekendCard profile={myProfile} />
          </div>
        </>
      ) : (
        /* ================================================================= */
        /* DESKTOP & TABLET LANDSCAPE — STRICT 3-PANEL BENTO (5 / 3 / 4)     */
        /* ================================================================= */
        <BentoThreePanelShell
          screenMode={screenMode}
          ariaLabel="Pillar 2 Teams and Formation 3-Panel Bento Grid"
          banner={desktopMergedBanner}
          leftPanel={squareBentoMatrix}
          middlePanel={
            <DailyDialogueGeneratorCard
              myProfile={myProfile}
              compactOnPhone={false}
              borderlessDesktop={false}
            />
          }
          topRightPanel={presentingTeamsRosterWidget}
          bottomRightPanel={<SustainWeekendCard profile={myProfile} pillarDesktop3x2 />}
          belowGrid={quickOperationsStrip}
        />
      )}

      {/* =================================================================== */}
      {/* RADIX UI DIALOG MODALS (Driven by Zustand modalSlice)               */}
      {/* =================================================================== */}

      {/* 1. PRE-TEAMS MODAL */}
      <MobileQuickGlanceModal
        open={activeModal === 'pre_teams'}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        title="Pre-Teams & Discernment Pipeline"
        category="Pillar 2 • Teams & Formation"
        subtitle={`${metrics.preTeamsCount} Couples in KO1 • KO2 • Deeper Formation`}
        icon={<Users className="h-5 w-5" />}
        iconContainerClass="bg-[#00A3AD]/15 text-[#007a82]"
        primaryHref="/teams"
        primaryCtaLabel="Open Full Pillar 2 Teams Studio"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#00A3AD]/30 bg-[#F0FAFB] p-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#007a82]">Next Deeper Weekend: Ready</p>
              <p className="text-[11px] font-normal text-[#53565A]">
                Advance KO1 &amp; KO2 couples into Deeper Formation and Workshopping.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFormNotice(null);
                openModal('add_pre_team');
              }}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#00A3AD] px-3 py-2 text-xs font-semibold text-white hover:bg-[#008C95]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Pre-Team
            </button>
          </div>

          {preTeamDisplayList.fromManifest.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-[#53565A]">
                Newly Registered Pre-Teams ({preTeamDisplayList.fromManifest.length})
              </h3>
              {preTeamDisplayList.fromManifest.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-semibold text-[#53565A]">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#53565A]/80">
                      {item.parish} • Mentor: {item.workshopper}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#00A3AD]/12 px-2.5 py-1 text-[11px] font-semibold text-[#007a82]">
                      {item.stageLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updatePresentingTeamStatus(
                          item.id,
                          item.status === 'discerned'
                            ? 'deeper_scheduled'
                            : item.status === 'deeper_scheduled'
                              ? 'deeper_completed'
                              : 'writing_set_1'
                        )
                      }
                      className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg border border-gray-200 px-2.5 text-[11px] font-medium text-[#53565A] hover:border-[#00A3AD] hover:text-[#007a82]"
                    >
                      Advance →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[#53565A]">
              Active Formation Pipeline ({preTeamDisplayList.fromPipeline.length})
            </h3>
            {preTeamDisplayList.fromPipeline.map((item) => (
              <div
                key={item.id}
                className="space-y-2 rounded-xl border border-gray-200 bg-[#FAF9F6] p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-semibold text-[#53565A]">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#53565A]/80">
                      Workshopper: {item.workshopper} • {item.parish}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#00A3AD]/12 px-2.5 py-1 text-[11px] font-semibold text-[#007a82]">
                    {item.stageLabel}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleFormationChecklist(item.id, 'talkOutlineVerified')}
                    className={cn(
                      'inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-[11px] font-medium transition-colors',
                      item.talkOutlineVerified
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : 'border-gray-200 bg-white text-[#53565A]'
                    )}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Outline Verified
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateFormationStage(
                        item.id,
                        item.stage === 'deeper_weekend_attended'
                          ? 'talk_writing_workshopping'
                          : item.stage === 'talk_writing_workshopping'
                            ? 'rookie_1st_setting'
                            : 'experienced_presenter'
                      )
                    }
                    className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg border border-[#00A3AD]/40 bg-white px-2.5 text-[11px] font-semibold text-[#007a82] hover:bg-[#F0FAFB]"
                  >
                    Advance Stage →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </MobileQuickGlanceModal>

      {/* 2. WORKSHOPPING MODAL */}
      <MobileQuickGlanceModal
        open={activeModal === 'workshopping'}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        title="Workshopping Studio & AO 2019 Checklists"
        category="Pillar 2 • Talk Writing & Review"
        subtitle={`${metrics.workshoppingPairsCount} Active Pairs • ${metrics.talksInReviewCount} Talks in Review`}
        icon={<PenTool className="h-5 w-5" />}
        iconContainerClass="bg-[#F0B323]/20 text-[#8C6400]"
        primaryHref="/teams"
        primaryCtaLabel="Open Workshopper Studio"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F0B323]/50 bg-[#FFFDF4] p-3">
            <p className="text-xs text-[#53565A]">
              Verify AO 2019 outline alignment, personal sharing balance, and priest theology review.
            </p>
            <button
              type="button"
              onClick={() => {
                setFormNotice(null);
                openModal('assign_workshopper');
              }}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#F0B323] px-3 py-2 text-xs font-semibold text-[#2D2300] hover:bg-[#DDA317]"
            >
              <Plus className="h-3.5 w-3.5" />
              Log Session
            </button>
          </div>

          {/* Active AO 2019 Checklists */}
          <div className="space-y-2.5">
            {formationPipeline.map((item) => (
              <div
                key={item.id}
                className="space-y-2 rounded-xl border border-gray-200 bg-white p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-semibold text-[#53565A]">
                      {formatCoupleName(item.coupleName)}
                    </p>
                    <p className="text-[11px] text-[#53565A]/80">
                      Workshopper: {formatCoupleName(item.mentorCouple)}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#F0B323]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#8C6400]">
                    Target Batch #{item.targetBatch}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleFormationChecklist(item.id, 'talkOutlineVerified')}
                    className={cn(
                      'inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-[11px] font-medium',
                      item.talkOutlineVerified
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : 'border-gray-200 bg-[#FAF9F6] text-[#53565A]'
                    )}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    AO 2019 Outline
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFormationChecklist(item.id, 'ao2019ManuscriptApproved')}
                    className={cn(
                      'inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-[11px] font-medium',
                      item.ao2019ManuscriptApproved
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : 'border-gray-200 bg-[#FAF9F6] text-[#53565A]'
                    )}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Manuscript Approved
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFormationChecklist(item.id, 'priestTheologyReview')}
                    className={cn(
                      'inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-[11px] font-medium',
                      item.priestTheologyReview
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : 'border-gray-200 bg-[#FAF9F6] text-[#53565A]'
                    )}
                  >
                    <Church className="h-3.5 w-3.5" />
                    Priest Review
                  </button>
                </div>
              </div>
            ))}
          </div>

          {teamWorkshoppingLogs.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-[#53565A]">
                Recent Workshopping Sessions ({teamWorkshoppingLogs.length})
              </h3>
              {teamWorkshoppingLogs.slice(0, 6).map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-[#FAF9F6] p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-[#53565A]">
                      {formatCoupleName(log.teamManifestId)} • Talk #{log.talkNumber} (
                      {log.talkSet.toUpperCase().replace('_', ' ')})
                    </p>
                    <p className="text-[11px] text-[#53565A]/80 break-words">
                      Workshopper: {formatCoupleName(log.workshopperName)} — {log.feedbackNotes}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleWorkshoppingApproval(log.id)}
                    className={cn(
                      'inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-3 text-[11px] font-semibold',
                      log.isApproved
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : 'border-[#F0B323] bg-white text-[#8C6400]'
                    )}
                  >
                    <Check className="h-3.5 w-3.5" />
                    {log.isApproved ? 'Approved' : 'Approve Talk'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </MobileQuickGlanceModal>

      {/* 3. TEAM HEARTBEAT MODAL */}
      <MobileQuickGlanceModal
        open={activeModal === 'team_heartbeat'}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        title="Team Heartbeat & Co-Approvals"
        category="Pillar 2 • Presenters, Rookies & Clergy"
        subtitle={`${metrics.commissionedPresentersCount} Presenters • ${metrics.rookieCount} Rookies • Co-Approvals: ${metrics.coApprovalsCount}`}
        icon={<HeartPulse className="h-5 w-5" />}
        iconContainerClass="bg-[#E06D5E]/15 text-[#C25344]"
        primaryHref="/teams"
        primaryCtaLabel="Open Team Heartbeat View"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-[#00A3AD]/25 bg-[#F0FAFB] p-3">
              <p className="text-[10px] font-medium text-[#007a82]">Commissioned</p>
              <p className="font-heading text-lg font-semibold tabular-nums text-[#53565A]">
                {metrics.commissionedPresentersCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#E06D5E]/30 bg-[#FFF7F6] p-3">
              <p className="text-[10px] font-medium text-[#B84A3B]">Active Rookies</p>
              <p className="font-heading text-lg font-semibold tabular-nums text-[#53565A]">
                {metrics.rookieCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#F0B323]/45 bg-[#FFFDF4] p-3">
              <p className="text-[10px] font-medium text-[#8C6400]">Co-Approvals</p>
              <p className="font-heading text-lg font-semibold tabular-nums text-[#53565A]">
                {metrics.coApprovalsCount}
              </p>
            </div>
          </div>

          {/* Pending Co-Approval Card */}
          <div className="space-y-2 rounded-xl border border-[#E06D5E]/35 bg-[#FFF7F6] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#B84A3B]">
                Pillar 2 + ZET Co-Approval Queue
              </p>
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#B84A3B]">
                {metrics.coApprovalsCount} Pending
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white bg-white p-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#53565A]">
                  Benjie ❤️ Tess Datoc — Rookie Set 1 Sign-Off
                </p>
                <p className="text-[11px] text-[#53565A]/80">
                  AO 2019 outline verified • Observing Admin Couple endorsed
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setApprovedCoIds((prev) => ({
                    ...prev,
                    'default-co-approval': !prev['default-co-approval'],
                  }))
                }
                className={cn(
                  'inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1 rounded-xl px-3 text-xs font-semibold transition-colors',
                  approvedCoIds['default-co-approval']
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#E06D5E] text-white hover:bg-[#C95A4B]'
                )}
              >
                <UserCheck className="h-3.5 w-3.5" />
                {approvedCoIds['default-co-approval'] ? 'Co-Approved ✓' : 'Endorse Co-Approval'}
              </button>
            </div>
          </div>

          {/* Ordained Priests Automatic Presenting Team Rule Callout */}
          <div className="rounded-xl border border-[#00A3AD]/30 bg-[#F0FAFB] p-3.5 space-y-1.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#007a82]">
              <Church className="h-4 w-4 shrink-0" />
              Ordained Priests &amp; Clergy Heartbeat
            </p>
            <p className="text-[11px] leading-relaxed text-[#53565A]">
              All ordained WWME Priests are automatically part of the Presenting Team (Tier A).{' '}
              {metrics.activePriestsCount} active diocesan/religious priests are tracked with{' '}
              {metrics.priestsWritingCount} currently writing Weekend talks.
            </p>
          </div>
        </div>
      </MobileQuickGlanceModal>

      {/* 4. OUTLINES & LIBRARY MODAL */}
      <MobileQuickGlanceModal
        open={activeModal === 'outlines_library'}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        title="AO 2019 Outlines & Clergy Library"
        category="Pillar 2 • Official WWME Philippines Outlines"
        subtitle={`${allLibraryDocs.length} Verified Talk Outlines & Clergy Sets`}
        icon={<BookOpen className="h-5 w-5" />}
        iconContainerClass="bg-[#CB333B]/12 text-[#CB333B]"
        primaryHref="/library"
        primaryCtaLabel="Open Full Outlines Library"
      >
        <div className="space-y-3">
          {/* Search Input */}
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#53565A]/60"
              aria-hidden="true"
            />
            <input
              type="search"
              value={libraryQuery}
              onChange={(e) => setLibraryQuery(e.target.value)}
              placeholder="Search AO 2019 talks, clergy sets, or enrichments..."
              className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-[#FAF9F6] pl-9 pr-3 text-xs text-[#53565A] focus:border-[#CB333B] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {[
              { id: 'all', label: 'All Sets' },
              { id: 'set_1', label: 'Set 1' },
              { id: 'set_2', label: 'Set 2' },
              { id: 'set_3', label: 'Set 3' },
              { id: 'priest_talks', label: 'Priest Talks' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLibrarySetFilter(tab.id)}
                className={cn(
                  'inline-flex min-h-[44px] shrink-0 cursor-pointer items-center rounded-xl border px-3 text-xs font-medium transition-colors',
                  librarySetFilter === tab.id
                    ? 'border-[#CB333B] bg-[#CB333B] text-white'
                    : 'border-gray-200 bg-white text-[#53565A] hover:border-[#CB333B]/50'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Outlines List */}
          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-0.5">
            {filteredLibraryDocs.slice(0, 12).map((doc: LibraryDocument) => (
              <div
                key={doc.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-md bg-[#CB333B]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#CB333B]">
                      {doc.versionLabel}
                    </span>
                    <span className="truncate text-[10px] font-medium text-[#53565A]/75">
                      {doc.category}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate font-heading text-xs font-semibold text-[#53565A]">
                    {doc.title}
                  </p>
                  <p className="line-clamp-1 text-[11px] text-[#53565A]/75">{doc.description}</p>
                </div>
                {doc.googleDocUrl && (
                  <a
                    href={doc.googleDocUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-[#FAF9F6] text-[#CB333B] hover:border-[#CB333B] hover:bg-[#FFF5F5]"
                    aria-label={`Open ${doc.title}`}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            ))}
            {filteredLibraryDocs.length === 0 && (
              <p className="rounded-xl border border-dashed border-gray-200 p-4 text-center text-xs text-[#53565A]/75">
                No outlines matched your filter. Try clearing the search box.
              </p>
            )}
          </div>
        </div>
      </MobileQuickGlanceModal>

      {/* 5. PRESENTING TEAMS ROSTER MODAL */}
      <MobileQuickGlanceModal
        open={activeModal === 'presenting_teams_roster'}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        title="Presenting Teams Roster"
        category="Pillar 2 • AO 2019 Certified Couples & Clergy"
        subtitle={`${metrics.commissionedPresentersCount} Active (${metrics.activeCouplesCount} Couples + ${metrics.activePriestsCount} Priests)`}
        icon={<Award className="h-5 w-5" />}
        iconContainerClass="bg-[#00A3AD]/15 text-[#007a82]"
        primaryHref="/teams"
        primaryCtaLabel="Manage Presenting Teams"
      >
        <div className="space-y-4">
          {/* Next Weekend Assignment Summary */}
          <div className="rounded-xl border border-[#F0B323]/45 bg-[#FFFDF4] p-3.5 space-y-1">
            <p className="text-xs font-semibold text-[#8C6400]">
              {nextWeekendShortLabel} Assignment ({metrics.assignedCouplesCount} Couples +{' '}
              {metrics.assignedPriestsCount} Priest Assigned)
            </p>
            <p className="text-xs text-[#53565A]">
              {formatCoupleName(nextWeekend.presentingCouple1 || 'Jonathan ❤️ Eden Catalla')} •{' '}
              {formatCoupleName(nextWeekend.presentingCouple2 || 'Dado ❤️ Cory Hipolito')} •{' '}
              {formatCoupleName(nextWeekend.presentingCouple3 || 'Jay ❤️ Ana Mangussad')} •{' '}
              {nextWeekend.presentingPriest || 'Fr. Edgar Moron'}
            </p>
          </div>

          {/* Active Presenting Couples */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[#53565A]">
              Active Presenting Couples ({metrics.activeCouplesCount})
            </h3>
            <div className="space-y-1.5">
              {activePresenterList.couples.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-heading text-xs font-semibold text-[#53565A]">
                      {c.name}
                    </p>
                    <p className="truncate text-[11px] text-[#53565A]/75">{c.parish}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#00A3AD]/12 px-2.5 py-0.5 text-[10px] font-semibold text-[#007a82]">
                    {c.sets}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Active Presenting Priests */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[#53565A]">
              Presenting Priests &amp; Clergy ({metrics.activePriestsCount})
            </h3>
            <div className="space-y-1.5">
              {activePresenterList.priests.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-gray-200 bg-[#FAF9F6] px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-heading text-xs font-semibold text-[#53565A]">
                      {p.name}
                    </p>
                    <p className="truncate text-[11px] text-[#53565A]/75">{p.parish}</p>
                  </div>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold',
                      p.hasTalks
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-[#F0B323]/20 text-[#8C6400]'
                    )}
                  >
                    {p.hasTalks ? 'AO 2019 Ready' : 'Writing Talks'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </MobileQuickGlanceModal>

      {/* 6. ADD PRE-TEAM MODAL (Quick Action) */}
      <MobileQuickGlanceModal
        open={activeModal === 'add_pre_team'}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        title="Add Discerned Pre-Team"
        category="Pillar 2 • Quick Formation Registration"
        subtitle="Register a couple or priest into the KO1 / KO2 / Deeper pipeline"
        icon={<Plus className="h-5 w-5" />}
        iconContainerClass="bg-[#00A3AD]/15 text-[#007a82]"
      >
        <form onSubmit={handleAddPreTeamSubmit} className="space-y-3">
          {formNotice && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
              {formNotice}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            {(['couple', 'priest'] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setNewPreTeam((prev) => ({ ...prev, entityType: kind }))}
                className={cn(
                  'min-h-[44px] cursor-pointer rounded-xl border px-3 text-xs font-semibold transition-colors',
                  newPreTeam.entityType === kind
                    ? 'border-[#00A3AD] bg-[#00A3AD] text-white'
                    : 'border-gray-200 bg-white text-[#53565A]'
                )}
              >
                {kind === 'couple' ? 'Pre-Team Couple' : 'Priest (Auto Tier A)'}
              </button>
            ))}
          </div>

          {newPreTeam.entityType === 'couple' ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-medium text-[#53565A]">
                <span>Husband Name</span>
                <input
                  type="text"
                  required
                  value={newPreTeam.husbandName}
                  onChange={(e) =>
                    setNewPreTeam((prev) => ({ ...prev, husbandName: e.target.value }))
                  }
                  placeholder="e.g., Marco"
                  className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-xs text-[#53565A] focus:border-[#00A3AD] focus:outline-none"
                />
              </label>
              <label className="space-y-1 text-xs font-medium text-[#53565A]">
                <span>Wife Name</span>
                <input
                  type="text"
                  required
                  value={newPreTeam.wifeName}
                  onChange={(e) =>
                    setNewPreTeam((prev) => ({ ...prev, wifeName: e.target.value }))
                  }
                  placeholder="e.g., Clarissa Santos"
                  className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-xs text-[#53565A] focus:border-[#00A3AD] focus:outline-none"
                />
              </label>
            </div>
          ) : (
            <label className="block space-y-1 text-xs font-medium text-[#53565A]">
              <span>Priest Name</span>
              <input
                type="text"
                required
                value={newPreTeam.priestName}
                onChange={(e) =>
                  setNewPreTeam((prev) => ({ ...prev, priestName: e.target.value }))
                }
                placeholder="e.g., Fr. Paulo Reyes"
                className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-xs text-[#53565A] focus:border-[#00A3AD] focus:outline-none"
              />
            </label>
          )}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-medium text-[#53565A]">
              <span>Home Parish</span>
              <input
                type="text"
                value={newPreTeam.homeParish}
                onChange={(e) =>
                  setNewPreTeam((prev) => ({ ...prev, homeParish: e.target.value }))
                }
                placeholder="Diocese of Parañaque"
                className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-xs text-[#53565A] focus:border-[#00A3AD] focus:outline-none"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-[#53565A]">
              <span>Formation Stage</span>
              <select
                value={newPreTeam.status}
                onChange={(e) =>
                  setNewPreTeam((prev) => ({
                    ...prev,
                    status: e.target.value as PreTeamStatus,
                  }))
                }
                className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-xs text-[#53565A] focus:border-[#00A3AD] focus:outline-none"
              >
                <option value="discerned">KO1 • Discerned Pre-Team</option>
                <option value="deeper_scheduled">KO2 • Deeper Scheduled</option>
                <option value="deeper_completed">Deeper Completed</option>
                <option value="writing_set_1">Workshopping • Set 1</option>
              </select>
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#00A3AD] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#008C95]"
          >
            <Sparkles className="h-4 w-4" />
            Save to Pillar 2 Formation Pipeline
          </button>
        </form>
      </MobileQuickGlanceModal>

      {/* 7. ASSIGN WORKSHOPPER / LOG SESSION MODAL (Quick Action) */}
      <MobileQuickGlanceModal
        open={activeModal === 'assign_workshopper'}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        title="Workshopper Pairing & Talk Session"
        category="Pillar 2 • AO 2019 Talk Workshopping"
        subtitle="Pair a workshopping couple and log AO 2019 feedback"
        icon={<PenTool className="h-5 w-5" />}
        iconContainerClass="bg-[#F0B323]/20 text-[#8C6400]"
      >
        <form onSubmit={handleAssignWorkshopperSubmit} className="space-y-3">
          {formNotice && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
              {formNotice}
            </div>
          )}

          <label className="block space-y-1 text-xs font-medium text-[#53565A]">
            <span>Pre-Team / Rookie Couple</span>
            <input
              type="text"
              required
              value={workshopForm.coupleLabel}
              onChange={(e) =>
                setWorkshopForm((prev) => ({ ...prev, coupleLabel: e.target.value }))
              }
              placeholder="e.g., Benjie ❤️ Tess Datoc"
              className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-xs text-[#53565A] focus:border-[#F0B323] focus:outline-none"
            />
          </label>

          <label className="block space-y-1 text-xs font-medium text-[#53565A]">
            <span>Assigned Workshopper Couple</span>
            <input
              type="text"
              required
              value={workshopForm.workshopperName}
              onChange={(e) =>
                setWorkshopForm((prev) => ({ ...prev, workshopperName: e.target.value }))
              }
              className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-xs text-[#53565A] focus:border-[#F0B323] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1 text-xs font-medium text-[#53565A]">
              <span>Talk Set</span>
              <select
                value={workshopForm.talkSet}
                onChange={(e) =>
                  setWorkshopForm((prev) => ({
                    ...prev,
                    talkSet: e.target.value as 'set_1' | 'set_2' | 'set_3',
                  }))
                }
                className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-xs text-[#53565A]"
              >
                <option value="set_1">Set 1</option>
                <option value="set_2">Set 2</option>
                <option value="set_3">Set 3</option>
              </select>
            </label>
            <label className="space-y-1 text-xs font-medium text-[#53565A]">
              <span>Talk Number (1–18)</span>
              <input
                type="number"
                min={1}
                max={18}
                value={workshopForm.talkNumber}
                onChange={(e) =>
                  setWorkshopForm((prev) => ({ ...prev, talkNumber: e.target.value }))
                }
                className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 text-xs text-[#53565A]"
              />
            </label>
          </div>

          <label className="block space-y-1 text-xs font-medium text-[#53565A]">
            <span>AO 2019 Feedback Notes</span>
            <textarea
              rows={2}
              value={workshopForm.feedbackNotes}
              onChange={(e) =>
                setWorkshopForm((prev) => ({ ...prev, feedbackNotes: e.target.value }))
              }
              placeholder="Personal sharing depth, time pacing, AO 2019 alignment..."
              className="w-full rounded-xl border border-gray-200 bg-white p-3 text-xs text-[#53565A] focus:border-[#F0B323] focus:outline-none"
            />
          </label>

          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#F0B323] px-4 py-2.5 text-xs font-semibold text-[#2D2300] hover:bg-[#DDA317]"
          >
            <Check className="h-4 w-4" />
            Save Workshopper Pairing &amp; Session
          </button>
        </form>
      </MobileQuickGlanceModal>

      {/* 8. ROOKIE TRACKER MODAL (Quick Action) */}
      <MobileQuickGlanceModal
        open={activeModal === 'rookie_tracker'}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        title="Rookie Presentation Tracker"
        category="Pillar 2 • 1st & 2nd Presentation Affirmations"
        subtitle={`${metrics.rookieCount} Rookie Pairs Workshopping • Observing Admin ≠ Workshopper Rule`}
        icon={<GraduationCap className="h-5 w-5" />}
        iconContainerClass="bg-[#E06D5E]/15 text-[#C25344]"
        primaryHref="/teams"
        primaryCtaLabel="Open Full Rookie Evaluations"
      >
        <div className="space-y-3">
          {rookieWeekendRecords.length > 0 ? (
            rookieWeekendRecords.map((rec) => (
              <div
                key={rec.id}
                className="space-y-2 rounded-xl border border-gray-200 bg-white p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-semibold text-[#53565A]">
                      {formatCoupleName(rec.presentingCoupleName)}
                    </p>
                    <p className="text-[11px] text-[#53565A]/80">
                      {rec.weekendLabel} • Presentation #{rec.presentationOrder} (
                      {rec.talkSet.toUpperCase().replace('_', ' ')})
                    </p>
                  </div>
                  <span className="rounded-full bg-[#E06D5E]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#B84A3B]">
                    {ROOKIE_STATUS_LABELS[rec.evaluationStatus]}
                  </span>
                </div>
                <p className="text-[11px] text-[#53565A]/80">
                  Observing Admin: {formatCoupleName(rec.observingAdminCouple)} • Workshopper:{' '}
                  {formatCoupleName(rec.workshopperCouple)}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateRookieWeekendRecord(rec.id, {
                        evaluationStatus:
                          rec.evaluationStatus === 'completed_passed'
                            ? 'in_progress'
                            : 'completed_passed',
                      })
                    }
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-lg border border-[#E06D5E]/40 bg-[#FFF7F6] px-3 text-[11px] font-semibold text-[#B84A3B] hover:bg-[#E06D5E] hover:text-white"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {rec.evaluationStatus === 'completed_passed'
                      ? 'Re-open Evaluation'
                      : 'Affirm & Mark Passed'}
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="space-y-2">
              {[
                {
                  name: 'Benjie ❤️ Tess Datoc',
                  batch: `${nextWeekendShortLabel} • 1st Presentation (Set 1)`,
                  status: 'Workshopping Active',
                  admin: 'Dado ❤️ Cory Hipolito',
                  workshopper: 'Jonathan ❤️ Eden Catalla',
                },
                {
                  name: 'Ramon ❤️ Liza Villanueva',
                  batch: 'Target Q3 Weekend • 1st Presentation (Set 2)',
                  status: 'AO 2019 Review',
                  admin: 'Jay ❤️ Ana Mangussad',
                  workshopper: 'Dado ❤️ Cory Hipolito',
                },
              ].map((row) => (
                <div
                  key={row.name}
                  className="space-y-1 rounded-xl border border-gray-200 bg-[#FAF9F6] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-heading text-sm font-semibold text-[#53565A]">{row.name}</p>
                    <span className="rounded-full bg-[#E06D5E]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#B84A3B]">
                      {row.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#53565A]/85">{row.batch}</p>
                  <p className="text-[11px] text-[#53565A]/75">
                    Observing Admin: {row.admin} • Workshopper: {row.workshopper}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </MobileQuickGlanceModal>
    </div>
  );
}
