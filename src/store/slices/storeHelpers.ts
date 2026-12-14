import type { TestingRolePresetId } from '@/lib/testing-auth';
import type { StateStorage } from 'zustand/middleware';

const memoryStorageFallback = new Map<string, string>();
export const safePortalStorage: StateStorage = {
  getItem: (name) => {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(name);
    } catch {
      return memoryStorageFallback.get(name) ?? null;
    }
  },
  setItem: (name, value) => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(name, value);
    } catch {
      memoryStorageFallback.set(name, value);
    }
  },
  removeItem: (name) => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(name);
    } catch {
      memoryStorageFallback.delete(name);
    }
  },
};
import type {
  BoardAccountClaim,
  BoardActionItem,
  BoardInvitation,
  BoardInviteDeliveryChannel,
  BoardMeeting,
  BoardNotificationChannel,
  BoardNotificationPreference,
  BoardNotificationRoleKey,
  BoardQualificationSnapshot,
  CandidateCouple,
  CandidatePalancaManifest,
  CandidatePipelineStage,
  CandidatePrayerCouple,
  CanonicalPillar,
  ClaimableBoardRole,
  CommunityEvent,
  CommunityProfile,
  EncounteredCouple,
  EventRoleAssignment,
  EventRsvp,
  FinanceReceiptAttachment,
  FormationCandidate,
  FormationStage,
  LibraryDocument,
  LiturgyChecklistItem,
  LoveCircle,
  MessengerTemplate,
  PaymentMethod,
  PillarApprovalSubmission,
  PillarAssignedModule,
  PillarInvitation,
  PillarSubmissionKind,
  PortalNotification,
  PotluckItem,
  PotluckType,
  PrayerVigilSlot,
  PresentingTeamManifest,
  PreTeamStatus,
  PreWeekendTask,
  PreWeekendTaskStatus,
  ProfileEntityType,
  RegFeeStatus,
  SafeguardingAuditItem,
  SafeguardingIncident,
  SalubongTask,
  ScheduleItem,
  ScheduleStatus,
  SundayCommunityRsvp,
  TeamRoleType,
  TeamWorkshoppingLog,
  TicketAssignment,
  TicketCampaign,
  UserRole,
  WeekendBatch,
  WeekendExpenseReceiptKey,
  WeekendLedgerEntry,
  WeekendSundayProgram,
  WeekendTeamAssignment,
  CandidateReferral,
  EventPhoto,
  PresenterWeekendAvailability,
  SupportedDialect,
  ZoneBoardRole,
  FinancialTeamSignOffSlot,
  WeekendFinancialReport,
  PreTeamVoteChoice,
  PresentingTeamVoterSlot,
  WeekendPreTeamDiscernmentVote,
  WeekendStagingCockpit,
  WeekendTalkReadinessItem,
  FinanceAnnualBudgetLine,
  FinanceSpecialFundingRecord,
  FinanceCheckbookSummary,
  FinanceTalk12Offering,
  FinanceComplianceFilingRecord,
  FinanceTransmissionBundleItem,
  FinanceProofPurgeStamp,
  MonthlyAccountReconciliation,
  WeekendFeeHandoffSummary,
} from '@/types/communio';
import {
  SEED_WEEKEND_FINANCIAL_REPORTS,
  computeWeekendFinancialTotals,
} from '@/lib/weekend-financial-report';
import {
  SEED_FINANCE_ANNUAL_BUDGET,
  SEED_FINANCE_CHECKBOOK,
  SEED_FINANCE_COMPLIANCE_FILINGS,
  SEED_FINANCE_SPECIAL_FUNDING,
  SEED_FINANCE_TALK12_OFFERINGS,
  SEED_FINANCE_TRANSMISSION_BUNDLE,
  SEED_MONTHLY_RECONCILIATIONS,
} from '@/lib/finance-stewardship-seed';
import {
  SEED_WEEKEND_STAGING_COCKPITS,
  createDefaultStagingCockpit,
} from '@/lib/weekend-staging';
import { getZoneBoardPortfolioMeta } from '@/lib/zone-board';
import {
  hashAccountPassword,
  resolvePortalRoleForProfile,
  verifyAccountPassword,
} from '@/lib/auth-security';
import {
  SEED_ACTION_ITEMS,
  SEED_BOARD_MEETINGS,
  SEED_CANDIDATES,
  SEED_FORMATION_PIPELINE,
  SEED_LEDGER_ENTRIES,
  SEED_LITURGY_CHECKLIST,
  SEED_LOVE_CIRCLES,
  SEED_MESSENGER_TEMPLATES,
  SEED_POTLUCK_ITEMS,
  SEED_PRAYER_VIGIL,
  SEED_SAFEGUARDING_AUDITS,
  SEED_SAFEGUARDING_INCIDENTS,
  SEED_SALUBONG_TASKS,
  SEED_SCHEDULE,
  SEED_TICKET_ASSIGNMENTS,
  SEED_TICKET_CAMPAIGNS,
  SEED_WEEKENDS,
  SEED_WEEKEND_TEAMS,
} from '@/lib/seed-data';
import {
  SEED_COMMUNITY_EVENTS,
  SEED_EVENT_ROLES,
  SEED_SUNDAY_PROGRAMS,
  SEED_SUNDAY_RSVPS,
} from '@/lib/scheduler-seed';
import {
  SEED_PRE_WEEKEND_TASKS,
} from '@/lib/pre-weekend';
import { SEED_LIBRARY_DOCUMENTS } from '@/lib/library-seed';
import type {
  CandidatePrayerMatch,
  DeeperWeekendParticipant,
  DeeperWeekendRecord,
  EcclesialLevel,
  EcclesialMandate,
  EcclesialPositionType,
  OnboardingStage,
  PastoralCareAlert,
  PostWeekendBridgingRecord,
  RookiePresentationStatus,
  RookieWeekendRecord,
  SatelliteUnit,
  SatelliteUnitStatus,
  ThreeReSession,
  WeekendAdminReport,
  WeekendFormat,
  WeekendMode,
  WeekendRosterAttendance,
  WeekendRosterEntry,
  WeekendRosterRole,
  WeekendSheetStatus,
  WeekendGraduateRecord,
  WeekendVolunteerSignup,
  PastoralCareNote,
  PrayerCoupleLoveLetterMode,
  PrayerCoupleOffer,
  SalubongRsvpRecord,
  MemberNotificationChannels,
  WeekendLogisticsOffer,
  WeekendLogisticsOfferType,
  WeekendRideNeed,
  WeekendGift,
  WeekendGiftType,
  WeekendAnonymousGiftSummary,
} from '@/types/communio';
import { formatWidowedDisplayName } from '@/lib/utils';
import {
  SEED_CANDIDATE_PRAYER_MATCHES,
  SEED_POST_WEEKEND_BRIDGING,
  SEED_ROOKIE_WEEKEND_RECORDS,
  SEED_SATELLITE_UNITS,
} from '@/lib/four-pillars-lifecycle-seed';
import {
  SEED_ECCLESIAL_MANDATES,
  isMandateCurrentlyActive,
} from '@/lib/leadership-seed';
import { SEED_WEEKEND_ADMIN_REPORTS } from '@/lib/admin-report-seed';
import { WEEKEND_MODE_META, generateModeSchedule } from '@/lib/weekend-modes';
import {
  CLEAN_SLATE_COMMUNITY_PROFILES,
  generateClaimToken,
} from '@/lib/profiles-seed';
import { MASTER_DIRECTORY_WEEKEND_ROSTERS } from '@/lib/master-directory-seed';
import { sanitizeProfileForPublic } from '@/lib/profile-privacy';
import { signOut as firebaseSignOut } from 'firebase/auth';
import { auth as firebaseAuth } from '@/lib/firebase';

export function addMinutesToTime(hhmm: string, deltaMinutes: number): string {
  const [h, m] = hhmm.split(':').map(Number);
  const total = (((h * 60 + m + deltaMinutes) % 1440) + 1440) % 1440;
  const nh = Math.floor(total / 60);
  const nm = total % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}

import { getSwitchableRolesForAuthenticatedRole } from '@/lib/rbac';
import {
  doesNameMatchProfile,
  formatWeekendName,
  normalizeMemberNameKey,
} from '@/lib/utils';
import {
  computeAuditRecordHash,
  type AuditAction,
  type AuditLogEntry,
} from '@/lib/audit-chain';

export const SEED_WEEKEND_ROSTERS: WeekendRosterEntry[] = [
  ...MASTER_DIRECTORY_WEEKEND_ROSTERS,
  {
    rosterId: 'ros-feb27-1',
    weekendId: 'wknd-feb-27',
    participantType: 'Couple',
    participantId: 'cp-master-zet',
    participantName: 'Jonathan❤️Eden',
    role: 'Head Couple',
    attendanceStatus: 'Confirmed',
    updatedAt: '2026-11-30T08:00:00+08:00',
  },
  {
    rosterId: 'ros-feb27-2',
    weekendId: 'wknd-feb-27',
    participantType: 'Priest',
    participantId: 'cp-zet-priest',
    participantName: 'Fr. Edgar Moron',
    role: 'Team Priest',
    attendanceStatus: 'Confirmed',
    updatedAt: '2026-11-30T08:00:00+08:00',
  },
  {
    rosterId: 'ros-mar19-1',
    weekendId: 'wknd-mar-19',
    participantType: 'Couple',
    participantId: 'cp-master-zet',
    participantName: 'Jonathan❤️Eden',
    role: 'Weekender',
    attendanceStatus: 'Attended',
    updatedAt: '2019-03-17T18:00:00+08:00',
  },
];

export function createNextAuditEntry(
  existingLogs: AuditLogEntry[],
  actor: string,
  params: {
    entity_type: string;
    tab_name?: string;
    entry_id: string;
    parent_record_id?: string | null;
    action: AuditAction;
    old_data: Record<string, unknown> | null;
    new_data: Record<string, unknown> | null;
  }
): AuditLogEntry {
  const lastLog = existingLogs[existingLogs.length - 1];
  const sequence_num = lastLog ? lastLog.sequence_num + 1 : 1;
  const prev_hash = lastLog ? lastLog.record_hash : 'GENESIS';
  const changed_at = new Date().toISOString();
  const tab_name = params.tab_name ?? params.entity_type;
  const parent_record_id = params.parent_record_id ?? null;
  const old_data = params.action === 'CREATE' ? null : params.old_data;
  const new_data = params.action === 'DELETE' ? null : params.new_data;
  const record_hash = computeAuditRecordHash({
    sequence_num,
    tab_name,
    entity_type: params.entity_type,
    entry_id: params.entry_id,
    parent_record_id,
    action: params.action,
    changed_by: actor,
    changed_at,
    old_data,
    new_data,
    prev_hash,
  });

  const entry: AuditLogEntry = {
    id: `audit-${sequence_num}-${Date.now()}`,
    sequence_num,
    entity_type: params.entity_type,
    tab_name,
    entry_id: params.entry_id,
    parent_record_id,
    action: params.action,
    changed_by: actor,
    changed_at,
    old_data,
    new_data,
    prev_hash,
    record_hash,
  };

  if (typeof window !== 'undefined') {
    fetch('/api/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    }).catch(() => {
      // Offline PWA mode: hash-chained record remains persisted locally
    });
  }

  return entry;
}


export interface CommunioState {
  authenticatedRole: UserRole;
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  resetActiveRoleToAuthenticated: () => void;
  testingRolePresetId: TestingRolePresetId;
  testingProfileOverride: CommunityProfile | null;
  selectTestingRolePreset: (presetId: TestingRolePresetId) => void;

  // Append-Only Tamper-Evident Cryptographic Audit Log (INSERT & SELECT only)
  auditLogs: AuditLogEntry[];

  // Weekend Lifecycle (Pre-, On-Site, Post-)
  weekends: WeekendBatch[];
  activeWeekendId: string;
  setActiveWeekendId: (id: string) => void;
  updateWeekendClassPhoto: (weekendId: string, classPhotoUrl: string) => void;
  updateWeekendStatus: (weekendId: string, status: WeekendBatch['status']) => void;
  purgeWeekendEphemeralContacts: (weekendId: string) => {
    purgedCandidates: number;
    purgedProfiles: number;
  };
  sanitizeLegacyPiiRecords: () => {
    sanitizedCount: number;
    phonesRemoved: number;
    addressesRemoved: number;
  };
  addHistoricalCompletedWeekend: (payload: {
    batchNumber: number;
    startDate: string;
    endDate: string;
    venueName: string;
    venueAddress?: string;
    theme?: string;
    classPhotoUrl?: string;
    presentingTeam?: Partial<Record<TeamRoleType, string>>;
    participants?: Array<{
      entityType: ProfileEntityType;
      displayName: string;
      homeParish?: string;
    }>;
  }) => string;
  weekendTeams: WeekendTeamAssignment[];
  updateTeamAssignment: (weekendId: string, roleType: TeamRoleType, coupleOrPriestName: string, contactPhone: string) => void;
  reassignTeamAssignment: (
    assignmentId: string,
    patch: {
      weekendId?: string;
      roleType?: TeamRoleType;
      coupleOrPriestName?: string;
      contactPhone?: string;
    }
  ) => void;
  removeTeamAssignmentById: (assignmentId: string) => void;
  candidates: CandidateCouple[];
  addCandidate: (candidate: Omit<CandidateCouple, 'id'>) => void;
  removeCandidate: (weekendId: string, candidateId: string, normalizedNameKey?: string) => void;
  updateCandidatePayment: (id: string, status: RegFeeStatus, amountPaid: number) => void;
  toggleCandidatePalanca: (id: string) => void;
  updateCandidateRoom: (id: string, roomNumber: string) => void;
  updateCandidatePipelineStage: (id: string, stage: CandidatePipelineStage) => void;
  toggleCandidateCheckIn: (id: string, field: 'checkedIn' | 'nametagIssued' | 'roomKeyIssued') => void;
  graduateCandidateToDirectory: (candidateId: string, loveCircleId: string) => void;

  scheduleItems: ScheduleItem[];
  updateScheduleStatus: (id: string, status: ScheduleStatus) => void;
  shiftScheduleTimes: (weekendId: string, dayNumber: 1 | 2 | 3, deltaMinutes: number) => void;

  prayerVigilSlots: PrayerVigilSlot[];
  assignPrayerVigilSlot: (id: string, volunteerCouple: string, parishOrCircle: string) => void;
  dispatchVigilReminder: (id: string) => void;

  liturgyChecklist: LiturgyChecklistItem[];
  toggleLiturgyChecklist: (id: string) => void;

  salubongTasks: SalubongTask[];
  toggleSalubongTask: (id: string) => void;

  // Continuity
  loveCircles: LoveCircle[];
  encounteredCouples: EncounteredCouple[];
  addEncounteredCouple: (couple: Omit<EncounteredCouple, 'id'>) => void;
  formationPipeline: FormationCandidate[];
  updateFormationStage: (id: string, stage: FormationStage) => void;
  toggleFormationChecklist: (id: string, field: 'ao2019ManuscriptApproved' | 'talkOutlineVerified' | 'priestTheologyReview') => void;

  // Finance
  ledgerEntries: WeekendLedgerEntry[];
  addLedgerEntry: (entry: Omit<WeekendLedgerEntry, 'id'>) => WeekendLedgerEntry;
  updateLedgerEntry: (id: string, patch: Partial<Omit<WeekendLedgerEntry, 'id'>>) => void;
  voidLedgerEntry: (id: string, voidReason: string, voidedByName?: string) => void;
  financeAnnualBudget: FinanceAnnualBudgetLine[];
  updateFinanceBudgetLine: (
    id: string,
    patch: Partial<Pick<FinanceAnnualBudgetLine, 'allocatedPhp' | 'actualSpentPhp' | 'notes'>>
  ) => void;
  financeSpecialFunding: FinanceSpecialFundingRecord[];
  addFinanceSpecialFunding: (
    record: Omit<FinanceSpecialFundingRecord, 'id' | 'updatedAt'>
  ) => void;
  updateFinanceSpecialFunding: (
    id: string,
    patch: Partial<Omit<FinanceSpecialFundingRecord, 'id' | 'updatedAt'>>
  ) => void;
  financeCheckbook: FinanceCheckbookSummary;
  updateFinanceCheckbook: (patch: Partial<FinanceCheckbookSummary>) => void;
  monthlyReconciliations: MonthlyAccountReconciliation[];
  recordMonthlyReconciliation: (
    payload: Omit<MonthlyAccountReconciliation, 'id' | 'reconciledAt'>
  ) => MonthlyAccountReconciliation;
  purgeLedgerEntryProofs: (
    entryIds: string[],
    purgedByName: string,
    purgedByRole: string,
    reason?: string
  ) => { purgedEntries: number; purgedFiles: number };
  purgeAuditedReportProofs: (
    reportId: string,
    purgedByName: string,
    purgedByRole: string,
    reason?: string
  ) => { purgedFiles: number };
  purgeMonthlyReconciliationProofs: (
    reconciliationIds: string[],
    purgedByName: string,
    purgedByRole: string,
    reason?: string
  ) => { purgedRecords: number; purgedFiles: number };
  weekendFeeHandoffSummaries: Record<string, WeekendFeeHandoffSummary>;
  upsertWeekendFeeHandoffSummary: (summary: WeekendFeeHandoffSummary) => void;
  financeTalk12Offerings: FinanceTalk12Offering[];
  addFinanceTalk12Offering: (
    offering: Omit<FinanceTalk12Offering, 'id' | 'recordedAt' | 'updatedAt'>
  ) => void;
  toggleFinanceTalk12Status: (id: string) => void;
  financeComplianceFilings: FinanceComplianceFilingRecord[];
  cycleFinanceComplianceStatus: (id: string) => void;
  addFinanceComplianceFiling: (
    filing: Omit<FinanceComplianceFilingRecord, 'id' | 'updatedAt'>
  ) => void;
  financeTransmissionBundle: FinanceTransmissionBundleItem[];
  toggleFinanceTransmissionItem: (id: string, verifierName: string) => void;
  ticketCampaigns: TicketCampaign[];
  ticketAssignments: TicketAssignment[];
  addTicketAssignment: (assignment: Omit<TicketAssignment, 'id' | 'updatedAt'>) => void;
  recordTicketPayment: (
    id: string,
    payload: {
      amountPaid: number;
      paymentMethod: PaymentMethod;
      paymentReference: string;
      proofFileName?: string;
      settled: boolean;
    }
  ) => void;

  // Secretariat
  boardMeetings: BoardMeeting[];
  updateBoardMeeting: (id: string, patch: Partial<Omit<BoardMeeting, 'id'>>) => void;
  actionItems: BoardActionItem[];
  toggleActionItem: (id: string) => void;
  addActionItem: (item: Omit<BoardActionItem, 'id'>) => void;
  potluckItems: PotluckItem[];
  addPotluckItem: (item: { meetingId: string; coupleName: string; itemDescription: string; itemType: PotluckType }) => void;
  removePotluckItem: (id: string) => void;
  provisionDriveFolder: (weekendId: string, folderPath: string, folderId: string) => void;

  // Messenger
  messengerTemplates: MessengerTemplate[];

  // Safeguarding
  safeguardingAudits: SafeguardingAuditItem[];
  toggleAuditCompliance: (id: string, verifierName: string) => void;
  safeguardingIncidents: SafeguardingIncident[];
  addSafeguardingIncident: (incident: Omit<SafeguardingIncident, 'id'>) => void;

  // Community & Diocesan Annual Scheduler
  communityEvents: CommunityEvent[];
  addCommunityEvent: (event: Omit<CommunityEvent, 'id'>) => void;
  updateCommunityEvent: (id: string, patch: Partial<Omit<CommunityEvent, 'id'>>) => void;
  deleteCommunityEvent: (id: string) => void;
  eventRsvps: EventRsvp[];
  upsertEventRsvp: (rsvp: Omit<EventRsvp, 'id'>) => void;
  eventRoleAssignments: EventRoleAssignment[];
  addEventRoleAssignment: (role: Omit<EventRoleAssignment, 'id'>) => void;

  // Sunday Twin-Event Engine (Pre-Salubong Enrichment + Grand Salubong)
  sundayPrograms: WeekendSundayProgram[];
  sundayCommunityRsvps: SundayCommunityRsvp[];
  upsertSundayProgram: (program: Omit<WeekendSundayProgram, 'id' | 'updatedAt'>) => void;
  ensureSundayTwinEventsForWeekend: (weekendId: string) => void;
  addSundayCommunityRsvp: (rsvp: Omit<SundayCommunityRsvp, 'id' | 'createdAt'>) => void;
  deleteSundayCommunityRsvp: (id: string) => void;

  // NET, ZET & Pillar Leadership Mandates & Historical/Pioneer Tenure Registry
  ecclesialMandates: EcclesialMandate[];
  addEcclesialMandate: (mandate: Omit<EcclesialMandate, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateEcclesialMandate: (
    id: string,
    patch: Partial<Omit<EcclesialMandate, 'id' | 'createdAt'>>
  ) => void;
  deleteEcclesialMandate: (id: string) => void;
  recordHistoricalLeader: (payload: {
    displayName: string;
    entityType: ProfileEntityType;
    homeParish: string;
    encounteredYear?: string;
    level: EcclesialLevel;
    position: EcclesialPositionType;
    zoneName: string;
    termLabel: string;
    startDate: string;
    endDate?: string;
    isPioneer: boolean;
    isInMemoriam: boolean;
    historicalNotes?: string;
  }) => string;
  bulkImportEcclesialMandates: (
    rows: Array<{
      displayName: string;
      entityType: ProfileEntityType;
      homeParish?: string;
      level: EcclesialLevel;
      position: EcclesialPositionType;
      zoneName: string;
      termLabel: string;
      startDate: string;
      endDate?: string;
      isPioneer: boolean;
      isInMemoriam: boolean;
      historicalNotes?: string;
    }>
  ) => number;

  // Connected Google Sheet Weekends & Weekend_Rosters Engine
  weekendRosters: WeekendRosterEntry[];
  createManagedWeekend: (payload: {
    title: string;
    format: WeekendFormat;
    startDate: string;
    endDate: string;
    venueName: string;
    venueAddress: string;
    sheetStatus: WeekendSheetStatus;
    notes?: string;
  }) => string;
  updateManagedWeekend: (
    weekendId: string,
    patch: Partial<{
      title: string;
      format: WeekendFormat;
      startDate: string;
      endDate: string;
      venueName: string;
      venueAddress: string;
      sheetStatus: WeekendSheetStatus;
      notes: string;
    }>
  ) => void;
  deleteManagedWeekend: (weekendId: string) => void;
  deletedWeekendIds: string[];
  deletedProfileIds: string[];
  createMultiModeWeekend: (payload: {
    mode: WeekendMode;
    startDate: string;
    endDate: string;
    venueName: string;
    venueAddress: string;
    roomCount?: number;
    parkingCapacity?: string;
    curfewTime?: string;
    extendedDialogueMinutes?: 75 | 90;
    virtualMeetingUrl?: string;
    virtualMeetingId?: string;
    virtualPasscode?: string;
    techHostCouple?: string;
    sessionDates?: ThreeReSession[];
    notes?: string;
  }) => string;
  updateWeekendModeConfig: (
    weekendId: string,
    patch: Partial<
      Pick<
        WeekendBatch,
        | 'mode'
        | 'extendedDialogueMinutes'
        | 'virtualMeetingUrl'
        | 'virtualMeetingId'
        | 'virtualPasscode'
        | 'techHostCouple'
        | 'curfewTime'
        | 'parkingCapacity'
        | 'roomCount'
        | 'sessionDates'
      >
    >
  ) => void;
  assignWeekendRosterMember: (payload: {
    weekendId: string;
    participantType: 'Couple' | 'Priest';
    participantId: string;
    participantName: string;
    role: WeekendRosterRole;
    attendanceStatus: WeekendRosterAttendance;
  }) => void;
  updateWeekendRosterMember: (
    rosterId: string,
    patch: Partial<
      Pick<
        WeekendRosterEntry,
        'role' | 'attendanceStatus' | 'participantName' | 'participantId' | 'participantType'
      >
    >
  ) => void;
  removeWeekendRosterMember: (rosterId: string) => void;

  // Weekend Admin Report Maker, Concurrence & ZET / Pillar 1 Approval
  weekendAdminReports: WeekendAdminReport[];
  saveWeekendAdminReport: (
    report: Omit<WeekendAdminReport, 'id' | 'updatedAt'> & { id?: string }
  ) => string;
  submitWeekendAdminReportForConcurrence: (reportId: string) => void;
  recordPresentingCoupleConcurrence: (
    reportId: string,
    slot: 'set_1' | 'set_2' | 'set_3',
    note?: string
  ) => void;
  suggestAdminReportRevision: (
    reportId: string,
    payload: {
      authorSlot: 'set_1' | 'set_2' | 'set_3' | 'team_priest';
      authorName: string;
      section: string;
      suggestion: string;
    }
  ) => void;
  resolveAdminReportRevision: (
    reportId: string,
    revisionId: string,
    adminResponse: string
  ) => void;
  approveWeekendAdminReport: (
    reportId: string,
    approverName: string,
    approverRole: 'ZET' | 'Pillar 1: The Weekend',
    remarks?: string
  ) => boolean;

  // Weekend Financial Report & Diocesan Collation Engine (Migration 024)
  weekendFinancialReports: WeekendFinancialReport[];
  saveWeekendFinancialReport: (
    report: Omit<WeekendFinancialReport, 'createdAt' | 'updatedAt'> & {
      createdAt?: string;
      updatedAt?: string;
    }
  ) => string;
  toggleFinancialTeamSignOff: (
    reportId: string,
    slot: FinancialTeamSignOffSlot,
    signerName: string
  ) => void;
  submitWeekendFinancialReport: (
    reportId: string,
    submittedByName: string
  ) => { ok: boolean; error?: string };
  auditWeekendFinancialReport: (
    reportId: string,
    decision: 'approve' | 'return',
    auditorName: string,
    auditorProfileId: string,
    notes: string
  ) => { ok: boolean; error?: string };
  toggleFinancialCheckCleared: (reportId: string, checkId: string) => void;
  toggleFinancialPledgeFulfilled: (reportId: string, pledgeId: string) => void;
  attachReportExpenseReceipt: (
    reportId: string,
    expenseKey: WeekendExpenseReceiptKey,
    attachment: FinanceReceiptAttachment
  ) => void;
  removeReportExpenseReceipt: (
    reportId: string,
    expenseKey: WeekendExpenseReceiptKey,
    attachmentId: string
  ) => void;
  attachReportCheckReceipt: (
    reportId: string,
    checkId: string,
    attachment: FinanceReceiptAttachment
  ) => void;
  removeReportCheckReceipt: (
    reportId: string,
    checkId: string,
    attachmentId: string
  ) => void;
  attachReportPledgeReceipt: (
    reportId: string,
    pledgeId: string,
    attachment: FinanceReceiptAttachment
  ) => void;
  removeReportPledgeReceipt: (
    reportId: string,
    pledgeId: string,
    attachmentId: string
  ) => void;

  // Weekend Staging Sub-Portal & T-60 Collaborative Command Center (Migration 025)
  weekendStagingCockpits: WeekendStagingCockpit[];
  weekendPreTeamDiscernments: WeekendPreTeamDiscernmentVote[];
  ensureWeekendStagingCockpit: (weekendId: string) => void;
  updateWeekendStagingCockpit: (
    weekendId: string,
    patch: Partial<
      Pick<
        WeekendStagingCockpit,
        | 'currentPhase'
        | 'teamOrientationDate'
        | 'teamOrientationVenue'
        | 'teamOrientationCompleted'
        | 'teamBuildingDate'
        | 'teamBuildingHost'
        | 'teamBuildingCompleted'
        | 'paraphernaliaKitVerified'
        | 'liturgyKitVerified'
      >
    >
  ) => void;
  updateStagingTalkReadiness: (
    weekendId: string,
    talkNumber: number,
    patch: Partial<
      Pick<
        WeekendTalkReadinessItem,
        | 'presenterName'
        | 'workshopperCoupleName'
        | 'status'
        | 'certifiedByWorkshopper'
        | 'certifiedAt'
        | 'notes'
      >
    >
  ) => void;
  toggleStagingKitItem: (
    weekendId: string,
    itemId: string,
    verifierName: string
  ) => void;
  setStagingScriptsLockedByZet: (
    weekendId: string,
    approverName: string,
    locked: boolean
  ) => void;
  setStagingZetFinalFlightApproved: (
    weekendId: string,
    approverName: string,
    approved: boolean
  ) => void;
  castPreTeamDiscernmentVote: (payload: {
    weekendId: string;
    candidateId: string;
    voterSlot: PresentingTeamVoterSlot;
    voterProfileId?: string;
    voterName: string;
    vote: PreTeamVoteChoice;
    pastoralComments?: string;
  }) => void;

  // Canonical Four Pillars Lifecycle Extensions (Migration 016)
  rookieWeekendRecords: RookieWeekendRecord[];
  addRookieWeekendRecord: (
    payload: Omit<RookieWeekendRecord, 'id' | 'updatedAt'>
  ) => { ok: boolean; error?: string };
  updateRookieWeekendRecord: (
    id: string,
    patch: Partial<Omit<RookieWeekendRecord, 'id'>>
  ) => { ok: boolean; error?: string };

  candidatePrayerMatches: CandidatePrayerMatch[];
  upsertCandidatePrayerMatch: (payload: {
    weekendId: string;
    candidateId: string;
    prayerProfileId?: string;
    prayerCoupleDisplayName: string;
  }) => void;
  toggleCandidatePrayerMatchFlag: (
    candidateId: string,
    field: 'palancaLetterReceived' | 'confirmedAttendingSalubong'
  ) => void;
  updateWeekendAnonymousOffering: (weekendId: string, amount: number) => void;

  postWeekendBridging: PostWeekendBridgingRecord[];
  upsertPostWeekendBridging: (
    payload: Omit<PostWeekendBridgingRecord, 'id' | 'updatedAt'> & { id?: string }
  ) => void;
  advanceBridgingStage: (
    id: string,
    nextStage: OnboardingStage,
    extra?: { assignedLoveCircleId?: string; reunionDate?: string; isBabyDj?: boolean }
  ) => void;
  toggleLoveCircleBabyDj: (loveCircleId: string) => void;
  addLoveCircle: (circle: Omit<LoveCircle, 'id'> & { id?: string }) => void;
  updateLoveCircle: (
    loveCircleId: string,
    patch: Partial<
      Pick<
        LoveCircle,
        | 'name'
        | 'parishCluster'
        | 'vicariate'
        | 'leaderCouple'
        | 'hostCoupleProfileId'
        | 'hostCoupleUid'
        | 'meetingCadence'
        | 'nextGatheringDate'
        | 'currentLcdjTopic'
        | 'memberCount'
        | 'memberProfileIds'
        | 'lastAttendanceMap'
        | 'isBabyDialogueJourney'
      >
    >
  ) => void;
  weekendGraduates: WeekendGraduateRecord[];
  upsertWeekendGraduate: (
    record: Omit<WeekendGraduateRecord, 'id' | 'createdAt' | 'updatedAt'> & {
      id?: string;
      createdAt?: string;
    }
  ) => void;
  deleteWeekendGraduate: (id: string) => void;
  weekendVolunteerSignups: WeekendVolunteerSignup[];
  upsertWeekendVolunteerSignup: (
    signup: Omit<WeekendVolunteerSignup, 'id' | 'createdAt' | 'updatedAt'> & {
      id?: string;
      createdAt?: string;
    }
  ) => void;
  deleteWeekendVolunteerSignup: (id: string) => void;
  pastoralCareNotes: PastoralCareNote[];
  upsertPastoralCareNote: (
    note: Omit<PastoralCareNote, 'id' | 'createdAt' | 'updatedAt'> & {
      id?: string;
      createdAt?: string;
    }
  ) => void;
  deletePastoralCareNote: (id: string) => void;
  milestonePalancaNotes: Array<{
    id: string;
    profileId: string;
    authorName: string;
    message: string;
    createdAt: string;
  }>;
  addMilestonePalancaNote: (payload: {
    profileId: string;
    authorName: string;
    message: string;
  }) => void;

  // Universal "Sustain the Next Weekend" State & Actions
  prayerCoupleOffers: PrayerCoupleOffer[];
  salubongRsvps: SalubongRsvpRecord[];
  memberNotificationChannels: MemberNotificationChannels;
  setMemberNotificationChannel: (
    channel: keyof MemberNotificationChannels,
    enabled: boolean
  ) => void;
  togglePrayerVigilHour: (payload: {
    weekendId: string;
    slotHour: string;
    dayLabel: 'Friday Night' | 'Saturday' | 'Sunday';
    timeSlot: string;
    profileId: string;
    userUid?: string;
    displayName: string;
    parishOrCircle?: string;
  }) => { reserved: boolean; slotDocId: string };
  upsertPrayerCoupleOffer: (payload: {
    id?: string;
    weekendId: string;
    userUid?: string;
    prayerProfileId: string;
    prayerCoupleName: string;
    canAttendSalubong: boolean;
  }) => PrayerCoupleOffer;
  deletePrayerCoupleOffer: (offerId: string) => void;
  matchPrayerCoupleOffer: (
    offerId: string,
    candidateId: string,
    matchedCandidateFirstNames: string
  ) => void;
  submitPrayerCoupleLoveLetter: (
    offerId: string,
    mode: PrayerCoupleLoveLetterMode,
    loveLetterText?: string
  ) => void;
  togglePrayerCoupleWelcomeCall: (offerId: string, done: boolean) => void;
  toggleSalubongRsvp: (payload: {
    weekendId: string;
    userUid?: string;
    profileId: string;
    displayName: string;
    isPrayerCouple?: boolean;
    attending?: boolean;
    headcount?: number;
    loveCircleName?: string;
  }) => SalubongRsvpRecord;
  weekendLogisticsOffers: WeekendLogisticsOffer[];
  weekendRideNeeds: WeekendRideNeed[];
  weekendGifts: WeekendGift[];
  weekendAnonymousGiftSummaries: WeekendAnonymousGiftSummary[];
  upsertLogisticsOffer: (payload: {
    id?: string;
    weekendId: string;
    userUid?: string;
    profileId: string;
    displayName: string;
    generalArea: string;
    offerType: WeekendLogisticsOfferType;
    seats: number;
    notes?: string;
  }) => WeekendLogisticsOffer;
  deleteLogisticsOffer: (offerId: string) => void;
  matchLogisticsOffer: (offerId: string, candidateId: string, rideNeedId?: string) => void;
  createWeekendGift: (payload: {
    weekendId: string;
    userUid?: string;
    giftType: WeekendGiftType;
    amountOrScope: string;
    estimatedAmountPhp?: number;
    isAnonymous: boolean;
    donorProfileId: string;
    donorDisplayName: string;
    notes?: string;
    proofAttachment?: FinanceReceiptAttachment;
  }) => WeekendGift;
  confirmWeekendGift: (giftId: string) => WeekendAnonymousGiftSummary | null;
  deleteWeekendGift: (giftId: string) => void;

  satelliteUnits: SatelliteUnit[];
  addSatelliteUnit: (
    payload: Omit<SatelliteUnit, 'id' | 'createdAt'>
  ) => void;
  updateSatelliteUnitStatus: (id: string, status: SatelliteUnitStatus) => void;

  // Widow & Widower Life Cycle & Memorial Continuity (Migration 017)
  pastoralCareAlerts: PastoralCareAlert[];
  reportSpousalPassing: (
    profileId: string,
    payload: {
      deceasedPartner: 'husband' | 'wife';
      dateOfPassing?: string;
      memorialNotes?: string;
      survivingSpousePhone?: string;
      survivingSpouseEmail?: string;
    }
  ) => { ok: boolean; formattedName?: string };
  resolvePastoralCareAlert: (alertId: string) => void;

  // National Deeper Weekend Registry & Pre-Team Formation Gateway (Migration 018)
  deeperWeekends: DeeperWeekendRecord[];
  deeperWeekendParticipants: DeeperWeekendParticipant[];
  createDeeperWeekend: (
    payload: Omit<
      DeeperWeekendRecord,
      'id' | 'tier' | 'totalCandidateCouples' | 'totalCandidatePriests' | 'createdAt' | 'updatedAt'
    >
  ) => string;
  addDeeperWeekendParticipant: (
    payload: Omit<DeeperWeekendParticipant, 'id' | 'attendanceStatus' | 'createdAt'>
  ) => void;
  updateDeeperParticipantChecklist: (
    participantId: string,
    patch: Partial<
      Pick<
        DeeperWeekendParticipant,
        'discernmentVerified' | 'kickoff1Attended' | 'kickoff2Attended' | 'endorsedByZet' | 'assignedWorkshopperCouple'
      >
    >
  ) => void;
  commissionDeeperParticipant: (
    participantId: string,
    assignedWorkshopperCouple?: string
  ) => void;

  // Pre-Weekend Orchestration Engine
  preWeekendTasks: PreWeekendTask[];
  updatePreWeekendTaskStatus: (id: string, status: PreWeekendTaskStatus) => void;
  addPreWeekendTask: (task: Omit<PreWeekendTask, 'id'>) => void;
  palancaManifests: CandidatePalancaManifest[];
  togglePalancaManifestFlag: (
    candidateId: string,
    field: 'sponsorLetterReceived' | 'prayerCoupleLetterReceived' | 'lettersBundledAndVerified'
  ) => void;
  updateFamilyLettersCount: (candidateId: string, count: number) => void;
  prayerCouplePairings: CandidatePrayerCouple[];
  togglePrayerGuidelinesSent: (candidateId: string) => void;

  // Outline & Mentality Document Library
  libraryDocuments: LibraryDocument[];
  addLibraryDocument: (doc: Omit<LibraryDocument, 'id' | 'updatedAt'>) => void;
  updateLibraryDocument: (id: string, patch: Partial<Omit<LibraryDocument, 'id'>>) => void;
  deleteLibraryDocument: (id: string) => void;

  // Auth Session & First-Time ZET Onboarding
  isAuthenticated: boolean;
  authEmail: string;
  isProfileCompleted: boolean;
  registeredAccounts: Array<{
    email: string;
    password: string;
    profileId: string;
    role: UserRole;
  }>;
  setAuthenticatedSession: (payload: {
    email: string;
    role: UserRole;
    profileId: string | null;
  }) => void;
  verifyLocalRegisteredAccount: (
    email: string,
    password: string
  ) => { found: boolean; ok: boolean; error?: string; role?: UserRole };
  logout: () => void;
  completeFirstTimeZetSetup: (patch: Partial<Omit<CommunityProfile, 'id'>>) => void;

  // Conjugal & Clergy/Religious Profiles + "Claim Your Entry" + Registration Vetting
  communityProfiles: CommunityProfile[];
  eventPhotos: EventPhoto[];
  addEventPhoto: (photo: Omit<EventPhoto, 'id' | 'uploadedAt'>) => string;
  updateEventPhoto: (id: string, patch: Partial<Omit<EventPhoto, 'id' | 'path' | 'uploadedAt'>>) => void;
  deleteEventPhoto: (id: string) => void;
  setProfilePhotoPath: (profileId: string, photoPath: string | undefined) => void;
  presenterAvailabilities: PresenterWeekendAvailability[];
  submitPresenterAvailability: (
    entry: Omit<PresenterWeekendAvailability, 'id' | 'status' | 'createdAt'>
  ) => string;
  candidateReferrals: CandidateReferral[];
  submitCandidateReferral: (
    entry: Omit<CandidateReferral, 'id' | 'status' | 'createdAt'>
  ) => string;
  updateCandidateReferral: (
    id: string,
    patch: Partial<Omit<CandidateReferral, 'id' | 'createdAt'>>
  ) => void;
  activeDialect: SupportedDialect;
  setActiveDialect: (dialect: SupportedDialect) => void;
  claimedProfileId: string | null;
  setClaimedProfileId: (id: string | null) => void;
  addCommunityProfile: (profile: Omit<CommunityProfile, 'id' | 'updatedAt'>) => void;
  mergeSheetCommunityProfiles: (
    incoming: Array<Partial<CommunityProfile> & { id: string; entityType: 'couple' | 'clergy_religious'; displayName: string }>
  ) => { addedCount: number; updatedCount: number; touchedProfiles: CommunityProfile[] };
  updateCommunityProfile: (id: string, patch: Partial<Omit<CommunityProfile, 'id'>>) => void;
  eraseProfileContactField: (
    profileId: string,
    field: 'husbandPhone' | 'wifePhone' | 'clergyPhone' | 'homeAddress'
  ) => void;
  deleteCommunityProfile: (id: string) => void;
  generateProfileClaimToken: (id: string) => string;
  claimCommunityProfile: (id: string, userId?: string, inviteId?: string) => void;
  unlinkClaimedProfile: (id: string) => void;
  registerNewMember: (
    profile: Omit<CommunityProfile, 'id' | 'updatedAt' | 'approvalStatus'>,
    credentials: { email: string; password: string }
  ) => { ok: boolean; profileId?: string; error?: string };
  claimAndRegisterExistingProfile: (
    profileId: string,
    credentials: { email: string; password: string }
  ) => { ok: boolean; error?: string };
  approvePendingProfile: (id: string) => void;
  rejectPendingProfile: (id: string) => void;

  // ZET Governance: Board/Pillar Account Claims & Pillar Submission Approvals
  boardAccountClaims: BoardAccountClaim[];
  submitBoardAccountClaim: (payload: {
    applicantName: string;
    email: string;
    homeParish: string;
    claimedRole: ClaimableBoardRole;
    justification: string;
  }) => void;
  reviewBoardAccountClaim: (
    id: string,
    decision: 'approved' | 'rejected',
    reviewNotes: string,
    reviewedBy: string
  ) => void;

  pillarSubmissions: PillarApprovalSubmission[];
  submitPillarProposal: (payload: {
    module: PillarAssignedModule;
    pillarRole: UserRole;
    submittedByName: string;
    kind: PillarSubmissionKind;
    title: string;
    details: string;
    targetRecordLabel?: string;
    targetProfileId?: string;
    proposedProfilePatch?: Partial<Omit<CommunityProfile, 'id'>>;
    approverRole?: 'pillar_community' | 'zet_or_continuity';
    requesterEmail?: string;
  }) => void;
  reviewPillarSubmission: (
    id: string,
    decision: 'approved' | 'rejected',
    reviewNotes: string,
    reviewedBy: string
  ) => void;

  // ZET Pillar Email Invitations & Account Onboarding
  pillarInvitations: PillarInvitation[];
  addPillarInvitation: (invitation: PillarInvitation) => void;
  revokePillarInvitation: (id: string) => void;
  acceptPillarInvitation: (payload: {
    token: string;
    email: string;
    password: string;
    displayName: string;
    homeParish: string;
    entityType: ProfileEntityType;
    assignedRole: CanonicalPillar;
    phone?: string;
    profileId?: string;
  }) => void;

  // Zone Board Composition & Invitation System (Migration 019)
  boardInvitations: BoardInvitation[];
  sendBoardInvitation: (payload: {
    profileId: string;
    coupleDisplayName: string;
    coupleEmail?: string;
    invitedBy: string;
    role: ZoneBoardRole;
    customMessage: string;
    qualificationSnapshot: BoardQualificationSnapshot;
    deliveryChannel?: BoardInviteDeliveryChannel;
    deliveryMode?: 'email' | 'in_app_and_link';
    acceptUrl?: string;
    invitationToken?: string;
  }) => BoardInvitation;
  respondToBoardInvitation: (
    invitationId: string,
    decision: 'accepted' | 'declined',
    responseNotes?: string
  ) => void;
  rescindBoardInvitation: (invitationId: string) => void;
  assignBoardMemberDirectly: (payload: {
    profileId: string;
    role: ZoneBoardRole;
    assignedBy: string;
  }) => void;
  relieveBoardMember: (
    profileId: string,
    reason?: string,
    portfolioRole?: ZoneBoardRole
  ) => void;

  // ZET & Board Multi-Channel Notification Preferences & In-App Alerts
  boardNotificationPrefs: Record<BoardNotificationRoleKey, BoardNotificationPreference>;
  updateBoardNotificationPreference: (
    roleKey: BoardNotificationRoleKey,
    patch: Partial<Omit<BoardNotificationPreference, 'roleKey'>>
  ) => void;
  portalNotifications: PortalNotification[];
  addPortalNotification: (payload: {
    recipientRoles: BoardNotificationRoleKey[];
    eventType: PortalNotification['eventType'];
    title: string;
    message: string;
    applicantName?: string;
    weekendCode?: string;
    href?: string;
    channelsDispatched: BoardNotificationChannel[];
  }) => void;
  markPortalNotificationRead: (id: string, roleKey: string) => void;
  markAllPortalNotificationsRead: (roleKey: string) => void;

  // Presenting Team Assigned Weekend Scope & Minor Edits
  assignedWeekendIdForTeam: string;
  setAssignedWeekendIdForTeam: (weekendId: string) => void;
  updateWeekendMinorDetails: (
    weekendId: string,
    patch: Partial<Omit<WeekendBatch, 'id'>>
  ) => void;
  updateCandidateMinorDetails: (
    candidateId: string,
    patch: Partial<
      Pick<
        CandidateCouple,
        | 'husbandNickname'
        | 'wifeNickname'
        | 'contactNumber'
        | 'homeParish'
        | 'dietaryRestrictions'
        | 'medicalMobilityNotes'
        | 'roomNumber'
        | 'sponsorCouple'
        | 'checkedIn'
        | 'nametagIssued'
        | 'roomKeyIssued'
      >
    >
  ) => void;

  // Pillar 2: Weekend Presenting Teams (Discernment, Deeper, Workshopping, Rookie)
  presentingTeamsManifest: PresentingTeamManifest[];
  addPresentingTeamManifest: (
    item: Omit<PresentingTeamManifest, 'id' | 'updatedAt'>
  ) => void;
  updatePresentingTeamStatus: (id: string, status: PreTeamStatus) => void;
  updatePresentingTeamManifest: (
    id: string,
    patch: Partial<Omit<PresentingTeamManifest, 'id'>>
  ) => void;
  teamWorkshoppingLogs: TeamWorkshoppingLog[];
  addTeamWorkshoppingLog: (
    log: Omit<TeamWorkshoppingLog, 'id' | 'createdAt'>
  ) => void;
  toggleWorkshoppingApproval: (id: string) => void;

  // Transient Hub Modal Slice (Radix UI Dialogs across Pillar Workspaces)
  activeModal: HubModalId | null;
  openModal: (modalId: HubModalId) => void;
  closeModal: () => void;

  resetDemoData: () => void;
}

export type HubModalId =
  | 'pre_teams'
  | 'workshopping'
  | 'team_heartbeat'
  | 'outlines_library'
  | 'presenting_teams_roster'
  | 'dialogue_sacred_space'
  | 'add_pre_team'
  | 'assign_workshopper'
  | 'rookie_tracker'
  | 'sustain_weekend'
  // Pillar 3 — Community Life Modals
  | 'love_circles'
  | 'add_love_circle'
  | 'bridging_welcome'
  | 'pastoral_care'
  | 'roster_photos'
  | 'upload_photo'
  // Pillar 4 — Structure & Finance Modals
  | 'secretariat_claims'
  | 'governance_care'
  | 'audit_retention'
  | 'finance_ledger'
  | 'log_transaction'
  | 'issue_claim_link';



export {
  SEED_WEEKEND_FINANCIAL_REPORTS,
  computeWeekendFinancialTotals,
  SEED_FINANCE_ANNUAL_BUDGET,
  SEED_FINANCE_CHECKBOOK,
  SEED_FINANCE_COMPLIANCE_FILINGS,
  SEED_FINANCE_SPECIAL_FUNDING,
  SEED_FINANCE_TALK12_OFFERINGS,
  SEED_FINANCE_TRANSMISSION_BUNDLE,
  SEED_MONTHLY_RECONCILIATIONS,
  SEED_WEEKEND_STAGING_COCKPITS,
  createDefaultStagingCockpit,
  getZoneBoardPortfolioMeta,
  hashAccountPassword,
  resolvePortalRoleForProfile,
  verifyAccountPassword,
  SEED_ACTION_ITEMS,
  SEED_BOARD_MEETINGS,
  SEED_CANDIDATES,
  SEED_FORMATION_PIPELINE,
  SEED_LEDGER_ENTRIES,
  SEED_LITURGY_CHECKLIST,
  SEED_LOVE_CIRCLES,
  SEED_MESSENGER_TEMPLATES,
  SEED_POTLUCK_ITEMS,
  SEED_PRAYER_VIGIL,
  SEED_SAFEGUARDING_AUDITS,
  SEED_SAFEGUARDING_INCIDENTS,
  SEED_SALUBONG_TASKS,
  SEED_SCHEDULE,
  SEED_TICKET_ASSIGNMENTS,
  SEED_TICKET_CAMPAIGNS,
  SEED_WEEKENDS,
  SEED_WEEKEND_TEAMS,
  SEED_COMMUNITY_EVENTS,
  SEED_EVENT_ROLES,
  SEED_SUNDAY_PROGRAMS,
  SEED_SUNDAY_RSVPS,
  SEED_PRE_WEEKEND_TASKS,
  SEED_LIBRARY_DOCUMENTS,
  formatWidowedDisplayName,
  SEED_CANDIDATE_PRAYER_MATCHES,
  SEED_POST_WEEKEND_BRIDGING,
  SEED_ROOKIE_WEEKEND_RECORDS,
  SEED_SATELLITE_UNITS,
  SEED_ECCLESIAL_MANDATES,
  isMandateCurrentlyActive,
  SEED_WEEKEND_ADMIN_REPORTS,
  WEEKEND_MODE_META,
  generateModeSchedule,
  CLEAN_SLATE_COMMUNITY_PROFILES,
  generateClaimToken,
  sanitizeProfileForPublic,
  firebaseSignOut,
  firebaseAuth,
  getSwitchableRolesForAuthenticatedRole,
  doesNameMatchProfile,
  formatWeekendName,
  normalizeMemberNameKey,
};
