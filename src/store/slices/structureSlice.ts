// =============================================================================
// WWME DOP Web Portal V2 — Pillar 4 (Structure & Finance) & ZET Governance: Financial Pulse, Treasury Ledger, Receipt Vault, Retention & Mandates Slice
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

export type StructureSliceKeys = 'auditLogs' | 'ledgerEntries' | 'addLedgerEntry' | 'updateLedgerEntry' | 'voidLedgerEntry' | 'monthlyReconciliations' | 'recordMonthlyReconciliation' | 'purgeLedgerEntryProofs' | 'purgeAuditedReportProofs' | 'purgeMonthlyReconciliationProofs' | 'weekendFeeHandoffSummaries' | 'upsertWeekendFeeHandoffSummary' | 'financeAnnualBudget' | 'updateFinanceBudgetLine' | 'financeSpecialFunding' | 'addFinanceSpecialFunding' | 'updateFinanceSpecialFunding' | 'financeCheckbook' | 'updateFinanceCheckbook' | 'financeTalk12Offerings' | 'addFinanceTalk12Offering' | 'toggleFinanceTalk12Status' | 'financeComplianceFilings' | 'cycleFinanceComplianceStatus' | 'addFinanceComplianceFiling' | 'financeTransmissionBundle' | 'toggleFinanceTransmissionItem' | 'ticketCampaigns' | 'ticketAssignments' | 'addTicketAssignment' | 'recordTicketPayment' | 'boardMeetings' | 'updateBoardMeeting' | 'actionItems' | 'toggleActionItem' | 'addActionItem' | 'messengerTemplates' | 'safeguardingAudits' | 'toggleAuditCompliance' | 'safeguardingIncidents' | 'addSafeguardingIncident' | 'ecclesialMandates' | 'addEcclesialMandate' | 'updateEcclesialMandate' | 'deleteEcclesialMandate' | 'recordHistoricalLeader' | 'bulkImportEcclesialMandates' | 'weekendFinancialReports' | 'saveWeekendFinancialReport' | 'toggleFinancialTeamSignOff' | 'submitWeekendFinancialReport' | 'auditWeekendFinancialReport' | 'toggleFinancialCheckCleared' | 'toggleFinancialPledgeFulfilled' | 'attachReportExpenseReceipt' | 'removeReportExpenseReceipt' | 'attachReportCheckReceipt' | 'removeReportCheckReceipt' | 'attachReportPledgeReceipt' | 'removeReportPledgeReceipt' | 'libraryDocuments' | 'addLibraryDocument' | 'updateLibraryDocument' | 'deleteLibraryDocument' | 'boardAccountClaims' | 'submitBoardAccountClaim' | 'reviewBoardAccountClaim' | 'pillarSubmissions' | 'submitPillarProposal' | 'reviewPillarSubmission' | 'boardInvitations' | 'sendBoardInvitation' | 'respondToBoardInvitation' | 'rescindBoardInvitation' | 'assignBoardMemberDirectly' | 'relieveBoardMember' | 'boardNotificationPrefs' | 'updateBoardNotificationPreference' | 'portalNotifications' | 'addPortalNotification' | 'markPortalNotificationRead' | 'markAllPortalNotificationsRead' | 'pillarInvitations' | 'addPillarInvitation' | 'revokePillarInvitation' | 'acceptPillarInvitation' | 'satelliteUnits' | 'addSatelliteUnit' | 'updateSatelliteUnitStatus';
export type StructureSlice = Pick<CommunioState, StructureSliceKeys>;

export const createStructureSlice: StateCreator<CommunioState, [], [], StructureSlice> = (set, get) => ({


      auditLogs: [],

      ledgerEntries: SEED_LEDGER_ENTRIES,
      addLedgerEntry: (entry) => {
        const newEntry: WeekendLedgerEntry = {
          ...entry,
          id: `led-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          status: entry.status ?? 'active',
        };
        set((state) => {
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'treasury_ledger',
              tab_name: 'Diocesan_Treasury_Ledger',
              entry_id: newEntry.id,
              parent_record_id: newEntry.weekendId || null,
              action: 'CREATE',
              old_data: null,
              new_data: {
                entryType: newEntry.entryType,
                category: newEntry.category,
                amount: newEntry.amount,
                description: newEntry.description,
                recordedAt: newEntry.recordedAt,
                paymentMethod: newEntry.paymentMethod ?? 'cash',
                referenceNumber: newEntry.referenceNumber ?? null,
                fundraisingApprovalRef: newEntry.fundraisingApprovalRef ?? null,
                attachmentsCount: newEntry.attachments?.length ?? 0,
                status: newEntry.status ?? 'active',
              },
            }
          );
          return {
            ledgerEntries: [newEntry, ...state.ledgerEntries],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        return newEntry;
      },
      updateLedgerEntry: (id, patch) =>
        set((state) => {
          const existing = state.ledgerEntries.find((e) => e.id === id);
          if (!existing) return state;
          const updated: WeekendLedgerEntry = { ...existing, ...patch };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'treasury_ledger',
              tab_name: 'Diocesan_Treasury_Ledger',
              entry_id: id,
              parent_record_id: updated.weekendId || null,
              action: 'UPDATE',
              old_data: {
                entryType: existing.entryType,
                category: existing.category,
                amount: existing.amount,
                description: existing.description,
                paymentMethod: existing.paymentMethod ?? null,
                referenceNumber: existing.referenceNumber ?? null,
                fundraisingApprovalRef: existing.fundraisingApprovalRef ?? null,
                attachmentsCount: existing.attachments?.length ?? 0,
                status: existing.status ?? 'active',
              },
              new_data: {
                entryType: updated.entryType,
                category: updated.category,
                amount: updated.amount,
                description: updated.description,
                paymentMethod: updated.paymentMethod ?? null,
                referenceNumber: updated.referenceNumber ?? null,
                fundraisingApprovalRef: updated.fundraisingApprovalRef ?? null,
                attachmentsCount: updated.attachments?.length ?? 0,
                status: updated.status ?? 'active',
              },
            }
          );
          return {
            ledgerEntries: state.ledgerEntries.map((e) => (e.id === id ? updated : e)),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      voidLedgerEntry: (id, voidReason, voidedByName) =>
        set((state) => {
          const existing = state.ledgerEntries.find((e) => e.id === id);
          if (!existing || existing.status === 'voided') return state;
          const nowIso = new Date().toISOString();
          const trimmedReason = voidReason.trim() || 'Voided by Finance Couple';
          const actorLabel = voidedByName?.trim() || state.authEmail || state.activeRole;
          const updated: WeekendLedgerEntry = {
            ...existing,
            status: 'voided',
            voidedAt: nowIso,
            voidedByName: actorLabel,
            voidReason: trimmedReason,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'treasury_ledger',
              tab_name: 'Diocesan_Treasury_Ledger',
              entry_id: id,
              parent_record_id: existing.weekendId || null,
              action: 'UPDATE',
              old_data: {
                status: existing.status ?? 'active',
                amount: existing.amount,
                description: existing.description,
              },
              new_data: {
                status: 'voided',
                voidReason: trimmedReason,
                voidedByName: actorLabel,
                voidedAt: nowIso,
              },
            }
          );
          return {
            ledgerEntries: state.ledgerEntries.map((e) => (e.id === id ? updated : e)),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),

      monthlyReconciliations: SEED_MONTHLY_RECONCILIATIONS,
      recordMonthlyReconciliation: (payload) => {
        const nowIso = new Date().toISOString();
        const id = `mrec-${payload.monthKey}-${payload.bucket}`;
        const saved: MonthlyAccountReconciliation = {
          ...payload,
          id,
          reconciledAt: nowIso,
        };
        set((state) => {
          const existing = state.monthlyReconciliations.find((r) => r.id === id);
          const nextList = existing
            ? state.monthlyReconciliations.map((r) => (r.id === id ? saved : r))
            : [saved, ...state.monthlyReconciliations];
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'monthly_reconciliation',
              tab_name: 'Finance_Monthly_Reconciliation',
              entry_id: id,
              parent_record_id: payload.monthKey,
              action: existing ? 'UPDATE' : 'CREATE',
              old_data: existing
                ? {
                    actualEndingBalancePhp: existing.actualEndingBalancePhp,
                    variancePhp: existing.variancePhp,
                    reconciledAt: existing.reconciledAt,
                  }
                : null,
              new_data: {
                monthKey: saved.monthKey,
                bucket: saved.bucket,
                openingBalancePhp: saved.openingBalancePhp,
                loggedInflowsPhp: saved.loggedInflowsPhp,
                loggedOutflowsPhp: saved.loggedOutflowsPhp,
                expectedEndingBalancePhp: saved.expectedEndingBalancePhp,
                actualEndingBalancePhp: saved.actualEndingBalancePhp,
                variancePhp: saved.variancePhp,
                note: saved.note ?? null,
                statementAttachmentsCount: saved.statementAttachments?.length ?? 0,
                reconciledByName: saved.reconciledByName,
                reconciledByRole: saved.reconciledByRole,
              },
            }
          );
          return {
            monthlyReconciliations: nextList,
            financeCheckbook:
              payload.bucket === 'bank_checkbook'
                ? {
                    ...state.financeCheckbook,
                    lastReconciledDate: nowIso.slice(0, 10),
                    lastReconciledBy: `${payload.reconciledByName} (${payload.reconciledByRole})`,
                  }
                : state.financeCheckbook,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        return saved;
      },
      purgeLedgerEntryProofs: (entryIds, purgedByName, purgedByRole, reason) => {
        const idSet = new Set(entryIds);
        let purgedEntries = 0;
        let purgedFiles = 0;
        const nowIso = new Date().toISOString();
        set((state) => {
          const nextEntries = state.ledgerEntries.map((entry) => {
            if (!idSet.has(entry.id)) return entry;
            const fileCount = entry.attachments?.length ?? 0;
            if (fileCount === 0) return entry;
            purgedEntries += 1;
            purgedFiles += fileCount;
            const stamp: FinanceProofPurgeStamp = {
              purgedAt: nowIso,
              purgedByName,
              purgedByRole,
              purgedCount: fileCount,
              reason: reason?.trim() || 'RA 10173 Retention Policy — Reconciled Period Purge',
            };
            return {
              ...entry,
              attachments: [],
              proofPurged: stamp,
            };
          });
          if (purgedEntries === 0) return state;
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'ra10173_proof_purge',
              tab_name: 'Diocesan_Treasury_Ledger',
              entry_id: `purge-led-${Date.now()}`,
              parent_record_id: 'ra10173_retention',
              action: 'UPDATE',
              old_data: { targetEntryIds: entryIds, rawFilesAttached: purgedFiles },
              new_data: {
                purgedEntries,
                purgedFiles,
                purgedByName,
                purgedByRole,
                purgedAt: nowIso,
                accountingRecordsPreserved: true,
                reason: reason?.trim() || 'RA 10173 Retention Policy — Reconciled Period Purge',
              },
            }
          );
          return {
            ledgerEntries: nextEntries,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        return { purgedEntries, purgedFiles };
      },
      purgeAuditedReportProofs: (reportId, purgedByName, purgedByRole, reason) => {
        let purgedFiles = 0;
        const nowIso = new Date().toISOString();
        set((state) => {
          const target = state.weekendFinancialReports.find((r) => r.id === reportId);
          if (!target || target.status !== 'audited_approved') return state;
          const nextExpenseReceipts: NonNullable<WeekendFinancialReport['expenseReceipts']> = {};
          const nextExpensePurged: NonNullable<WeekendFinancialReport['expenseReceiptsPurged']> = {
            ...(target.expenseReceiptsPurged ?? {}),
          };
          for (const [k, list] of Object.entries(target.expenseReceipts ?? {})) {
            const files = list ?? [];
            if (files.length > 0) {
              purgedFiles += files.length;
              nextExpensePurged[k as keyof typeof nextExpensePurged] = {
                purgedAt: nowIso,
                purgedByName,
                purgedByRole,
                purgedCount: files.length,
                reason: reason?.trim() || 'RA 10173 Retention Policy — Audited Report Purge',
              };
            }
            nextExpenseReceipts[k as keyof typeof nextExpenseReceipts] = [];
          }
          const nextChecks = target.checks.map((chk) => {
            const count = chk.attachments?.length ?? 0;
            if (count === 0) return chk;
            purgedFiles += count;
            return {
              ...chk,
              attachments: [],
              proofPurged: {
                purgedAt: nowIso,
                purgedByName,
                purgedByRole,
                purgedCount: count,
                reason: reason?.trim() || 'RA 10173 Retention Policy — Audited Report Purge',
              },
            };
          });
          const nextPledges = target.pledges.map((plg) => {
            const count = plg.attachments?.length ?? 0;
            if (count === 0) return plg;
            purgedFiles += count;
            return {
              ...plg,
              attachments: [],
              proofPurged: {
                purgedAt: nowIso,
                purgedByName,
                purgedByRole,
                purgedCount: count,
                reason: reason?.trim() || 'RA 10173 Retention Policy — Audited Report Purge',
              },
            };
          });
          if (purgedFiles === 0) return state;
          const updated: WeekendFinancialReport = {
            ...target,
            expenseReceipts: nextExpenseReceipts,
            expenseReceiptsPurged: nextExpensePurged,
            checks: nextChecks,
            pledges: nextPledges,
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'ra10173_proof_purge',
              tab_name: 'Weekend_Financial_Reports',
              entry_id: reportId,
              parent_record_id: target.weekendId,
              action: 'UPDATE',
              old_data: { rawFilesAttached: purgedFiles },
              new_data: {
                purgedFiles,
                purgedByName,
                purgedByRole,
                purgedAt: nowIso,
                accountingRecordsPreserved: true,
                reason: reason?.trim() || 'RA 10173 Retention Policy — Audited Report Purge',
              },
            }
          );
          return {
            weekendFinancialReports: state.weekendFinancialReports.map((r) =>
              r.id === reportId ? updated : r
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        return { purgedFiles };
      },
      purgeMonthlyReconciliationProofs: (reconciliationIds, purgedByName, purgedByRole, reason) => {
        const idSet = new Set(reconciliationIds);
        let purgedRecords = 0;
        let purgedFiles = 0;
        const nowIso = new Date().toISOString();
        set((state) => {
          const nextRecs = state.monthlyReconciliations.map((rec) => {
            if (!idSet.has(rec.id)) return rec;
            const count = rec.statementAttachments?.length ?? 0;
            if (count === 0) return rec;
            purgedRecords += 1;
            purgedFiles += count;
            return {
              ...rec,
              statementAttachments: [],
              proofPurged: {
                purgedAt: nowIso,
                purgedByName,
                purgedByRole,
                purgedCount: count,
                reason: reason?.trim() || 'RA 10173 Retention Policy — Reconciled Statement Purge',
              },
            };
          });
          if (purgedRecords === 0) return state;
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'ra10173_proof_purge',
              tab_name: 'Finance_Monthly_Reconciliation',
              entry_id: `purge-mrec-${Date.now()}`,
              parent_record_id: 'ra10173_retention',
              action: 'UPDATE',
              old_data: { targetReconciliationIds: reconciliationIds, rawFilesAttached: purgedFiles },
              new_data: {
                purgedRecords,
                purgedFiles,
                purgedByName,
                purgedByRole,
                purgedAt: nowIso,
                accountingRecordsPreserved: true,
              },
            }
          );
          return {
            monthlyReconciliations: nextRecs,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        return { purgedRecords, purgedFiles };
      },

      weekendFeeHandoffSummaries: {},
      upsertWeekendFeeHandoffSummary: (summary) =>
        set((state) => {
          const prev = state.weekendFeeHandoffSummaries[summary.weekendId];
          if (
            prev &&
            prev.activeRegistrationsCount === summary.activeRegistrationsCount &&
            prev.reservationPaidCount === summary.reservationPaidCount &&
            prev.reservationFeesCollectedPhp === summary.reservationFeesCollectedPhp &&
            prev.assistanceFlaggedCount === summary.assistanceFlaggedCount &&
            prev.unpaidCount === summary.unpaidCount
          ) {
            return state;
          }
          return {
            weekendFeeHandoffSummaries: {
              ...state.weekendFeeHandoffSummaries,
              [summary.weekendId]: summary,
            },
          };
        }),

      financeAnnualBudget: SEED_FINANCE_ANNUAL_BUDGET,
      updateFinanceBudgetLine: (id, patch) =>
        set((state) => {
          const nowIso = new Date().toISOString();
          const existing = state.financeAnnualBudget.find((b) => b.id === id);
          if (!existing) return state;
          const updated: FinanceAnnualBudgetLine = {
            ...existing,
            ...patch,
            allocatedPhp: Math.max(0, Math.round(patch.allocatedPhp ?? existing.allocatedPhp)),
            actualSpentPhp: Math.max(0, Math.round(patch.actualSpentPhp ?? existing.actualSpentPhp)),
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'finance_annual_budget',
              tab_name: 'Finance_Annual_Budget',
              entry_id: id,
              parent_record_id: existing.pillarKey,
              action: 'UPDATE',
              old_data: {
                allocatedPhp: existing.allocatedPhp,
                actualSpentPhp: existing.actualSpentPhp,
              },
              new_data: {
                allocatedPhp: updated.allocatedPhp,
                actualSpentPhp: updated.actualSpentPhp,
              },
            }
          );
          return {
            financeAnnualBudget: state.financeAnnualBudget.map((b) =>
              b.id === id ? updated : b
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),

      financeSpecialFunding: SEED_FINANCE_SPECIAL_FUNDING,
      addFinanceSpecialFunding: (record) =>
        set((state) => {
          const nowIso = new Date().toISOString();
          const created: FinanceSpecialFundingRecord = {
            ...record,
            id: `fsf-${Date.now()}`,
            targetOrSharePhp: Math.max(0, Math.round(record.targetOrSharePhp)),
            receivedOrSettledPhp: Math.max(0, Math.round(record.receivedOrSettledPhp)),
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'finance_special_funding',
              tab_name: 'Finance_Special_Funding',
              entry_id: created.id,
              parent_record_id: created.kind,
              action: 'CREATE',
              old_data: null,
              new_data: {
                kind: created.kind,
                title: created.title,
                targetOrSharePhp: created.targetOrSharePhp,
                receivedOrSettledPhp: created.receivedOrSettledPhp,
                status: created.status,
              },
            }
          );
          return {
            financeSpecialFunding: [created, ...state.financeSpecialFunding],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      updateFinanceSpecialFunding: (id, patch) =>
        set((state) => {
          const existing = state.financeSpecialFunding.find((r) => r.id === id);
          if (!existing) return state;
          const nowIso = new Date().toISOString();
          const updated: FinanceSpecialFundingRecord = {
            ...existing,
            ...patch,
            targetOrSharePhp: Math.max(
              0,
              Math.round(patch.targetOrSharePhp ?? existing.targetOrSharePhp)
            ),
            receivedOrSettledPhp: Math.max(
              0,
              Math.round(patch.receivedOrSettledPhp ?? existing.receivedOrSettledPhp)
            ),
            updatedAt: nowIso,
          };
          return {
            financeSpecialFunding: state.financeSpecialFunding.map((r) =>
              r.id === id ? updated : r
            ),
          };
        }),

      financeCheckbook: SEED_FINANCE_CHECKBOOK,
      updateFinanceCheckbook: (patch) =>
        set((state) => {
          const updated: FinanceCheckbookSummary = {
            ...state.financeCheckbook,
            ...patch,
            openingBankBalancePhp: Math.max(
              0,
              Math.round(patch.openingBankBalancePhp ?? state.financeCheckbook.openingBankBalancePhp)
            ),
            outstandingChecksPhp: Math.max(
              0,
              Math.round(patch.outstandingChecksPhp ?? state.financeCheckbook.outstandingChecksPhp)
            ),
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'finance_checkbook',
              tab_name: 'Finance_Checkbook',
              entry_id: 'diocesan-checkbook',
              parent_record_id: null,
              action: 'UPDATE',
              old_data: {
                openingBankBalancePhp: state.financeCheckbook.openingBankBalancePhp,
                outstandingChecksPhp: state.financeCheckbook.outstandingChecksPhp,
                lastReconciledDate: state.financeCheckbook.lastReconciledDate,
              },
              new_data: {
                openingBankBalancePhp: updated.openingBankBalancePhp,
                outstandingChecksPhp: updated.outstandingChecksPhp,
                lastReconciledDate: updated.lastReconciledDate,
              },
            }
          );
          return {
            financeCheckbook: updated,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),

      financeTalk12Offerings: SEED_FINANCE_TALK12_OFFERINGS,
      addFinanceTalk12Offering: (offering) =>
        set((state) => {
          const nowIso = new Date().toISOString();
          const created: FinanceTalk12Offering = {
            ...offering,
            id: `t12-${Date.now()}`,
            amountPhp: Math.max(0, Math.round(offering.amountPhp)),
            recordedAt: nowIso,
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'talk12_love_offering',
              tab_name: 'Finance_Talk12_Offerings',
              entry_id: created.id,
              parent_record_id: created.weekendId ?? null,
              action: 'CREATE',
              old_data: null,
              new_data: {
                kind: created.kind,
                amountPhp: created.amountPhp,
                status: created.status,
                fulfillmentDate: created.fulfillmentDate,
              },
            }
          );
          return {
            financeTalk12Offerings: [created, ...state.financeTalk12Offerings],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      toggleFinanceTalk12Status: (id) =>
        set((state) => {
          const existing = state.financeTalk12Offerings.find((o) => o.id === id);
          if (!existing) return state;
          const nextStatus: FinanceTalk12Offering['status'] =
            existing.status === 'fulfilled' ? 'pledged' : 'fulfilled';
          const nowIso = new Date().toISOString();
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'talk12_love_offering',
              tab_name: 'Finance_Talk12_Offerings',
              entry_id: id,
              parent_record_id: existing.weekendId ?? null,
              action: 'UPDATE',
              old_data: { status: existing.status },
              new_data: { status: nextStatus, amountPhp: existing.amountPhp },
            }
          );
          return {
            financeTalk12Offerings: state.financeTalk12Offerings.map((o) =>
              o.id === id ? { ...o, status: nextStatus, updatedAt: nowIso } : o
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),

      financeComplianceFilings: SEED_FINANCE_COMPLIANCE_FILINGS,
      cycleFinanceComplianceStatus: (id) =>
        set((state) => {
          const existing = state.financeComplianceFilings.find((f) => f.id === id);
          if (!existing) return state;
          const nextStatus: FinanceComplianceFilingRecord['status'] =
            existing.status === 'scheduled'
              ? 'preparing'
              : existing.status === 'preparing'
                ? 'current'
                : 'scheduled';
          const nowIso = new Date().toISOString();
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'finance_compliance_filing',
              tab_name: 'Finance_Compliance_Filings',
              entry_id: id,
              parent_record_id: existing.authority,
              action: 'UPDATE',
              old_data: { status: existing.status },
              new_data: { status: nextStatus, title: existing.title },
            }
          );
          return {
            financeComplianceFilings: state.financeComplianceFilings.map((f) =>
              f.id === id ? { ...f, status: nextStatus, updatedAt: nowIso } : f
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      addFinanceComplianceFiling: (filing) =>
        set((state) => {
          const nowIso = new Date().toISOString();
          const created: FinanceComplianceFilingRecord = {
            ...filing,
            id: `fcomp-${Date.now()}`,
            updatedAt: nowIso,
          };
          return {
            financeComplianceFilings: [created, ...state.financeComplianceFilings],
          };
        }),

      financeTransmissionBundle: SEED_FINANCE_TRANSMISSION_BUNDLE,
      toggleFinanceTransmissionItem: (id, verifierName) =>
        set((state) => {
          const existing = state.financeTransmissionBundle.find((t) => t.id === id);
          if (!existing) return state;
          const nextCompleted = !existing.completed;
          const today = new Date().toISOString().slice(0, 10);
          return {
            financeTransmissionBundle: state.financeTransmissionBundle.map((t) =>
              t.id === id
                ? {
                    ...t,
                    completed: nextCompleted,
                    verifiedBy: nextCompleted ? verifierName : undefined,
                    verifiedAt: nextCompleted ? today : undefined,
                  }
                : t
            ),
          };
        }),

      ticketCampaigns: SEED_TICKET_CAMPAIGNS,
      ticketAssignments: SEED_TICKET_ASSIGNMENTS,
      addTicketAssignment: (assignment) =>
        set((state) => ({
          ticketAssignments: [
            {
              ...assignment,
              id: `ta-${Date.now()}`,
              updatedAt: new Date().toISOString().slice(0, 10),
            },
            ...state.ticketAssignments,
          ],
        })),
      recordTicketPayment: (id, payload) =>
        set((state) => ({
          ticketAssignments: state.ticketAssignments.map((a) =>
            a.id === id
              ? {
                  ...a,
                  amountPaid: payload.amountPaid,
                  paymentMethod: payload.paymentMethod,
                  paymentReference: payload.paymentReference,
                  proofFileName: payload.proofFileName ?? a.proofFileName,
                  settled: payload.settled,
                  updatedAt: new Date().toISOString().slice(0, 10),
                }
              : a
          ),
        })),

      boardMeetings: SEED_BOARD_MEETINGS,
      updateBoardMeeting: (id, patch) =>
        set((state) => ({
          boardMeetings: state.boardMeetings.map((m) =>
            m.id === id ? { ...m, ...patch } : m
          ),
        })),
      actionItems: SEED_ACTION_ITEMS,
      toggleActionItem: (id) =>
        set((state) => ({
          actionItems: state.actionItems.map((a) =>
            a.id === id ? { ...a, completed: !a.completed } : a
          ),
        })),
      addActionItem: (item) =>
        set((state) => ({
          actionItems: [...state.actionItems, { ...item, id: `act-${Date.now()}` }],
        })),

      messengerTemplates: SEED_MESSENGER_TEMPLATES,

      safeguardingAudits: SEED_SAFEGUARDING_AUDITS,
      toggleAuditCompliance: (id, verifierName) =>
        set((state) => ({
          safeguardingAudits: state.safeguardingAudits.map((a) =>
            a.id === id
              ? {
                  ...a,
                  isCompliant: !a.isCompliant,
                  verifiedBy: !a.isCompliant ? verifierName : undefined,
                  verifiedAt: !a.isCompliant ? new Date().toISOString().slice(0, 10) : undefined,
                }
              : a
          ),
        })),

      safeguardingIncidents: SEED_SAFEGUARDING_INCIDENTS,
      addSafeguardingIncident: (incident) =>
        set((state) => ({
          safeguardingIncidents: [{ ...incident, id: `inc-${Date.now()}` }, ...state.safeguardingIncidents],
        })),

      ecclesialMandates: SEED_ECCLESIAL_MANDATES,
      addEcclesialMandate: (mandate) =>
        set((state) => {
          const nowIso = new Date().toISOString();
          const created: EcclesialMandate = {
            ...mandate,
            id: `mand-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            recordedBy: mandate.recordedBy || state.authEmail || state.activeRole,
            createdAt: nowIso,
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'ecclesial_mandate',
              entry_id: created.id,
              action: 'CREATE',
              old_data: null,
              new_data: { ...created },
            }
          );
          return {
            ecclesialMandates: [created, ...state.ecclesialMandates],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      updateEcclesialMandate: (id, patch) =>
        set((state) => {
          const existing = state.ecclesialMandates.find((m) => m.id === id);
          if (!existing) return state;
          const updated: EcclesialMandate = {
            ...existing,
            ...patch,
            updatedAt: new Date().toISOString(),
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'ecclesial_mandate',
              entry_id: id,
              action: 'UPDATE',
              old_data: { ...existing },
              new_data: { ...updated },
            }
          );
          return {
            ecclesialMandates: state.ecclesialMandates.map((m) => (m.id === id ? updated : m)),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      deleteEcclesialMandate: (id) =>
        set((state) => {
          const target = state.ecclesialMandates.find((m) => m.id === id);
          const auditEntry = target
            ? createNextAuditEntry(state.auditLogs, state.authEmail || state.activeRole, {
                entity_type: 'ecclesial_mandate',
                entry_id: id,
                action: 'DELETE',
                old_data: { ...target },
                new_data: null,
              })
            : null;
          return {
            ecclesialMandates: state.ecclesialMandates.filter((m) => m.id !== id),
            auditLogs: auditEntry ? [...state.auditLogs, auditEntry] : state.auditLogs,
          };
        }),
      recordHistoricalLeader: (payload) => {
        const nowIso = new Date().toISOString();
        const profileId = `cp-hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const mandateId = `mand-hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

        set((state) => {
          const existingProfile = state.communityProfiles.find(
            (p) => p.displayName.toLowerCase() === payload.displayName.trim().toLowerCase()
          );
          const resolvedProfileId = existingProfile?.id ?? profileId;

          const newProfile: CommunityProfile | null = existingProfile
            ? null
            : {
                id: resolvedProfileId,
                entityType: payload.entityType,
                displayName: payload.displayName.trim(),
                homeParish: payload.homeParish.trim() || 'Diocese of Parañaque',
                weekendDate: payload.encounteredYear
                  ? `${payload.encounteredYear}-01-01`
                  : undefined,
                memberStatus: payload.isInMemoriam ? 'inactive' : 'encountered',
                isClaimed: false,
                consentGiven: true,
                consentTimestamp: nowIso,
                directoryOptIn: true,
                mediaOptIn: true,
                updatedAt: nowIso.slice(0, 10),
              };

          const createdMandate: EcclesialMandate = {
            id: mandateId,
            profileId: resolvedProfileId,
            leaderDisplayName: payload.displayName.trim(),
            entityType: payload.entityType,
            level: payload.level,
            position: payload.position,
            zoneName: payload.zoneName.trim() || 'Diocese of Parañaque',
            termLabel: payload.termLabel.trim(),
            startDate: payload.startDate,
            endDate: payload.endDate?.trim() || undefined,
            isPioneer: payload.isPioneer,
            isInMemoriam: payload.isInMemoriam,
            historicalNotes: payload.historicalNotes?.trim() || undefined,
            recordedBy: state.authEmail || state.activeRole,
            createdAt: nowIso,
            updatedAt: nowIso,
          };

          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'ecclesial_mandate',
              entry_id: mandateId,
              action: 'CREATE',
              old_data: null,
              new_data: { ...createdMandate, historicalOnboarding: true },
            }
          );

          return {
            communityProfiles: newProfile
              ? [newProfile, ...state.communityProfiles]
              : state.communityProfiles,
            ecclesialMandates: [createdMandate, ...state.ecclesialMandates],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });

        return mandateId;
      },
      bulkImportEcclesialMandates: (rows) => {
        if (rows.length === 0) return 0;
        const nowIso = new Date().toISOString();
        let importedCount = 0;

        set((state) => {
          const nextProfiles = [...state.communityProfiles];
          const addedMandates: EcclesialMandate[] = [];

          rows.forEach((row, idx) => {
            const name = row.displayName.trim();
            if (!name) return;

            let profile = nextProfiles.find(
              (p) => p.displayName.toLowerCase() === name.toLowerCase()
            );
            if (!profile) {
              profile = {
                id: `cp-imp-${Date.now()}-${idx}`,
                entityType: row.entityType,
                displayName: name,
                homeParish: row.homeParish?.trim() || row.zoneName || 'Diocese of Parañaque',
                memberStatus: row.isInMemoriam ? 'inactive' : 'encountered',
                isClaimed: false,
                consentGiven: true,
                consentTimestamp: nowIso,
                directoryOptIn: true,
                mediaOptIn: true,
                updatedAt: nowIso.slice(0, 10),
              };
              nextProfiles.unshift(profile);
            }

            addedMandates.push({
              id: `mand-imp-${Date.now()}-${idx}`,
              profileId: profile.id,
              leaderDisplayName: name,
              entityType: row.entityType,
              level: row.level,
              position: row.position,
              zoneName: row.zoneName.trim() || 'Diocese of Parañaque',
              termLabel: row.termLabel.trim() || `${row.startDate.slice(0, 4)} Mandate`,
              startDate: row.startDate,
              endDate: row.endDate?.trim() || undefined,
              isPioneer: row.isPioneer,
              isInMemoriam: row.isInMemoriam,
              historicalNotes: row.historicalNotes?.trim() || undefined,
              recordedBy: state.authEmail || state.activeRole,
              createdAt: nowIso,
              updatedAt: nowIso,
            });
            importedCount += 1;
          });

          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'ecclesial_mandate_bulk_import',
              entry_id: `bulk-${Date.now()}`,
              action: 'CREATE',
              old_data: null,
              new_data: { importedCount },
            }
          );

          return {
            communityProfiles: nextProfiles,
            ecclesialMandates: [...addedMandates, ...state.ecclesialMandates],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });

        return importedCount;
      },

      // Weekend Financial Report & Diocesan Collation Engine (Migration 024)
      weekendFinancialReports: SEED_WEEKEND_FINANCIAL_REPORTS,
      saveWeekendFinancialReport: (report) => {
        const nowIso = new Date().toISOString();
        const id = report.id || `wfr-${report.weekendId}`;
        set((state) => {
          const existing = state.weekendFinancialReports.find(
            (r) => r.id === id || r.weekendId === report.weekendId
          );
          const nextReport: WeekendFinancialReport = {
            ...report,
            id: existing?.id ?? id,
            createdAt: existing?.createdAt ?? report.createdAt ?? nowIso,
            updatedAt: nowIso,
          };
          const totals = computeWeekendFinancialTotals(nextReport);
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || nextReport.preparedByName,
            {
              entity_type: 'weekend_financial_report',
              tab_name: 'Weekend_Financial_Reports',
              entry_id: nextReport.id,
              parent_record_id: nextReport.weekendId,
              action: existing ? 'UPDATE' : 'CREATE',
              old_data: existing
                ? {
                    status: existing.status,
                    totalWeekendTake: computeWeekendFinancialTotals(existing).totalWeekendTake,
                    totalExpenses: computeWeekendFinancialTotals(existing).totalExpenses,
                  }
                : null,
              new_data: {
                status: nextReport.status,
                totalWeekendTake: totals.totalWeekendTake,
                totalExpenses: totals.totalExpenses,
                netFinancialPosition: totals.netFinancialPosition,
              },
            }
          );
          return {
            weekendFinancialReports: existing
              ? state.weekendFinancialReports.map((r) =>
                  r.id === existing.id ? nextReport : r
                )
              : [nextReport, ...state.weekendFinancialReports],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        return id;
      },
      toggleFinancialTeamSignOff: (reportId, slot, signerName) =>
        set((state) => {
          const existing = state.weekendFinancialReports.find((r) => r.id === reportId);
          if (!existing) return state;
          const nowIso = new Date().toISOString();
          const patch: Partial<WeekendFinancialReport> = {};

          if (slot === 'admin') {
            patch.adminSignerName = signerName.trim() || existing.adminSignerName;
            patch.signedByAdminAt = existing.signedByAdminAt ? undefined : nowIso;
          } else if (slot === 'priest') {
            patch.priestSignerName = signerName.trim() || existing.priestSignerName;
            patch.signedByPriestAt = existing.signedByPriestAt ? undefined : nowIso;
          } else if (slot === 'setter_1') {
            patch.setter1SignerName = signerName.trim() || existing.setter1SignerName;
            patch.signedBySetter1At = existing.signedBySetter1At ? undefined : nowIso;
          } else if (slot === 'setter_2') {
            patch.setter2SignerName = signerName.trim() || existing.setter2SignerName;
            patch.signedBySetter2At = existing.signedBySetter2At ? undefined : nowIso;
          } else if (slot === 'setter_3') {
            patch.setter3SignerName = signerName.trim() || existing.setter3SignerName;
            patch.signedBySetter3At = existing.signedBySetter3At ? undefined : nowIso;
          }

          const provisional: WeekendFinancialReport = {
            ...existing,
            ...patch,
            updatedAt: nowIso,
          };
          const totals = computeWeekendFinancialTotals(provisional);
          let nextStatus = provisional.status;
          if (provisional.status === 'draft' || provisional.status === 'returned_for_revision') {
            if (totals.allTeamCertified) nextStatus = 'certified_by_team';
          } else if (provisional.status === 'certified_by_team' && !totals.allTeamCertified) {
            nextStatus = 'draft';
          }

          const updated: WeekendFinancialReport = {
            ...provisional,
            status: nextStatus,
          };

          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || signerName,
            {
              entity_type: 'weekend_financial_report',
              tab_name: 'Weekend_Financial_Reports',
              entry_id: reportId,
              parent_record_id: existing.weekendId,
              action: 'UPDATE',
              old_data: { slot, status: existing.status },
              new_data: { slot, signerName, status: updated.status },
            }
          );

          return {
            weekendFinancialReports: state.weekendFinancialReports.map((r) =>
              r.id === reportId ? updated : r
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      submitWeekendFinancialReport: (reportId, submittedByName) => {
        let result: { ok: boolean; error?: string } = { ok: false, error: 'Report not found.' };
        set((state) => {
          const existing = state.weekendFinancialReports.find((r) => r.id === reportId);
          if (!existing) return state;

          if (!existing.confidentialityAcknowledged) {
            result = {
              ok: false,
              error:
                'Please affirm the Talk 12 Love Offering closed-door confidentiality before submitting.',
            };
            return state;
          }

          const totals = computeWeekendFinancialTotals(existing);
          if (!totals.allTeamCertified) {
            result = {
              ok: false,
              error:
                'All Presenting Team members (Admin Couple, Team Priest, 1st Setter, 2nd Setter, and 3rd Setter) must digitally certify the report before submission.',
            };
            return state;
          }

          const nowIso = new Date().toISOString();
          const weekend = state.weekends.find((w) => w.id === existing.weekendId);
          const weekendCode = weekend
            ? weekend.title || `Batch #${weekend.batchNumber}`
            : existing.weekendId;

          const updated: WeekendFinancialReport = {
            ...existing,
            status: 'submitted',
            submittedAt: nowIso,
            submittedByName: submittedByName.trim() || existing.preparedByName,
            updatedAt: nowIso,
          };

          const notification: PortalNotification = {
            id: `notif-wfr-submit-${Date.now()}`,
            recipientRoles: ['pillar_structure', 'zet_couple', 'zet_priest'],
            eventType: 'general',
            title: `Weekend Financial Report Submitted — ${weekendCode}`,
            message: `${updated.submittedByName} submitted the certified Weekend Financial Report for ${weekendCode} (${weekend?.venueName ?? 'Diocese of Parañaque'}) for Finance Couple audit.`,
            applicantName: updated.submittedByName,
            weekendCode,
            href: '/structure/finance/weekends',
            channelsDispatched: ['in_app'],
            readByRoles: [],
            createdAt: nowIso,
          };

          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || submittedByName,
            {
              entity_type: 'weekend_financial_report',
              tab_name: 'Weekend_Financial_Reports',
              entry_id: reportId,
              parent_record_id: existing.weekendId,
              action: 'UPDATE',
              old_data: { status: existing.status },
              new_data: {
                status: 'submitted',
                submittedByName: updated.submittedByName,
                submittedAt: nowIso,
                totalWeekendTake: totals.totalWeekendTake,
                totalExpenses: totals.totalExpenses,
                netFinancialPosition: totals.netFinancialPosition,
              },
            }
          );

          result = { ok: true };
          return {
            weekendFinancialReports: state.weekendFinancialReports.map((r) =>
              r.id === reportId ? updated : r
            ),
            portalNotifications: [notification, ...state.portalNotifications],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        return result;
      },
      auditWeekendFinancialReport: (
        reportId,
        decision,
        auditorName,
        auditorProfileId,
        notes
      ) => {
        let result: { ok: boolean; error?: string } = { ok: false, error: 'Report not found.' };
        set((state) => {
          const existing = state.weekendFinancialReports.find((r) => r.id === reportId);
          if (!existing) return state;

          if (decision === 'return' && !notes.trim()) {
            result = {
              ok: false,
              error: 'Please enter audit revision notes before returning the report to the Admin Couple.',
            };
            return state;
          }

          const nowIso = new Date().toISOString();
          const weekend = state.weekends.find((w) => w.id === existing.weekendId);
          const weekendCode = weekend
            ? weekend.title || `Batch #${weekend.batchNumber}`
            : existing.weekendId;
          const nextStatus =
            decision === 'approve' ? 'audited_approved' : 'returned_for_revision';
          const postedLedgerEntryId =
            decision === 'approve'
              ? existing.postedLedgerEntryId || `led-wfr-${existing.weekendId}`
              : existing.postedLedgerEntryId;

          const updated: WeekendFinancialReport = {
            ...existing,
            status: nextStatus,
            financeAuditedBy: auditorProfileId,
            financeAuditedByName: auditorName,
            financeAuditNotes: notes.trim() || existing.financeAuditNotes,
            auditedAt: nowIso,
            postedLedgerEntryId,
            updatedAt: nowIso,
          };

          const computedTotals = computeWeekendFinancialTotals(updated);
          const netPos = computedTotals.netFinancialPosition;

          // Automatically post (or idempotently update) the audited net Excess/(Deficit)
          // into the Diocesan Treasury Ledger when Finance marks the report Audited ✓
          let nextLedgerEntries = state.ledgerEntries;
          if (decision === 'approve' && postedLedgerEntryId) {
            const postedEntry: WeekendLedgerEntry = {
              id: postedLedgerEntryId,
              weekendId: existing.weekendId,
              entryType: netPos >= 0 ? 'income' : 'expense',
              category: netPos >= 0 ? 'love_offering' : 'hotel_venue',
              description: `${weekendCode} — Audited Weekend Net ${
                netPos >= 0 ? 'Excess' : 'Deficit'
              } (Take ₱${computedTotals.totalWeekendTake.toLocaleString('en-PH')} less Expenses ₱${computedTotals.totalExpenses.toLocaleString('en-PH')})`,
              amount: Math.abs(Math.round(netPos)),
              recordedAt: nowIso.slice(0, 10),
            };
            const alreadyPosted = state.ledgerEntries.some(
              (entry) => entry.id === postedLedgerEntryId
            );
            nextLedgerEntries = alreadyPosted
              ? state.ledgerEntries.map((entry) =>
                  entry.id === postedLedgerEntryId ? postedEntry : entry
                )
              : [postedEntry, ...state.ledgerEntries];
          }

          const notification: PortalNotification = {
            id: `notif-wfr-audit-${Date.now()}`,
            recipientRoles: ['pillar_weekend', 'zet_couple'],
            eventType: 'general',
            title:
              decision === 'approve'
                ? `Financial Report Audited & Posted to Treasury — ${weekendCode}`
                : `Financial Report Returned for Revision — ${weekendCode}`,
            message:
              decision === 'approve'
                ? `${auditorName} audited and approved the ${weekendCode} Weekend Financial Report and posted the net position to the Diocesan Treasury Ledger.`
                : `${auditorName} returned the ${weekendCode} Weekend Financial Report with notes: ${notes.trim()}`,
            applicantName: auditorName,
            weekendCode,
            href: '/structure/finance/weekends',
            channelsDispatched: ['in_app'],
            readByRoles: [],
            createdAt: nowIso,
          };

          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || auditorName,
            {
              entity_type: 'weekend_financial_report',
              tab_name: 'Weekend_Financial_Reports',
              entry_id: reportId,
              parent_record_id: existing.weekendId,
              action: 'UPDATE',
              old_data: { status: existing.status },
              new_data: {
                status: nextStatus,
                financeAuditedByName: auditorName,
                financeAuditNotes: updated.financeAuditNotes,
                auditedAt: nowIso,
                postedLedgerEntryId: decision === 'approve' ? postedLedgerEntryId : undefined,
                netWeekendFinancialPosition: netPos,
              },
            }
          );

          result = { ok: true };
          return {
            weekendFinancialReports: state.weekendFinancialReports.map((r) =>
              r.id === reportId ? updated : r
            ),
            ledgerEntries: nextLedgerEntries,
            portalNotifications: [notification, ...state.portalNotifications],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        return result;
      },
      toggleFinancialCheckCleared: (reportId, checkId) =>
        set((state) => {
          const existing = state.weekendFinancialReports.find((r) => r.id === reportId);
          if (!existing) return state;
          const targetCheck = existing.checks.find((c) => c.id === checkId);
          if (!targetCheck) return state;
          const nowIso = new Date().toISOString();
          const nextCleared = !targetCheck.cleared;
          const updated: WeekendFinancialReport = {
            ...existing,
            checks: existing.checks.map((c) =>
              c.id === checkId ? { ...c, cleared: nextCleared } : c
            ),
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'weekend_financial_check',
              tab_name: 'Weekend_Financial_Reports',
              entry_id: checkId,
              parent_record_id: reportId,
              action: 'UPDATE',
              old_data: { cleared: targetCheck.cleared, checkNumber: targetCheck.checkNumber },
              new_data: {
                cleared: nextCleared,
                checkNumber: targetCheck.checkNumber,
                amount: targetCheck.amount,
              },
            }
          );
          return {
            weekendFinancialReports: state.weekendFinancialReports.map((r) =>
              r.id === reportId ? updated : r
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      toggleFinancialPledgeFulfilled: (reportId, pledgeId) =>
        set((state) => {
          const existing = state.weekendFinancialReports.find((r) => r.id === reportId);
          if (!existing) return state;
          const targetPledge = existing.pledges.find((p) => p.id === pledgeId);
          if (!targetPledge) return state;
          const nowIso = new Date().toISOString();
          const nextFulfilled = !targetPledge.isFulfilled;
          const updated: WeekendFinancialReport = {
            ...existing,
            pledges: existing.pledges.map((p) =>
              p.id === pledgeId ? { ...p, isFulfilled: nextFulfilled } : p
            ),
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'weekend_financial_pledge',
              tab_name: 'Weekend_Financial_Reports',
              entry_id: pledgeId,
              parent_record_id: reportId,
              action: 'UPDATE',
              old_data: { isFulfilled: targetPledge.isFulfilled },
              new_data: {
                isFulfilled: nextFulfilled,
                amount: targetPledge.amount,
              },
            }
          );
          return {
            weekendFinancialReports: state.weekendFinancialReports.map((r) =>
              r.id === reportId ? updated : r
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      attachReportExpenseReceipt: (reportId, expenseKey, attachment) =>
        set((state) => {
          const existing = state.weekendFinancialReports.find((r) => r.id === reportId);
          if (!existing) return state;
          const nowIso = new Date().toISOString();
          const prevMap = existing.expenseReceipts ?? {};
          const prevList = prevMap[expenseKey] ?? [];
          const nextList = [...prevList.filter((a) => a.id !== attachment.id), attachment].slice(0, 10);
          const updated: WeekendFinancialReport = {
            ...existing,
            expenseReceipts: { ...prevMap, [expenseKey]: nextList },
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'weekend_financial_receipt',
              tab_name: 'Weekend_Financial_Reports',
              entry_id: attachment.id,
              parent_record_id: reportId,
              action: 'CREATE',
              old_data: null,
              new_data: {
                expenseKey,
                fileName: attachment.fileName,
                path: attachment.path,
              },
            }
          );
          return {
            weekendFinancialReports: state.weekendFinancialReports.map((r) =>
              r.id === reportId ? updated : r
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      removeReportExpenseReceipt: (reportId, expenseKey, attachmentId) =>
        set((state) => {
          const existing = state.weekendFinancialReports.find((r) => r.id === reportId);
          if (!existing) return state;
          const nowIso = new Date().toISOString();
          const prevMap = existing.expenseReceipts ?? {};
          const prevList = prevMap[expenseKey] ?? [];
          const removed = prevList.find((a) => a.id === attachmentId);
          const nextList = prevList.filter((a) => a.id !== attachmentId);
          const updated: WeekendFinancialReport = {
            ...existing,
            expenseReceipts: { ...prevMap, [expenseKey]: nextList },
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'weekend_financial_receipt',
              tab_name: 'Weekend_Financial_Reports',
              entry_id: attachmentId,
              parent_record_id: reportId,
              action: 'DELETE',
              old_data: removed ? { expenseKey, fileName: removed.fileName } : { expenseKey },
              new_data: null,
            }
          );
          return {
            weekendFinancialReports: state.weekendFinancialReports.map((r) =>
              r.id === reportId ? updated : r
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      attachReportCheckReceipt: (reportId, checkId, attachment) =>
        set((state) => {
          const existing = state.weekendFinancialReports.find((r) => r.id === reportId);
          if (!existing) return state;
          const nowIso = new Date().toISOString();
          const updated: WeekendFinancialReport = {
            ...existing,
            checks: existing.checks.map((c) =>
              c.id === checkId
                ? {
                    ...c,
                    attachments: [
                      ...(c.attachments ?? []).filter((a) => a.id !== attachment.id),
                      attachment,
                    ].slice(0, 6),
                  }
                : c
            ),
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'weekend_financial_check_receipt',
              tab_name: 'Weekend_Financial_Reports',
              entry_id: attachment.id,
              parent_record_id: `${reportId}:${checkId}`,
              action: 'CREATE',
              old_data: null,
              new_data: { checkId, fileName: attachment.fileName },
            }
          );
          return {
            weekendFinancialReports: state.weekendFinancialReports.map((r) =>
              r.id === reportId ? updated : r
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      removeReportCheckReceipt: (reportId, checkId, attachmentId) =>
        set((state) => {
          const existing = state.weekendFinancialReports.find((r) => r.id === reportId);
          if (!existing) return state;
          const nowIso = new Date().toISOString();
          const updated: WeekendFinancialReport = {
            ...existing,
            checks: existing.checks.map((c) =>
              c.id === checkId
                ? {
                    ...c,
                    attachments: (c.attachments ?? []).filter((a) => a.id !== attachmentId),
                  }
                : c
            ),
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'weekend_financial_check_receipt',
              tab_name: 'Weekend_Financial_Reports',
              entry_id: attachmentId,
              parent_record_id: `${reportId}:${checkId}`,
              action: 'DELETE',
              old_data: { checkId, attachmentId },
              new_data: null,
            }
          );
          return {
            weekendFinancialReports: state.weekendFinancialReports.map((r) =>
              r.id === reportId ? updated : r
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      attachReportPledgeReceipt: (reportId, pledgeId, attachment) =>
        set((state) => {
          const existing = state.weekendFinancialReports.find((r) => r.id === reportId);
          if (!existing) return state;
          const nowIso = new Date().toISOString();
          const updated: WeekendFinancialReport = {
            ...existing,
            pledges: existing.pledges.map((p) =>
              p.id === pledgeId
                ? {
                    ...p,
                    attachments: [
                      ...(p.attachments ?? []).filter((a) => a.id !== attachment.id),
                      attachment,
                    ].slice(0, 6),
                  }
                : p
            ),
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'weekend_financial_pledge_receipt',
              tab_name: 'Weekend_Financial_Reports',
              entry_id: attachment.id,
              parent_record_id: `${reportId}:${pledgeId}`,
              action: 'CREATE',
              old_data: null,
              new_data: { pledgeId, fileName: attachment.fileName },
            }
          );
          return {
            weekendFinancialReports: state.weekendFinancialReports.map((r) =>
              r.id === reportId ? updated : r
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      removeReportPledgeReceipt: (reportId, pledgeId, attachmentId) =>
        set((state) => {
          const existing = state.weekendFinancialReports.find((r) => r.id === reportId);
          if (!existing) return state;
          const nowIso = new Date().toISOString();
          const updated: WeekendFinancialReport = {
            ...existing,
            pledges: existing.pledges.map((p) =>
              p.id === pledgeId
                ? {
                    ...p,
                    attachments: (p.attachments ?? []).filter((a) => a.id !== attachmentId),
                  }
                : p
            ),
            updatedAt: nowIso,
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'weekend_financial_pledge_receipt',
              tab_name: 'Weekend_Financial_Reports',
              entry_id: attachmentId,
              parent_record_id: `${reportId}:${pledgeId}`,
              action: 'DELETE',
              old_data: { pledgeId, attachmentId },
              new_data: null,
            }
          );
          return {
            weekendFinancialReports: state.weekendFinancialReports.map((r) =>
              r.id === reportId ? updated : r
            ),
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),

      libraryDocuments: SEED_LIBRARY_DOCUMENTS,
      addLibraryDocument: (doc) =>
        set((state) => {
          const created: LibraryDocument = {
            ...doc,
            id: `lib-${Date.now()}`,
            updatedAt: new Date().toISOString().slice(0, 10),
          };
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || state.activeRole,
            {
              entity_type: 'library_document',
              entry_id: created.id,
              action: 'CREATE',
              old_data: null,
              new_data: created as unknown as Record<string, unknown>,
            }
          );
          return {
            libraryDocuments: [created, ...state.libraryDocuments],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      updateLibraryDocument: (id, patch) =>
        set((state) => {
          const prev = state.libraryDocuments.find((d) => d.id === id);
          const nextDocs = state.libraryDocuments.map((d) =>
            d.id === id
              ? { ...d, ...patch, updatedAt: new Date().toISOString().slice(0, 10) }
              : d
          );
          const next = nextDocs.find((d) => d.id === id);
          const auditEntry =
            prev && next
              ? createNextAuditEntry(state.auditLogs, state.authEmail || state.activeRole, {
                  entity_type: 'library_document',
                  entry_id: id,
                  action: 'UPDATE',
                  old_data: prev as unknown as Record<string, unknown>,
                  new_data: next as unknown as Record<string, unknown>,
                })
              : null;
          return {
            libraryDocuments: nextDocs,
            auditLogs: auditEntry ? [...state.auditLogs, auditEntry] : state.auditLogs,
          };
        }),
      deleteLibraryDocument: (id) =>
        set((state) => {
          const prev = state.libraryDocuments.find((d) => d.id === id);
          const auditEntry = prev
            ? createNextAuditEntry(state.auditLogs, state.authEmail || state.activeRole, {
                entity_type: 'library_document',
                entry_id: id,
                action: 'DELETE',
                old_data: prev as unknown as Record<string, unknown>,
                new_data: null,
              })
            : null;
          return {
            libraryDocuments: state.libraryDocuments.filter((d) => d.id !== id),
            auditLogs: auditEntry ? [...state.auditLogs, auditEntry] : state.auditLogs,
          };
        }),

      // ZET Governance: Board/Pillar Account Claims & Pillar Submission Approvals
      boardAccountClaims: [],
      submitBoardAccountClaim: (payload) =>
        set((state) => ({
          boardAccountClaims: [
            {
              id: `claim-board-${Date.now()}`,
              ...payload,
              submittedAt: new Date().toISOString(),
              status: 'pending',
            },
            ...state.boardAccountClaims,
          ],
        })),
      reviewBoardAccountClaim: (id, decision, reviewNotes, reviewedBy) =>
        set((state) => ({
          boardAccountClaims: state.boardAccountClaims.map((claim) =>
            claim.id === id
              ? {
                  ...claim,
                  status: decision,
                  reviewNotes: reviewNotes.trim() || undefined,
                  reviewedBy,
                  reviewedAt: new Date().toISOString(),
                }
              : claim
          ),
        })),

      pillarSubmissions: [],
      submitPillarProposal: (payload) =>
        set((state) => ({
          pillarSubmissions: [
            {
              id: `pillar-sub-${Date.now()}`,
              ...payload,
              submittedAt: new Date().toISOString(),
              status: 'pending',
            },
            ...state.pillarSubmissions,
          ],
        })),
      reviewPillarSubmission: (id, decision, reviewNotes, reviewedBy) => {
        const prevSub = get().pillarSubmissions.find((sub) => sub.id === id);
        set((state) => {
          const prev = state.pillarSubmissions.find((sub) => sub.id === id);
          const nextSubs = state.pillarSubmissions.map((sub) =>
            sub.id === id
              ? {
                  ...sub,
                  status: decision,
                  reviewNotes: reviewNotes.trim() || undefined,
                  reviewedBy,
                  reviewedAt: new Date().toISOString(),
                }
              : sub
          );
          const next = nextSubs.find((sub) => sub.id === id);
          const auditEntry =
            prev && next
              ? createNextAuditEntry(state.auditLogs, state.authEmail || reviewedBy, {
                  entity_type: 'pillar_submission',
                  entry_id: id,
                  action: 'UPDATE',
                  old_data: prev as unknown as Record<string, unknown>,
                  new_data: next as unknown as Record<string, unknown>,
                })
              : null;
          return {
            pillarSubmissions: nextSubs,
            auditLogs: auditEntry ? [...state.auditLogs, auditEntry] : state.auditLogs,
          };
        });
        if (
          decision === 'approved' &&
          prevSub?.targetProfileId &&
          prevSub?.proposedProfilePatch
        ) {
          get().updateCommunityProfile(
            prevSub.targetProfileId,
            prevSub.proposedProfilePatch
          );
        }
      },

      // Zone Board Composition & Invitation System (Migration 019)
      boardInvitations: [],
      sendBoardInvitation: (payload) => {
        const now = new Date().toISOString();
        const token =
          payload.invitationToken ||
          `zbi-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        const invitation: BoardInvitation = {
          id: `board-inv-${Date.now()}`,
          profileId: payload.profileId,
          coupleDisplayName: payload.coupleDisplayName,
          coupleEmail: payload.coupleEmail,
          invitedBy: payload.invitedBy,
          role: payload.role,
          invitationToken: token,
          customMessage: payload.customMessage,
          status: 'pending',
          qualificationSnapshot: payload.qualificationSnapshot,
          deliveryChannel: payload.deliveryChannel ?? 'both',
          deliveryMode: payload.deliveryMode ?? 'in_app_and_link',
          acceptUrl: payload.acceptUrl,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => {
          // Rescind any older pending invitation for the exact same role
          const cleaned = state.boardInvitations.map((inv) =>
            inv.role === payload.role && inv.status === 'pending'
              ? { ...inv, status: 'rescinded' as const, updatedAt: now }
              : inv
          );
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || payload.invitedBy,
            {
              entity_type: 'board_invitation',
              entry_id: invitation.id,
              action: 'CREATE',
              old_data: null,
              new_data: {
                coupleDisplayName: invitation.coupleDisplayName,
                role: invitation.role,
                isFullyQualified: invitation.qualificationSnapshot.isFullyQualified,
                status: invitation.status,
              },
            }
          );
          return {
            boardInvitations: [invitation, ...cleaned],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
        return invitation;
      },
      respondToBoardInvitation: (invitationId, decision, responseNotes) => {
        const now = new Date().toISOString();
        set((state) => {
          const target = state.boardInvitations.find((inv) => inv.id === invitationId);
          if (!target) return state;

          const nextInvites = state.boardInvitations.map((inv) =>
            inv.id === invitationId
              ? {
                  ...inv,
                  status: decision,
                  responseNotes: responseNotes?.trim() || undefined,
                  respondedAt: now,
                  updatedAt: now,
                }
              : inv
          );

          let nextProfiles = state.communityProfiles;
          let nextMandates = state.ecclesialMandates;
          let nextRegisteredAccounts = state.registeredAccounts;

          if (decision === 'accepted') {
            const meta = getZoneBoardPortfolioMeta(target.role);
            const yesterdayIso = new Date(Date.now() - 86_400_000)
              .toISOString()
              .slice(0, 10);

            // Clear any previous holder of this exact board portfolio, then assign the accepting member
            nextProfiles = state.communityProfiles.map((p) => {
              if (p.id === target.profileId) {
                return {
                  ...p,
                  activeBoardRole: target.role,
                  boardAssignedAt: now,
                  updatedAt: now.slice(0, 10),
                };
              }
              if (p.activeBoardRole === target.role) {
                return {
                  ...p,
                  activeBoardRole: undefined,
                  boardAssignedAt: undefined,
                };
              }
              return p;
            });

            // Promote accepting account (and retire previous ZET Priest account role if replacing ZET Priest)
            nextRegisteredAccounts = state.registeredAccounts.map((acct) => {
              if (acct.profileId === target.profileId) {
                return { ...acct, role: meta.mappedPortalRole };
              }
              if (target.role === 'zet_priest' && acct.role === 'zet_priest') {
                return { ...acct, role: 'presenting_team' as const };
              }
              return acct;
            });

            const baseMandates =
              target.role === 'zet_priest'
                ? state.ecclesialMandates.map((m) =>
                    m.position === 'zet_priest' && isMandateCurrentlyActive(m)
                      ? { ...m, endDate: yesterdayIso, updatedAt: now }
                      : m
                  )
                : state.ecclesialMandates;

            const startYear = new Date().getFullYear();
            const newMandate = {
              id: `mandate-board-${Date.now()}`,
              profileId: target.profileId,
              leaderDisplayName: target.coupleDisplayName,
              entityType:
                state.communityProfiles.find((p) => p.id === target.profileId)
                  ?.entityType ?? ('couple' as const),
              level: meta.mandateLevel,
              position: meta.mandatePosition,
              zoneName: 'Diocese of Parañaque',
              termLabel:
                meta.mandateLevel === 'ZET'
                  ? `${startYear}–${startYear + 3} ZET Mandate`
                  : `${startYear}–${startYear + 3} Board (${meta.shortLabel})`,
              startDate: now.slice(0, 10),
              isPioneer: false,
              isInMemoriam: false,
              historicalNotes: `Accepted ZET invitation for ${meta.label}.`,
              createdAt: now,
              updatedAt: now,
            };
            nextMandates = [newMandate, ...baseMandates];
          }

          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || target.coupleDisplayName,
            {
              entity_type: 'board_invitation',
              entry_id: invitationId,
              action: 'UPDATE',
              old_data: { status: target.status, role: target.role },
              new_data: {
                status: decision,
                role: target.role,
                coupleDisplayName: target.coupleDisplayName,
                responseNotes: responseNotes?.trim() || undefined,
              },
            }
          );

          return {
            boardInvitations: nextInvites,
            communityProfiles: nextProfiles,
            ecclesialMandates: nextMandates,
            registeredAccounts: nextRegisteredAccounts,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
      },
      rescindBoardInvitation: (invitationId) => {
        const now = new Date().toISOString();
        set((state) => ({
          boardInvitations: state.boardInvitations.map((inv) =>
            inv.id === invitationId
              ? { ...inv, status: 'rescinded' as const, updatedAt: now }
              : inv
          ),
        }));
      },
      assignBoardMemberDirectly: ({ profileId, role, assignedBy }) => {
        const now = new Date().toISOString();
        const yesterdayIso = new Date(Date.now() - 86_400_000)
          .toISOString()
          .slice(0, 10);
        set((state) => {
          const targetProfile = state.communityProfiles.find(
            (p) => p.id === profileId
          );
          if (!targetProfile) return state;

          const meta = getZoneBoardPortfolioMeta(role);

          const nextProfiles = state.communityProfiles.map((p) => {
            if (p.id === profileId) {
              return {
                ...p,
                activeBoardRole: role,
                boardAssignedAt: now,
                updatedAt: now.slice(0, 10),
              };
            }
            if (p.activeBoardRole === role) {
              return {
                ...p,
                activeBoardRole: undefined,
                boardAssignedAt: undefined,
              };
            }
            return p;
          });

          const nextInvites = state.boardInvitations.map((inv) =>
            inv.role === role && inv.status === 'pending'
              ? { ...inv, status: 'rescinded' as const, updatedAt: now }
              : inv
          );

          const baseMandates =
            role === 'zet_priest'
              ? state.ecclesialMandates.map((m) =>
                  m.position === 'zet_priest' && isMandateCurrentlyActive(m)
                    ? { ...m, endDate: yesterdayIso, updatedAt: now }
                    : m
                )
              : state.ecclesialMandates;

          const startYear = new Date().getFullYear();
          const newMandate = {
            id: `mandate-board-${Date.now()}`,
            profileId,
            leaderDisplayName: targetProfile.displayName,
            entityType: targetProfile.entityType,
            level: meta.mandateLevel,
            position: meta.mandatePosition,
            zoneName: 'Diocese of Parañaque',
            termLabel:
              meta.mandateLevel === 'ZET'
                ? `${startYear}–${startYear + 3} ZET Mandate`
                : `${startYear}–${startYear + 3} Board (${meta.shortLabel})`,
            startDate: now.slice(0, 10),
            isPioneer: false,
            isInMemoriam: false,
            historicalNotes: `Directly appointed as ${meta.label} by ${assignedBy}.`,
            createdAt: now,
            updatedAt: now,
          };

          const nextRegisteredAccounts = state.registeredAccounts.map((acct) => {
            if (acct.profileId === profileId) {
              return { ...acct, role: meta.mappedPortalRole };
            }
            if (role === 'zet_priest' && acct.role === 'zet_priest') {
              return { ...acct, role: 'presenting_team' as const };
            }
            return acct;
          });

          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || assignedBy,
            {
              entity_type: 'board_assignment',
              entry_id: profileId,
              action: 'UPDATE',
              old_data: null,
              new_data: {
                memberName: targetProfile.displayName,
                activeBoardRole: role,
                assignedBy,
              },
            }
          );

          return {
            communityProfiles: nextProfiles,
            boardInvitations: nextInvites,
            ecclesialMandates: [newMandate, ...baseMandates],
            registeredAccounts: nextRegisteredAccounts,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
      },
      relieveBoardMember: (profileId, reason, portfolioRole) => {
        const now = new Date().toISOString();
        const yesterdayIso = new Date(Date.now() - 86_400_000)
          .toISOString()
          .slice(0, 10);
        set((state) => {
          const prev = state.communityProfiles.find((p) => p.id === profileId);
          if (!prev) return state;
          const roleToClear = portfolioRole ?? prev.activeBoardRole;
          if (!roleToClear) return state;

          const meta = getZoneBoardPortfolioMeta(roleToClear);
          const nextProfiles = state.communityProfiles.map((p) =>
            p.id === profileId
              ? {
                  ...p,
                  activeBoardRole: undefined,
                  boardAssignedAt: undefined,
                  updatedAt: now.slice(0, 10),
                }
              : p
          );

          const prevLower = prev.displayName.toLowerCase();
          const nextMandates = state.ecclesialMandates.map((m) =>
            (m.profileId === profileId ||
              m.leaderDisplayName.toLowerCase() === prevLower) &&
            m.position === meta.mandatePosition &&
            isMandateCurrentlyActive(m)
              ? { ...m, endDate: yesterdayIso, updatedAt: now }
              : m
          );

          const downgradedRole: UserRole =
            prev.memberStatus === 'presenter'
              ? 'presenting_team'
              : 'encountered_member';
          const nextRegisteredAccounts = state.registeredAccounts.map((a) =>
            a.profileId === profileId ? { ...a, role: downgradedRole } : a
          );

          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || 'ZET',
            {
              entity_type: 'board_assignment',
              entry_id: profileId,
              action: 'UPDATE',
              old_data: {
                coupleDisplayName: prev.displayName,
                activeBoardRole: roleToClear,
              },
              new_data: {
                coupleDisplayName: prev.displayName,
                activeBoardRole: null,
                reason: reason || 'Relieved / Reassigned by ZET',
              },
            }
          );
          return {
            communityProfiles: nextProfiles,
            ecclesialMandates: nextMandates,
            registeredAccounts: nextRegisteredAccounts,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        });
      },

      // ZET & Board Multi-Channel Notification Preferences & In-App Alerts
      boardNotificationPrefs: {
        zet_couple: {
          roleKey: 'zet_couple',
          roleLabel: 'ZET Coordinator Couple',
          channels: {
            email: true,
            in_app: true,
            whatsapp: false,
            messenger: false,
            sms: false,
          },
          emailAddress: '',
          whatsappNumber: '',
          messengerHandle: '',
          smsNumber: '',
          notifyOnWeekendRegistration: true,
          notifyOnProfileApprovals: true,
          notifyOnBoardEvents: true,
          updatedAt: '2026-12-03',
        },
        zet_priest: {
          roleKey: 'zet_priest',
          roleLabel: 'ZET Ecclesial Priest',
          channels: {
            email: true,
            in_app: true,
            whatsapp: false,
            messenger: false,
            sms: false,
          },
          emailAddress: '',
          whatsappNumber: '',
          messengerHandle: '',
          smsNumber: '',
          notifyOnWeekendRegistration: true,
          notifyOnProfileApprovals: true,
          notifyOnBoardEvents: true,
          updatedAt: '2026-12-03',
        },
        pillar_weekend: {
          roleKey: 'pillar_weekend',
          roleLabel: 'Pillar 1: The Weekend Coordinator',
          channels: {
            email: true,
            in_app: true,
            whatsapp: false,
            messenger: false,
            sms: false,
          },
          emailAddress: '',
          whatsappNumber: '',
          messengerHandle: '',
          smsNumber: '',
          notifyOnWeekendRegistration: true,
          notifyOnProfileApprovals: false,
          notifyOnBoardEvents: true,
          updatedAt: '2026-12-03',
        },
        pillar_teams: {
          roleKey: 'pillar_teams',
          roleLabel: 'Pillar 2: Teams Coordinator',
          channels: {
            email: true,
            in_app: true,
            whatsapp: false,
            messenger: false,
            sms: false,
          },
          emailAddress: '',
          whatsappNumber: '',
          messengerHandle: '',
          smsNumber: '',
          notifyOnWeekendRegistration: false,
          notifyOnProfileApprovals: true,
          notifyOnBoardEvents: true,
          updatedAt: '2026-12-03',
        },
        pillar_community: {
          roleKey: 'pillar_community',
          roleLabel: 'Pillar 3: Community (Continuity) Coordinator',
          channels: {
            email: true,
            in_app: true,
            whatsapp: false,
            messenger: false,
            sms: false,
          },
          emailAddress: '',
          whatsappNumber: '',
          messengerHandle: '',
          smsNumber: '',
          notifyOnWeekendRegistration: false,
          notifyOnProfileApprovals: true,
          notifyOnBoardEvents: true,
          updatedAt: '2026-12-03',
        },
        pillar_structure: {
          roleKey: 'pillar_structure',
          roleLabel: 'Pillar 4: Structure (Secretariat & Finance)',
          channels: {
            email: true,
            in_app: true,
            whatsapp: false,
            messenger: false,
            sms: false,
          },
          emailAddress: '',
          whatsappNumber: '',
          messengerHandle: '',
          smsNumber: '',
          notifyOnWeekendRegistration: false,
          notifyOnProfileApprovals: false,
          notifyOnBoardEvents: true,
          updatedAt: '2026-12-03',
        },
      },
      updateBoardNotificationPreference: (roleKey, patch) =>
        set((state) => {
          const prev = state.boardNotificationPrefs[roleKey];
          if (!prev) return state;
          const nextPref: BoardNotificationPreference = {
            ...prev,
            ...patch,
            channels: patch.channels
              ? { ...prev.channels, ...patch.channels }
              : prev.channels,
            updatedAt: new Date().toISOString().slice(0, 10),
          };
          return {
            boardNotificationPrefs: {
              ...state.boardNotificationPrefs,
              [roleKey]: nextPref,
            },
          };
        }),
      portalNotifications: [],
      addPortalNotification: (payload) =>
        set((state) => ({
          portalNotifications: [
            {
              id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              ...payload,
              readByRoles: [],
              createdAt: new Date().toISOString(),
            },
            ...state.portalNotifications,
          ].slice(0, 100),
        })),
      markPortalNotificationRead: (id, roleKey) =>
        set((state) => ({
          portalNotifications: state.portalNotifications.map((n) =>
            n.id === id && !n.readByRoles.includes(roleKey)
              ? { ...n, readByRoles: [...n.readByRoles, roleKey] }
              : n
          ),
        })),
      markAllPortalNotificationsRead: (roleKey) =>
        set((state) => ({
          portalNotifications: state.portalNotifications.map((n) =>
            n.recipientRoles.includes(roleKey as BoardNotificationRoleKey) &&
            !n.readByRoles.includes(roleKey)
              ? { ...n, readByRoles: [...n.readByRoles, roleKey] }
              : n
          ),
        })),

      // ZET Pillar Email Invitations & Account Onboarding
      pillarInvitations: [],
      addPillarInvitation: (invitation) =>
        set((state) => {
          const auditEntry = createNextAuditEntry(
            state.auditLogs,
            state.authEmail || invitation.invitedBy,
            {
              entity_type: 'pillar_invitation',
              entry_id: invitation.id,
              action: 'CREATE',
              old_data: null,
              new_data: {
                inviteeName: invitation.inviteeName,
                email: invitation.email,
                assignedRole: invitation.assignedRole,
                homeParish: invitation.homeParish,
                deliveryMode: invitation.deliveryMode,
                status: invitation.status,
              },
            }
          );
          return {
            pillarInvitations: [invitation, ...state.pillarInvitations],
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),
      revokePillarInvitation: (id) =>
        set((state) => {
          const prev = state.pillarInvitations.find((inv) => inv.id === id);
          const nextInvites = state.pillarInvitations.map((inv) =>
            inv.id === id ? { ...inv, status: 'revoked' as const } : inv
          );
          const next = nextInvites.find((inv) => inv.id === id);
          const auditEntry =
            prev && next
              ? createNextAuditEntry(state.auditLogs, state.authEmail || 'ZET', {
                  entity_type: 'pillar_invitation',
                  entry_id: id,
                  action: 'UPDATE',
                  old_data: { status: prev.status, inviteeName: prev.inviteeName },
                  new_data: { status: next.status, inviteeName: next.inviteeName },
                })
              : null;
          return {
            pillarInvitations: nextInvites,
            auditLogs: auditEntry ? [...state.auditLogs, auditEntry] : state.auditLogs,
          };
        }),
      acceptPillarInvitation: ({
        token,
        email,
        password,
        displayName,
        homeParish,
        entityType,
        assignedRole,
        phone,
        profileId,
      }) =>
        set((state) => {
          const normalizedEmail = email.trim().toLowerCase();
          const nowIso = new Date().toISOString();
          const existingAccount = state.registeredAccounts.find(
            (a) => a.email.toLowerCase() === normalizedEmail
          );
          const resolvedProfileId =
            existingAccount?.profileId ?? profileId ?? `cp-pillar-${Date.now()}`;

          const nextAccounts = existingAccount
            ? state.registeredAccounts.map((a) =>
                a.email.toLowerCase() === normalizedEmail
                  ? {
                      ...a,
                      password: password
                        ? hashAccountPassword(normalizedEmail, password)
                        : a.password,
                      role: assignedRole,
                    }
                  : a
              )
            : [
                ...state.registeredAccounts,
                {
                  email: normalizedEmail,
                  password: hashAccountPassword(normalizedEmail, password),
                  role: assignedRole,
                  profileId: resolvedProfileId,
                },
              ];

          const existingProfile = state.communityProfiles.find(
            (p) =>
              p.id === resolvedProfileId ||
              p.husbandEmail?.toLowerCase() === normalizedEmail ||
              p.wifeEmail?.toLowerCase() === normalizedEmail ||
              p.clergyEmail?.toLowerCase() === normalizedEmail
          );

          const nextProfiles = existingProfile
            ? state.communityProfiles.map((p) =>
                p.id === existingProfile.id
                  ? {
                      ...p,
                      displayName: displayName || p.displayName,
                      homeParish: homeParish || p.homeParish,
                      approvalStatus: 'approved' as const,
                      isClaimed: true,
                      updatedAt: nowIso.slice(0, 10),
                    }
                  : p
              )
            : [
                {
                  id: resolvedProfileId,
                  entityType,
                  displayName,
                  homeParish,
                  memberStatus: 'active' as const,
                  approvalStatus: 'approved' as const,
                  isClaimed: true,
                  claimedAt: nowIso,
                  consentGiven: true,
                  consentTimestamp: nowIso,
                  directoryOptIn: true,
                  mediaOptIn: false,
                  husbandEmail: entityType === 'couple' ? normalizedEmail : undefined,
                  husbandPhone: entityType === 'couple' ? phone : undefined,
                  clergyEmail: entityType === 'clergy_religious' ? normalizedEmail : undefined,
                  clergyPhone: entityType === 'clergy_religious' ? phone : undefined,
                  updatedAt: nowIso.slice(0, 10),
                },
                ...state.communityProfiles,
              ];

          const nextInvites = state.pillarInvitations.map((inv) =>
            inv.token === token
              ? { ...inv, status: 'accepted' as const, acceptedAt: nowIso }
              : inv
          );

          const auditEntry = createNextAuditEntry(state.auditLogs, normalizedEmail, {
            entity_type: 'pillar_invitation',
            entry_id: resolvedProfileId,
            action: 'UPDATE',
            old_data: { status: 'pending', email: normalizedEmail },
            new_data: {
              status: 'accepted',
              email: normalizedEmail,
              displayName,
              assignedRole,
              homeParish,
            },
          });

          return {
            registeredAccounts: nextAccounts,
            communityProfiles: nextProfiles,
            pillarInvitations: nextInvites,
            isAuthenticated: true,
            authEmail: normalizedEmail,
            authenticatedRole: assignedRole,
            activeRole: assignedRole,
            claimedProfileId: existingProfile?.id ?? resolvedProfileId,
            auditLogs: [...state.auditLogs, auditEntry],
          };
        }),

      satelliteUnits: SEED_SATELLITE_UNITS,
      addSatelliteUnit: (payload) =>
        set((state) => ({
          satelliteUnits: [
            {
              ...payload,
              id: `sat-${Date.now()}`,
              createdAt: new Date().toISOString(),
            },
            ...state.satelliteUnits,
          ],
        })),
      updateSatelliteUnitStatus: (id, status) =>
        set((state) => ({
          satelliteUnits: state.satelliteUnits.map((s) =>
            s.id === id ? { ...s, status } : s
          ),
        })),
});
