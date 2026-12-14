'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';
import type { CommunityProfile } from '@/types/communio';
import {
  BYPASS_AUTH_FOR_TESTING,
  buildTestingProfileForPreset,
  isZetSuperAdminRole,
} from '@/lib/testing-auth';
import {
  firebaseAuth,
  safePortalStorage,
  sanitizeProfileForPublic,
  type CommunioState,
  type HubModalId,
} from './slices/storeHelpers';
import { createAuthSlice, type AuthSlice } from './slices/authSlice';
import { createWeekendSlice, type WeekendSlice } from './slices/weekendSlice';
import { createTeamsSlice, type TeamsSlice } from './slices/teamsSlice';
import { createCommunitySlice, type CommunitySlice } from './slices/communitySlice';
import { createStructureSlice, type StructureSlice } from './slices/structureSlice';
import { createModalSlice, type ModalSlice } from './slices/modalSlice';

export type {
  CommunioState,
  HubModalId,
  AuthSlice,
  WeekendSlice,
  TeamsSlice,
  CommunitySlice,
  StructureSlice,
  ModalSlice,
};

/**
 * WWME Philippines Web Portal V2 (Diocese of Parañaque) — Composed Domain Store
 *
 * Split into 5 modular domain slices:
 *  - `authSlice`: Firebase Auth session reflection, RBAC view switching, dialect, claimed profile
 *  - `weekendSlice` (Pillar 1): Weekends, candidate pipeline, 1:1 prayer matching, rooming, nametags, Salubong, staging
 *  - `teamsSlice` (Pillar 2): Presenting teams, Pre-Team discernment, Workshopper studio, Deeper registry, rookie tracker
 *  - `communitySlice` (Pillar 3): RA 10173-masked directory, Love Circles, bridging funnel, pastoral care, Sustain efforts
 *  - `structureSlice` (Pillar 4 & ZET): Financial Pulse, Manual Transaction Logger, Receipt Vault, Retention purge, governance
 *
 * Cloud Firestore (`iconic-summit-9dtd0`) + React Query serve as the Single Source of Truth.
 */
export const useCommunioStore = create<CommunioState>()(
  persist(
    (set, get, api) => ({
      ...createAuthSlice(set, get, api),
      ...createWeekendSlice(set, get, api),
      ...createTeamsSlice(set, get, api),
      ...createCommunitySlice(set, get, api),
      ...createStructureSlice(set, get, api),
      ...createModalSlice(set, get, api),
    }),
    {
      name: 'wwme-ph-portal-v2',
      version: 3,
      storage: createJSONStorage(() => safePortalStorage),
      migrate: (persistedState, version) => {
        const persisted = (persistedState as Partial<CommunioState> | undefined) ?? {};
        if (version < 3) {
          // Clear any auth state saved during the testing-bypass phase so mandatory login applies
          return {
            ...persisted,
            isAuthenticated: false,
            authEmail: '',
            authenticatedRole: 'encountered_member',
            activeRole: 'encountered_member',
            claimedProfileId: null,
            testingRolePresetId: 'zet_couple',
            testingProfileOverride: null,
          };
        }
        return persisted;
      },
      partialize: (state) => {
        // Never persist client-side auth flags or role elevations in localStorage;
        // real sessions are restored on reload strictly from Firebase Auth or the
        // server-signed HttpOnly session cookie (/api/auth/session).
        const transientAuthKeys = new Set([
          'activeModal',
          'isAuthenticated',
          'authEmail',
          'authenticatedRole',
          'activeRole',
          'claimedProfileId',
          'testingRolePresetId',
          'testingProfileOverride',
        ]);

        // When signed into Firebase Auth (Single Source of Truth), strip confidential
        // financial, safeguarding, and private PII records from browser localStorage (RA 10173).
        const hasLiveFirebaseUser = Boolean(firebaseAuth.currentUser?.emailVerified);
        if (!hasLiveFirebaseUser) {
          const safeLocal: Record<string, unknown> = {};
          for (const [k, v] of Object.entries(state)) {
            if (typeof v === 'function') continue;
            if (transientAuthKeys.has(k)) continue;
            safeLocal[k] = v;
          }
          return safeLocal as unknown as CommunioState;
        }

        const safeState: Record<string, unknown> = {};
        const excludedInCloud = new Set([
          ...transientAuthKeys,
          'registeredAccounts',
          'ledgerEntries',
          'monthlyReconciliations',
          'financeTalk12Offerings',
          'financeCheckbook',
          'ticketCampaigns',
          'ticketAssignments',
          'weekendFinancialReports',
          'weekendAdminReports',
          'safeguardingIncidents',
          'safeguardingAudits',
          'pastoralCareAlerts',
          'pastoralCareNotes',
          'weekendPreTeamDiscernments',
          'auditLogs',
          'boardInvitations',
          'pillarInvitations',
          'boardAccountClaims',
          'pillarSubmissions',
          'candidateReferrals',
          'candidates',
          'portalNotifications',
          'prayerCoupleOffers',
          'weekendGifts',
        ]);
        for (const [k, v] of Object.entries(state)) {
          if (typeof v === 'function') continue;
          if (excludedInCloud.has(k)) continue;
          if (k === 'communityProfiles' && Array.isArray(v)) {
            safeState[k] = (v as CommunityProfile[]).map(sanitizeProfileForPublic);
            continue;
          }
          safeState[k] = v;
        }
        return safeState as unknown as CommunioState;
      },
      merge: (persistedState, currentState) => {
        const persisted = (persistedState as Partial<CommunioState> | undefined) ?? {};
        const deletedW = new Set(persisted.deletedWeekendIds ?? []);
        const deletedP = new Set(persisted.deletedProfileIds ?? []);

        const savedWeekends = persisted.weekends ?? [];
        const savedWeekendIds = new Set(savedWeekends.map((w) => w.id));
        const mergedWeekends = [
          ...savedWeekends,
          ...currentState.weekends.filter(
            (w) => !savedWeekendIds.has(w.id) && !deletedW.has(w.id)
          ),
        ];

        const seedProfileById = new Map(
          currentState.communityProfiles.map((p) => [p.id, p])
        );
        const savedProfiles = (persisted.communityProfiles ?? []).map((p) => {
          const seed = seedProfileById.get(p.id);
          if (!seed || !seed.presentingTeamStatus) return p;
          return {
            ...p,
            memberStatus:
              seed.memberStatus === 'presenter' && p.memberStatus === 'encountered'
                ? 'presenter'
                : p.memberStatus,
            presentingTeamStatus: p.presentingTeamStatus ?? seed.presentingTeamStatus,
            qualifiedTalkSets: p.qualifiedTalkSets ?? seed.qualifiedTalkSets,
            writingTalkSet: p.writingTalkSet ?? seed.writingTalkSet,
            ao2019UpdatedSets: p.ao2019UpdatedSets ?? seed.ao2019UpdatedSets,
            ao2019TeamMeetingUpdated:
              p.ao2019TeamMeetingUpdated ?? seed.ao2019TeamMeetingUpdated,
            workshopperStatus: p.workshopperStatus ?? seed.workshopperStatus,
            presentingSetCounts: p.presentingSetCounts ?? seed.presentingSetCounts,
            presentingRemarks: p.presentingRemarks ?? seed.presentingRemarks,
            preTeamStatus: p.preTeamStatus ?? seed.preTeamStatus,
          };
        });
        const savedProfileIds = new Set(savedProfiles.map((p) => p.id));
        const mergedProfiles = [
          ...savedProfiles,
          ...currentState.communityProfiles.filter(
            (p) => !savedProfileIds.has(p.id) && !deletedP.has(p.id)
          ),
        ];

        const savedRosters = persisted.weekendRosters ?? [];
        const savedRosterIds = new Set(savedRosters.map((r) => r.rosterId));
        const mergedRosters = [
          ...savedRosters,
          ...currentState.weekendRosters.filter(
            (r) =>
              !savedRosterIds.has(r.rosterId) &&
              !deletedW.has(r.weekendId) &&
              !deletedP.has(r.participantId)
          ),
        ];

        const canonicalMandateIds = new Set(currentState.ecclesialMandates.map((m) => m.id));
        const retiredFictionalMandateIds = new Set([
          'mand-hist-zet-1995',
          'mand-hist-net-2004',
          'mand-pioneer-net-1979-couple',
          'mand-pioneer-zet-1984-couple',
          'mand-zet-current-priest',
        ]);
        const customMandates = (persisted.ecclesialMandates ?? []).filter(
          (m) => !canonicalMandateIds.has(m.id) && !retiredFictionalMandateIds.has(m.id)
        );
        const mergedMandates = [...currentState.ecclesialMandates, ...customMandates];

        const retiredPlaceholderRookieIds = new Set(['rookie-1', 'rookie-2', 'rookie-3', 'rookie-4']);
        const retiredPlaceholderBridgeIds = new Set(['bridge-1', 'bridge-2']);
        const retiredLegacyFebCandidateIds = new Set([
          'cand-1',
          'cand-2',
          'cand-3',
          'cand-4',
          'cand-5',
          'cand-6',
        ]);

        const savedCandidates = (persisted.candidates ?? []).filter(
          (c) => !retiredLegacyFebCandidateIds.has(c.id)
        );
        const savedCandidateIds = new Set(savedCandidates.map((c) => c.id));
        const mergedCandidates = [
          ...savedCandidates,
          ...currentState.candidates.filter(
            (c) => !savedCandidateIds.has(c.id) && !deletedW.has(c.weekendId)
          ),
        ];

        const savedPrayerMatches = persisted.candidatePrayerMatches ?? [];
        const savedPrayerMatchCandidateIds = new Set(savedPrayerMatches.map((m) => m.candidateId));
        const mergedPrayerMatches = [
          ...savedPrayerMatches,
          ...currentState.candidatePrayerMatches.filter(
            (m) => !savedPrayerMatchCandidateIds.has(m.candidateId) && !deletedW.has(m.weekendId)
          ),
        ];

        const savedFinancialReports = persisted.weekendFinancialReports ?? [];
        const savedFinancialIds = new Set(savedFinancialReports.map((r) => r.id));
        const mergedFinancialReports = [
          ...savedFinancialReports,
          ...currentState.weekendFinancialReports.filter(
            (r) => !savedFinancialIds.has(r.id) && !deletedW.has(r.weekendId)
          ),
        ];

        const savedStagingCockpits = persisted.weekendStagingCockpits ?? [];
        const savedStagingIds = new Set(savedStagingCockpits.map((c) => c.weekendId));
        const mergedStagingCockpits = [
          ...savedStagingCockpits,
          ...currentState.weekendStagingCockpits.filter(
            (c) => !savedStagingIds.has(c.weekendId) && !deletedW.has(c.weekendId)
          ),
        ];

        const resolvedTestingPresetId =
          persisted.testingRolePresetId ?? currentState.testingRolePresetId;
        const canRestoreTestingOverride =
          BYPASS_AUTH_FOR_TESTING ||
          (currentState.isAuthenticated &&
            isZetSuperAdminRole(currentState.authenticatedRole));
        const resolvedTestingProfile = BYPASS_AUTH_FOR_TESTING
          ? persisted.testingProfileOverride ??
            buildTestingProfileForPreset(resolvedTestingPresetId, mergedProfiles)
          : canRestoreTestingOverride
            ? currentState.testingProfileOverride
            : null;

        return {
          ...currentState,
          ...persisted,
          activeModal: null,
          // Always preserve live in-memory auth state rather than trusting persisted storage
          isAuthenticated: BYPASS_AUTH_FOR_TESTING ? true : currentState.isAuthenticated,
          authEmail: BYPASS_AUTH_FOR_TESTING ? currentState.authEmail : currentState.authEmail,
          authenticatedRole: currentState.authenticatedRole,
          activeRole: currentState.activeRole,
          claimedProfileId: currentState.claimedProfileId,
          testingRolePresetId: resolvedTestingPresetId,
          testingProfileOverride: resolvedTestingProfile,
          deletedWeekendIds: Array.from(deletedW),
          deletedProfileIds: Array.from(deletedP),
          weekends: mergedWeekends,
          candidates: mergedCandidates,
          communityProfiles: mergedProfiles,
          weekendRosters: mergedRosters,
          weekendFinancialReports: mergedFinancialReports,
          weekendStagingCockpits: mergedStagingCockpits,
          weekendPreTeamDiscernments:
            persisted.weekendPreTeamDiscernments ?? currentState.weekendPreTeamDiscernments,
          ecclesialMandates: mergedMandates,
          rookieWeekendRecords: (persisted.rookieWeekendRecords ?? []).filter(
            (r) => !retiredPlaceholderRookieIds.has(r.id)
          ),
          candidatePrayerMatches: mergedPrayerMatches,
          postWeekendBridging: (persisted.postWeekendBridging ?? []).filter(
            (b) => !retiredPlaceholderBridgeIds.has(b.id)
          ),
          satelliteUnits:
            persisted.satelliteUnits && persisted.satelliteUnits.length > 0
              ? persisted.satelliteUnits
              : currentState.satelliteUnits,
          pastoralCareAlerts:
            persisted.pastoralCareAlerts ?? currentState.pastoralCareAlerts,
          deeperWeekends: persisted.deeperWeekends ?? currentState.deeperWeekends,
          deeperWeekendParticipants:
            persisted.deeperWeekendParticipants ?? currentState.deeperWeekendParticipants,
          financeAnnualBudget:
            persisted.financeAnnualBudget && persisted.financeAnnualBudget.length > 0
              ? persisted.financeAnnualBudget
              : currentState.financeAnnualBudget,
          financeSpecialFunding:
            persisted.financeSpecialFunding && persisted.financeSpecialFunding.length > 0
              ? persisted.financeSpecialFunding
              : currentState.financeSpecialFunding,
          financeCheckbook: persisted.financeCheckbook ?? currentState.financeCheckbook,
          monthlyReconciliations:
            persisted.monthlyReconciliations && persisted.monthlyReconciliations.length > 0
              ? persisted.monthlyReconciliations
              : currentState.monthlyReconciliations,
          weekendFeeHandoffSummaries:
            persisted.weekendFeeHandoffSummaries ?? currentState.weekendFeeHandoffSummaries,
          financeTalk12Offerings:
            persisted.financeTalk12Offerings && persisted.financeTalk12Offerings.length > 0
              ? persisted.financeTalk12Offerings
              : currentState.financeTalk12Offerings,
          financeComplianceFilings:
            persisted.financeComplianceFilings && persisted.financeComplianceFilings.length > 0
              ? persisted.financeComplianceFilings
              : currentState.financeComplianceFilings,
          financeTransmissionBundle:
            persisted.financeTransmissionBundle && persisted.financeTransmissionBundle.length > 0
              ? persisted.financeTransmissionBundle
              : currentState.financeTransmissionBundle,
        };
      },
    }
  )
);

/** Domain-scoped shallow selector hooks for V2 modular slice consumers */
export function useAuthSlice<T>(selector: (state: AuthSlice) => T): T {
  return useCommunioStore(useShallow(selector as unknown as (state: CommunioState) => T));
}

export function useWeekendSlice<T>(selector: (state: WeekendSlice) => T): T {
  return useCommunioStore(useShallow(selector as unknown as (state: CommunioState) => T));
}

export function useTeamsSlice<T>(selector: (state: TeamsSlice) => T): T {
  return useCommunioStore(useShallow(selector as unknown as (state: CommunioState) => T));
}

export function useCommunitySlice<T>(selector: (state: CommunitySlice) => T): T {
  return useCommunioStore(useShallow(selector as unknown as (state: CommunioState) => T));
}

export function useStructureSlice<T>(selector: (state: StructureSlice) => T): T {
  return useCommunioStore(useShallow(selector as unknown as (state: CommunioState) => T));
}
