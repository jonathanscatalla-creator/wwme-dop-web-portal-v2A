// =============================================================================
// WWME DOP Web Portal V2 — Pillar 3 (Community): RA 10173 Directory, Love Circles, Bridging Funnel, Pastoral Care & Sustain Slice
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

export type CommunitySliceKeys = 'prayerVigilSlots' | 'assignPrayerVigilSlot' | 'dispatchVigilReminder' | 'loveCircles' | 'encounteredCouples' | 'addEncounteredCouple' | 'potluckItems' | 'addPotluckItem' | 'removePotluckItem' | 'communityEvents' | 'addCommunityEvent' | 'updateCommunityEvent' | 'deleteCommunityEvent' | 'eventRsvps' | 'upsertEventRsvp' | 'eventRoleAssignments' | 'addEventRoleAssignment' | 'deletedProfileIds' | 'eventPhotos' | 'addEventPhoto' | 'updateEventPhoto' | 'deleteEventPhoto' | 'setProfilePhotoPath' | 'communityProfiles' | 'addCommunityProfile' | 'mergeSheetCommunityProfiles' | 'updateCommunityProfile' | 'eraseProfileContactField' | 'deleteCommunityProfile' | 'generateProfileClaimToken' | 'claimCommunityProfile' | 'unlinkClaimedProfile' | 'registerNewMember' | 'claimAndRegisterExistingProfile' | 'approvePendingProfile' | 'rejectPendingProfile' | 'postWeekendBridging' | 'upsertPostWeekendBridging' | 'advanceBridgingStage' | 'toggleLoveCircleBabyDj' | 'addLoveCircle' | 'updateLoveCircle' | 'weekendGraduates' | 'upsertWeekendGraduate' | 'deleteWeekendGraduate' | 'weekendVolunteerSignups' | 'upsertWeekendVolunteerSignup' | 'prayerCoupleOffers' | 'salubongRsvps' | 'memberNotificationChannels' | 'setMemberNotificationChannel' | 'togglePrayerVigilHour' | 'upsertPrayerCoupleOffer' | 'deletePrayerCoupleOffer' | 'matchPrayerCoupleOffer' | 'submitPrayerCoupleLoveLetter' | 'togglePrayerCoupleWelcomeCall' | 'toggleSalubongRsvp' | 'weekendLogisticsOffers' | 'weekendRideNeeds' | 'weekendGifts' | 'weekendAnonymousGiftSummaries' | 'upsertLogisticsOffer' | 'deleteLogisticsOffer' | 'matchLogisticsOffer' | 'createWeekendGift' | 'confirmWeekendGift' | 'deleteWeekendGift' | 'deleteWeekendVolunteerSignup' | 'pastoralCareNotes' | 'upsertPastoralCareNote' | 'deletePastoralCareNote' | 'milestonePalancaNotes' | 'addMilestonePalancaNote' | 'pastoralCareAlerts' | 'reportSpousalPassing' | 'resolvePastoralCareAlert';
export type CommunitySlice = Pick<CommunioState, CommunitySliceKeys>;

export const createCommunitySlice: StateCreator<CommunioState, [], [], CommunitySlice> = (set, get) => ({


      prayerVigilSlots: SEED_PRAYER_VIGIL,
      assignPrayerVigilSlot: (id, volunteerCouple, parishOrCircle) =>
        set((state) => ({
          prayerVigilSlots: state.prayerVigilSlots.map((slot) =>
            slot.id === id
              ? { ...slot, volunteerCouple, parishOrCircle, confirmed: Boolean(volunteerCouple.trim()) }
              : slot
          ),
        })),
      dispatchVigilReminder: (id) =>
        set((state) => ({
          prayerVigilSlots: state.prayerVigilSlots.map((slot) =>
            slot.id === id ? { ...slot, reminderDispatched: true } : slot
          ),
        })),

      loveCircles: SEED_LOVE_CIRCLES,
      encounteredCouples: [],
      addEncounteredCouple: (couple) =>
        set((state) => ({
          encounteredCouples: [{ ...couple, id: `ec-${Date.now()}` }, ...state.encounteredCouples],
        })),

      potluckItems: SEED_POTLUCK_ITEMS,
      addPotluckItem: (item) =>
        set((state) => ({
          potluckItems: [...state.potluckItems, { ...item, id: `pot-${Date.now()}` }],
        })),
      removePotluckItem: (id) =>
        set((state) => ({
          potluckItems: state.potluckItems.filter((p) => p.id !== id),
        })),

      communityEvents: SEED_COMMUNITY_EVENTS,
      addCommunityEvent: (event) =>
        set((state) => ({
          communityEvents: [{ ...event, id: `evt-${Date.now()}` }, ...state.communityEvents],
        })),
      updateCommunityEvent: (id, patch) =>
        set((state) => ({
          communityEvents: state.communityEvents.map((e) =>
            e.id === id ? { ...e, ...patch } : e
          ),
        })),
      deleteCommunityEvent: (id) =>
        set((state) => ({
          communityEvents: state.communityEvents.filter((e) => e.id !== id),
        })),

      eventRsvps: [],
      upsertEventRsvp: (rsvp) =>
        set((state) => {
          const existing = state.eventRsvps.find(
            (r) => r.eventId === rsvp.eventId && r.profileId === rsvp.profileId
          );
          if (existing) {
            return {
              eventRsvps: state.eventRsvps.map((r) =>
                r.id === existing.id ? { ...r, ...rsvp } : r
              ),
            };
          }
          return {
            eventRsvps: [...state.eventRsvps, { ...rsvp, id: `rsvp-${Date.now()}` }],
          };
        }),

      eventRoleAssignments: SEED_EVENT_ROLES,
      addEventRoleAssignment: (role) =>
        set((state) => ({
          eventRoleAssignments: [...state.eventRoleAssignments, { ...role, id: `role-${Date.now()}` }],
        })),
      deletedProfileIds: [],
      eventPhotos: [],
      addEventPhoto: (photo) => {
        const id = `evp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const nowIso = new Date().toISOString();
        set((state) => ({
          eventPhotos: [
            {
              ...photo,
              id,
              uploadedAt: nowIso,
            },
            ...(state.eventPhotos ?? []),
          ],
        }));
        return id;
      },
      updateEventPhoto: (id, patch) =>
        set((state) => ({
          eventPhotos: (state.eventPhotos ?? []).map((p) =>
            p.id === id ? { ...p, ...patch } : p
          ),
        })),
      deleteEventPhoto: (id) =>
        set((state) => ({
          eventPhotos: (state.eventPhotos ?? []).filter((p) => p.id !== id),
        })),
      setProfilePhotoPath: (profileId, photoPath) =>
        set((state) => ({
          communityProfiles: state.communityProfiles.map((p) =>
            p.id === profileId
              ? {
                  ...p,
                  photoPath,
                  updatedAt: new Date().toISOString().slice(0, 10),
                }
              : p
          ),
        })),

      communityProfiles: CLEAN_SLATE_COMMUNITY_PROFILES,
      addCommunityProfile: (profile) => {
        const stateBefore = get();
        const created: CommunityProfile = {
          ...profile,
          approvalStatus: profile.approvalStatus ?? 'approved',
          id: `cp-${Date.now()}`,
          updatedAt: new Date().toISOString().slice(0, 10),
        };
        set((state) => {
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'community_profile',
              entry_id: created.id,
              action: 'CREATE',
              old_data: null,
              new_data: created as unknown as Record<string, unknown>,
            }
          );
          return {
            communityProfiles: [created, ...state.communityProfiles],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        if (typeof window !== 'undefined') {
          fetch('/api/sheets/roster', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'CREATE',
              record_id: created.id,
              entityType: created.entityType,
              changed_by: stateBefore.authEmail || stateBefore.activeRole,
              profile: created,
              old_data: null,
              new_data: created,
            }),
          }).catch(() => {});
        }
      },
      mergeSheetCommunityProfiles: (incoming) => {
        const normalizeKey = (value: string) =>
          value
            .toLowerCase()
            .replace(/[❤️♥❤&+]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        const today = new Date().toISOString().slice(0, 10);
        const current = get().communityProfiles;
        const byId = new Map<string, number>();
        const byName = new Map<string, number>();
        const next = [...current];
        next.forEach((p, idx) => {
          byId.set(p.id, idx);
          byName.set(normalizeKey(p.displayName), idx);
        });

        let addedCount = 0;
        let updatedCount = 0;
        const touchedProfiles: CommunityProfile[] = [];

        for (const item of incoming) {
          if (!item.displayName?.trim()) continue;
          const nameKey = normalizeKey(item.displayName);
          const matchIdx = byId.get(item.id) ?? byName.get(nameKey);

          if (matchIdx !== undefined) {
            const existing = next[matchIdx];
            // Merge only non-empty directory fields without clobbering claimed/voluntary PII
            const patch: Partial<CommunityProfile> = {};
            const copyIfPresent = <K extends keyof CommunityProfile>(key: K) => {
              const val = item[key];
              if (typeof val === 'string' && val.trim() && val.trim() !== existing[key]) {
                patch[key] = val.trim() as unknown as CommunityProfile[K];
              }
            };
            copyIfPresent('displayName');
            copyIfPresent('homeParish');
            copyIfPresent('vicariate');
            if (typeof item.batchNumber === 'number' && item.batchNumber !== existing.batchNumber) {
              patch.batchNumber = item.batchNumber;
            }
            copyIfPresent('weekendDate');
            copyIfPresent('originalWeekendVenue');
            copyIfPresent('loveCircleId');
            copyIfPresent('memberStatus');
            copyIfPresent('husbandFirstName');
            copyIfPresent('husbandLastName');
            copyIfPresent('husbandNickname');
            copyIfPresent('husbandEmail');
            copyIfPresent('wifeFirstName');
            copyIfPresent('wifeLastName');
            copyIfPresent('wifeNickname');
            copyIfPresent('wifeEmail');
            copyIfPresent('churchWeddingDate');
            copyIfPresent('civilWeddingDate');
            copyIfPresent('religiousVocation');
            copyIfPresent('religiousOrder');
            copyIfPresent('currentAssignment');
            copyIfPresent('ordinationOrProfessionDate');
            copyIfPresent('clergyEmail');
            copyIfPresent('clergyNickname');
            copyIfPresent('clergyLastName');

            if (Object.keys(patch).length > 0) {
              const merged: CommunityProfile = {
                ...existing,
                ...patch,
                updatedAt: today,
              };
              next[matchIdx] = merged;
              updatedCount += 1;
              touchedProfiles.push(merged);
            }
          } else {
            const created: CommunityProfile = {
              id: item.id || `sheet-${Date.now()}-${addedCount}`,
              entityType: item.entityType,
              displayName: item.displayName.trim(),
              memberStatus: item.memberStatus ?? 'encountered',
              homeParish: item.homeParish || 'Diocese of Parañaque',
              vicariate: item.vicariate,
              batchNumber: item.batchNumber,
              weekendDate: item.weekendDate,
              originalWeekendVenue: item.originalWeekendVenue,
              loveCircleId: item.loveCircleId,
              dietaryRestrictions: item.dietaryRestrictions,
              medicalMobilityNotes: item.medicalMobilityNotes,
              emergencyContactName: item.emergencyContactName,
              husbandFirstName: item.husbandFirstName,
              husbandLastName: item.husbandLastName,
              husbandNickname: item.husbandNickname,
              husbandEmail: item.husbandEmail,
              husbandBirthDate: item.husbandBirthDate,
              husbandMessengerName: item.husbandMessengerName,
              wifeFirstName: item.wifeFirstName,
              wifeLastName: item.wifeLastName,
              wifeNickname: item.wifeNickname,
              wifeEmail: item.wifeEmail,
              wifeBirthDate: item.wifeBirthDate,
              wifeMessengerName: item.wifeMessengerName,
              churchWeddingDate: item.churchWeddingDate,
              civilWeddingDate: item.civilWeddingDate,
              religiousVocation: item.religiousVocation,
              religiousOrder: item.religiousOrder,
              currentAssignment: item.currentAssignment,
              ordinationOrProfessionDate: item.ordinationOrProfessionDate,
              clergyEmail: item.clergyEmail,
              clergyNickname: item.clergyNickname,
              clergyLastName: item.clergyLastName,
              clergyBirthDate: item.clergyBirthDate,
              clergyMessengerName: item.clergyMessengerName,
              consentGiven: false,
              directoryOptIn: false,
              mediaOptIn: false,
              isClaimed: false,
              approvalStatus: 'approved',
              updatedAt: today,
            };
            const newIdx = next.push(created) - 1;
            byId.set(created.id, newIdx);
            byName.set(nameKey, newIdx);
            addedCount += 1;
            touchedProfiles.push(created);
          }
        }

        if (addedCount > 0 || updatedCount > 0) {
          set({ communityProfiles: next });
        }
        return { addedCount, updatedCount, touchedProfiles };
      },
      updateCommunityProfile: (id, patch) => {
        const stateBefore = get();
        const prev = stateBefore.communityProfiles.find((p) => p.id === id);
        if (!prev) return;
        const next: CommunityProfile = {
          ...prev,
          ...patch,
          updatedAt: new Date().toISOString().slice(0, 10),
        };
        set((state) => {
          const nextProfiles = state.communityProfiles.map((p) => (p.id === id ? next : p));
          const oldNameLower = prev.displayName.toLowerCase();
          const nameChanged = prev.displayName !== next.displayName;
          const nextPhone =
            next.entityType === 'clergy_religious'
              ? next.clergyPhone ?? ''
              : next.husbandPhone || next.wifePhone || '';

          const nextRosters = nameChanged
            ? state.weekendRosters.map((r) =>
                r.participantId === id || r.participantName.toLowerCase() === oldNameLower
                  ? { ...r, participantName: next.displayName }
                  : r
              )
            : state.weekendRosters;

          const nextTeams = state.weekendTeams.map((t) =>
            t.coupleOrPriestName.toLowerCase() === oldNameLower
              ? {
                  ...t,
                  coupleOrPriestName: next.displayName,
                  contactPhone: nextPhone || t.contactPhone,
                }
              : t
          );

          const nextMandates = nameChanged
            ? state.ecclesialMandates.map((m) =>
                m.profileId === id || m.leaderDisplayName.toLowerCase() === oldNameLower
                  ? { ...m, leaderDisplayName: next.displayName }
                  : m
              )
            : state.ecclesialMandates;

          const nextPreTasks = nameChanged
            ? state.preWeekendTasks.map((pt) =>
                pt.assignedCoupleName.toLowerCase() === oldNameLower
                  ? { ...pt, assignedCoupleName: next.displayName }
                  : pt
              )
            : state.preWeekendTasks;

          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'community_profile',
              entry_id: id,
              action: 'UPDATE',
              old_data: prev as unknown as Record<string, unknown>,
              new_data: next as unknown as Record<string, unknown>,
            }
          );
          return {
            communityProfiles: nextProfiles,
            weekendRosters: nextRosters,
            weekendTeams: nextTeams,
            ecclesialMandates: nextMandates,
            preWeekendTasks: nextPreTasks,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        if (typeof window !== 'undefined') {
          fetch('/api/sheets/roster', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'UPDATE',
              record_id: id,
              entityType: next.entityType,
              changed_by: stateBefore.authEmail || stateBefore.activeRole,
              profile: next,
              old_data: prev,
              new_data: next,
            }),
          }).catch(() => {});
        }
      },
      eraseProfileContactField: (profileId, field) => {
        set((state) => {
          const prev = state.communityProfiles.find((p) => p.id === profileId);
          if (!prev) return state;
          const next: CommunityProfile = {
            ...prev,
            updatedAt: new Date().toISOString().slice(0, 10),
          };
          if (field === 'homeAddress') {
            delete next.homeAddress;
            delete next.addressConsentTimestamp;
            next.userProvidedAddress = false;
          } else {
            delete next[field];
            const stillHasPhone = Boolean(
              next.husbandPhone?.trim() || next.wifePhone?.trim() || next.clergyPhone?.trim()
            );
            if (!stillHasPhone) {
              delete next.phoneConsentTimestamp;
              next.userProvidedPhone = false;
            }
          }
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'privacy_erasure',
              tab_name: 'RA10173_Privacy',
              entry_id: profileId,
              action: 'UPDATE',
              old_data: { field, status: 'present' },
              new_data: { field, status: 'erased_by_member' },
            }
          );
          return {
            communityProfiles: state.communityProfiles.map((p) =>
              p.id === profileId ? next : p
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
      },
      deleteCommunityProfile: (id) => {
        const stateBefore = get();
        const target = stateBefore.communityProfiles.find((p) => p.id === id);
        if (!target) return;
        set((state) => {
          const targetNameLower = target.displayName.toLowerCase();
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'community_profile',
              entry_id: id,
              action: 'DELETE',
              old_data: target as unknown as Record<string, unknown>,
              new_data: null,
            }
          );
          return {
            communityProfiles: state.communityProfiles.filter((p) => p.id !== id),
            weekendRosters: state.weekendRosters.filter(
              (r) => r.participantId !== id && r.participantName.toLowerCase() !== targetNameLower
            ),
            weekendTeams: state.weekendTeams.filter(
              (t) => t.coupleOrPriestName.toLowerCase() !== targetNameLower
            ),
            deletedProfileIds: Array.from(new Set([...state.deletedProfileIds, id])),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        if (typeof window !== 'undefined') {
          fetch('/api/sheets/roster', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'DELETE',
              record_id: id,
              entityType: target.entityType,
              changed_by: stateBefore.authEmail || stateBefore.activeRole,
              old_data: target,
              new_data: null,
            }),
          }).catch(() => {});
        }
      },
      generateProfileClaimToken: (id) => {
        const token = generateClaimToken();
        const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();
        set((state) => ({
          communityProfiles: state.communityProfiles.map((p) =>
            p.id === id
              ? {
                  ...p,
                  claimToken: token,
                  claimTokenExpiresAt: expiresAt,
                  updatedAt: new Date().toISOString().slice(0, 10),
                }
              : p
          ),
        }));
        return token;
      },
      claimCommunityProfile: (id, userId, inviteId) => {
        const stateBefore = get();
        const target = stateBefore.communityProfiles.find((p) => p.id === id);
        const nowIso = new Date().toISOString();
        set((state) => ({
          claimedProfileId: id,
          communityProfiles: state.communityProfiles.map((p) =>
            p.id === id
              ? {
                  ...p,
                  isClaimed: true,
                  claimedByUid: userId ?? p.claimedByUid ?? `usr-claimed-${id}`,
                  claimedByUserId: userId ?? `usr-claimed-${id}`,
                  claimedAt: nowIso,
                  redeemedInviteId: inviteId ?? p.redeemedInviteId,
                  claimToken: undefined,
                  claimTokenExpiresAt: undefined,
                  updatedAt: nowIso.slice(0, 10),
                }
              : p
          ),
          portalNotifications: target
            ? [
                {
                  id: `notif-claim-${Date.now()}`,
                  recipientRoles: ['zet_couple', 'zet_priest'] as BoardNotificationRoleKey[],
                  eventType: 'profile_change' as const,
                  title: `Roster Entry Claimed: ${target.displayName}`,
                  message: `${target.displayName} (${target.homeParish || 'Diocese of Parañaque'}) claimed their roster entry and activated their portal account.`,
                  applicantName: target.displayName,
                  href: '/roster',
                  channelsDispatched: ['email', 'in_app'] as BoardNotificationChannel[],
                  readByRoles: [],
                  createdAt: nowIso,
                },
                ...state.portalNotifications,
              ].slice(0, 100)
            : state.portalNotifications,
        }));
        if (target && typeof window !== 'undefined') {
          const prefs = get().boardNotificationPrefs;
          fetch('/api/notifications/account-claim', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              eventKind: 'roster_claim',
              memberName: target.displayName,
              entityType: target.entityType,
              homeParish: target.homeParish,
              registeredEmail:
                target.husbandEmail || target.wifeEmail || target.clergyEmail,
              profileId: target.id,
              zetRecipients: [prefs.zet_couple, prefs.zet_priest].filter(Boolean),
            }),
          }).catch(() => {});
        }
      },
      unlinkClaimedProfile: (id) =>
        set((state) => ({
          claimedProfileId: state.claimedProfileId === id ? null : state.claimedProfileId,
          communityProfiles: state.communityProfiles.map((p) =>
            p.id === id
              ? {
                  ...p,
                  isClaimed: false,
                  claimedByUid: null,
                  claimedByUserId: undefined,
                  claimedAt: null,
                  redeemedInviteId: undefined,
                  updatedAt: new Date().toISOString().slice(0, 10),
                }
              : p
          ),
        })),
      registerNewMember: (profile, credentials) => {
        const normalizedEmail = credentials.email.trim().toLowerCase();
        const exists = get().registeredAccounts.some(
          (a) => a.email.toLowerCase() === normalizedEmail
        );
        if (exists) {
          return {
            ok: false,
            error: 'An account with this email address is already registered.',
          };
        }
        const profileId = `cp-reg-${Date.now()}`;
        const nowIso = new Date().toISOString();
        const newProfile: CommunityProfile = {
          ...profile,
          id: profileId,
          approvalStatus: 'pending_review',
          isClaimed: true,
          claimedByUserId: `usr-${profileId}`,
          claimedAt: nowIso,
          updatedAt: nowIso.slice(0, 10),
        };
        set((state) => ({
          communityProfiles: [newProfile, ...state.communityProfiles],
          registeredAccounts: [
            ...state.registeredAccounts,
            {
              email: normalizedEmail,
              password: hashAccountPassword(normalizedEmail, credentials.password),
              profileId,
              role: 'encountered_member',
            },
          ],
          portalNotifications: [
            {
              id: `notif-reg-${Date.now()}`,
              recipientRoles: ['zet_couple', 'zet_priest'] as BoardNotificationRoleKey[],
              eventType: 'profile_change' as const,
              title: `New Portal Account Registered: ${newProfile.displayName}`,
              message: `${newProfile.displayName} (${normalizedEmail}) registered a new portal account and is awaiting review.`,
              applicantName: newProfile.displayName,
              href: '/roster?tab=pending',
              channelsDispatched: ['email', 'in_app'] as BoardNotificationChannel[],
              readByRoles: [],
              createdAt: nowIso,
            },
            ...state.portalNotifications,
          ].slice(0, 100),
        }));
        if (typeof window !== 'undefined') {
          const prefs = get().boardNotificationPrefs;
          fetch('/api/notifications/account-claim', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              eventKind: 'new_registration',
              memberName: newProfile.displayName,
              entityType: newProfile.entityType,
              homeParish: newProfile.homeParish,
              registeredEmail: normalizedEmail,
              profileId,
              zetRecipients: [prefs.zet_couple, prefs.zet_priest].filter(Boolean),
            }),
          }).catch(() => {});
        }
        return { ok: true, profileId };
      },
      claimAndRegisterExistingProfile: (profileId, credentials) => {
        const normalizedEmail = credentials.email.trim().toLowerCase();
        if (!normalizedEmail || !normalizedEmail.includes('@')) {
          return { ok: false, error: 'Please enter a valid email address.' };
        }
        if (credentials.password.length < 6) {
          return { ok: false, error: 'Please choose a password with at least 6 characters.' };
        }
        const exists = get().registeredAccounts.some(
          (a) => a.email.toLowerCase() === normalizedEmail
        );
        if (exists) {
          return {
            ok: false,
            error: 'An account with this email address is already registered. Please sign in instead.',
          };
        }
        const stateSnap = get();
        const target = stateSnap.communityProfiles.find((p) => p.id === profileId);
        const memberName = target?.displayName ?? normalizedEmail;
        const resolvedRole: UserRole = target
          ? resolvePortalRoleForProfile(
              target,
              stateSnap.ecclesialMandates,
              stateSnap.weekendTeams
            )
          : 'encountered_member';
        const nowIso = new Date().toISOString();
        set((state) => ({
          isAuthenticated: true,
          authEmail: normalizedEmail,
          authenticatedRole: resolvedRole,
          activeRole: resolvedRole,
          claimedProfileId: profileId,
          communityProfiles: state.communityProfiles.map((p) =>
            p.id === profileId
              ? {
                  ...p,
                  isClaimed: true,
                  claimedByUserId: `usr-claimed-${profileId}`,
                  claimedAt: nowIso,
                  consentGiven: true,
                  consentTimestamp: nowIso,
                  claimToken: undefined,
                  claimTokenExpiresAt: undefined,
                  updatedAt: nowIso.slice(0, 10),
                }
              : p
          ),
          registeredAccounts: [
            ...state.registeredAccounts,
            {
              email: normalizedEmail,
              password: hashAccountPassword(normalizedEmail, credentials.password),
              profileId,
              role: resolvedRole,
            },
          ],
          portalNotifications: [
            {
              id: `notif-claim-reg-${Date.now()}`,
              recipientRoles: ['zet_couple', 'zet_priest'] as BoardNotificationRoleKey[],
              eventType: 'profile_change' as const,
              title: `Roster Claimed & New Account: ${memberName}`,
              message: `${memberName} (${normalizedEmail}) claimed their WWME DOP roster entry and registered a new portal account.`,
              applicantName: memberName,
              href: '/roster',
              channelsDispatched: ['email', 'in_app'] as BoardNotificationChannel[],
              readByRoles: [],
              createdAt: nowIso,
            },
            ...state.portalNotifications,
          ].slice(0, 100),
        }));
        if (typeof window !== 'undefined') {
          const prefs = get().boardNotificationPrefs;
          fetch('/api/notifications/account-claim', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              eventKind: 'roster_claim',
              memberName,
              entityType: target?.entityType ?? 'couple',
              homeParish: target?.homeParish,
              registeredEmail: normalizedEmail,
              profileId,
              zetRecipients: [prefs.zet_couple, prefs.zet_priest].filter(Boolean),
            }),
          }).catch(() => {});
        }
        return { ok: true };
      },
      approvePendingProfile: (id) =>
        set((state) => ({
          communityProfiles: state.communityProfiles.map((p) =>
            p.id === id
              ? {
                  ...p,
                  approvalStatus: 'approved',
                  updatedAt: new Date().toISOString().slice(0, 10),
                }
              : p
          ),
        })),
      rejectPendingProfile: (id) =>
        set((state) => ({
          communityProfiles: state.communityProfiles.map((p) =>
            p.id === id
              ? {
                  ...p,
                  approvalStatus: 'rejected',
                  updatedAt: new Date().toISOString().slice(0, 10),
                }
              : p
          ),
        })),

      postWeekendBridging: SEED_POST_WEEKEND_BRIDGING,
      upsertPostWeekendBridging: (payload) =>
        set((state) => {
          const nowIso = new Date().toISOString();
          const existing = payload.id
            ? state.postWeekendBridging.find((b) => b.id === payload.id)
            : state.postWeekendBridging.find(
                (b) =>
                  b.weekendId === payload.weekendId &&
                  b.coupleDisplayName.trim().toLowerCase() ===
                    payload.coupleDisplayName.trim().toLowerCase()
              );
          if (existing) {
            return {
              postWeekendBridging: state.postWeekendBridging.map((b) =>
                b.id === existing.id ? { ...b, ...payload, id: existing.id, updatedAt: nowIso } : b
              ),
            };
          }
          return {
            postWeekendBridging: [
              {
                ...payload,
                id: payload.id || `bridge-${Date.now()}`,
                updatedAt: nowIso,
              },
              ...state.postWeekendBridging,
            ],
          };
        }),
      advanceBridgingStage: (id, nextStage, extra) =>
        set((state) => ({
          postWeekendBridging: state.postWeekendBridging.map((b) =>
            b.id === id
              ? {
                  ...b,
                  currentStage: nextStage,
                  reunionAttended:
                    nextStage === 'reunion_attended' ||
                    nextStage === 'love_circle_assigned' ||
                    nextStage === 'active_dialoguing'
                      ? true
                      : b.reunionAttended,
                  reunionDate: extra?.reunionDate ?? b.reunionDate,
                  assignedLoveCircleId: extra?.assignedLoveCircleId ?? b.assignedLoveCircleId,
                  isBabyDj: extra?.isBabyDj ?? b.isBabyDj,
                  updatedAt: new Date().toISOString(),
                }
              : b
          ),
        })),
      toggleLoveCircleBabyDj: (loveCircleId) =>
        set((state) => ({
          loveCircles: state.loveCircles.map((lc) =>
            lc.id === loveCircleId
              ? { ...lc, isBabyDialogueJourney: !lc.isBabyDialogueJourney }
              : lc
          ),
        })),
      addLoveCircle: (circle) =>
        set((state) => {
          const id = circle.id || `lc-${Date.now()}`;
          return {
            loveCircles: [
              {
                ...circle,
                id,
              },
              ...state.loveCircles,
            ],
          };
        }),
      updateLoveCircle: (loveCircleId, patch) =>
        set((state) => ({
          loveCircles: state.loveCircles.map((lc) =>
            lc.id === loveCircleId ? { ...lc, ...patch } : lc
          ),
        })),
      weekendGraduates: [],
      upsertWeekendGraduate: (record) =>
        set((state) => {
          const nowIso = new Date().toISOString();
          const list = state.weekendGraduates ?? [];
          const existing = record.id ? list.find((g) => g.id === record.id) : undefined;
          if (existing) {
            return {
              weekendGraduates: list.map((g) =>
                g.id === existing.id
                  ? { ...g, ...record, id: existing.id, createdAt: existing.createdAt, updatedAt: nowIso }
                  : g
              ),
            };
          }
          return {
            weekendGraduates: [
              {
                ...record,
                id: record.id || `grad-${Date.now()}`,
                createdAt: record.createdAt || nowIso,
                updatedAt: nowIso,
              },
              ...list,
            ],
          };
        }),
      deleteWeekendGraduate: (id) =>
        set((state) => ({
          weekendGraduates: (state.weekendGraduates ?? []).filter((g) => g.id !== id),
        })),
      weekendVolunteerSignups: [],
      upsertWeekendVolunteerSignup: (signup) =>
        set((state) => {
          const nowIso = new Date().toISOString();
          const list = state.weekendVolunteerSignups ?? [];
          const existing = signup.id ? list.find((v) => v.id === signup.id) : undefined;
          if (existing) {
            return {
              weekendVolunteerSignups: list.map((v) =>
                v.id === existing.id
                  ? { ...v, ...signup, id: existing.id, createdAt: existing.createdAt, updatedAt: nowIso }
                  : v
              ),
            };
          }
          return {
            weekendVolunteerSignups: [
              {
                ...signup,
                id: signup.id || `vol-${Date.now()}`,
                createdAt: signup.createdAt || nowIso,
                updatedAt: nowIso,
              },
              ...list,
            ],
          };
        }),

      // =====================================================================
      // Universal "Sustain the Next Weekend" State & Cross-Pillar Sync Actions
      // =====================================================================
      prayerCoupleOffers: [
        {
          id: 'pco-seed-1',
          weekendId: 'wknd-feb-27',
          prayerProfileId: 'cp-benjie-chita',
          prayerCoupleName: 'Benjie❤️Chita Datoc',
          canAttendSalubong: true,
          matchedCandidateId: 'cand-1',
          matchedCandidateFirstNames: 'Dell ❤️ Joan',
          loveLetterMode: 'in_app',
          loveLetterText:
            'Dearest Dell & Joan, we have been lifting your names in prayer every evening this week. May this Weekend bring fresh tenderness, joyful laughter, and deep peace to your marriage. Welcome home to the WWME Parañaque family!',
          loveLetterSubmittedAt: '2026-12-03T10:30:00.000Z',
          postWeekendCallDone: false,
          createdAt: '2026-11-28T08:00:00.000Z',
          updatedAt: '2026-12-03T10:30:00.000Z',
        },
        {
          id: 'pco-seed-2',
          weekendId: 'wknd-feb-27',
          prayerProfileId: 'cp-rolly-joyce',
          prayerCoupleName: 'Rolly❤️Joyce Delos Reyes',
          canAttendSalubong: true,
          matchedCandidateId: '',
          matchedCandidateFirstNames: '',
          loveLetterMode: 'none',
          loveLetterText: '',
          postWeekendCallDone: false,
          createdAt: '2026-12-01T09:15:00.000Z',
          updatedAt: '2026-12-01T09:15:00.000Z',
        },
      ],
      salubongRsvps: [],
      memberNotificationChannels: {
        in_app: true,
        email: true,
        sms: false,
        whatsapp: false,
      },
      setMemberNotificationChannel: (channel, enabled) =>
        set((state) => ({
          memberNotificationChannels: {
            ...(state.memberNotificationChannels ?? {
              in_app: true,
              email: true,
              sms: false,
              whatsapp: false,
            }),
            [channel]: enabled,
          },
        })),
      togglePrayerVigilHour: (payload) => {
        const slotId = `vigil-${payload.weekendId}-${payload.slotHour}`;
        const state = get();
        const existingSlot = state.prayerVigilSlots.find(
          (s) =>
            s.id === slotId ||
            (s.weekendId === payload.weekendId && s.slotHour === payload.slotHour)
        );
        const myNameLower = payload.displayName.trim().toLowerCase();

        const currentIntercessors = existingSlot
          ? existingSlot.intercessors && existingSlot.intercessors.length > 0
            ? existingSlot.intercessors
            : existingSlot.confirmed &&
                existingSlot.volunteerCouple.trim() &&
                !existingSlot.volunteerCouple.toLowerCase().includes('open slot')
              ? [
                  {
                    uid: existingSlot.userUid,
                    profileId: existingSlot.profileId,
                    displayName: existingSlot.displayName || existingSlot.volunteerCouple,
                    parishOrCircle: existingSlot.parishOrCircle,
                    slotDocId: existingSlot.id,
                  },
                ]
              : []
          : [];

        const alreadyIn = currentIntercessors.some(
          (i) =>
            (payload.profileId && i.profileId === payload.profileId) ||
            i.displayName.trim().toLowerCase() === myNameLower
        );

        const nextIntercessors = alreadyIn
          ? currentIntercessors.filter(
              (i) =>
                !(
                  (payload.profileId && i.profileId === payload.profileId) ||
                  i.displayName.trim().toLowerCase() === myNameLower
                )
            )
          : [
              ...currentIntercessors,
              {
                uid: payload.userUid,
                profileId: payload.profileId,
                displayName: payload.displayName.trim(),
                parishOrCircle: payload.parishOrCircle?.trim() || 'Diocese of Parañaque',
                slotDocId: `${slotId}-${payload.profileId || 'member'}`.slice(0, 120),
              },
            ];

        const nextSlot: PrayerVigilSlot = {
          id: existingSlot?.id ?? slotId,
          weekendId: payload.weekendId,
          slotHour: payload.slotHour,
          dayLabel: payload.dayLabel,
          timeSlot: payload.timeSlot,
          profileId: nextIntercessors[0]?.profileId,
          userUid: nextIntercessors[0]?.uid,
          displayName: nextIntercessors.map((i) => i.displayName).join(', '),
          volunteerCouple:
            nextIntercessors.length > 0
              ? nextIntercessors.map((i) => i.displayName).join(', ')
              : 'Open Slot — Needs Volunteer',
          parishOrCircle:
            nextIntercessors[0]?.parishOrCircle || 'Unassigned',
          confirmed: nextIntercessors.length > 0,
          intercessors: nextIntercessors,
        };

        set((prev) => ({
          prayerVigilSlots: existingSlot
            ? prev.prayerVigilSlots.map((s) => (s.id === existingSlot.id ? nextSlot : s))
            : [...prev.prayerVigilSlots, nextSlot],
        }));

        return {
          reserved: !alreadyIn,
          slotDocId: `${slotId}-${payload.profileId || 'member'}`.slice(0, 120),
        };
      },
      upsertPrayerCoupleOffer: (payload) => {
        const nowIso = new Date().toISOString();
        const state = get();
        const list = state.prayerCoupleOffers ?? [];
        const existing = list.find(
          (o) =>
            (payload.id && o.id === payload.id) ||
            (o.weekendId === payload.weekendId &&
              (o.prayerProfileId === payload.prayerProfileId ||
                o.prayerCoupleName.trim().toLowerCase() ===
                  payload.prayerCoupleName.trim().toLowerCase()))
        );

        const saved: PrayerCoupleOffer = existing
          ? {
              ...existing,
              prayerCoupleName: payload.prayerCoupleName.trim(),
              canAttendSalubong: payload.canAttendSalubong,
              userUid: payload.userUid ?? existing.userUid,
              updatedAt: nowIso,
            }
          : {
              id: payload.id || `pco-${payload.weekendId}-${Date.now()}`,
              weekendId: payload.weekendId,
              userUid: payload.userUid,
              prayerProfileId: payload.prayerProfileId,
              prayerCoupleName: payload.prayerCoupleName.trim(),
              canAttendSalubong: payload.canAttendSalubong,
              matchedCandidateId: '',
              matchedCandidateFirstNames: '',
              loveLetterMode: 'none',
              loveLetterText: '',
              postWeekendCallDone: false,
              createdAt: nowIso,
              updatedAt: nowIso,
            };

        set((prev) => ({
          prayerCoupleOffers: existing
            ? (prev.prayerCoupleOffers ?? []).map((o) => (o.id === existing.id ? saved : o))
            : [saved, ...(prev.prayerCoupleOffers ?? [])],
        }));

        if (payload.canAttendSalubong) {
          get().toggleSalubongRsvp({
            weekendId: payload.weekendId,
            userUid: payload.userUid,
            profileId: payload.prayerProfileId,
            displayName: payload.prayerCoupleName.trim(),
            isPrayerCouple: true,
            attending: true,
          });
        }

        return saved;
      },
      deletePrayerCoupleOffer: (offerId) =>
        set((state) => ({
          prayerCoupleOffers: (state.prayerCoupleOffers ?? []).filter((o) => o.id !== offerId),
        })),
      matchPrayerCoupleOffer: (offerId, candidateId, matchedCandidateFirstNames) =>
        set((state) => {
          const nowIso = new Date().toISOString();
          const targetOffer = (state.prayerCoupleOffers ?? []).find((o) => o.id === offerId);
          const nextOffers = (state.prayerCoupleOffers ?? []).map((o) =>
            o.id === offerId
              ? {
                  ...o,
                  matchedCandidateId: candidateId,
                  matchedCandidateFirstNames: matchedCandidateFirstNames.trim(),
                  updatedAt: nowIso,
                }
              : o
          );

          // Sync with candidatePrayerMatches for Pillar 1 staging & cross-checks
          let nextMatches = state.candidatePrayerMatches ?? [];
          if (targetOffer && candidateId) {
            const existingMatch = nextMatches.find(
              (m) => m.weekendId === targetOffer.weekendId && m.candidateId === candidateId
            );
            if (existingMatch) {
              nextMatches = nextMatches.map((m) =>
                m.id === existingMatch.id
                  ? {
                      ...m,
                      prayerProfileId: targetOffer.prayerProfileId,
                      prayerCoupleDisplayName: targetOffer.prayerCoupleName,
                      confirmedAttendingSalubong: targetOffer.canAttendSalubong,
                      palancaLetterReceived: targetOffer.loveLetterMode !== 'none',
                    }
                  : m
              );
            } else {
              nextMatches = [
                {
                  id: `cpm-${Date.now()}`,
                  weekendId: targetOffer.weekendId,
                  candidateId,
                  prayerProfileId: targetOffer.prayerProfileId,
                  prayerCoupleDisplayName: targetOffer.prayerCoupleName,
                  palancaLetterReceived: targetOffer.loveLetterMode !== 'none',
                  confirmedAttendingSalubong: targetOffer.canAttendSalubong,
                  createdAt: nowIso,
                },
                ...nextMatches,
              ];
            }
          }

          return {
            prayerCoupleOffers: nextOffers,
            candidatePrayerMatches: nextMatches,
          };
        }),
      submitPrayerCoupleLoveLetter: (offerId, mode, loveLetterText) =>
        set((state) => {
          const nowIso = new Date().toISOString();
          const targetOffer = (state.prayerCoupleOffers ?? []).find((o) => o.id === offerId);
          const nextOffers = (state.prayerCoupleOffers ?? []).map((o) =>
            o.id === offerId
              ? {
                  ...o,
                  loveLetterMode: mode,
                  loveLetterText: mode === 'in_app' ? (loveLetterText ?? '').trim() : '',
                  loveLetterSubmittedAt: mode === 'none' ? undefined : nowIso,
                  updatedAt: nowIso,
                }
              : o
          );

          const nextMatches =
            targetOffer?.matchedCandidateId
              ? (state.candidatePrayerMatches ?? []).map((m) =>
                  m.weekendId === targetOffer.weekendId &&
                  m.candidateId === targetOffer.matchedCandidateId
                    ? { ...m, palancaLetterReceived: mode !== 'none' }
                    : m
                )
              : state.candidatePrayerMatches;

          return {
            prayerCoupleOffers: nextOffers,
            candidatePrayerMatches: nextMatches,
          };
        }),
      togglePrayerCoupleWelcomeCall: (offerId, done) =>
        set((state) => {
          const nowIso = new Date().toISOString();
          const targetOffer = (state.prayerCoupleOffers ?? []).find((o) => o.id === offerId);
          const nextOffers = (state.prayerCoupleOffers ?? []).map((o) =>
            o.id === offerId
              ? { ...o, postWeekendCallDone: done, updatedAt: nowIso }
              : o
          );

          // Automatically notify Pillar 3 (Community) Graduate table when Prayer Couple calls to welcome
          const nextGraduates = targetOffer
            ? (state.weekendGraduates ?? []).map((g) => {
                const matchesOffer =
                  (targetOffer.prayerProfileId &&
                    g.prayerCoupleProfileId === targetOffer.prayerProfileId) ||
                  (g.prayerCoupleName &&
                    g.prayerCoupleName.trim().toLowerCase() ===
                      targetOffer.prayerCoupleName.trim().toLowerCase());
                return matchesOffer
                  ? { ...g, prayerCoupleFollowedUp: done, updatedAt: nowIso }
                  : g;
              })
            : state.weekendGraduates;

          return {
            prayerCoupleOffers: nextOffers,
            weekendGraduates: nextGraduates,
          };
        }),
      toggleSalubongRsvp: (payload) => {
        const nowIso = new Date().toISOString();
        const state = get();
        const existingList = state.salubongRsvps ?? [];
        const nameLower = payload.displayName.trim().toLowerCase();
        const existing = existingList.find(
          (r) =>
            r.weekendId === payload.weekendId &&
            (r.profileId === payload.profileId ||
              r.displayName.trim().toLowerCase() === nameLower)
        );
        const nextAttending =
          payload.attending !== undefined ? payload.attending : !(existing?.attending ?? false);

        const hasOffer = (state.prayerCoupleOffers ?? []).some(
          (o) =>
            o.weekendId === payload.weekendId &&
            (o.prayerProfileId === payload.profileId ||
              o.prayerCoupleName.trim().toLowerCase() === nameLower)
        );

        const saved: SalubongRsvpRecord = {
          id: existing?.id ?? `srsvp-${payload.weekendId}-${payload.profileId || 'member'}`,
          weekendId: payload.weekendId,
          userUid: payload.userUid ?? existing?.userUid,
          profileId: payload.profileId,
          displayName: payload.displayName.trim(),
          isPrayerCouple: Boolean(payload.isPrayerCouple || hasOffer || existing?.isPrayerCouple),
          attending: nextAttending,
          headcount: Math.max(1, Math.min(20, payload.headcount ?? existing?.headcount ?? 2)),
          updatedAt: nowIso,
        };

        // Keep Pillar 1 & Pillar 3 sundayCommunityRsvps synchronized in real time
        const existingSundayRsvp = state.sundayCommunityRsvps.find(
          (r) =>
            r.weekendId === payload.weekendId &&
            r.coupleOrMemberName.trim().toLowerCase() === nameLower
        );

        let nextSundayRsvps = state.sundayCommunityRsvps;
        if (nextAttending) {
          if (existingSundayRsvp) {
            nextSundayRsvps = state.sundayCommunityRsvps.map((r) =>
              r.id === existingSundayRsvp.id
                ? {
                    ...r,
                    attendingSalubong: true,
                    isPrayerCouple: saved.isPrayerCouple,
                    headcount: saved.headcount,
                  }
                : r
            );
          } else {
            nextSundayRsvps = [
              {
                id: `sr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                weekendId: payload.weekendId,
                coupleOrMemberName: saved.displayName,
                loveCircleName: payload.loveCircleName,
                isPrayerCouple: saved.isPrayerCouple,
                isSponsorCouple: false,
                attendingEnrichment: true,
                attendingSalubong: true,
                headcount: saved.headcount,
                createdAt: nowIso,
              },
              ...state.sundayCommunityRsvps,
            ];
          }
        } else if (existingSundayRsvp) {
          nextSundayRsvps = state.sundayCommunityRsvps.filter(
            (r) => r.id !== existingSundayRsvp.id
          );
        }

        set((prev) => ({
          salubongRsvps: existing
            ? (prev.salubongRsvps ?? []).map((r) => (r.id === existing.id ? saved : r))
            : [saved, ...(prev.salubongRsvps ?? [])],
          sundayCommunityRsvps: nextSundayRsvps,
        }));

        return saved;
      },
      weekendLogisticsOffers: [
        {
          id: 'wlo-seed-1',
          weekendId: 'wknd-feb-27',
          profileId: 'cp-benjie-chita',
          displayName: 'Benjie❤️Chita Datoc',
          generalArea: 'BF Homes / Sucat, Parañaque',
          offerType: 'ride_both',
          seats: 3,
          notes: 'Leaving BF Homes Friday at 5:30 PM; happy to bring a couple up and back Sunday after Salubong.',
          flaggedPillars: ['pillar_weekend', 'pillar_community'],
          createdAt: '2026-12-01T08:00:00.000Z',
          updatedAt: '2026-12-01T08:00:00.000Z',
        },
        {
          id: 'wlo-seed-2',
          weekendId: 'wknd-feb-27',
          profileId: 'cp-rolly-joyce',
          displayName: 'Rolly❤️Joyce Delos Reyes',
          generalArea: 'San Antonio Valley / Parañaque',
          offerType: 'childcare_homecare',
          seats: 0,
          notes: 'Happy to help watch school-age children or drop off Sunday lunch for grandparents watching the kids.',
          flaggedPillars: ['pillar_weekend', 'pillar_community'],
          createdAt: '2026-12-02T10:15:00.000Z',
          updatedAt: '2026-12-02T10:15:00.000Z',
        },
      ],
      weekendRideNeeds: [
        {
          id: 'wrn-seed-1',
          weekendId: 'wknd-feb-27',
          generalArea: 'BF Homes / Sucat',
          direction: 'ride_both',
          seatsNeeded: 2,
          note: 'Couple attending their Original Weekend — needs ride Friday evening & Sunday return.',
        },
        {
          id: 'wrn-seed-2',
          weekendId: 'wknd-feb-27',
          generalArea: 'Better Living / Bicutan',
          direction: 'ride_to_venue',
          seatsNeeded: 2,
          note: 'Needs Friday evening lift to retreat house (family will pick up Sunday after Salubong).',
        },
      ],
      weekendGifts: [
        {
          id: 'wgift-seed-named',
          weekendId: 'wknd-feb-27',
          giftType: 'support_weekend',
          amountOrScope: 'Weekend Meals & Supplies Support (₱3,500)',
          estimatedAmountPhp: 3500,
          isAnonymous: false,
          donorProfileId: 'cp-benjie-chita',
          donorDisplayName: 'Benjie❤️Chita Datoc',
          notes: 'With joy and gratitude for our own Original Weekend!',
          status: 'pledged',
          flaggedPillars: ['pillar_structure_finance', 'pillar_weekend'],
          createdAt: '2026-12-02T09:00:00.000Z',
          updatedAt: '2026-12-02T09:00:00.000Z',
        },
        {
          id: 'wgift-seed-anon',
          weekendId: 'wknd-feb-27',
          giftType: 'sponsor_couple',
          amountOrScope: '1 Couple Slot Sponsored (₱8,500)',
          estimatedAmountPhp: 8500,
          isAnonymous: true,
          donorProfileId: 'cp-rolly-joyce',
          donorDisplayName: 'Rolly❤️Joyce Delos Reyes',
          notes: 'Please keep completely confidential — for a couple who would love to attend.',
          status: 'pledged',
          flaggedPillars: ['zet'],
          createdAt: '2026-12-03T11:20:00.000Z',
          updatedAt: '2026-12-03T11:20:00.000Z',
        },
      ],
      weekendAnonymousGiftSummaries: [],
      upsertLogisticsOffer: (payload) => {
        const nowIso = new Date().toISOString();
        const state = get();
        const list = state.weekendLogisticsOffers ?? [];
        const existing = payload.id ? list.find((o) => o.id === payload.id) : undefined;
        const saved: WeekendLogisticsOffer = existing
          ? {
              ...existing,
              displayName: payload.displayName,
              generalArea: payload.generalArea,
              offerType: payload.offerType,
              seats: payload.seats,
              notes: payload.notes,
              updatedAt: nowIso,
            }
          : {
              id: `wlo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              weekendId: payload.weekendId,
              userUid: payload.userUid,
              profileId: payload.profileId,
              displayName: payload.displayName,
              generalArea: payload.generalArea,
              offerType: payload.offerType,
              seats: payload.seats,
              notes: payload.notes,
              matchedCandidateId: '',
              flaggedPillars: ['pillar_weekend', 'pillar_community'],
              createdAt: nowIso,
              updatedAt: nowIso,
            };

        const actionLabel =
          saved.offerType === 'childcare_homecare'
            ? 'Home / Childcare Support'
            : `Ride Offer (${saved.generalArea})`;

        set((prev) => ({
          weekendLogisticsOffers: existing
            ? (prev.weekendLogisticsOffers ?? []).map((o) => (o.id === existing.id ? saved : o))
            : [saved, ...(prev.weekendLogisticsOffers ?? [])],
          portalNotifications: existing
            ? prev.portalNotifications
            : [
                {
                  id: `notif-wlo-${Date.now()}`,
                  recipientRoles: ['pillar_weekend', 'pillar_community', 'zet_couple', 'zet_priest'] as BoardNotificationRoleKey[],
                  eventType: 'sustain_reminder' as const,
                  title: `Clear the Way: ${actionLabel}`,
                  message: `${saved.displayName} offered ${actionLabel} (${saved.generalArea}). Flagged for Pillar 1 & Pillar 3 coordination.`,
                  href: '/weekend',
                  channelsDispatched: ['in_app'] as BoardNotificationChannel[],
                  readByRoles: [],
                  createdAt: nowIso,
                },
                ...prev.portalNotifications,
              ].slice(0, 100),
        }));
        return saved;
      },
      deleteLogisticsOffer: (offerId) =>
        set((state) => ({
          weekendLogisticsOffers: (state.weekendLogisticsOffers ?? []).filter((o) => o.id !== offerId),
          weekendRideNeeds: (state.weekendRideNeeds ?? []).map((n) =>
            n.fulfilledByOfferId === offerId ? { ...n, fulfilledByOfferId: undefined } : n
          ),
        })),
      matchLogisticsOffer: (offerId, candidateId, rideNeedId) =>
        set((state) => ({
          weekendLogisticsOffers: (state.weekendLogisticsOffers ?? []).map((o) =>
            o.id === offerId
              ? { ...o, matchedCandidateId: candidateId, updatedAt: new Date().toISOString() }
              : o
          ),
          weekendRideNeeds: rideNeedId
            ? (state.weekendRideNeeds ?? []).map((n) =>
                n.id === rideNeedId ? { ...n, fulfilledByOfferId: offerId } : n
              )
            : state.weekendRideNeeds ?? [],
        })),
      createWeekendGift: (payload) => {
        const nowIso = new Date().toISOString();
        const isAnonymous = Boolean(payload.isAnonymous);
        // STRICT ZET-ONLY RULE: Anonymous gifts flag ONLY ['zet'] and NEVER notify Pillar 1, 3, or 4.
        const flaggedPillars: WeekendGift['flaggedPillars'] = isAnonymous
          ? ['zet']
          : ['pillar_structure_finance', 'pillar_weekend'];

        const saved: WeekendGift = {
          id: `wgift-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          weekendId: payload.weekendId,
          userUid: payload.userUid,
          giftType: payload.giftType,
          amountOrScope: payload.amountOrScope,
          estimatedAmountPhp: payload.estimatedAmountPhp,
          isAnonymous,
          donorProfileId: payload.donorProfileId,
          donorDisplayName: payload.donorDisplayName,
          notes: payload.notes,
          proofAttachment: payload.proofAttachment,
          status: 'pledged',
          flaggedPillars,
          createdAt: nowIso,
          updatedAt: nowIso,
        };

        const notifRecipients: BoardNotificationRoleKey[] = isAnonymous
          ? ['zet_couple', 'zet_priest']
          : ['pillar_structure', 'pillar_weekend', 'zet_couple', 'zet_priest'];

        set((prev) => ({
          weekendGifts: [saved, ...(prev.weekendGifts ?? [])],
          portalNotifications: [
            {
              id: `notif-gift-${Date.now()}`,
              recipientRoles: notifRecipients,
              eventType: 'sustain_reminder' as const,
              title: isAnonymous
                ? 'ZET-Only: New Anonymous Weekend Gift Awaiting Confirmation'
                : `Keep the Dream Alive: ${saved.amountOrScope}`,
              message: isAnonymous
                ? `An anonymous gift (${saved.amountOrScope}) was pledged for the upcoming Weekend. Visible exclusively to ZET for private confirmation.`
                : `${saved.donorDisplayName} pledged ${saved.amountOrScope}. Flagged for Pillar 4 Finance and Pillar 1.`,
              href: isAnonymous ? '/zet' : '/structure',
              channelsDispatched: ['in_app'] as BoardNotificationChannel[],
              readByRoles: [],
              createdAt: nowIso,
            },
            ...prev.portalNotifications,
          ].slice(0, 100),
        }));

        return saved;
      },
      confirmWeekendGift: (giftId) => {
        const state = get();
        const target = (state.weekendGifts ?? []).find((g) => g.id === giftId);
        if (!target) return null;
        const nowIso = new Date().toISOString();

        let publishedSummary: WeekendAnonymousGiftSummary | null = null;
        if (target.isAnonymous) {
          const summaryLabel =
            target.giftType === 'sponsor_couple'
              ? `Anonymous Gift: ${target.amountOrScope} (Couple / Priest Slot Sponsored)`
              : `Anonymous Weekend Support: ${target.amountOrScope}`;
          publishedSummary = {
            id: `agiftsum-${target.id}`,
            weekendId: target.weekendId,
            giftType: target.giftType,
            summaryLabel,
            amountOrScope: target.amountOrScope,
            estimatedAmountPhp: target.estimatedAmountPhp,
            confirmedAt: nowIso,
          };
        }

        set((prev) => {
          const nextSummaries = publishedSummary
            ? [
                publishedSummary,
                ...(prev.weekendAnonymousGiftSummaries ?? []).filter(
                  (s) => s.id !== publishedSummary!.id
                ),
              ]
            : prev.weekendAnonymousGiftSummaries ?? [];

          return {
            weekendGifts: (prev.weekendGifts ?? []).map((g) =>
              g.id === giftId
                ? { ...g, status: 'confirmed', confirmedAt: nowIso, updatedAt: nowIso }
                : g
            ),
            weekendAnonymousGiftSummaries: nextSummaries,
            portalNotifications: publishedSummary
              ? [
                  {
                    id: `notif-ags-${Date.now()}`,
                    recipientRoles: ['pillar_structure_finance', 'pillar_structure', 'pillar_weekend'] as BoardNotificationRoleKey[],
                    eventType: 'sustain_reminder' as const,
                    title: 'ZET Confirmed an Anonymous Weekend Gift',
                    message: `${publishedSummary.summaryLabel} — confirmed by ZET and ready for Weekend & Finance accounting (donor identity remains strictly confidential).`,
                    href: '/structure',
                    channelsDispatched: ['in_app'] as BoardNotificationChannel[],
                    readByRoles: [],
                    createdAt: nowIso,
                  },
                  ...prev.portalNotifications,
                ].slice(0, 100)
              : prev.portalNotifications,
          };
        });

        return publishedSummary;
      },
      deleteWeekendGift: (giftId) =>
        set((state) => ({
          weekendGifts: (state.weekendGifts ?? []).filter((g) => g.id !== giftId),
          weekendAnonymousGiftSummaries: (state.weekendAnonymousGiftSummaries ?? []).filter(
            (s) => s.id !== `agiftsum-${giftId}`
          ),
        })),
      deleteWeekendVolunteerSignup: (id) =>
        set((state) => ({
          weekendVolunteerSignups: (state.weekendVolunteerSignups ?? []).filter((v) => v.id !== id),
        })),
      pastoralCareNotes: [],
      upsertPastoralCareNote: (note) =>
        set((state) => {
          const nowIso = new Date().toISOString();
          const list = state.pastoralCareNotes ?? [];
          const existing = note.id ? list.find((n) => n.id === note.id) : undefined;
          if (existing) {
            return {
              pastoralCareNotes: list.map((n) =>
                n.id === existing.id
                  ? { ...n, ...note, id: existing.id, createdAt: existing.createdAt, updatedAt: nowIso }
                  : n
              ),
            };
          }
          return {
            pastoralCareNotes: [
              {
                ...note,
                id: note.id || `pcn-${Date.now()}`,
                createdAt: note.createdAt || nowIso,
                updatedAt: nowIso,
              },
              ...list,
            ],
          };
        }),
      deletePastoralCareNote: (id) =>
        set((state) => ({
          pastoralCareNotes: (state.pastoralCareNotes ?? []).filter((n) => n.id !== id),
        })),
      milestonePalancaNotes: [],
      addMilestonePalancaNote: ({ profileId, authorName, message }) =>
        set((state) => ({
          milestonePalancaNotes: [
            {
              id: `mpn-${Date.now()}`,
              profileId,
              authorName: authorName.trim() || 'WWME DOP Community',
              message: message.trim(),
              createdAt: new Date().toISOString(),
            },
            ...(state.milestonePalancaNotes ?? []),
          ],
        })),

      // Widow & Widower Life Cycle & Memorial Continuity (Migration 017)
      pastoralCareAlerts: [],
      reportSpousalPassing: (profileId, payload) => {
        let formattedName: string | undefined;
        set((state) => {
          const existing = state.communityProfiles.find((p) => p.id === profileId);
          if (!existing || existing.entityType !== 'couple') return state;

          const nowIso = new Date().toISOString();
          const newDisplayName = formatWidowedDisplayName({
            deceasedPartner: payload.deceasedPartner,
            husbandNickname: existing.husbandNickname,
            husbandFirstName: existing.husbandFirstName,
            husbandLastName: existing.husbandLastName,
            wifeNickname: existing.wifeNickname,
            wifeFirstName: existing.wifeFirstName,
            wifeLastName: existing.wifeLastName,
          });
          formattedName = newDisplayName;

          const deceasedName =
            payload.deceasedPartner === 'husband'
              ? existing.husbandNickname || existing.husbandFirstName || 'Husband'
              : existing.wifeNickname || existing.wifeFirstName || 'Wife';
          const oldNameLower = existing.displayName.trim().toLowerCase();

          const updatedProfile: CommunityProfile = {
            ...existing,
            displayName: newDisplayName,
            maritalStatus: 'widowed',
            deceasedPartner: payload.deceasedPartner,
            dateOfPassing: payload.dateOfPassing || existing.dateOfPassing,
            memorialNotes: payload.memorialNotes || existing.memorialNotes,
            survivingSpousePhone: payload.survivingSpousePhone || existing.survivingSpousePhone,
            survivingSpouseEmail: payload.survivingSpouseEmail || existing.survivingSpouseEmail,
            husbandEmail:
              payload.deceasedPartner === 'wife' && payload.survivingSpouseEmail
                ? payload.survivingSpouseEmail
                : existing.husbandEmail,
            wifeEmail:
              payload.deceasedPartner === 'husband' && payload.survivingSpouseEmail
                ? payload.survivingSpouseEmail
                : existing.wifeEmail,
            husbandPhone:
              payload.deceasedPartner === 'wife' && payload.survivingSpousePhone
                ? payload.survivingSpousePhone
                : existing.husbandPhone,
            wifePhone:
              payload.deceasedPartner === 'husband' && payload.survivingSpousePhone
                ? payload.survivingSpousePhone
                : existing.wifePhone,
            updatedAt: nowIso,
          };

          // 1. Automated Bereavement Alert for ZET Priest & Love Circle Coordinator
          const bereavementAlert: PastoralCareAlert = {
            id: `pcalert-${Date.now()}`,
            profileId: existing.id,
            coupleDisplayName: newDisplayName,
            homeParish: existing.homeParish,
            alertType: 'bereavement',
            message: `Spousal passing reported for ${newDisplayName}${payload.dateOfPassing ? ` (Date of Passing: ${payload.dateOfPassing})` : ''}. Please arrange Mass intentions and Love Circle pastoral care.`,
            isResolved: false,
            createdAt: nowIso,
          };

          // 2. Auto-transition active Presenting Team status -> Presenter Emeritus / In Memoriam
          const nextPresentingManifest = state.presentingTeamsManifest.map((m) =>
            m.profileId === existing.id || m.displayName.trim().toLowerCase() === oldNameLower
              ? {
                  ...m,
                  displayName: newDisplayName,
                  status: 'on_leave' as const,
                  notes: `${m.notes ? `${m.notes} ` : ''}[Transferred to Presenter Emeritus / In Memoriam following the passing of †${deceasedName}. Qualified to serve as Workshopper, Formation Mentor, or Prayer Partner.]`,
                  updatedAt: nowIso,
                }
              : m
          );

          // 3. Cascade memorial displayName across rosters, teams, and mandates
          const nextRosters = state.weekendRosters.map((r) =>
            r.participantId === existing.id || r.participantName.trim().toLowerCase() === oldNameLower
              ? { ...r, participantName: newDisplayName, updatedAt: nowIso }
              : r
          );
          const nextTeams = state.weekendTeams.map((t) =>
            t.coupleOrPriestName.trim().toLowerCase() === oldNameLower
              ? { ...t, coupleOrPriestName: newDisplayName }
              : t
          );
          const nextMandates = state.ecclesialMandates.map((m) =>
            m.profileId === existing.id || m.leaderDisplayName.trim().toLowerCase() === oldNameLower
              ? { ...m, leaderDisplayName: newDisplayName, updatedAt: nowIso }
              : m
          );

          // 4. Credential Continuity: re-bind registered account email to surviving spouse if provided
          const nextRegisteredAccounts = payload.survivingSpouseEmail
            ? state.registeredAccounts.map((a) =>
                a.profileId === existing.id
                  ? { ...a, email: payload.survivingSpouseEmail!.trim().toLowerCase() }
                  : a
              )
            : state.registeredAccounts;

          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'community_profile',
              tab_name: 'Community_Profiles',
              entry_id: existing.id,
              action: 'UPDATE',
              old_data: { displayName: existing.displayName, maritalStatus: existing.maritalStatus ?? 'active_married' },
              new_data: {
                displayName: newDisplayName,
                maritalStatus: 'widowed',
                deceasedPartner: payload.deceasedPartner,
                dateOfPassing: payload.dateOfPassing,
              },
            }
          );

          return {
            communityProfiles: state.communityProfiles.map((p) =>
              p.id === existing.id ? updatedProfile : p
            ),
            pastoralCareAlerts: [bereavementAlert, ...state.pastoralCareAlerts],
            presentingTeamsManifest: nextPresentingManifest,
            weekendRosters: nextRosters,
            weekendTeams: nextTeams,
            ecclesialMandates: nextMandates,
            registeredAccounts: nextRegisteredAccounts,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        return { ok: Boolean(formattedName), formattedName };
      },
      resolvePastoralCareAlert: (alertId) =>
        set((state) => ({
          pastoralCareAlerts: state.pastoralCareAlerts.map((a) =>
            a.id === alertId ? { ...a, isResolved: true } : a
          ),
        })),
});
