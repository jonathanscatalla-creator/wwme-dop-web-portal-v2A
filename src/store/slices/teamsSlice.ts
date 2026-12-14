// =============================================================================
// WWME DOP Web Portal V2 — Pillar 2 (Teams): Pre-Team Discernment, Workshopper Studio, Deeper Registry & Team Heartbeat Slice
// =============================================================================
import type { StateCreator } from 'zustand';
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

export type TeamsSliceKeys = 'weekendTeams' | 'updateTeamAssignment' | 'reassignTeamAssignment' | 'removeTeamAssignmentById' | 'formationPipeline' | 'updateFormationStage' | 'toggleFormationChecklist' | 'weekendPreTeamDiscernments' | 'castPreTeamDiscernmentVote' | 'presenterAvailabilities' | 'submitPresenterAvailability' | 'presentingTeamsManifest' | 'addPresentingTeamManifest' | 'updatePresentingTeamStatus' | 'updatePresentingTeamManifest' | 'teamWorkshoppingLogs' | 'addTeamWorkshoppingLog' | 'toggleWorkshoppingApproval' | 'rookieWeekendRecords' | 'addRookieWeekendRecord' | 'updateRookieWeekendRecord' | 'deeperWeekends' | 'deeperWeekendParticipants' | 'createDeeperWeekend' | 'addDeeperWeekendParticipant' | 'updateDeeperParticipantChecklist' | 'commissionDeeperParticipant';
export type TeamsSlice = Pick<CommunioState, TeamsSliceKeys>;

export const createTeamsSlice: StateCreator<CommunioState, [], [], TeamsSlice> = (set, get) => ({


      weekendTeams: SEED_WEEKEND_TEAMS,
      updateTeamAssignment: (weekendId, roleType, coupleOrPriestName, contactPhone) =>
        set((state) => {
          const trimmed = coupleOrPriestName.trim();
          const trimmedNorm = normalizeMemberNameKey(trimmed);
          const exists = state.weekendTeams.find(
            (t) => t.weekendId === weekendId && t.roleType === roleType
          );
          const isPresentingRole =
            roleType === 'set_1' ||
            roleType === 'set_2' ||
            roleType === 'set_3_mentor' ||
            roleType === 'presenting_priest';
          const mappedRosterRole: WeekendRosterRole =
            roleType === 'presenting_priest'
              ? 'Team Priest'
              : isPresentingRole
              ? 'Presenting Couple'
              : 'Team Couple';
          const targetWeekend = state.weekends.find((w) => w.id === weekendId);
          const defaultAttendance: WeekendRosterAttendance =
            targetWeekend?.status === 'completed' ? 'Attended' : 'Confirmed';

          let nextTeams = state.weekendTeams;
          let nextRosters = state.weekendRosters;
          let nextProfiles = state.communityProfiles;

          // If clearing or replacing an existing team member, clean up their old presenting roster row if no other team slot on this Weekend references them
          if (
            exists &&
            (!trimmed || normalizeMemberNameKey(exists.coupleOrPriestName) !== trimmedNorm)
          ) {
            const oldNorm = normalizeMemberNameKey(exists.coupleOrPriestName);
            nextTeams = nextTeams.filter((t) => t.id !== exists.id);
            const stillOnWeekendTeam = nextTeams.some(
              (t) =>
                t.weekendId === weekendId &&
                normalizeMemberNameKey(t.coupleOrPriestName) === oldNorm
            );
            if (!stillOnWeekendTeam) {
              nextRosters = nextRosters.filter(
                (r) =>
                  !(
                    r.weekendId === weekendId &&
                    normalizeMemberNameKey(r.participantName) === oldNorm &&
                    r.role !== 'Weekender'
                  )
              );
            }
          }

          if (!trimmed) {
            const auditEntry = exists
              ? createNextAuditEntry(
                  state.auditLogs,
                  state.authEmail || state.activeRole,
                  {
                    entity_type: 'weekend_team',
                    entry_id: weekendId,
                    parent_record_id: weekendId,
                    action: 'DELETE',
                    old_data: { ...exists },
                    new_data: null,
                  }
                )
              : null;
            return {
              weekendTeams: nextTeams,
              weekendRosters: nextRosters,
              ...(auditEntry ? { auditLogs: [...state.auditLogs, auditEntry] } : {}),
            };
          }

          // Upsert weekendTeams row
          let nextTeamRecord: WeekendTeamAssignment;
          if (exists && normalizeMemberNameKey(exists.coupleOrPriestName) === trimmedNorm) {
            nextTeamRecord = { ...exists, coupleOrPriestName: trimmed, contactPhone };
            nextTeams = nextTeams.map((t) => (t.id === exists.id ? nextTeamRecord : t));
          } else {
            nextTeamRecord = {
              id: `tm-${Date.now()}-${roleType}-${Math.random().toString(36).slice(2, 5)}`,
              weekendId,
              roleType,
              coupleOrPriestName: trimmed,
              contactPhone,
            };
            nextTeams = [...nextTeams, nextTeamRecord];
          }

          // Find matching CommunityProfile to link & upgrade memberStatus -> 'presenter'
          const matchedProfile = state.communityProfiles.find((p) =>
            doesNameMatchProfile(trimmed, p)
          );
          if (matchedProfile && isPresentingRole && matchedProfile.memberStatus !== 'presenter') {
            nextProfiles = nextProfiles.map((p) =>
              p.id === matchedProfile.id
                ? { ...p, memberStatus: 'presenter', updatedAt: new Date().toISOString().slice(0, 10) }
                : p
            );
          }

          // Upsert matching Weekend_Rosters entry for this Weekend
          const nowIso = new Date().toISOString();
          const existingRoster = nextRosters.find(
            (r) =>
              r.weekendId === weekendId &&
              (matchedProfile
                ? r.participantId === matchedProfile.id ||
                  doesNameMatchProfile(r.participantName, matchedProfile)
                : normalizeMemberNameKey(r.participantName) === trimmedNorm) &&
              r.role !== 'Weekender'
          );
          if (existingRoster) {
            nextRosters = nextRosters.map((r) =>
              r.rosterId === existingRoster.rosterId
                ? {
                    ...r,
                    participantId: matchedProfile?.id ?? r.participantId,
                    participantName: trimmed,
                    role: mappedRosterRole,
                    updatedAt: nowIso,
                  }
                : r
            );
          } else {
            nextRosters = [
              {
                rosterId: `ros-team-${Date.now()}-${roleType}`,
                weekendId,
                participantType:
                  roleType === 'presenting_priest' ||
                  matchedProfile?.entityType === 'clergy_religious'
                    ? 'Priest'
                    : 'Couple',
                participantId: matchedProfile?.id ?? `team-${roleType}-${weekendId}`,
                participantName: trimmed,
                role: mappedRosterRole,
                attendanceStatus: defaultAttendance,
                updatedAt: nowIso,
              },
              ...nextRosters,
            ];
          }

          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'weekend_team',
              entry_id: weekendId,
              parent_record_id: weekendId,
              action: exists ? 'UPDATE' : 'CREATE',
              old_data: exists ? { ...exists } : null,
              new_data: { ...nextTeamRecord },
            }
          );

          return {
            weekendTeams: nextTeams,
            weekendRosters: nextRosters,
            communityProfiles: nextProfiles,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),

      reassignTeamAssignment: (assignmentId, patch) =>
        set((state) => {
          const existing = state.weekendTeams.find((t) => t.id === assignmentId);
          if (!existing) return state;

          const nextWeekendId = patch.weekendId ?? existing.weekendId;
          const nextRoleType = patch.roleType ?? existing.roleType;
          const nextName = (patch.coupleOrPriestName ?? existing.coupleOrPriestName).trim();
          const nextPhone = patch.contactPhone ?? existing.contactPhone;

          if (!nextName) {
            // Treat blank name as removal
            const oldNorm = normalizeMemberNameKey(existing.coupleOrPriestName);
            const nextTeams = state.weekendTeams.filter((t) => t.id !== assignmentId);
            const stillOnOld = nextTeams.some(
              (t) =>
                t.weekendId === existing.weekendId &&
                normalizeMemberNameKey(t.coupleOrPriestName) === oldNorm
            );
            const nextRosters = stillOnOld
              ? state.weekendRosters
              : state.weekendRosters.filter(
                  (r) =>
                    !(
                      r.weekendId === existing.weekendId &&
                      normalizeMemberNameKey(r.participantName) === oldNorm &&
                      r.role !== 'Weekender'
                    )
                );
            const auditEntry = createNextAuditEntry(
              state.auditLogs,
              state.authEmail || state.activeRole,
              {
                entity_type: 'weekend_team',
                entry_id: existing.weekendId,
                parent_record_id: existing.weekendId,
                action: 'DELETE',
                old_data: { ...existing },
                new_data: null,
              }
            );
            return {
              weekendTeams: nextTeams,
              weekendRosters: nextRosters,
              auditLogs: [...state.auditLogs, auditEntry],
            };
          }

          const oldNorm = normalizeMemberNameKey(existing.coupleOrPriestName);
          const nextNorm = normalizeMemberNameKey(nextName);
          const isPresentingRole =
            nextRoleType === 'set_1' ||
            nextRoleType === 'set_2' ||
            nextRoleType === 'set_3_mentor' ||
            nextRoleType === 'presenting_priest';
          const mappedRosterRole: WeekendRosterRole =
            nextRoleType === 'presenting_priest'
              ? 'Team Priest'
              : isPresentingRole
              ? 'Presenting Couple'
              : 'Team Couple';

          // Check if another assignment already occupies the destination (weekendId, roleType)
          const displaced = state.weekendTeams.find(
            (t) =>
              t.id !== assignmentId &&
              t.weekendId === nextWeekendId &&
              t.roleType === nextRoleType
          );

          const updatedRecord: WeekendTeamAssignment = {
            ...existing,
            weekendId: nextWeekendId,
            roleType: nextRoleType,
            coupleOrPriestName: nextName,
            contactPhone: nextPhone,
          };

          // Replace existing record and drop any displaced record in that destination slot
          const nextTeams = state.weekendTeams
            .filter((t) => !displaced || t.id !== displaced.id)
            .map((t) => (t.id === assignmentId ? updatedRecord : t));

          let nextRosters = state.weekendRosters;
          let nextProfiles = state.communityProfiles;

          // Clean up old person's roster entry on old weekend if they moved weekends or got replaced
          if (existing.weekendId !== nextWeekendId || oldNorm !== nextNorm) {
            const stillOnOldWeekend = nextTeams.some(
              (t) =>
                t.weekendId === existing.weekendId &&
                normalizeMemberNameKey(t.coupleOrPriestName) === oldNorm
            );
            if (!stillOnOldWeekend) {
              nextRosters = nextRosters.filter(
                (r) =>
                  !(
                    r.weekendId === existing.weekendId &&
                    normalizeMemberNameKey(r.participantName) === oldNorm &&
                    r.role !== 'Weekender'
                  )
              );
            }
          }

          // Clean up displaced person's roster entry if they no longer have a team slot on destination weekend
          if (displaced) {
            const displacedNorm = normalizeMemberNameKey(displaced.coupleOrPriestName);
            const displacedStillOnTeam = nextTeams.some(
              (t) =>
                t.weekendId === nextWeekendId &&
                normalizeMemberNameKey(t.coupleOrPriestName) === displacedNorm
            );
            if (!displacedStillOnTeam) {
              nextRosters = nextRosters.filter(
                (r) =>
                  !(
                    r.weekendId === nextWeekendId &&
                    normalizeMemberNameKey(r.participantName) === displacedNorm &&
                    r.role !== 'Weekender'
                  )
              );
            }
          }

          // Link profile and upsert destination roster entry
          const matchedProfile = state.communityProfiles.find((p) =>
            doesNameMatchProfile(nextName, p)
          );
          if (matchedProfile && isPresentingRole && matchedProfile.memberStatus !== 'presenter') {
            nextProfiles = nextProfiles.map((p) =>
              p.id === matchedProfile.id
                ? { ...p, memberStatus: 'presenter', updatedAt: new Date().toISOString().slice(0, 10) }
                : p
            );
          }

          const nowIso = new Date().toISOString();
          const targetWeekend = state.weekends.find((w) => w.id === nextWeekendId);
          const defaultAttendance: WeekendRosterAttendance =
            targetWeekend?.status === 'completed' ? 'Attended' : 'Confirmed';

          const existingDestRoster = nextRosters.find(
            (r) =>
              r.weekendId === nextWeekendId &&
              (matchedProfile
                ? r.participantId === matchedProfile.id ||
                  doesNameMatchProfile(r.participantName, matchedProfile)
                : normalizeMemberNameKey(r.participantName) === nextNorm) &&
              r.role !== 'Weekender'
          );

          if (existingDestRoster) {
            nextRosters = nextRosters.map((r) =>
              r.rosterId === existingDestRoster.rosterId
                ? {
                    ...r,
                    participantId: matchedProfile?.id ?? r.participantId,
                    participantName: nextName,
                    role: mappedRosterRole,
                    updatedAt: nowIso,
                  }
                : r
            );
          } else {
            nextRosters = [
              {
                rosterId: `ros-team-${Date.now()}-${nextRoleType}`,
                weekendId: nextWeekendId,
                participantType:
                  nextRoleType === 'presenting_priest' ||
                  matchedProfile?.entityType === 'clergy_religious'
                    ? 'Priest'
                    : 'Couple',
                participantId: matchedProfile?.id ?? `team-${nextRoleType}-${nextWeekendId}`,
                participantName: nextName,
                role: mappedRosterRole,
                attendanceStatus: defaultAttendance,
                updatedAt: nowIso,
              },
              ...nextRosters,
            ];
          }

          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'weekend_team',
              entry_id: nextWeekendId,
              parent_record_id: nextWeekendId,
              action: 'UPDATE',
              old_data: { ...existing },
              new_data: { ...updatedRecord },
            }
          );

          return {
            weekendTeams: nextTeams,
            weekendRosters: nextRosters,
            communityProfiles: nextProfiles,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),

      removeTeamAssignmentById: (assignmentId) =>
        set((state) => {
          const existing = state.weekendTeams.find((t) => t.id === assignmentId);
          if (!existing) return state;
          const oldNorm = normalizeMemberNameKey(existing.coupleOrPriestName);
          const nextTeams = state.weekendTeams.filter((t) => t.id !== assignmentId);
          const stillOnWeekend = nextTeams.some(
            (t) =>
              t.weekendId === existing.weekendId &&
              normalizeMemberNameKey(t.coupleOrPriestName) === oldNorm
          );
          const nextRosters = stillOnWeekend
            ? state.weekendRosters
            : state.weekendRosters.filter(
                (r) =>
                  !(
                    r.weekendId === existing.weekendId &&
                    normalizeMemberNameKey(r.participantName) === oldNorm &&
                    r.role !== 'Weekender'
                  )
              );
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'weekend_team',
              entry_id: existing.weekendId,
              parent_record_id: existing.weekendId,
              action: 'DELETE',
              old_data: { ...existing },
              new_data: null,
            }
          );
          return {
            weekendTeams: nextTeams,
            weekendRosters: nextRosters,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),

      formationPipeline: SEED_FORMATION_PIPELINE,
      updateFormationStage: (id, stage) =>
        set((state) => ({
          formationPipeline: state.formationPipeline.map((f) =>
            f.id === id ? { ...f, stage } : f
          ),
        })),
      toggleFormationChecklist: (id, field) =>
        set((state) => ({
          formationPipeline: state.formationPipeline.map((f) =>
            f.id === id ? { ...f, [field]: !f[field] } : f
          ),
        })),
      weekendPreTeamDiscernments: [],
      castPreTeamDiscernmentVote: (payload) =>
        set((state) => {
          const nowIso = new Date().toISOString();
          const existing = state.weekendPreTeamDiscernments.find(
            (v) =>
              v.weekendId === payload.weekendId &&
              v.candidateId === payload.candidateId &&
              v.voterSlot === payload.voterSlot
          );
          const nextVote: WeekendPreTeamDiscernmentVote = {
            id:
              existing?.id ??
              `ptv-${payload.weekendId}-${payload.candidateId}-${payload.voterSlot}`,
            weekendId: payload.weekendId,
            candidateId: payload.candidateId,
            voterSlot: payload.voterSlot,
            voterProfileId: payload.voterProfileId,
            voterName: payload.voterName,
            vote: payload.vote,
            pastoralComments: payload.pastoralComments?.trim() || undefined,
            createdAt: nowIso,
          };
          // Audit log records submission event without exposing confidential ballot value
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || payload.voterName,
            {
              entity_type: 'weekend_preteam_discernment',
              tab_name: 'Weekend_PreTeam_Discernments',
              entry_id: nextVote.id,
              parent_record_id: payload.weekendId,
              action: existing ? 'UPDATE' : 'CREATE',
              old_data: existing ? { submitted: true } : null,
              new_data: {
                candidateId: payload.candidateId,
                voterSlot: payload.voterSlot,
                ballotStatus: 'sealed',
              },
            }
          );
          return {
            weekendPreTeamDiscernments: existing
              ? state.weekendPreTeamDiscernments.map((v) =>
                  v.id === existing.id ? nextVote : v
                )
              : [nextVote, ...state.weekendPreTeamDiscernments],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      presenterAvailabilities: [],
      submitPresenterAvailability: (entry) => {
        const id = `avail-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const nowIso = new Date().toISOString();
        const wk = get().weekends.find((w) => w.id === entry.weekendId);
        const wkLabel = wk ? wk.title || wk.startDate : entry.weekendId;
        const roleLabel =
          entry.rolePreferred === 'presenting_priest'
            ? 'Presenting Priest'
            : entry.rolePreferred === 'admin_couple'
            ? 'Admin Couple'
            : 'Presenting Couple';
        set((state) => ({
          presenterAvailabilities: [
            { ...entry, id, status: 'submitted', createdAt: nowIso },
            ...(state.presenterAvailabilities ?? []),
          ],
          portalNotifications: [
            {
              id: `notif-avail-${Date.now()}`,
              recipientRoles: ['zet_couple', 'zet_priest', 'pillar_teams'] as BoardNotificationRoleKey[],
              eventType: 'general' as const,
              title: `Presenter Availability: ${entry.presenterName}`,
              message: `${entry.presenterName} expressed availability to serve as ${roleLabel} for ${wkLabel}${
                entry.preferredTalkSet && entry.preferredTalkSet !== 'any'
                  ? ` (${entry.preferredTalkSet.toUpperCase().replace('_', ' ')})`
                  : ''
              }.`,
              applicantName: entry.presenterName,
              href: '/teams',
              channelsDispatched: ['in_app'] as BoardNotificationChannel[],
              readByRoles: [],
              createdAt: nowIso,
            },
            ...state.portalNotifications,
          ].slice(0, 100),
        }));
        return id;
      },

      // Pillar 2: Weekend Presenting Teams (Discernment, Deeper, Workshopping, Rookie)
      presentingTeamsManifest: [],
      addPresentingTeamManifest: (item) =>
        set((state) => {
          const created: PresentingTeamManifest = {
            ...item,
            id: `ptm-${Date.now()}`,
            updatedAt: new Date().toISOString().slice(0, 10),
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'presenting_team',
              entry_id: created.id,
              action: 'CREATE',
              old_data: null,
              new_data: created as unknown as Record<string, unknown>,
            }
          );
          return {
            presentingTeamsManifest: [created, ...state.presentingTeamsManifest],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      updatePresentingTeamStatus: (id, status) =>
        set((state) => {
          const prev = state.presentingTeamsManifest.find((m) => m.id === id);
          const nextManifest = state.presentingTeamsManifest.map((m) =>
            m.id === id
              ? { ...m, status, updatedAt: new Date().toISOString().slice(0, 10) }
              : m
          );
          const next = nextManifest.find((m) => m.id === id);
          const auditEntry =
            prev && next
              ? createNextAuditEntry(state.auditLogs, state.authEmail || state.activeRole, {
                  entity_type: 'presenting_team',
                  entry_id: id,
                  action: 'UPDATE',
                  old_data: prev as unknown as Record<string, unknown>,
                  new_data: next as unknown as Record<string, unknown>,
                })
              : null;
          return {
            presentingTeamsManifest: nextManifest,
            auditLogs: auditEntry ? [...state.auditLogs, auditEntry] : state.auditLogs,
          };
        }),
      updatePresentingTeamManifest: (id, patch) =>
        set((state) => {
          const prev = state.presentingTeamsManifest.find((m) => m.id === id);
          const nextManifest = state.presentingTeamsManifest.map((m) =>
            m.id === id
              ? { ...m, ...patch, updatedAt: new Date().toISOString().slice(0, 10) }
              : m
          );
          const next = nextManifest.find((m) => m.id === id);
          const auditEntry =
            prev && next
              ? createNextAuditEntry(state.auditLogs, state.authEmail || state.activeRole, {
                  entity_type: 'presenting_team',
                  entry_id: id,
                  action: 'UPDATE',
                  old_data: prev as unknown as Record<string, unknown>,
                  new_data: next as unknown as Record<string, unknown>,
                })
              : null;
          return {
            presentingTeamsManifest: nextManifest,
            auditLogs: auditEntry ? [...state.auditLogs, auditEntry] : state.auditLogs,
          };
        }),
      teamWorkshoppingLogs: [],
      addTeamWorkshoppingLog: (log) =>
        set((state) => ({
          teamWorkshoppingLogs: [
            {
              ...log,
              id: `twl-${Date.now()}`,
              createdAt: new Date().toISOString(),
            },
            ...state.teamWorkshoppingLogs,
          ],
        })),
      toggleWorkshoppingApproval: (id) =>
        set((state) => ({
          teamWorkshoppingLogs: state.teamWorkshoppingLogs.map((l) =>
            l.id === id ? { ...l, isApproved: !l.isApproved } : l
          ),
        })),

      // Canonical Four Pillars Lifecycle Extensions (Migration 016)
      rookieWeekendRecords: SEED_ROOKIE_WEEKEND_RECORDS,
      addRookieWeekendRecord: (payload) => {
        const obs = payload.observingAdminCouple.trim().toLowerCase();
        const ws = payload.workshopperCouple.trim().toLowerCase();
        if (!obs || !ws) {
          return { ok: false, error: 'Both Observing Admin Couple and Workshopper Couple are required.' };
        }
        if (obs === ws) {
          return {
            ok: false,
            error: 'WWME Formation Guide: The Observing Admin Couple should be a different couple from the Workshopping Couple.',
          };
        }
        const nowIso = new Date().toISOString();
        set((state) => ({
          rookieWeekendRecords: [
            {
              ...payload,
              id: `rookie-${Date.now()}`,
              updatedAt: nowIso,
            },
            ...state.rookieWeekendRecords,
          ],
        }));
        return { ok: true };
      },
      updateRookieWeekendRecord: (id, patch) => {
        let result: { ok: boolean; error?: string } = { ok: true };
        set((state) => {
          const existing = state.rookieWeekendRecords.find((r) => r.id === id);
          if (!existing) return state;
          const nextObs = (patch.observingAdminCouple ?? existing.observingAdminCouple).trim().toLowerCase();
          const nextWs = (patch.workshopperCouple ?? existing.workshopperCouple).trim().toLowerCase();
          if (nextObs === nextWs) {
            result = {
              ok: false,
              error: 'WWME Formation Guide: Observing Admin Couple should be different from the Workshopping Couple.',
            };
            return state;
          }
          return {
            rookieWeekendRecords: state.rookieWeekendRecords.map((r) =>
              r.id === id ? { ...r, ...patch, updatedAt: new Date().toISOString() } : r
            ),
          };
        });
        return result;
      },

      // National Deeper Weekend Registry & Pre-Team Formation Gateway (Migration 018)
      deeperWeekends: [],
      deeperWeekendParticipants: [],
      createDeeperWeekend: (payload) => {
        const id = `deeper-${Date.now()}`;
        const nowIso = new Date().toISOString();
        set((state) => ({
          deeperWeekends: [
            {
              ...payload,
              id,
              tier: 'national_net',
              totalCandidateCouples: 0,
              totalCandidatePriests: 0,
              createdAt: nowIso,
              updatedAt: nowIso,
            },
            ...state.deeperWeekends,
          ],
        }));
        return id;
      },
      addDeeperWeekendParticipant: (payload) =>
        set((state) => {
          const nowIso = new Date().toISOString();
          const alreadyExists = state.deeperWeekendParticipants.some(
            (p) =>
              p.deeperWeekendId === payload.deeperWeekendId &&
              p.participantName.trim().toLowerCase() === payload.participantName.trim().toLowerCase()
          );
          if (alreadyExists) return state;

          const created: DeeperWeekendParticipant = {
            ...payload,
            id: `dp-${Date.now()}`,
            attendanceStatus: 'registered',
            createdAt: nowIso,
          };
          const nextParticipants = [created, ...state.deeperWeekendParticipants];
          const nextDeeperWeekends = state.deeperWeekends.map((dw) => {
            if (dw.id !== payload.deeperWeekendId) return dw;
            const list = nextParticipants.filter((p) => p.deeperWeekendId === dw.id);
            return {
              ...dw,
              totalCandidateCouples: list.filter((p) => p.participantType === 'couple').length,
              totalCandidatePriests: list.filter((p) => p.participantType === 'priest_religious').length,
              updatedAt: nowIso,
            };
          });
          return {
            deeperWeekendParticipants: nextParticipants,
            deeperWeekends: nextDeeperWeekends,
          };
        }),
      updateDeeperParticipantChecklist: (participantId, patch) =>
        set((state) => ({
          deeperWeekendParticipants: state.deeperWeekendParticipants.map((p) =>
            p.id === participantId ? { ...p, ...patch } : p
          ),
        })),
      commissionDeeperParticipant: (participantId, assignedWorkshopperCouple) =>
        set((state) => {
          const participant = state.deeperWeekendParticipants.find((p) => p.id === participantId);
          if (!participant) return state;
          const dw = state.deeperWeekends.find((w) => w.id === participant.deeperWeekendId);
          const nowIso = new Date().toISOString();

          const nextParticipants = state.deeperWeekendParticipants.map((p) =>
            p.id === participantId
              ? {
                  ...p,
                  attendanceStatus: 'attended_commissioned' as const,
                  assignedWorkshopperCouple:
                    assignedWorkshopperCouple?.trim() || p.assignedWorkshopperCouple,
                }
              : p
          );

          // 1. Automatically update CommunityProfile Deeper milestone attributes
          const normName = participant.participantName.trim().toLowerCase();
          const nextProfiles = state.communityProfiles.map((prof) => {
            const matched =
              (participant.profileId && prof.id === participant.profileId) ||
              prof.displayName.trim().toLowerCase() === normName;
            if (!matched || !dw) return prof;
            return {
              ...prof,
              deeperWeekendDate: dw.endDate,
              deeperWeekendBatchLabel: dw.batchLabel,
              deeperVenue: dw.venueName,
              deeperPresentingCouple: dw.presentingCoupleName,
              deeperPresentingPriest: dw.presentingPriestName,
              preTeamStatus: 'deeper_completed' as const,
              updatedAt: nowIso,
            };
          });

          // 2. Automated Post-Deeper Workshopping Handshake: unlock Set 1 Workshopping in Pillar 2
          const existingManifest = state.presentingTeamsManifest.find(
            (m) =>
              (participant.profileId && m.profileId === participant.profileId) ||
              m.displayName.trim().toLowerCase() === normName
          );
          const nextManifest = existingManifest
            ? state.presentingTeamsManifest.map((m) =>
                m.id === existingManifest.id
                  ? {
                      ...m,
                      status: 'writing_set_1' as const,
                      currentSetWriting: 'set_1' as const,
                      deeperWeekendDate: dw?.endDate ?? m.deeperWeekendDate,
                      deeperWeekendVenue: dw?.venueName ?? m.deeperWeekendVenue,
                      assignedWorkshopperCouple:
                        assignedWorkshopperCouple?.trim() || m.assignedWorkshopperCouple,
                      updatedAt: nowIso,
                    }
                  : m
              )
            : [
                {
                  id: `pt-deeper-${Date.now()}`,
                  profileId: participant.profileId,
                  displayName: participant.participantName,
                  entityType:
                    participant.participantType === 'priest_religious'
                      ? ('priest' as const)
                      : ('couple' as const),
                  homeParish: participant.sponsoringZone || 'Diocese of Parañaque',
                  status: 'writing_set_1' as const,
                  deeperWeekendDate: dw?.endDate,
                  deeperWeekendVenue: dw?.venueName,
                  assignedWorkshopperCouple: assignedWorkshopperCouple?.trim() || undefined,
                  currentSetWriting: 'set_1' as const,
                  talksCompletedCount: 0,
                  notes: dw
                    ? `Commissioned at ${dw.batchLabel} (${dw.venueName}) under ${dw.presentingCoupleName} & ${dw.presentingPriestName}. Ready for Set 1 Workshopping.`
                    : 'Commissioned at National Deeper Weekend. Ready for Set 1 Workshopping.',
                  updatedAt: nowIso,
                },
                ...state.presentingTeamsManifest,
              ];

          return {
            deeperWeekendParticipants: nextParticipants,
            communityProfiles: nextProfiles,
            presentingTeamsManifest: nextManifest,
          };
        }),
});
