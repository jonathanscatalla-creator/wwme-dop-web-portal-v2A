// =============================================================================
// WWME DOP Web Portal V2 — Authentication, Session, RBAC Role Switching & Localization Slice
// =============================================================================
import type { StateCreator } from 'zustand';
import {
  BYPASS_AUTH_FOR_TESTING,
  buildTestingProfileForPreset,
  getTestingRolePreset,
  isZetSuperAdminRole,
  type TestingRolePresetId,
} from '@/lib/testing-auth';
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

import {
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
  addMinutesToTime,
  SEED_WEEKEND_ROSTERS,
  createNextAuditEntry,
  type CommunioState,
} from './storeHelpers';

export type AuthSliceKeys = 'authenticatedRole' | 'activeRole' | 'setActiveRole' | 'resetActiveRoleToAuthenticated' | 'testingRolePresetId' | 'testingProfileOverride' | 'selectTestingRolePreset' | 'isAuthenticated' | 'authEmail' | 'isProfileCompleted' | 'registeredAccounts' | 'setAuthenticatedSession' | 'verifyLocalRegisteredAccount' | 'logout' | 'activeDialect' | 'setActiveDialect' | 'completeFirstTimeZetSetup' | 'claimedProfileId' | 'setClaimedProfileId' | 'resetDemoData';
export type AuthSlice = Pick<CommunioState, AuthSliceKeys>;

export const createAuthSlice: StateCreator<CommunioState, [], [], AuthSlice> = (set, get) => ({
      authenticatedRole: BYPASS_AUTH_FOR_TESTING ? 'zet_couple' : 'encountered_member',
      activeRole: BYPASS_AUTH_FOR_TESTING ? 'zet_couple' : 'encountered_member',
      setActiveRole: (role) => {
        const authRole = get().authenticatedRole;
        if (!BYPASS_AUTH_FOR_TESTING && !isZetSuperAdminRole(authRole)) {
          const allowed = getSwitchableRolesForAuthenticatedRole(authRole);
          if (!allowed.includes(role)) return;
        }
        set({ activeRole: role });
      },
      resetActiveRoleToAuthenticated: () =>
        set((state) => ({
          activeRole: state.authenticatedRole,
          testingRolePresetId:
            state.authenticatedRole === 'zet_priest' ? 'zet_priest' : 'zet_couple',
          testingProfileOverride: null,
        })),

      testingRolePresetId: 'zet_couple' as TestingRolePresetId,
      testingProfileOverride: BYPASS_AUTH_FOR_TESTING
        ? buildTestingProfileForPreset('zet_couple')
        : null,
      selectTestingRolePreset: (presetId) => {
        const state = get();
        const canUseTestRole =
          BYPASS_AUTH_FOR_TESTING ||
          (state.isAuthenticated && isZetSuperAdminRole(state.authenticatedRole));
        if (!canUseTestRole) return;

        const preset = getTestingRolePreset(presetId);

        if (BYPASS_AUTH_FOR_TESTING) {
          const testingProfile = buildTestingProfileForPreset(
            preset.id,
            state.communityProfiles
          );
          set({
            testingRolePresetId: preset.id,
            testingProfileOverride: testingProfile,
            isAuthenticated: true,
            authEmail: preset.email,
            authenticatedRole: preset.role,
            activeRole: preset.role,
            claimedProfileId: testingProfile.id,
          });
          return;
        }

        // For logged-in ZET Super Admins: preserve their real authenticatedRole, authEmail,
        // and claimedProfileId so they keep ZET super admin identity and can return anytime.
        const isReturningToOwnZetRole =
          (preset.id === 'zet_couple' && state.authenticatedRole === 'zet_couple') ||
          (preset.id === 'zet_priest' && state.authenticatedRole === 'zet_priest');

        const testingProfile = isReturningToOwnZetRole
          ? null
          : buildTestingProfileForPreset(preset.id, state.communityProfiles);

        set({
          testingRolePresetId: preset.id,
          testingProfileOverride: testingProfile,
          activeRole: preset.role,
        });
      },

      // Auth Session & Master ZET Onboarding (Master ZET credentials verified strictly server-side via /api/auth/login)
      isAuthenticated: BYPASS_AUTH_FOR_TESTING,
      authEmail: BYPASS_AUTH_FOR_TESTING ? 'jonathanedenwwmedop@gmail.com' : '',
      isProfileCompleted: true,
      registeredAccounts: [],
      setAuthenticatedSession: ({ email, role, profileId }) =>
        set((state) => ({
          isAuthenticated: true,
          authEmail: email,
          authenticatedRole: role,
          activeRole: role,
          testingRolePresetId: role === 'zet_priest' ? 'zet_priest' : 'zet_couple',
          testingProfileOverride: null,
          claimedProfileId: profileId || null,
          communityProfiles: profileId
            ? state.communityProfiles.map((p) =>
                p.id === profileId && !p.husbandEmail && p.entityType === 'couple'
                  ? { ...p, husbandEmail: email }
                  : p
              )
            : state.communityProfiles,
        })),
      verifyLocalRegisteredAccount: (email, password) => {
        const normalized = email.trim().toLowerCase();
        const acct = get().registeredAccounts.find(
          (a) => a.email.toLowerCase() === normalized
        );
        if (!acct) {
          return { found: false, ok: false };
        }
        if (!verifyAccountPassword(normalized, password, acct.password)) {
          return {
            found: true,
            ok: false,
            error: 'Incorrect password for this account. Please try again.',
          };
        }
        const linkedProfile = get().communityProfiles.find(
          (p) => p.id === acct.profileId
        );
        if (!linkedProfile) {
          return {
            found: true,
            ok: false,
            error:
              'We could not find an approved WWME DOP roster record for this account. Please register or contact the Secretariat.',
          };
        }
        if (linkedProfile.approvalStatus === 'pending_review') {
          return {
            found: true,
            ok: false,
            error: `Your profile (${linkedProfile.displayName}) is currently pending verification by our Continuity Pillar & ZET. We will notify you by email once your account is approved and live.`,
          };
        }
        if (linkedProfile.approvalStatus === 'rejected') {
          return {
            found: true,
            ok: false,
            error:
              'Your registration could not be verified at this time. Please reach out to the WWME DOP Secretariat or ZET for assistance.',
          };
        }
        const resolvedFromProfile = resolvePortalRoleForProfile(
          linkedProfile,
          get().ecclesialMandates,
          get().weekendTeams
        );
        const effectiveRole: UserRole =
          acct.role === 'zet_couple' ? 'zet_couple' : resolvedFromProfile;
        const upgradedHash = hashAccountPassword(normalized, password);
        set((state) => ({
          isAuthenticated: true,
          authEmail: acct.email,
          authenticatedRole: effectiveRole,
          activeRole: effectiveRole,
          claimedProfileId: acct.profileId,
          registeredAccounts:
            acct.password !== upgradedHash || acct.role !== effectiveRole
              ? state.registeredAccounts.map((a) =>
                  a.email.toLowerCase() === normalized
                    ? { ...a, password: upgradedHash, role: effectiveRole }
                    : a
                )
              : state.registeredAccounts,
        }));
        return { found: true, ok: true, role: effectiveRole };
      },
      logout: () => {
        if (typeof window !== 'undefined') {
          void fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
          void firebaseSignOut(firebaseAuth).catch(() => {});
          try {
            window.localStorage.removeItem('wwme-ph-portal-live-v1');
          } catch {
            // Ignore storage errors in private browsing modes
          }
        }
        set((state) => ({
          isAuthenticated: false,
          authEmail: '',
          activeRole: 'encountered_member',
          authenticatedRole: 'encountered_member',
          testingRolePresetId: 'zet_couple',
          testingProfileOverride: null,
          claimedProfileId: null,
          communityProfiles: state.communityProfiles.map(sanitizeProfileForPublic),
          registeredAccounts: [],
          ledgerEntries: [],
          ticketCampaigns: [],
          ticketAssignments: [],
          weekendFinancialReports: [],
          weekendAdminReports: [],
          safeguardingIncidents: [],
          safeguardingAudits: [],
          pastoralCareAlerts: [],
          weekendPreTeamDiscernments: [],
          auditLogs: [],
          boardInvitations: [],
          pillarInvitations: [],
          boardAccountClaims: [],
          pillarSubmissions: [],
          candidateReferrals: [],
          portalNotifications: [],
        }));
      },
      activeDialect: 'english',
      setActiveDialect: (dialect) =>
        set((state) => ({
          activeDialect: dialect,
          communityProfiles: state.claimedProfileId
            ? state.communityProfiles.map((p) =>
                p.id === state.claimedProfileId
                  ? { ...p, spokenDialect: dialect, updatedAt: new Date().toISOString().slice(0, 10) }
                  : p
              )
            : state.communityProfiles,
        })),
      completeFirstTimeZetSetup: (patch) =>
        set((state) => ({
          isProfileCompleted: true,
          claimedProfileId: 'cp-master-zet',
          communityProfiles: state.communityProfiles.map((p) =>
            p.id === 'cp-master-zet'
              ? {
                  ...p,
                  ...patch,
                  approvalStatus: 'approved',
                  isClaimed: true,
                  updatedAt: new Date().toISOString().slice(0, 10),
                }
              : p
          ),
        })),
      claimedProfileId: BYPASS_AUTH_FOR_TESTING ? 'cp-master-zet' : null,
      setClaimedProfileId: (id) => set({ claimedProfileId: id }),

      resetDemoData: () =>
        set({
          isAuthenticated: false,
          authEmail: '',
          isProfileCompleted: true,
          weekends: SEED_WEEKENDS,
          deletedWeekendIds: [],
          deletedProfileIds: [],
          activeWeekendId: 'wknd-feb-27',
          assignedWeekendIdForTeam: 'wknd-feb-27',
          weekendTeams: SEED_WEEKEND_TEAMS,
          candidates: SEED_CANDIDATES,
          scheduleItems: SEED_SCHEDULE,
          prayerVigilSlots: SEED_PRAYER_VIGIL,
          liturgyChecklist: SEED_LITURGY_CHECKLIST,
          salubongTasks: SEED_SALUBONG_TASKS,
          loveCircles: SEED_LOVE_CIRCLES,
          encounteredCouples: [],
          formationPipeline: SEED_FORMATION_PIPELINE,
          ledgerEntries: SEED_LEDGER_ENTRIES,
          boardMeetings: SEED_BOARD_MEETINGS,
          actionItems: SEED_ACTION_ITEMS,
          safeguardingAudits: SEED_SAFEGUARDING_AUDITS,
          safeguardingIncidents: SEED_SAFEGUARDING_INCIDENTS,
          communityEvents: SEED_COMMUNITY_EVENTS,
          eventRsvps: [],
          eventRoleAssignments: SEED_EVENT_ROLES,
          sundayPrograms: SEED_SUNDAY_PROGRAMS,
          sundayCommunityRsvps: SEED_SUNDAY_RSVPS,
          ecclesialMandates: SEED_ECCLESIAL_MANDATES,
          weekendRosters: SEED_WEEKEND_ROSTERS,
          weekendAdminReports: SEED_WEEKEND_ADMIN_REPORTS,
          weekendFinancialReports: SEED_WEEKEND_FINANCIAL_REPORTS,
          weekendStagingCockpits: SEED_WEEKEND_STAGING_COCKPITS,
          weekendPreTeamDiscernments: [],
          preWeekendTasks: SEED_PRE_WEEKEND_TASKS,
          palancaManifests: [],
          prayerCouplePairings: [],
          libraryDocuments: SEED_LIBRARY_DOCUMENTS,
          communityProfiles: CLEAN_SLATE_COMMUNITY_PROFILES,
          claimedProfileId: 'cp-master-zet',
          boardAccountClaims: [],
          pillarSubmissions: [],
          presentingTeamsManifest: [],
          teamWorkshoppingLogs: [],
          rookieWeekendRecords: SEED_ROOKIE_WEEKEND_RECORDS,
          candidatePrayerMatches: SEED_CANDIDATE_PRAYER_MATCHES,
          postWeekendBridging: SEED_POST_WEEKEND_BRIDGING,
          satelliteUnits: SEED_SATELLITE_UNITS,
          pastoralCareAlerts: [],
          deeperWeekends: [],
          deeperWeekendParticipants: [],
        }),
});
