// =============================================================================
// WWME DOP Web Portal V2 — Pillar 1 (Weekend): Candidate Pipeline, Prayer Matching, Rooming, Nametags, Salubong & Staging Slice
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

export type WeekendSliceKeys = 'weekends' | 'activeWeekendId' | 'setActiveWeekendId' | 'updateWeekendClassPhoto' | 'updateWeekendStatus' | 'purgeWeekendEphemeralContacts' | 'sanitizeLegacyPiiRecords' | 'addHistoricalCompletedWeekend' | 'candidates' | 'addCandidate' | 'removeCandidate' | 'updateCandidatePayment' | 'toggleCandidatePalanca' | 'updateCandidateRoom' | 'updateCandidatePipelineStage' | 'toggleCandidateCheckIn' | 'graduateCandidateToDirectory' | 'scheduleItems' | 'updateScheduleStatus' | 'shiftScheduleTimes' | 'liturgyChecklist' | 'toggleLiturgyChecklist' | 'salubongTasks' | 'toggleSalubongTask' | 'provisionDriveFolder' | 'sundayPrograms' | 'sundayCommunityRsvps' | 'ensureSundayTwinEventsForWeekend' | 'upsertSundayProgram' | 'addSundayCommunityRsvp' | 'deleteSundayCommunityRsvp' | 'weekendRosters' | 'createManagedWeekend' | 'deletedWeekendIds' | 'updateManagedWeekend' | 'deleteManagedWeekend' | 'createMultiModeWeekend' | 'updateWeekendModeConfig' | 'assignWeekendRosterMember' | 'updateWeekendRosterMember' | 'removeWeekendRosterMember' | 'weekendAdminReports' | 'saveWeekendAdminReport' | 'submitWeekendAdminReportForConcurrence' | 'recordPresentingCoupleConcurrence' | 'suggestAdminReportRevision' | 'resolveAdminReportRevision' | 'approveWeekendAdminReport' | 'weekendStagingCockpits' | 'ensureWeekendStagingCockpit' | 'updateWeekendStagingCockpit' | 'updateStagingTalkReadiness' | 'toggleStagingKitItem' | 'setStagingScriptsLockedByZet' | 'setStagingZetFinalFlightApproved' | 'preWeekendTasks' | 'updatePreWeekendTaskStatus' | 'addPreWeekendTask' | 'palancaManifests' | 'togglePalancaManifestFlag' | 'updateFamilyLettersCount' | 'prayerCouplePairings' | 'togglePrayerGuidelinesSent' | 'candidateReferrals' | 'submitCandidateReferral' | 'updateCandidateReferral' | 'assignedWeekendIdForTeam' | 'setAssignedWeekendIdForTeam' | 'updateWeekendMinorDetails' | 'updateCandidateMinorDetails' | 'candidatePrayerMatches' | 'upsertCandidatePrayerMatch' | 'toggleCandidatePrayerMatchFlag' | 'updateWeekendAnonymousOffering';
export type WeekendSlice = Pick<CommunioState, WeekendSliceKeys>;

export const createWeekendSlice: StateCreator<CommunioState, [], [], WeekendSlice> = (set, get) => ({


      weekends: SEED_WEEKENDS,
      activeWeekendId: 'wknd-feb-27',
      setActiveWeekendId: (id) => set({ activeWeekendId: id }),
      updateWeekendClassPhoto: (weekendId, classPhotoUrl) =>
        set((state) => {
          const prev = state.weekends.find((w) => w.id === weekendId);
          const nextWeekends = state.weekends.map((w) =>
            w.id === weekendId ? { ...w, classPhotoUrl } : w
          );
          const next = nextWeekends.find((w) => w.id === weekendId);
          const auditEntry =
            prev && next
              ? createNextAuditEntry(state.auditLogs, state.authEmail || state.activeRole, {
                  entity_type: 'weekend',
                  entry_id: weekendId,
                  action: 'UPDATE',
                  old_data: prev as unknown as Record<string, unknown>,
                  new_data: next as unknown as Record<string, unknown>,
                })
              : null;
          return {
            weekends: nextWeekends,
            auditLogs: auditEntry ? [...state.auditLogs, auditEntry] : state.auditLogs,
          };
        }),
      updateWeekendStatus: (weekendId, status) => {
        set((state) => {
          const prev = state.weekends.find((w) => w.id === weekendId);
          const nextWeekends = state.weekends.map((w) =>
            w.id === weekendId ? { ...w, status } : w
          );
          const next = nextWeekends.find((w) => w.id === weekendId);
          const auditEntry =
            prev && next
              ? createNextAuditEntry(state.auditLogs, state.authEmail || state.activeRole, {
                  entity_type: 'weekend',
                  entry_id: weekendId,
                  action: 'UPDATE',
                  old_data: prev as unknown as Record<string, unknown>,
                  new_data: next as unknown as Record<string, unknown>,
                })
              : null;
          return {
            weekends: nextWeekends,
            auditLogs: auditEntry ? [...state.auditLogs, auditEntry] : state.auditLogs,
          };
        });
        if (status === 'completed') {
          get().purgeWeekendEphemeralContacts(weekendId);
        }
      },
      purgeWeekendEphemeralContacts: (weekendId) => {
        let purgedCandidates = 0;
        let purgedProfiles = 0;
        set((state) => {
          const targetWeekend = state.weekends.find((w) => w.id === weekendId);
          const rosterProfileIds = new Set(
            state.weekendRosters
              .filter((r) => r.weekendId === weekendId)
              .map((r) => r.participantId)
          );

          const nextCandidates = state.candidates.map((c) => {
            if (c.weekendId !== weekendId || c.retainPhonePostWeekend === true) return c;
            if (!c.contactNumber && !c.carpoolPickupAddress) return c;
            purgedCandidates += 1;
            return {
              ...c,
              contactNumber: '',
              carpoolPickupAddress: undefined,
              userProvidedPhone: false,
              userProvidedAddress: false,
            };
          });

          const nextProfiles = state.communityProfiles.map((p) => {
            const belongsToBatch =
              rosterProfileIds.has(p.id) ||
              (targetWeekend &&
                typeof p.batchNumber === 'number' &&
                p.batchNumber === targetWeekend.batchNumber);
            if (!belongsToBatch || p.retainPhonePostWeekend === true) return p;
            const hasEphemeral = Boolean(
              p.husbandPhone || p.wifePhone || p.clergyPhone || p.homeAddress
            );
            if (!hasEphemeral) return p;
            purgedProfiles += 1;
            const cleaned: CommunityProfile = { ...p };
            delete cleaned.husbandPhone;
            delete cleaned.wifePhone;
            delete cleaned.clergyPhone;
            delete cleaned.homeAddress;
            delete cleaned.phoneConsentTimestamp;
            delete cleaned.addressConsentTimestamp;
            cleaned.userProvidedPhone = false;
            cleaned.userProvidedAddress = false;
            cleaned.updatedAt = new Date().toISOString().slice(0, 10);
            return cleaned;
          });

          const totalPurged = purgedCandidates + purgedProfiles;
          if (totalPurged === 0) {
            return { candidates: nextCandidates, communityProfiles: nextProfiles };
          }
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'privacy_ephemeral_purge',
              tab_name: 'RA10173_Privacy',
              entry_id: weekendId,
              action: 'UPDATE',
              old_data: { weekendId, status: 'pre_purge' },
              new_data: {
                weekendId,
                purgedCandidates,
                purgedProfiles,
                policy: 'RA 10173 Post-Weekend Ephemeral Contact Purge',
              },
            }
          );
          return {
            candidates: nextCandidates,
            communityProfiles: nextProfiles,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        return { purgedCandidates, purgedProfiles };
      },
      sanitizeLegacyPiiRecords: () => {
        let sanitizedCount = 0;
        let phonesRemoved = 0;
        let addressesRemoved = 0;
        set((state) => {
          const nextProfiles = state.communityProfiles.map((p) => {
            let dirty = false;
            const cleaned: CommunityProfile = { ...p };

            if (cleaned.userProvidedAddress !== true && cleaned.homeAddress) {
              delete cleaned.homeAddress;
              delete cleaned.addressConsentTimestamp;
              cleaned.userProvidedAddress = false;
              addressesRemoved += 1;
              dirty = true;
            }

            if (
              cleaned.userProvidedPhone !== true &&
              (cleaned.husbandPhone ||
                cleaned.wifePhone ||
                cleaned.clergyPhone ||
                cleaned.survivingSpousePhone ||
                cleaned.emergencyContactPhone)
            ) {
              delete cleaned.husbandPhone;
              delete cleaned.wifePhone;
              delete cleaned.clergyPhone;
              delete cleaned.survivingSpousePhone;
              delete cleaned.emergencyContactPhone;
              delete cleaned.phoneConsentTimestamp;
              cleaned.userProvidedPhone = false;
              phonesRemoved += 1;
              dirty = true;
            }

            if (!dirty) return p;
            sanitizedCount += 1;
            cleaned.updatedAt = new Date().toISOString().slice(0, 10);
            return cleaned;
          });

          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'privacy_legacy_sanitization',
              tab_name: 'RA10173_Privacy',
              entry_id: `sanitize-${Date.now()}`,
              action: 'UPDATE',
              old_data: { policy: 'RA 10173 Zero-Harvesting Scan' },
              new_data: {
                sanitizedCount,
                phonesRemoved,
                addressesRemoved,
                piiLogged: false,
              },
            }
          );

          return {
            communityProfiles: nextProfiles,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        return { sanitizedCount, phonesRemoved, addressesRemoved };
      },
      addHistoricalCompletedWeekend: (payload) => {
        const dateSlug = payload.startDate.replace(/[^0-9]/g, '').slice(0, 6) || String(Date.now());
        const newId = `wknd-past-${dateSlug}-${Date.now().toString(36).slice(-4)}`;
        const createdWeekend: WeekendBatch = {
          id: newId,
          batchNumber: payload.batchNumber,
          theme: payload.theme?.trim() || undefined,
          venueName: payload.venueName.trim(),
          venueAddress: payload.venueAddress?.trim() || '',
          startDate: payload.startDate,
          endDate: payload.endDate || payload.startDate,
          status: 'completed',
          classPhotoUrl: payload.classPhotoUrl || undefined,
        };

        const teamEntries: WeekendTeamAssignment[] = [];
        if (payload.presentingTeam) {
          for (const [roleKey, name] of Object.entries(payload.presentingTeam)) {
            if (name && name.trim()) {
              teamEntries.push({
                id: `tm-${newId}-${roleKey}`,
                weekendId: newId,
                roleType: roleKey as TeamRoleType,
                coupleOrPriestName: name.trim(),
                contactPhone: '',
              });
            }
          }
        }

        const nowIso = new Date().toISOString();
        const newProfiles: CommunityProfile[] = (payload.participants ?? [])
          .filter((p) => p.displayName.trim().length > 0)
          .map((p, idx) => ({
            id: `cp-${newId}-${idx + 1}`,
            entityType: p.entityType,
            displayName: p.displayName.trim(),
            homeParish: p.homeParish?.trim() || 'Diocese of Parañaque',
            batchNumber: payload.batchNumber,
            weekendDate: payload.startDate,
            originalWeekendVenue: payload.venueName.trim(),
            memberStatus: 'encountered' as const,
            approvalStatus: 'approved' as const,
            isClaimed: false,
            consentGiven: true,
            consentTimestamp: nowIso,
            directoryOptIn: true,
            mediaOptIn: true,
            updatedAt: nowIso.slice(0, 10),
          }));

        set((state) => {
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'weekend',
              entry_id: newId,
              action: 'CREATE',
              old_data: null,
              new_data: {
                ...createdWeekend,
                teamCount: teamEntries.length,
                participantCount: newProfiles.length,
              },
            }
          );
          const newSundayProgram: WeekendSundayProgram = {
            id: `sun-prog-${newId}`,
            weekendId: newId,
            sundayDate: createdWeekend.endDate,
            enrichmentStartTime: '13:30',
            enrichmentEndTime: '15:15',
            enrichmentTopic: 'Living the Sacramental Life',
            enrichmentVenueHall: 'Auxiliary Conference Hall',
            salubongStartTime: '15:30',
            salubongEndTime: '17:30',
            salubongVenueHall: 'Main Conference Hall / Chapel',
            massCelebrant: payload.presentingTeam?.presenting_priest?.trim() || undefined,
            updatedAt: nowIso,
          };
          return {
            weekends: [createdWeekend, ...state.weekends],
            weekendTeams: [...state.weekendTeams, ...teamEntries],
            communityProfiles: [...newProfiles, ...state.communityProfiles],
            sundayPrograms: [newSundayProgram, ...state.sundayPrograms],
            activeWeekendId: newId,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });

        return newId;
      },

      candidates: SEED_CANDIDATES,
      addCandidate: (candidate) =>
        set((state) => {
          const created: CandidateCouple = { ...candidate, id: `cand-${Date.now()}` };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'candidate',
              entry_id: created.id,
              action: 'CREATE',
              old_data: null,
              new_data: created as unknown as Record<string, unknown>,
            }
          );
          return {
            candidates: [created, ...state.candidates],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      removeCandidate: (weekendId, candidateId, normalizedNameKey) =>
        set((state) => {
          const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
          const strippedId = candidateId.replace(/^reg-/, '');
          const nextCandidates = state.candidates.filter((c) => {
            if (c.weekendId !== weekendId) return true;
            if (c.id === candidateId || c.id === strippedId || `reg-${c.id}` === candidateId) {
              return false;
            }
            if (normalizedNameKey) {
              const candKey = norm(`${c.husbandName} ${c.wifeName}`);
              const candNickKey = norm(`${c.husbandNickname} ${c.wifeNickname}`);
              if (candKey === normalizedNameKey || candNickKey === normalizedNameKey) {
                return false;
              }
            }
            return true;
          });
          return nextCandidates.length === state.candidates.length
            ? state
            : { candidates: nextCandidates };
        }),
      updateCandidatePayment: (id, regFeeStatus, amountPaid) =>
        set((state) => {
          const prev = state.candidates.find((c) => c.id === id);
          const nextCandidates = state.candidates.map((c) =>
            c.id === id ? { ...c, regFeeStatus, amountPaid } : c
          );
          const next = nextCandidates.find((c) => c.id === id);
          const auditEntry =
            prev && next
              ? createNextAuditEntry(state.auditLogs, state.authEmail || state.activeRole, {
                  entity_type: 'candidate',
                  entry_id: id,
                  action: 'UPDATE',
                  old_data: prev as unknown as Record<string, unknown>,
                  new_data: next as unknown as Record<string, unknown>,
                })
              : null;
          return {
            candidates: nextCandidates,
            auditLogs: auditEntry ? [...state.auditLogs, auditEntry] : state.auditLogs,
          };
        }),
      toggleCandidatePalanca: (id) =>
        set((state) => ({
          candidates: state.candidates.map((c) =>
            c.id === id
              ? {
                  ...c,
                  palancaReceived: !c.palancaReceived,
                  loveLetterCount: !c.palancaReceived ? Math.max(c.loveLetterCount, 5) : c.loveLetterCount,
                }
              : c
          ),
        })),
      updateCandidateRoom: (id, roomNumber) =>
        set((state) => {
          const prev = state.candidates.find((c) => c.id === id);
          const nextCandidates = state.candidates.map((c) =>
            c.id === id ? { ...c, roomNumber } : c
          );
          const next = nextCandidates.find((c) => c.id === id);
          const auditEntry =
            prev && next
              ? createNextAuditEntry(state.auditLogs, state.authEmail || state.activeRole, {
                  entity_type: 'candidate',
                  entry_id: id,
                  action: 'UPDATE',
                  old_data: prev as unknown as Record<string, unknown>,
                  new_data: next as unknown as Record<string, unknown>,
                })
              : null;
          return {
            candidates: nextCandidates,
            auditLogs: auditEntry ? [...state.auditLogs, auditEntry] : state.auditLogs,
          };
        }),
      updateCandidatePipelineStage: (id, pipelineStage) =>
        set((state) => {
          const prev = state.candidates.find((c) => c.id === id);
          const nextCandidates = state.candidates.map((c) =>
            c.id === id ? { ...c, pipelineStage } : c
          );
          const next = nextCandidates.find((c) => c.id === id);
          const auditEntry =
            prev && next
              ? createNextAuditEntry(state.auditLogs, state.authEmail || state.activeRole, {
                  entity_type: 'candidate',
                  entry_id: id,
                  action: 'UPDATE',
                  old_data: prev as unknown as Record<string, unknown>,
                  new_data: next as unknown as Record<string, unknown>,
                })
              : null;
          return {
            candidates: nextCandidates,
            auditLogs: auditEntry ? [...state.auditLogs, auditEntry] : state.auditLogs,
          };
        }),
      toggleCandidateCheckIn: (id, field) =>
        set((state) => ({
          candidates: state.candidates.map((c) => (c.id === id ? { ...c, [field]: !c[field] } : c)),
        })),
      graduateCandidateToDirectory: (candidateId, loveCircleId) =>
        set((state) => {
          const cand = state.candidates.find((c) => c.id === candidateId);
          if (!cand || cand.graduatedToDirectory) return state;
          const wknd = state.weekends.find((w) => w.id === cand.weekendId);
          const newEncountered: EncounteredCouple = {
            id: `ec-grad-${Date.now()}`,
            husbandName: cand.husbandName,
            wifeName: cand.wifeName,
            coupleNickname: `${cand.husbandNickname}❤️${cand.wifeNickname}`,
            weekendBatch: wknd?.batchNumber ?? 148,
            weekendYear: wknd ? Number(wknd.startDate.slice(0, 4)) : 2026,
            homeParish: cand.homeParish,
            loveCircleId,
            weddingDate: cand.weddingAnniversary,
            contactPhone: cand.retainPhonePostWeekend === true ? cand.contactNumber : '',
            email: '',
            isActive: true,
          };
          return {
            candidates: state.candidates.map((c) =>
              c.id === candidateId ? { ...c, graduatedToDirectory: true } : c
            ),
            encounteredCouples: [newEncountered, ...state.encounteredCouples],
          };
        }),

      scheduleItems: SEED_SCHEDULE,
      updateScheduleStatus: (id, status) =>
        set((state) => ({
          scheduleItems: state.scheduleItems.map((item) =>
            item.id === id ? { ...item, status } : item
          ),
        })),
      shiftScheduleTimes: (weekendId, dayNumber, deltaMinutes) =>
        set((state) => ({
          scheduleItems: state.scheduleItems.map((item) =>
            item.weekendId === weekendId && item.dayNumber === dayNumber && item.status !== 'done'
              ? { ...item, scheduledTime: addMinutesToTime(item.scheduledTime, deltaMinutes) }
              : item
          ),
        })),

      liturgyChecklist: SEED_LITURGY_CHECKLIST,
      toggleLiturgyChecklist: (id) =>
        set((state) => ({
          liturgyChecklist: state.liturgyChecklist.map((item) =>
            item.id === id ? { ...item, ready: !item.ready } : item
          ),
        })),

      salubongTasks: SEED_SALUBONG_TASKS,
      toggleSalubongTask: (id) =>
        set((state) => ({
          salubongTasks: state.salubongTasks.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          ),
        })),

      provisionDriveFolder: (weekendId, folderPath, folderId) =>
        set((state) => ({
          weekends: state.weekends.map((w) =>
            w.id === weekendId ? { ...w, driveFolderPath: folderPath, driveFolderId: folderId } : w
          ),
        })),

      sundayPrograms: SEED_SUNDAY_PROGRAMS,
      sundayCommunityRsvps: SEED_SUNDAY_RSVPS,
      ensureSundayTwinEventsForWeekend: (weekendId) =>
        set((state) => {
          const weekend = state.weekends.find((w) => w.id === weekendId);
          if (!weekend) return state;

          const nowIso = new Date().toISOString();
          let nextPrograms = state.sundayPrograms;
          let prog = state.sundayPrograms.find((p) => p.weekendId === weekendId);
          if (!prog) {
            prog = {
              id: `sun-prog-${weekendId}`,
              weekendId,
              sundayDate: weekend.endDate,
              enrichmentStartTime: '13:30',
              enrichmentEndTime: '15:15',
              enrichmentTopic: 'Living the Sacramental Life',
              enrichmentVenueHall: 'Auxiliary Conference Hall',
              salubongStartTime: '15:30',
              salubongEndTime: '17:30',
              salubongVenueHall: 'Main Conference Hall / Chapel',
              updatedAt: nowIso,
            };
            nextPrograms = [prog, ...state.sundayPrograms];
          }

          const hasEnrichment = state.communityEvents.some(
            (e) => e.linkedWeekendId === weekendId && e.isPreSalubongEnrichment
          );
          const hasSalubong = state.communityEvents.some(
            (e) => e.linkedWeekendId === weekendId && e.isSundaySalubong
          );

          if (hasEnrichment && hasSalubong && nextPrograms === state.sundayPrograms) {
            return state;
          }

          const additions: CommunityEvent[] = [];
          if (!hasEnrichment) {
            additions.push({
              id: `evt-${weekendId}-enrichment`,
              title: `Sunday Community Enrichment: ${prog.enrichmentTopic}`,
              eventType: 'enrichment_session',
              startDatetime: `${prog.sundayDate}T${prog.enrichmentStartTime}:00+08:00`,
              endDatetime: `${prog.sundayDate}T${prog.enrichmentEndTime}:00+08:00`,
              isAllDay: false,
              recurrence: 'none',
              venueName: `${weekend.venueName} — ${prog.enrichmentVenueHall}`,
              venueAddress: weekend.venueAddress,
              targetAudience: 'community_wide',
              topicOrModuleTitle: prog.enrichmentTopic,
              speakerOrFacilitator: [prog.enrichmentSpeakerCouple, prog.enrichmentSpeakerPriest]
                .filter(Boolean)
                .join(' + ') || 'Pillar 3 Community Enrichment Team',
              description: `Pillar 3 Pre-Salubong Community Enrichment session for ${formatWeekendName(weekend.startDate)}.`,
              driveFolderUrl: prog.enrichmentHandoutUrl,
              linkedWeekendId: weekendId,
              isPreSalubongEnrichment: true,
            });
          }
          if (!hasSalubong) {
            additions.push({
              id: `evt-${weekendId}-salubong`,
              title: `${formatWeekendName(weekend.startDate)} Grand Salubong & Closing Mass`,
              eventType: 'other',
              startDatetime: `${prog.sundayDate}T${prog.salubongStartTime}:00+08:00`,
              endDatetime: `${prog.sundayDate}T${prog.salubongEndTime}:00+08:00`,
              isAllDay: false,
              recurrence: 'none',
              venueName: `${weekend.venueName} — ${prog.salubongVenueHall}`,
              venueAddress: weekend.venueAddress,
              targetAudience: 'open_to_all',
              speakerOrFacilitator: [
                prog.massCelebrant ? `${prog.massCelebrant} (Celebrant)` : '',
                prog.salubongLeadCouple ? `${prog.salubongLeadCouple} (Salubong Lead)` : '',
              ]
                .filter(Boolean)
                .join(' • ') || 'Pillar 1 Weekend Team',
              description: `Pillar 1 Grand Salubong, Closing Mass, candidate graduation, and Prayer Couple reveal for ${formatWeekendName(weekend.startDate)}.`,
              linkedWeekendId: weekendId,
              isSundaySalubong: true,
            });
          }

          return {
            sundayPrograms: nextPrograms,
            communityEvents:
              additions.length > 0 ? [...additions, ...state.communityEvents] : state.communityEvents,
          };
        }),
      upsertSundayProgram: (program) =>
        set((state) => {
          const nowIso = new Date().toISOString();
          const existing = state.sundayPrograms.find((p) => p.weekendId === program.weekendId);
          const saved: WeekendSundayProgram = {
            ...program,
            id: existing?.id ?? `sun-prog-${program.weekendId}`,
            updatedAt: nowIso,
          };
          const nextPrograms = existing
            ? state.sundayPrograms.map((p) => (p.id === existing.id ? saved : p))
            : [saved, ...state.sundayPrograms];

          const weekend = state.weekends.find((w) => w.id === program.weekendId);
          const batchLabel = weekend ? formatWeekendName(weekend.startDate) : 'WWME DOP Weekend';
          const venuePrefix = weekend?.venueName || 'Retreat House';

          const enrichmentPayload: Omit<CommunityEvent, 'id'> = {
            title: `Sunday Community Enrichment: ${saved.enrichmentTopic}`,
            eventType: 'enrichment_session',
            startDatetime: `${saved.sundayDate}T${saved.enrichmentStartTime}:00+08:00`,
            endDatetime: `${saved.sundayDate}T${saved.enrichmentEndTime}:00+08:00`,
            isAllDay: false,
            recurrence: 'none',
            venueName: `${venuePrefix} — ${saved.enrichmentVenueHall}`,
            venueAddress: weekend?.venueAddress,
            targetAudience: 'community_wide',
            topicOrModuleTitle: saved.enrichmentTopic,
            speakerOrFacilitator:
              [saved.enrichmentSpeakerCouple, saved.enrichmentSpeakerPriest]
                .filter(Boolean)
                .join(' + ') || 'Pillar 3 Community Enrichment Team',
            description: `Pillar 3 Pre-Salubong Community Enrichment session for ${batchLabel}.`,
            driveFolderUrl: saved.enrichmentHandoutUrl,
            linkedWeekendId: saved.weekendId,
            isPreSalubongEnrichment: true,
          };

          const salubongPayload: Omit<CommunityEvent, 'id'> = {
            title: `${batchLabel} Grand Salubong & Closing Mass`,
            eventType: 'other',
            startDatetime: `${saved.sundayDate}T${saved.salubongStartTime}:00+08:00`,
            endDatetime: `${saved.sundayDate}T${saved.salubongEndTime}:00+08:00`,
            isAllDay: false,
            recurrence: 'none',
            venueName: `${venuePrefix} — ${saved.salubongVenueHall}`,
            venueAddress: weekend?.venueAddress,
            targetAudience: 'open_to_all',
            speakerOrFacilitator:
              [
                saved.massCelebrant ? `${saved.massCelebrant} (Celebrant)` : '',
                saved.salubongLeadCouple ? `${saved.salubongLeadCouple} (Salubong Lead)` : '',
              ]
                .filter(Boolean)
                .join(' • ') || 'Pillar 1 Weekend Team',
            description: `Pillar 1 Grand Salubong, Closing Mass, candidate graduation, and Prayer Couple reveal for ${batchLabel}.`,
            linkedWeekendId: saved.weekendId,
            isSundaySalubong: true,
          };

          let foundEnrichment = false;
          let foundSalubong = false;
          const syncedEvents = state.communityEvents.map((ev) => {
            if (ev.linkedWeekendId === saved.weekendId && ev.isPreSalubongEnrichment) {
              foundEnrichment = true;
              return { ...ev, ...enrichmentPayload };
            }
            if (ev.linkedWeekendId === saved.weekendId && ev.isSundaySalubong) {
              foundSalubong = true;
              return { ...ev, ...salubongPayload };
            }
            return ev;
          });

          if (!foundEnrichment) {
            syncedEvents.unshift({ id: `evt-${saved.weekendId}-enrichment`, ...enrichmentPayload });
          }
          if (!foundSalubong) {
            syncedEvents.unshift({ id: `evt-${saved.weekendId}-salubong`, ...salubongPayload });
          }

          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'weekend_sunday_program',
              entry_id: saved.id,
              action: existing ? 'UPDATE' : 'CREATE',
              old_data: existing ? { ...existing } : null,
              new_data: { ...saved },
            }
          );

          return {
            sundayPrograms: nextPrograms,
            communityEvents: syncedEvents,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      addSundayCommunityRsvp: (rsvp) =>
        set((state) => {
          const created: SundayCommunityRsvp = {
            ...rsvp,
            id: `sun-rsvp-${Date.now()}`,
            createdAt: new Date().toISOString(),
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'sunday_community_rsvp',
              entry_id: created.id,
              action: 'CREATE',
              old_data: null,
              new_data: { ...created },
            }
          );
          return {
            sundayCommunityRsvps: [created, ...state.sundayCommunityRsvps],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      deleteSundayCommunityRsvp: (id) =>
        set((state) => {
          const target = state.sundayCommunityRsvps.find((r) => r.id === id);
          const auditEntry = target
            ? createNextAuditEntry(state.auditLogs, state.authEmail || state.activeRole, {
                entity_type: 'sunday_community_rsvp',
                entry_id: id,
                action: 'DELETE',
                old_data: { ...target },
                new_data: null,
              })
            : null;
          return {
            sundayCommunityRsvps: state.sundayCommunityRsvps.filter((r) => r.id !== id),
            auditLogs: auditEntry ? [...state.auditLogs, auditEntry] : state.auditLogs,
          };
        }),

      weekendRosters: SEED_WEEKEND_ROSTERS,
      createManagedWeekend: (payload) => {
        const nowIso = new Date().toISOString();
        const weekendId = `wknd-${Date.now()}`;
        const weekendCode = formatWeekendName(payload.startDate);
        const mappedStatus: WeekendBatch['status'] =
          payload.sheetStatus === 'Completed'
            ? 'completed'
            : payload.sheetStatus === 'Open'
            ? 'active'
            : 'planning';

        const created: WeekendBatch = {
          id: weekendId,
          batchNumber: Math.max(153, Date.now() % 10000),
          title: payload.title.trim() || `${weekendCode} Weekend`,
          format: payload.format,
          sheetStatus: payload.sheetStatus,
          venueName: payload.venueName.trim() || 'Venue TBA',
          venueAddress: payload.venueAddress.trim() || 'Diocese of Parañaque / Tagaytay',
          startDate: payload.startDate,
          endDate: payload.endDate,
          status: mappedStatus,
          notes: payload.notes?.trim() || undefined,
          createdAt: nowIso,
        };

        set((state) => {
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'Weekends',
              tab_name: 'Weekends',
              entry_id: weekendId,
              parent_record_id: null,
              action: 'CREATE',
              old_data: null,
              new_data: {
                weekend_id: weekendId,
                weekend_code: weekendCode,
                title: created.title,
                format: created.format,
                start_date: created.startDate,
                end_date: created.endDate,
                venue_name: created.venueName,
                venue_address: created.venueAddress,
                status: payload.sheetStatus,
                notes: created.notes ?? '',
                created_at: nowIso,
              },
            }
          );

          return {
            weekends: [created, ...state.weekends],
            activeWeekendId: weekendId,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });

        if (typeof window !== 'undefined') {
          const inferredMode =
            payload.format === 'Live-in 3-Day'
              ? 'Live-In (3-Day Residential)'
              : payload.format === 'Non-Live-in'
              ? 'Live-Out (Non-Residential)'
              : 'Live-In (2-Day Compressed)';
          fetch('/api/sheets/weekends', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              operation: 'weekend_mutation',
              action: 'CREATE',
              record_id: weekendId,
              weekendRow: {
                weekend_id: weekendId,
                weekend_code: weekendCode,
                title: created.title ?? weekendCode,
                format: payload.format,
                start_date: payload.startDate,
                end_date: payload.endDate,
                venue_name: created.venueName,
                venue_address: created.venueAddress,
                status: payload.sheetStatus,
                notes: created.notes ?? '',
                created_at: nowIso,
                conducted_mode: inferredMode,
              },
              new_data: { ...created, weekend_code: weekendCode, conducted_mode: inferredMode },
            }),
          }).catch(() => {});
        }

        return weekendId;
      },
      deletedWeekendIds: [],
      updateManagedWeekend: (weekendId, patch) => {
        const stateBefore = get();
        const existing = stateBefore.weekends.find((w) => w.id === weekendId);
        if (!existing) return;

        const nextSheetStatus = patch.sheetStatus ?? existing.sheetStatus;
        const nextStatus: WeekendBatch['status'] = nextSheetStatus
          ? nextSheetStatus === 'Completed'
            ? 'completed'
            : nextSheetStatus === 'Open'
            ? 'active'
            : 'planning'
          : existing.status;

        const updated: WeekendBatch = {
          ...existing,
          ...patch,
          status: nextStatus,
        };

        set((state) => {
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'Weekends',
              tab_name: 'Weekends',
              entry_id: weekendId,
              parent_record_id: null,
              action: 'UPDATE',
              old_data: { ...existing },
              new_data: { ...updated },
            }
          );

          return {
            weekends: state.weekends.map((w) => (w.id === weekendId ? updated : w)),
            communityProfiles: state.communityProfiles.map((p) =>
              p.batchNumber !== undefined && p.batchNumber === existing.batchNumber
                ? {
                    ...p,
                    weekendDate: updated.startDate,
                    originalWeekendVenue: updated.venueName,
                  }
                : p
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });

        if (typeof window !== 'undefined') {
          const modeLabel = updated.mode
            ? WEEKEND_MODE_META[updated.mode].label
            : updated.format === 'Compressed 2-Day'
            ? WEEKEND_MODE_META.live_in_2day.label
            : updated.format === 'Non-Live-in'
            ? WEEKEND_MODE_META.live_out.label
            : WEEKEND_MODE_META.live_in_3day.label;
          fetch('/api/sheets/weekends', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              operation: 'weekend_mutation',
              action: 'UPDATE',
              record_id: weekendId,
              changed_by: stateBefore.authEmail || stateBefore.activeRole,
              weekendRow: {
                weekend_id: weekendId,
                weekend_code: formatWeekendName(updated.startDate),
                title: updated.title ?? `${formatWeekendName(updated.startDate)} Weekend`,
                format: updated.format ?? 'Compressed 2-Day',
                start_date: updated.startDate,
                end_date: updated.endDate,
                venue_name: updated.venueName,
                venue_address: updated.venueAddress,
                status: updated.sheetStatus ?? (updated.status === 'completed' ? 'Completed' : updated.status === 'active' ? 'Open' : 'Planned'),
                notes: updated.notes ?? '',
                created_at: updated.createdAt ?? new Date().toISOString(),
                conducted_mode: modeLabel,
              },
              old_data: { ...existing },
              new_data: { ...updated },
            }),
          }).catch(() => {});
        }
      },
      deleteManagedWeekend: (weekendId) => {
        const stateBefore = get();
        const target = stateBefore.weekends.find((w) => w.id === weekendId);
        if (!target) return;

        set((state) => {
          const remaining = state.weekends.filter((w) => w.id !== weekendId);
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'Weekends',
              tab_name: 'Weekends',
              entry_id: weekendId,
              parent_record_id: null,
              action: 'DELETE',
              old_data: { ...target },
              new_data: null,
            }
          );
          return {
            weekends: remaining,
            activeWeekendId:
              state.activeWeekendId === weekendId
                ? (remaining[0]?.id ?? '')
                : state.activeWeekendId,
            weekendRosters: state.weekendRosters.filter((r) => r.weekendId !== weekendId),
            weekendTeams: state.weekendTeams.filter((t) => t.weekendId !== weekendId),
            deletedWeekendIds: Array.from(new Set([...state.deletedWeekendIds, weekendId])),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });

        if (typeof window !== 'undefined') {
          fetch('/api/sheets/weekends', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              operation: 'weekend_mutation',
              action: 'DELETE',
              record_id: weekendId,
              changed_by: stateBefore.authEmail || stateBefore.activeRole,
              old_data: { ...target },
              new_data: null,
            }),
          }).catch(() => {});
        }
      },
      createMultiModeWeekend: (payload) => {
        const nowIso = new Date().toISOString();
        const weekendId = `wknd-${Date.now()}`;
        const startDate =
          payload.mode === 'format_3re' && payload.sessionDates?.length
            ? payload.sessionDates[0].date
            : payload.startDate;
        const endDate =
          payload.mode === 'format_3re' && payload.sessionDates?.length
            ? payload.sessionDates[payload.sessionDates.length - 1].date
            : payload.endDate;
        const weekendCode = formatWeekendName(startDate);
        const mappedFormat: WeekendFormat =
          payload.mode === 'live_in_3day' || payload.mode === 'live_in_weekday'
            ? 'Live-in 3-Day'
            : payload.mode === 'live_in_2day'
            ? 'Compressed 2-Day'
            : 'Non-Live-in';
        const conductedModeLabel = WEEKEND_MODE_META[payload.mode].label;

        const created: WeekendBatch = {
          id: weekendId,
          batchNumber: Math.max(153, Date.now() % 10000),
          title: `${weekendCode} Weekend`,
          mode: payload.mode,
          format: mappedFormat,
          sheetStatus: 'Planned',
          extendedDialogueMinutes: payload.extendedDialogueMinutes ?? 90,
          virtualMeetingUrl: payload.virtualMeetingUrl?.trim() || undefined,
          virtualMeetingId: payload.virtualMeetingId?.trim() || undefined,
          virtualPasscode: payload.virtualPasscode?.trim() || undefined,
          techHostCouple: payload.techHostCouple?.trim() || undefined,
          sessionDates: payload.sessionDates,
          curfewTime: payload.curfewTime || undefined,
          parkingCapacity: payload.parkingCapacity?.trim() || undefined,
          roomCount: payload.roomCount,
          venueName:
            payload.mode === 'virtual_online'
              ? 'Virtual / Online Video Conference'
              : payload.venueName.trim() || 'Venue TBA',
          venueAddress:
            payload.mode === 'virtual_online'
              ? payload.virtualMeetingUrl?.trim() || 'Zoom / Google Meet'
              : payload.venueAddress.trim() || 'Diocese of Parañaque',
          startDate,
          endDate,
          status: 'active',
          notes: payload.notes?.trim() || undefined,
          createdAt: nowIso,
        };

        const generatedSchedule = generateModeSchedule(
          weekendId,
          payload.mode,
          created.extendedDialogueMinutes ?? 90
        );

        set((state) => {
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'Weekends',
              tab_name: 'Weekends',
              entry_id: weekendId,
              parent_record_id: null,
              action: 'CREATE',
              old_data: null,
              new_data: { ...created, weekend_code: weekendCode, conducted_mode: conductedModeLabel },
            }
          );

          const sundayProgram: WeekendSundayProgram = {
            id: `sun-prog-${weekendId}`,
            weekendId,
            sundayDate: endDate,
            enrichmentStartTime: '13:30',
            enrichmentEndTime: '15:15',
            enrichmentTopic:
              payload.mode === 'virtual_online'
                ? 'Virtual Community Enrichment & Dialogue'
                : payload.mode === 'format_3re'
                ? 'Session 6 Pre-Salubong Community Enrichment'
                : 'Living the Sacramental Life',
            enrichmentVenueHall:
              payload.mode === 'virtual_online'
                ? 'Video Breakout Room'
                : payload.mode === 'live_out'
                ? 'Parish Auxiliary Hall'
                : 'Auxiliary Conference Hall',
            salubongStartTime: '15:30',
            salubongEndTime: '17:30',
            salubongVenueHall:
              payload.mode === 'virtual_online'
                ? 'Main Video Plenary Room (Virtual Salubong)'
                : payload.mode === 'live_out'
                ? 'Parish Assembly Hall'
                : payload.mode === 'format_3re'
                ? 'Session 6 Closing Hall (Week 2 Sunday)'
                : 'Main Conference Hall / Chapel',
            updatedAt: nowIso,
          };

          return {
            weekends: [created, ...state.weekends],
            activeWeekendId: weekendId,
            scheduleItems: [...generatedSchedule, ...state.scheduleItems],
            sundayPrograms: [sundayProgram, ...state.sundayPrograms],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });

        if (typeof window !== 'undefined') {
          fetch('/api/sheets/weekends', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              operation: 'weekend_mutation',
              action: 'CREATE',
              record_id: weekendId,
              weekendRow: {
                weekend_id: weekendId,
                weekend_code: weekendCode,
                title: created.title ?? weekendCode,
                format: mappedFormat,
                start_date: startDate,
                end_date: endDate,
                venue_name: created.venueName,
                venue_address: created.venueAddress,
                status: 'Planned',
                notes: created.notes ?? '',
                created_at: nowIso,
                conducted_mode: conductedModeLabel,
              },
              new_data: { ...created, weekend_code: weekendCode, conducted_mode: conductedModeLabel },
            }),
          }).catch(() => {});
        }

        return weekendId;
      },
      updateWeekendModeConfig: (weekendId, patch) => {
        let syncPayload: {
          oldMode: string;
          newMode: string;
          actor: string;
        } | null = null;

        set((state) => {
          const existing = state.weekends.find((w) => w.id === weekendId);
          if (!existing) return state;
          const updated: WeekendBatch = { ...existing, ...patch };
          const modeChanged =
            (patch.mode && patch.mode !== existing.mode) ||
            (patch.extendedDialogueMinutes &&
              patch.extendedDialogueMinutes !== existing.extendedDialogueMinutes);
          const nextSchedule = modeChanged
            ? [
                ...generateModeSchedule(
                  weekendId,
                  updated.mode ?? 'live_in_2day',
                  updated.extendedDialogueMinutes ?? 90
                ),
                ...state.scheduleItems.filter((s) => s.weekendId !== weekendId),
              ]
            : state.scheduleItems;

          const oldModeLabel = WEEKEND_MODE_META[existing.mode ?? 'live_in_2day'].label;
          const newModeLabel = WEEKEND_MODE_META[updated.mode ?? 'live_in_2day'].label;
          const actor = state.authEmail || state.activeRole;
          syncPayload = { oldMode: oldModeLabel, newMode: newModeLabel, actor };

          const auditEntry = createNextAuditEntry(state.auditLogs, actor, {
            entity_type: 'Weekends',
            tab_name: 'Weekends',
            entry_id: weekendId,
            parent_record_id: null,
            action: 'UPDATE',
            old_data: {
              mode: existing.mode ?? 'live_in_2day',
              conducted_mode: oldModeLabel,
              extendedDialogueMinutes: existing.extendedDialogueMinutes ?? 90,
            },
            new_data: { ...patch, conducted_mode: newModeLabel },
          });

          return {
            weekends: state.weekends.map((w) => (w.id === weekendId ? updated : w)),
            scheduleItems: nextSchedule,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });

        if (typeof window !== 'undefined' && syncPayload) {
          const payload = syncPayload as { oldMode: string; newMode: string; actor: string };
          fetch('/api/sheets/weekends', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              operation: 'weekend_mutation',
              action: 'UPDATE',
              record_id: weekendId,
              changed_by: payload.actor,
              weekendRow: {
                weekend_id: weekendId,
                weekend_code: '',
                title: '',
                format: '',
                start_date: '',
                end_date: '',
                venue_name: '',
                venue_address: '',
                status: '',
                notes: '',
                created_at: '',
                conducted_mode: payload.newMode,
              },
              old_data: { conducted_mode: payload.oldMode },
              new_data: { conducted_mode: payload.newMode },
            }),
          }).catch(() => {});
        }
      },
      assignWeekendRosterMember: (payload) => {
        const nowIso = new Date().toISOString();
        const rosterId = `ros-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const entry: WeekendRosterEntry = {
          rosterId,
          weekendId: payload.weekendId,
          participantType: payload.participantType,
          participantId: payload.participantId,
          participantName: payload.participantName,
          role: payload.role,
          attendanceStatus: payload.attendanceStatus,
          updatedAt: nowIso,
        };

        set((state) => {
          const isPresentingRole =
            payload.role === 'Presenting Couple' ||
            payload.role === 'Head Couple' ||
            payload.role === 'Team Couple' ||
            payload.role === 'Team Priest';

          let nextTeams = state.weekendTeams;
          let nextProfiles = state.communityProfiles;

          if (isPresentingRole) {
            const prof = state.communityProfiles.find((p) => p.id === payload.participantId);
            const phone =
              prof?.entityType === 'clergy_religious'
                ? prof.clergyPhone ?? ''
                : prof?.husbandPhone || prof?.wifePhone || '';
            const alreadyOnTeam = nextTeams.some(
              (t) =>
                t.weekendId === payload.weekendId &&
                t.coupleOrPriestName.toLowerCase() === payload.participantName.toLowerCase()
            );
            if (!alreadyOnTeam) {
              if (payload.role === 'Team Priest' || payload.participantType === 'Priest') {
                nextTeams = [
                  ...nextTeams.filter(
                    (t) => !(t.weekendId === payload.weekendId && t.roleType === 'presenting_priest')
                  ),
                  {
                    id: `tm-${Date.now()}-presenting_priest`,
                    weekendId: payload.weekendId,
                    roleType: 'presenting_priest',
                    coupleOrPriestName: payload.participantName,
                    contactPhone: phone,
                  },
                ];
              } else {
                const candidateSlots: TeamRoleType[] = ['set_1', 'set_2', 'set_3_mentor', 'coordinators'];
                const takenSlots = new Set(
                  nextTeams
                    .filter((t) => t.weekendId === payload.weekendId)
                    .map((t) => t.roleType)
                );
                const openSlot =
                  candidateSlots.find((s) => !takenSlots.has(s)) ?? 'set_1';
                nextTeams = [
                  ...nextTeams,
                  {
                    id: `tm-${Date.now()}-${openSlot}`,
                    weekendId: payload.weekendId,
                    roleType: openSlot,
                    coupleOrPriestName: payload.participantName,
                    contactPhone: phone,
                  },
                ];
              }
            }
            if (prof && prof.memberStatus !== 'presenter') {
              nextProfiles = nextProfiles.map((p) =>
                p.id === prof.id
                  ? { ...p, memberStatus: 'presenter', updatedAt: nowIso.slice(0, 10) }
                  : p
              );
            }
          }

          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'Weekend_Rosters',
              tab_name: 'Weekend_Rosters',
              entry_id: rosterId,
              parent_record_id: payload.weekendId,
              action: 'CREATE',
              old_data: null,
              new_data: { ...entry },
            }
          );
          return {
            weekendRosters: [entry, ...state.weekendRosters],
            weekendTeams: nextTeams,
            communityProfiles: nextProfiles,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });

        if (typeof window !== 'undefined') {
          fetch('/api/sheets/weekends', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              operation: 'roster_mutation',
              action: 'CREATE',
              record_id: rosterId,
              parent_record_id: payload.weekendId,
              rosterRow: {
                roster_id: rosterId,
                weekend_id: payload.weekendId,
                participant_type: payload.participantType,
                participant_id: payload.participantId,
                role: payload.role,
                attendance_status: payload.attendanceStatus,
                updated_at: nowIso,
              },
              new_data: { ...entry },
            }),
          }).catch(() => {});
        }
      },
      updateWeekendRosterMember: (rosterId, patch) => {
        const stateBefore = get();
        const existing = stateBefore.weekendRosters.find((r) => r.rosterId === rosterId);
        if (!existing) return;
        const nowIso = new Date().toISOString();
        const updated: WeekendRosterEntry = {
          ...existing,
          ...patch,
          updatedAt: nowIso,
        };
        set((state) => {
          const isPresentingRole =
            updated.role === 'Presenting Couple' ||
            updated.role === 'Head Couple' ||
            updated.role === 'Team Couple' ||
            updated.role === 'Team Priest';

          let nextTeams = state.weekendTeams;
          let nextProfiles = state.communityProfiles;

          const oldNorm = normalizeMemberNameKey(existing.participantName);
          const newNorm = normalizeMemberNameKey(updated.participantName);
          const nameChanged = oldNorm !== newNorm;

          const prof = state.communityProfiles.find(
            (p) =>
              p.id === updated.participantId ||
              doesNameMatchProfile(updated.participantName, p)
          );
          const phone =
            prof?.entityType === 'clergy_religious'
              ? prof.clergyPhone ?? ''
              : prof?.husbandPhone || prof?.wifePhone || '';

          if (isPresentingRole) {
            if (nameChanged) {
              // If the old participant had a team slot on this Weekend, transfer that slot to the replacement!
              const existingOldSlot = nextTeams.find(
                (t) =>
                  t.weekendId === updated.weekendId &&
                  normalizeMemberNameKey(t.coupleOrPriestName) === oldNorm
              );
              if (existingOldSlot) {
                nextTeams = nextTeams.map((t) =>
                  t.id === existingOldSlot.id
                    ? {
                        ...t,
                        coupleOrPriestName: updated.participantName,
                        contactPhone: phone || t.contactPhone,
                      }
                    : t
                );
              }
            }

            const alreadyOnTeam = nextTeams.some(
              (t) =>
                t.weekendId === updated.weekendId &&
                normalizeMemberNameKey(t.coupleOrPriestName) === newNorm
            );
            if (!alreadyOnTeam) {
              const roleType: TeamRoleType =
                updated.role === 'Team Priest' || updated.participantType === 'Priest'
                  ? 'presenting_priest'
                  : (['set_1', 'set_2', 'set_3_mentor', 'coordinators'] as TeamRoleType[]).find(
                      (slot) =>
                        !nextTeams.some(
                          (t) => t.weekendId === updated.weekendId && t.roleType === slot
                        )
                    ) ?? 'set_1';
              nextTeams = [
                ...nextTeams,
                {
                  id: `tm-${Date.now()}-${roleType}`,
                  weekendId: updated.weekendId,
                  roleType,
                  coupleOrPriestName: updated.participantName,
                  contactPhone: phone,
                },
              ];
            }
            if (prof && prof.memberStatus !== 'presenter') {
              nextProfiles = nextProfiles.map((p) =>
                p.id === prof.id
                  ? { ...p, memberStatus: 'presenter', updatedAt: nowIso.slice(0, 10) }
                  : p
              );
            }
          } else {
            // Demoted to Weekender -> remove both old & new names from weekendTeams for this Weekend
            nextTeams = nextTeams.filter(
              (t) =>
                !(
                  t.weekendId === updated.weekendId &&
                  (normalizeMemberNameKey(t.coupleOrPriestName) === oldNorm ||
                    normalizeMemberNameKey(t.coupleOrPriestName) === newNorm)
                )
            );
          }

          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'Weekend_Rosters',
              tab_name: 'Weekend_Rosters',
              entry_id: rosterId,
              parent_record_id: existing.weekendId,
              action: 'UPDATE',
              old_data: { ...existing },
              new_data: { ...updated },
            }
          );
          return {
            weekendRosters: state.weekendRosters.map((r) =>
              r.rosterId === rosterId ? updated : r
            ),
            weekendTeams: nextTeams,
            communityProfiles: nextProfiles,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        if (typeof window !== 'undefined') {
          fetch('/api/sheets/weekends', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              operation: 'roster_mutation',
              action: 'UPDATE',
              record_id: rosterId,
              parent_record_id: existing.weekendId,
              changed_by: stateBefore.authEmail || stateBefore.activeRole,
              rosterRow: {
                roster_id: rosterId,
                weekend_id: updated.weekendId,
                participant_type: updated.participantType,
                participant_id: updated.participantId,
                role: updated.role,
                attendance_status: updated.attendanceStatus,
                updated_at: nowIso,
              },
              old_data: { ...existing },
              new_data: { ...updated },
            }),
          }).catch(() => {});
        }
      },
      removeWeekendRosterMember: (rosterId) => {
        const stateBefore = get();
        const target = stateBefore.weekendRosters.find((r) => r.rosterId === rosterId);
        if (!target) return;
        set((state) => {
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'Weekend_Rosters',
              tab_name: 'Weekend_Rosters',
              entry_id: rosterId,
              parent_record_id: target.weekendId,
              action: 'DELETE',
              old_data: { ...target },
              new_data: null,
            }
          );
          return {
            weekendRosters: state.weekendRosters.filter((r) => r.rosterId !== rosterId),
            weekendTeams: state.weekendTeams.filter(
              (t) =>
                !(
                  t.weekendId === target.weekendId &&
                  t.coupleOrPriestName.toLowerCase() === target.participantName.toLowerCase()
                )
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        if (typeof window !== 'undefined') {
          fetch('/api/sheets/weekends', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              operation: 'roster_mutation',
              action: 'DELETE',
              record_id: rosterId,
              parent_record_id: target.weekendId,
              changed_by: stateBefore.authEmail || stateBefore.activeRole,
              old_data: { ...target },
              new_data: null,
            }),
          }).catch(() => {});
        }
      },

      weekendAdminReports: SEED_WEEKEND_ADMIN_REPORTS,
      saveWeekendAdminReport: (report) => {
        const nowIso = new Date().toISOString();
        const reportId = report.id || `war-${report.weekendId}-${Date.now()}`;
        set((state) => {
          const existing = state.weekendAdminReports.find(
            (r) => r.id === reportId || (!report.id && r.weekendId === report.weekendId)
          );
          const finalId = existing?.id ?? reportId;
          const saved: WeekendAdminReport = {
            ...report,
            id: finalId,
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'weekend_admin_report',
              tab_name: 'Weekend_Admin_Reports',
              entry_id: finalId,
              parent_record_id: saved.weekendId,
              action: existing ? 'UPDATE' : 'CREATE',
              old_data: existing ? { ...existing } : null,
              new_data: { ...saved },
            }
          );
          return {
            weekendAdminReports: existing
              ? state.weekendAdminReports.map((r) => (r.id === existing.id ? saved : r))
              : [saved, ...state.weekendAdminReports],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        return reportId;
      },
      submitWeekendAdminReportForConcurrence: (reportId) =>
        set((state) => {
          const existing = state.weekendAdminReports.find((r) => r.id === reportId);
          if (!existing) return state;
          const nowIso = new Date().toISOString();
          const nextConcurrences = existing.concurrences.map((c) =>
            c.status === 'revision_requested' ? { ...c, status: 'pending' as const } : c
          );
          const allAlreadyConcurred =
            nextConcurrences.length >= 2 &&
            nextConcurrences.every((c) => c.status === 'concurred');
          const updated: WeekendAdminReport = {
            ...existing,
            status: allAlreadyConcurred ? 'pending_approval' : 'pending_concurrence',
            concurrences: nextConcurrences,
            submittedAt: nowIso,
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'weekend_admin_report',
              tab_name: 'Weekend_Admin_Reports',
              entry_id: reportId,
              parent_record_id: existing.weekendId,
              action: 'UPDATE',
              old_data: { status: existing.status },
              new_data: { status: updated.status, submittedAt: nowIso },
            }
          );
          // Auto-ingest recommended Pre-Team Candidates into Pillar 2 Discernment Pipeline
          const existingManifestNames = new Set(
            state.presentingTeamsManifest.map((m) => m.displayName.trim().toLowerCase())
          );
          const ingestedPreTeams: PresentingTeamManifest[] = (existing.preTeamCandidates ?? [])
            .filter((row) => row.coupleNames.trim().length > 0)
            .filter((row) => !existingManifestNames.has(row.coupleNames.trim().toLowerCase()))
            .map((row, idx) => ({
              id: `pt-ingest-${reportId}-${idx}-${Date.now()}`,
              displayName: row.coupleNames.trim(),
              entityType: 'couple' as const,
              homeParish: row.residenceArea.trim() || 'Diocese of Parañaque',
              status: 'discerned' as const,
              currentSetWriting: 'none' as const,
              talksCompletedCount: 0,
              notes: `Auto-ingested from Weekend Admin Report (${existing.weekendScheduleLabel}). Contact: ${row.contactNo || 'N/A'}`,
              updatedAt: nowIso,
            }));

          return {
            weekendAdminReports: state.weekendAdminReports.map((r) =>
              r.id === reportId ? updated : r
            ),
            presentingTeamsManifest:
              ingestedPreTeams.length > 0
                ? [...ingestedPreTeams, ...state.presentingTeamsManifest]
                : state.presentingTeamsManifest,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      recordPresentingCoupleConcurrence: (reportId, slot, note) =>
        set((state) => {
          const existing = state.weekendAdminReports.find((r) => r.id === reportId);
          if (!existing) return state;
          const nowIso = new Date().toISOString();
          const nextConcurrences = existing.concurrences.map((c) =>
            c.slot === slot
              ? {
                  ...c,
                  status: 'concurred' as const,
                  decidedAt: nowIso,
                  note: note?.trim() || c.note,
                }
              : c
          );
          const bothConcurred =
            nextConcurrences.length >= 2 &&
            nextConcurrences.every((c) => c.status === 'concurred');
          const updated: WeekendAdminReport = {
            ...existing,
            concurrences: nextConcurrences,
            status: bothConcurred ? 'pending_approval' : existing.status,
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'weekend_admin_report',
              tab_name: 'Weekend_Admin_Reports',
              entry_id: reportId,
              parent_record_id: existing.weekendId,
              action: 'UPDATE',
              old_data: { slot, status: existing.status },
              new_data: {
                slot,
                concurrence: 'concurred',
                bothConcurred,
                nextStatus: updated.status,
                note: note ?? '',
              },
            }
          );
          return {
            weekendAdminReports: state.weekendAdminReports.map((r) =>
              r.id === reportId ? updated : r
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      suggestAdminReportRevision: (reportId, payload) =>
        set((state) => {
          const existing = state.weekendAdminReports.find((r) => r.id === reportId);
          if (!existing) return state;
          const nowIso = new Date().toISOString();
          const newRev = {
            id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            authorSlot: payload.authorSlot,
            authorName: payload.authorName,
            section: payload.section,
            suggestion: payload.suggestion.trim(),
            createdAt: nowIso,
            resolved: false,
          };
          const nextConcurrences = existing.concurrences.map((c) =>
            c.slot === payload.authorSlot
              ? { ...c, status: 'revision_requested' as const, decidedAt: nowIso }
              : c
          );
          const updated: WeekendAdminReport = {
            ...existing,
            status: 'revisions_requested',
            concurrences: nextConcurrences,
            revisions: [newRev, ...existing.revisions],
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || payload.authorName,
            {
              entity_type: 'weekend_admin_report',
              tab_name: 'Weekend_Admin_Reports',
              entry_id: reportId,
              parent_record_id: existing.weekendId,
              action: 'UPDATE',
              old_data: { status: existing.status },
              new_data: { status: 'revisions_requested', revision: newRev },
            }
          );
          return {
            weekendAdminReports: state.weekendAdminReports.map((r) =>
              r.id === reportId ? updated : r
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      resolveAdminReportRevision: (reportId, revisionId, adminResponse) =>
        set((state) => {
          const existing = state.weekendAdminReports.find((r) => r.id === reportId);
          if (!existing) return state;
          const nowIso = new Date().toISOString();
          const updated: WeekendAdminReport = {
            ...existing,
            revisions: existing.revisions.map((rev) =>
              rev.id === revisionId
                ? {
                    ...rev,
                    resolved: true,
                    adminResponse: adminResponse.trim() || 'Addressed by Admin Team.',
                    resolvedAt: nowIso,
                  }
                : rev
            ),
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'weekend_admin_report',
              tab_name: 'Weekend_Admin_Reports',
              entry_id: reportId,
              parent_record_id: existing.weekendId,
              action: 'UPDATE',
              old_data: { revisionId, resolved: false },
              new_data: { revisionId, resolved: true, adminResponse },
            }
          );
          return {
            weekendAdminReports: state.weekendAdminReports.map((r) =>
              r.id === reportId ? updated : r
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      approveWeekendAdminReport: (reportId, approverName, approverRole, remarks) => {
        let approved = false;
        set((state) => {
          const existing = state.weekendAdminReports.find((r) => r.id === reportId);
          if (!existing) return state;

          // Gate 1: Both other presenting couples MUST concur before approval
          const allConcurred =
            existing.concurrences.length >= 2 &&
            existing.concurrences.every((c) => c.status === 'concurred');
          if (!allConcurred) return state;

          // Gate 2: Conflict-of-interest check — if Admin Team is ZET, Weekend Pillar approves; otherwise ZET approves
          const requiredRole: 'ZET' | 'Pillar 1: The Weekend' = existing.adminTeamIsZet
            ? 'Pillar 1: The Weekend'
            : 'ZET';
          if (approverRole !== requiredRole) return state;

          const nowIso = new Date().toISOString();
          const updated: WeekendAdminReport = {
            ...existing,
            status: 'approved',
            approvedBy: approverName,
            approvedByRole: approverRole,
            approvedAt: nowIso,
            approvalRemarks: remarks?.trim() || undefined,
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || approverName,
            {
              entity_type: 'weekend_admin_report',
              tab_name: 'Weekend_Admin_Reports',
              entry_id: reportId,
              parent_record_id: existing.weekendId,
              action: 'UPDATE',
              old_data: { status: existing.status },
              new_data: {
                status: 'approved',
                approvedBy: approverName,
                approvedByRole: approverRole,
                approvedAt: nowIso,
              },
            }
          );
          approved = true;
          return {
            weekendAdminReports: state.weekendAdminReports.map((r) =>
              r.id === reportId ? updated : r
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        return approved;
      },

      // Weekend Staging Sub-Portal & T-60 Collaborative Command Center (Migration 025)
      weekendStagingCockpits: SEED_WEEKEND_STAGING_COCKPITS,
      ensureWeekendStagingCockpit: (weekendId) =>
        set((state) => {
          if (state.weekendStagingCockpits.some((c) => c.weekendId === weekendId)) {
            return state;
          }
          const weekend = state.weekends.find((w) => w.id === weekendId);
          if (!weekend) return state;
          const created = createDefaultStagingCockpit(weekend, state.weekendTeams);
          return {
            weekendStagingCockpits: [created, ...state.weekendStagingCockpits],
          };
        }),
      updateWeekendStagingCockpit: (weekendId, patch) =>
        set((state) => {
          const weekend = state.weekends.find((w) => w.id === weekendId);
          const existing =
            state.weekendStagingCockpits.find((c) => c.weekendId === weekendId) ??
            (weekend ? createDefaultStagingCockpit(weekend, state.weekendTeams) : null);
          if (!existing) return state;

          const nowIso = new Date().toISOString();
          const updated: WeekendStagingCockpit = {
            ...existing,
            ...patch,
            updatedAt: nowIso,
          };
          const existsInList = state.weekendStagingCockpits.some(
            (c) => c.weekendId === weekendId
          );
          return {
            weekendStagingCockpits: existsInList
              ? state.weekendStagingCockpits.map((c) =>
                  c.weekendId === weekendId ? updated : c
                )
              : [updated, ...state.weekendStagingCockpits],
          };
        }),
      updateStagingTalkReadiness: (weekendId, talkNumber, patch) =>
        set((state) => {
          const weekend = state.weekends.find((w) => w.id === weekendId);
          const existing =
            state.weekendStagingCockpits.find((c) => c.weekendId === weekendId) ??
            (weekend ? createDefaultStagingCockpit(weekend, state.weekendTeams) : null);
          if (!existing) return state;

          const nowIso = new Date().toISOString();
          const updatedTalks = existing.talks.map((t) => {
            if (t.talkNumber !== talkNumber) return t;
            const nextStatus = patch.status ?? t.status;
            const certified =
              patch.certifiedByWorkshopper !== undefined
                ? patch.certifiedByWorkshopper
                : nextStatus === 'certified_locked';
            return {
              ...t,
              ...patch,
              status: certified && patch.status === undefined ? 'certified_locked' : nextStatus,
              certifiedByWorkshopper: certified,
              certifiedAt: certified ? patch.certifiedAt ?? t.certifiedAt ?? nowIso : undefined,
            };
          });
          const updated: WeekendStagingCockpit = {
            ...existing,
            talks: updatedTalks,
            updatedAt: nowIso,
          };
          const existsInList = state.weekendStagingCockpits.some(
            (c) => c.weekendId === weekendId
          );
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'weekend_talk_readiness',
              tab_name: 'Weekend_Staging_Cockpits',
              entry_id: `${existing.id}-talk-${talkNumber}`,
              parent_record_id: weekendId,
              action: 'UPDATE',
              old_data: {
                status: existing.talks.find((t) => t.talkNumber === talkNumber)?.status,
              },
              new_data: {
                talkNumber,
                status: updatedTalks.find((t) => t.talkNumber === talkNumber)?.status,
                workshopperCoupleName: updatedTalks.find((t) => t.talkNumber === talkNumber)
                  ?.workshopperCoupleName,
              },
            }
          );
          return {
            weekendStagingCockpits: existsInList
              ? state.weekendStagingCockpits.map((c) =>
                  c.weekendId === weekendId ? updated : c
                )
              : [updated, ...state.weekendStagingCockpits],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      toggleStagingKitItem: (weekendId, itemId, verifierName) =>
        set((state) => {
          const weekend = state.weekends.find((w) => w.id === weekendId);
          const existing =
            state.weekendStagingCockpits.find((c) => c.weekendId === weekendId) ??
            (weekend ? createDefaultStagingCockpit(weekend, state.weekendTeams) : null);
          if (!existing) return state;

          const nowIso = new Date().toISOString();
          const nextKitItems = existing.kitItems.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  verified: !item.verified,
                  verifiedBy: !item.verified ? verifierName : undefined,
                  verifiedAt: !item.verified ? nowIso : undefined,
                }
              : item
          );
          const paraphernaliaAll = nextKitItems
            .filter((i) => i.group === 'paraphernalia')
            .every((i) => i.verified);
          const liturgyAll = nextKitItems
            .filter((i) => i.group === 'liturgy')
            .every((i) => i.verified);

          const updated: WeekendStagingCockpit = {
            ...existing,
            kitItems: nextKitItems,
            paraphernaliaKitVerified: paraphernaliaAll,
            liturgyKitVerified: liturgyAll,
            updatedAt: nowIso,
          };
          const existsInList = state.weekendStagingCockpits.some(
            (c) => c.weekendId === weekendId
          );
          return {
            weekendStagingCockpits: existsInList
              ? state.weekendStagingCockpits.map((c) =>
                  c.weekendId === weekendId ? updated : c
                )
              : [updated, ...state.weekendStagingCockpits],
          };
        }),
      setStagingScriptsLockedByZet: (weekendId, approverName, locked) =>
        set((state) => {
          const weekend = state.weekends.find((w) => w.id === weekendId);
          const existing =
            state.weekendStagingCockpits.find((c) => c.weekendId === weekendId) ??
            (weekend ? createDefaultStagingCockpit(weekend, state.weekendTeams) : null);
          if (!existing) return state;

          const nowIso = new Date().toISOString();
          const updated: WeekendStagingCockpit = {
            ...existing,
            scriptsLockedByZet: locked,
            scriptsLockedAt: locked ? nowIso : undefined,
            scriptsLockedByName: locked ? approverName : undefined,
            updatedAt: nowIso,
          };
          const existsInList = state.weekendStagingCockpits.some(
            (c) => c.weekendId === weekendId
          );
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || approverName,
            {
              entity_type: 'weekend_staging_cockpit',
              tab_name: 'Weekend_Staging_Cockpits',
              entry_id: existing.id,
              parent_record_id: weekendId,
              action: 'UPDATE',
              old_data: { scriptsLockedByZet: existing.scriptsLockedByZet },
              new_data: { scriptsLockedByZet: locked, scriptsLockedByName: approverName },
            }
          );
          return {
            weekendStagingCockpits: existsInList
              ? state.weekendStagingCockpits.map((c) =>
                  c.weekendId === weekendId ? updated : c
                )
              : [updated, ...state.weekendStagingCockpits],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      setStagingZetFinalFlightApproved: (weekendId, approverName, approved) =>
        set((state) => {
          const weekend = state.weekends.find((w) => w.id === weekendId);
          const existing =
            state.weekendStagingCockpits.find((c) => c.weekendId === weekendId) ??
            (weekend ? createDefaultStagingCockpit(weekend, state.weekendTeams) : null);
          if (!existing) return state;

          const nowIso = new Date().toISOString();
          const updated: WeekendStagingCockpit = {
            ...existing,
            zetFinalFlightApproved: approved,
            zetFinalFlightApprovedAt: approved ? nowIso : undefined,
            zetFinalFlightApprovedBy: approved ? approverName : undefined,
            updatedAt: nowIso,
          };
          const existsInList = state.weekendStagingCockpits.some(
            (c) => c.weekendId === weekendId
          );
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || approverName,
            {
              entity_type: 'weekend_staging_cockpit',
              tab_name: 'Weekend_Staging_Cockpits',
              entry_id: existing.id,
              parent_record_id: weekendId,
              action: 'UPDATE',
              old_data: { zetFinalFlightApproved: existing.zetFinalFlightApproved },
              new_data: { zetFinalFlightApproved: approved, approverName },
            }
          );
          return {
            weekendStagingCockpits: existsInList
              ? state.weekendStagingCockpits.map((c) =>
                  c.weekendId === weekendId ? updated : c
                )
              : [updated, ...state.weekendStagingCockpits],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),

      preWeekendTasks: SEED_PRE_WEEKEND_TASKS,
      updatePreWeekendTaskStatus: (id, status) =>
        set((state) => ({
          preWeekendTasks: state.preWeekendTasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  status,
                  completedAt: status === 'completed' ? new Date().toISOString().slice(0, 10) : undefined,
                }
              : t
          ),
        })),
      addPreWeekendTask: (task) =>
        set((state) => ({
          preWeekendTasks: [...state.preWeekendTasks, { ...task, id: `pwt-${Date.now()}` }],
        })),

      palancaManifests: [],
      togglePalancaManifestFlag: (candidateId, field) =>
        set((state) => ({
          palancaManifests: state.palancaManifests.map((m) =>
            m.candidateId === candidateId ? { ...m, [field]: !m[field] } : m
          ),
        })),
      updateFamilyLettersCount: (candidateId, count) =>
        set((state) => ({
          palancaManifests: state.palancaManifests.map((m) =>
            m.candidateId === candidateId ? { ...m, familyLettersCount: Math.max(0, count) } : m
          ),
        })),

      prayerCouplePairings: [],
      togglePrayerGuidelinesSent: (candidateId) =>
        set((state) => ({
          prayerCouplePairings: state.prayerCouplePairings.map((p) =>
            p.candidateId === candidateId ? { ...p, guidelinesSent: !p.guidelinesSent } : p
          ),
        })),
      candidateReferrals: [],
      submitCandidateReferral: (entry) => {
        const id = `ref-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const nowIso = new Date().toISOString();
        const prospectName =
          entry.prospectType === 'clergy_religious'
            ? entry.clergyName || 'Priest / Religious'
            : [entry.husbandName, entry.wifeName].filter(Boolean).join(' ❤️ ') || 'Candidate Couple';
        const wk = entry.targetWeekendId
          ? get().weekends.find((w) => w.id === entry.targetWeekendId)
          : undefined;
        set((state) => ({
          candidateReferrals: [
            {
              ...entry,
              id,
              status: 'submitted_to_pillar_1',
              flaggedPillars: ['pillar_weekend', 'pillar_community'],
              createdAt: nowIso,
            },
            ...(state.candidateReferrals ?? []),
          ],
          portalNotifications: [
            {
              id: `notif-ref-${Date.now()}`,
              recipientRoles: ['zet_couple', 'zet_priest', 'pillar_weekend', 'pillar_community'] as BoardNotificationRoleKey[],
              eventType: 'weekend_registration' as const,
              title: `Pass on the Light Referral: ${prospectName}`,
              message: `${entry.referringName} invited ${prospectName}${
                wk ? ` for ${wk.title || wk.startDate}` : ''
              }. Flagged for Pillar 1 (follow-up) and Pillar 3 (inviting momentum).`,
              applicantName: prospectName,
              href: '/weekend',
              channelsDispatched: ['in_app'] as BoardNotificationChannel[],
              readByRoles: [],
              createdAt: nowIso,
            },
            ...state.portalNotifications,
          ].slice(0, 100),
        }));
        return id;
      },
      updateCandidateReferral: (id, patch) =>
        set((state) => ({
          candidateReferrals: (state.candidateReferrals ?? []).map((r) =>
            r.id === id ? { ...r, ...patch } : r
          ),
        })),

      // Presenting Team Assigned Weekend Scope & Minor Edits
      assignedWeekendIdForTeam: 'wknd-feb-27',
      setAssignedWeekendIdForTeam: (weekendId) =>
        set({ assignedWeekendIdForTeam: weekendId }),
      updateWeekendMinorDetails: (weekendId, patch) =>
        set((state) => {
          const prev = state.weekends.find((w) => w.id === weekendId);
          const nextWeekends = state.weekends.map((w) =>
            w.id === weekendId ? { ...w, ...patch } : w
          );
          const next = nextWeekends.find((w) => w.id === weekendId);
          const auditEntry =
            prev && next
              ? createNextAuditEntry(state.auditLogs, state.authEmail || state.activeRole, {
                  entity_type: 'weekend',
                  entry_id: weekendId,
                  action: 'UPDATE',
                  old_data: prev as unknown as Record<string, unknown>,
                  new_data: next as unknown as Record<string, unknown>,
                })
              : null;
          return {
            weekends: nextWeekends,
            auditLogs: auditEntry ? [...state.auditLogs, auditEntry] : state.auditLogs,
          };
        }),
      updateCandidateMinorDetails: (candidateId, patch) =>
        set((state) => {
          const prev = state.candidates.find((c) => c.id === candidateId);
          const nextCandidates = state.candidates.map((c) =>
            c.id === candidateId ? { ...c, ...patch } : c
          );
          const next = nextCandidates.find((c) => c.id === candidateId);
          const auditEntry =
            prev && next
              ? createNextAuditEntry(state.auditLogs, state.authEmail || state.activeRole, {
                  entity_type: 'candidate',
                  entry_id: candidateId,
                  action: 'UPDATE',
                  old_data: prev as unknown as Record<string, unknown>,
                  new_data: next as unknown as Record<string, unknown>,
                })
              : null;
          return {
            candidates: nextCandidates,
            auditLogs: auditEntry ? [...state.auditLogs, auditEntry] : state.auditLogs,
          };
        }),

      candidatePrayerMatches: SEED_CANDIDATE_PRAYER_MATCHES,
      upsertCandidatePrayerMatch: (payload) =>
        set((state) => {
          const existing = state.candidatePrayerMatches.find(
            (m) => m.candidateId === payload.candidateId
          );
          if (existing) {
            return {
              candidatePrayerMatches: state.candidatePrayerMatches.map((m) =>
                m.candidateId === payload.candidateId
                  ? {
                      ...m,
                      prayerProfileId: payload.prayerProfileId,
                      prayerCoupleDisplayName: payload.prayerCoupleDisplayName,
                    }
                  : m
              ),
            };
          }
          return {
            candidatePrayerMatches: [
              ...state.candidatePrayerMatches,
              {
                id: `pmatch-${Date.now()}`,
                weekendId: payload.weekendId,
                candidateId: payload.candidateId,
                prayerProfileId: payload.prayerProfileId,
                prayerCoupleDisplayName: payload.prayerCoupleDisplayName,
                palancaLetterReceived: false,
                confirmedAttendingSalubong: false,
                createdAt: new Date().toISOString(),
              },
            ],
          };
        }),
      toggleCandidatePrayerMatchFlag: (candidateId, field) =>
        set((state) => ({
          candidatePrayerMatches: state.candidatePrayerMatches.map((m) =>
            m.candidateId === candidateId ? { ...m, [field]: !m[field] } : m
          ),
        })),
      updateWeekendAnonymousOffering: (weekendId, amount) =>
        set((state) => ({
          weekends: state.weekends.map((w) =>
            w.id === weekendId
              ? { ...w, anonymousOfferingCollected: Math.max(0, Number(amount) || 0) }
              : w
          ),
        })),
});
