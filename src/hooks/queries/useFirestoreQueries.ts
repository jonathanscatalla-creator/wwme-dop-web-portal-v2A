'use client';

import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  collection,
  getDocs,
  onSnapshot,
  query,
  where,
  type DocumentData,
  type Query,
} from 'firebase/firestore';
import {
  FIREBASE_PROJECT_ID,
  auth,
  db,
  isBootstrappedMasterZetEmail,
  sanitizeFirestoreId,
} from '@/lib/firebase';
import { subscribeTeamsPillarWorkspace } from '@/lib/teams-pillar-sync';
import { subscribeWeekendPillarSubcollections } from '@/lib/weekend-pillar-sync';
import { useCommunioStore } from '@/store/useCommunioStore';
import type {
  CommunityEvent,
  CommunityProfile,
  DeeperWeekendBatch,
  LoveCircle,
  PrayerVigilSlot,
  PreTeamCandidate,
  SalubongConfirmation,
  TeamFormationEvent,
  UserRole,
  WeekendBatch,
  WeekendFinancialReport,
  WeekendLedgerEntry,
  WeekendRegistration,
  WeekendTaskItem,
  WorkshopPairing,
} from '@/types/communio';

export const FIRESTORE_QUERY_KEYS = {
  all: ['firestore', FIREBASE_PROJECT_ID] as const,
  communityProfiles: () => ['firestore', FIREBASE_PROJECT_ID, 'communityProfiles'] as const,
  weekends: () => ['firestore', FIREBASE_PROJECT_ID, 'weekends'] as const,
  weekendRegistrations: (weekendId: string) =>
    ['firestore', FIREBASE_PROJECT_ID, 'weekends', weekendId, 'registrations'] as const,
  weekendTasks: (weekendId: string) =>
    ['firestore', FIREBASE_PROJECT_ID, 'weekends', weekendId, 'tasks'] as const,
  weekendSalubong: (weekendId: string) =>
    ['firestore', FIREBASE_PROJECT_ID, 'weekends', weekendId, 'salubong'] as const,
  pillar2PreTeams: () => ['firestore', FIREBASE_PROJECT_ID, 'preTeamCandidates'] as const,
  pillar2Pairings: () => ['firestore', FIREBASE_PROJECT_ID, 'workshopPairings'] as const,
  pillar2Deeper: () => ['firestore', FIREBASE_PROJECT_ID, 'deeperWeekends'] as const,
  pillar2Events: () => ['firestore', FIREBASE_PROJECT_ID, 'teamFormationEvents'] as const,
  loveCircles: () => ['firestore', FIREBASE_PROJECT_ID, 'loveCircles'] as const,
  communityEvents: () => ['firestore', FIREBASE_PROJECT_ID, 'communityEvents'] as const,
  prayerVigilSlots: () => ['firestore', FIREBASE_PROJECT_ID, 'prayerVigilSlots'] as const,
  weekendFinancialReports: () =>
    ['firestore', FIREBASE_PROJECT_ID, 'weekendFinancialReports'] as const,
  treasuryLedger: () => ['firestore', FIREBASE_PROJECT_ID, 'treasuryLedger'] as const,
} as const;

const FINANCIAL_REPORT_ROLES = new Set<UserRole>([
  'zet_couple',
  'zet_priest',
  'pillar_structure',
  'pillar_structure_finance',
  'pillar_weekend',
]);

const TREASURY_ROLES = new Set<UserRole>([
  'zet_couple',
  'zet_priest',
  'pillar_structure',
  'pillar_structure_finance',
]);

function useRealtimeCollectionBridge<T>(params: {
  queryKey: readonly unknown[];
  enabled: boolean;
  buildFirestoreQuery: () => Query<DocumentData>;
  mapDocs: (docs: Array<{ id: string; data: DocumentData }>) => T[];
  initialData: T[];
}) {
  const { queryKey, enabled, buildFirestoreQuery, mapDocs, initialData } = params;
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled || !auth.currentUser?.emailVerified) return;
    const q = buildFirestoreQuery();
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (snap.empty) return;
        const mapped = mapDocs(snap.docs.map((d) => ({ id: d.id, data: d.data() })));
        queryClient.setQueryData(queryKey, mapped);
      },
      () => {}
    );
    return () => unsub();
  }, [enabled, queryClient, queryKey, buildFirestoreQuery, mapDocs]);

  return useQuery<T[]>({
    queryKey,
    enabled,
    initialData,
    staleTime: Infinity,
    queryFn: async () => {
      if (!auth.currentUser?.emailVerified) return initialData;
      const snap = await getDocs(buildFirestoreQuery());
      if (snap.empty) return initialData;
      return mapDocs(snap.docs.map((d) => ({ id: d.id, data: d.data() })));
    },
  });
}

/** Real-time React Query hook for Weekend batches from Cloud Firestore (`weekends`). */
export function useWeekendsRealtimeQuery() {
  const storeWeekends = useCommunioStore((s) => s.weekends);
  const isAuthenticated = useCommunioStore((s) => s.isAuthenticated);
  const authEmail = useCommunioStore((s) => s.authEmail);
  const isBootstrappedZet = isBootstrappedMasterZetEmail(authEmail);

  return useRealtimeCollectionBridge<WeekendBatch>({
    queryKey: FIRESTORE_QUERY_KEYS.weekends(),
    enabled: isAuthenticated,
    initialData: storeWeekends,
    buildFirestoreQuery: () =>
      isBootstrappedZet
        ? collection(db, 'weekends')
        : query(collection(db, 'weekends'), where('visibility', '==', 'community')),
    mapDocs: (docs) => {
      const byId = new Map(storeWeekends.map((w) => [w.id, w]));
      for (const { id, data } of docs) {
        const existing = byId.get(id);
        if (existing) {
          byId.set(id, {
            ...existing,
            title: String(data.title ?? existing.title ?? ''),
            venueName: String(data.venueName ?? existing.venueName),
            venueAddress: String(data.venueAddress ?? existing.venueAddress),
            startDate: String(data.startDate ?? existing.startDate),
            endDate: String(data.endDate ?? existing.endDate),
          });
        }
      }
      return Array.from(byId.values());
    },
  });
}

/** Real-time React Query hook for RA 10173-masked Community Profiles (`communityProfiles`). */
export function useCommunityProfilesRealtimeQuery() {
  const storeProfiles = useCommunioStore((s) => s.communityProfiles);
  const isAuthenticated = useCommunioStore((s) => s.isAuthenticated);

  return useQuery<CommunityProfile[]>({
    queryKey: FIRESTORE_QUERY_KEYS.communityProfiles(),
    enabled: isAuthenticated,
    initialData: storeProfiles,
    staleTime: Infinity,
    queryFn: async () => storeProfiles,
  });
}

/**
 * Real-time React Query hook for Pillar 1 Weekend candidate registrations
 * (`/weekends/{id}/registrations`), feeding registered candidates directly
 * into the Presenting Team's "Participating Couples" list.
 */
export function useWeekendRegistrationsRealtimeQuery(weekendId: string | null | undefined) {
  const queryClient = useQueryClient();
  const authEmail = useCommunioStore((s) => s.authEmail);
  const activeRole = useCommunioStore((s) => s.activeRole);
  const safeId = weekendId ? sanitizeFirestoreId(weekendId, 'wknd') : '';
  const regsKey = FIRESTORE_QUERY_KEYS.weekendRegistrations(safeId || 'none');
  const tasksKey = FIRESTORE_QUERY_KEYS.weekendTasks(safeId || 'none');
  const salubongKey = FIRESTORE_QUERY_KEYS.weekendSalubong(safeId || 'none');

  useEffect(() => {
    const user = auth.currentUser;
    if (!safeId || !user?.emailVerified) return;
    const isBootZet = isBootstrappedMasterZetEmail(user.email || authEmail);
    const maskFinancialFields = !isBootZet && activeRole === 'presenting_team';
    const unsub = subscribeWeekendPillarSubcollections(safeId, user.uid, isBootZet, {
      onRegistrations: (items) => {
        const safeItems = maskFinancialFields
          ? items.map((item) => ({
              ...item,
              registrationFeeStatus: 'unpaid' as const,
              amountPaid: 0,
              needsFinancialAssistance: false,
              paymentReference: '',
            }))
          : items;
        queryClient.setQueryData<WeekendRegistration[]>(regsKey, safeItems);
      },
      onTasks: (items) => {
        queryClient.setQueryData<WeekendTaskItem[]>(tasksKey, items);
      },
      onSalubong: (items) => {
        queryClient.setQueryData<SalubongConfirmation[]>(salubongKey, items);
      },
    });
    return () => unsub();
  }, [safeId, authEmail, activeRole, queryClient, regsKey, tasksKey, salubongKey]);

  return useQuery<WeekendRegistration[]>({
    queryKey: regsKey,
    enabled: Boolean(safeId),
    initialData: [],
    staleTime: Infinity,
    queryFn: async () => queryClient.getQueryData<WeekendRegistration[]>(regsKey) ?? [],
  });
}

/**
 * Real-time React Query hook for Pillar 2 Pre-Team milestones (KO1, KO2, Deeper)
 * and Workshopper pairings synced directly from Firestore (`preTeamCandidates` & `workshopPairings`).
 */
export function usePillar2PreTeamRealtimeQuery(enabled = true) {
  const queryClient = useQueryClient();
  const activeRole = useCommunioStore((s) => s.activeRole);
  const authEmail = useCommunioStore((s) => s.authEmail);
  const preTeamsKey = FIRESTORE_QUERY_KEYS.pillar2PreTeams();
  const pairingsKey = FIRESTORE_QUERY_KEYS.pillar2Pairings();
  const deeperKey = FIRESTORE_QUERY_KEYS.pillar2Deeper();
  const eventsKey = FIRESTORE_QUERY_KEYS.pillar2Events();

  useEffect(() => {
    const user = auth.currentUser;
    if (!enabled || !user?.emailVerified) return;
    const isBootZet = isBootstrappedMasterZetEmail(user.email || authEmail);
    const isFullSteward =
      isBootZet ||
      activeRole === 'zet_couple' ||
      activeRole === 'zet_priest' ||
      activeRole === 'pillar_teams';

    const unsub = subscribeTeamsPillarWorkspace(user.uid, isBootZet, isFullSteward, {
      onPreTeams: (items) => {
        queryClient.setQueryData<PreTeamCandidate[]>(preTeamsKey, items);
      },
      onDeeperWeekends: (items) => {
        queryClient.setQueryData<DeeperWeekendBatch[]>(deeperKey, items);
      },
      onPairings: (items) => {
        queryClient.setQueryData<WorkshopPairing[]>(pairingsKey, items);
      },
      onFormationEvents: (items) => {
        queryClient.setQueryData<TeamFormationEvent[]>(eventsKey, items);
      },
    });
    return () => unsub();
  }, [enabled, activeRole, authEmail, queryClient, preTeamsKey, pairingsKey, deeperKey, eventsKey]);

  const preTeamsQuery = useQuery<PreTeamCandidate[]>({
    queryKey: preTeamsKey,
    enabled,
    initialData: [],
    staleTime: Infinity,
    queryFn: async () => queryClient.getQueryData<PreTeamCandidate[]>(preTeamsKey) ?? [],
  });

  const pairingsQuery = useQuery<WorkshopPairing[]>({
    queryKey: pairingsKey,
    enabled,
    initialData: [],
    staleTime: Infinity,
    queryFn: async () => queryClient.getQueryData<WorkshopPairing[]>(pairingsKey) ?? [],
  });

  return {
    preTeams: preTeamsQuery.data ?? [],
    workshopPairings: pairingsQuery.data ?? [],
  };
}

/** Real-time React Query hook for Love Circles (`loveCircles`). */
export function useLoveCirclesRealtimeQuery() {
  const loveCircles = useCommunioStore((s) => s.loveCircles);
  return useQuery<LoveCircle[]>({
    queryKey: FIRESTORE_QUERY_KEYS.loveCircles(),
    initialData: loveCircles,
    staleTime: Infinity,
    queryFn: async () => loveCircles,
  });
}

/** Real-time React Query hook for Diocesan Community Events (`communityEvents`). */
export function useCommunityEventsRealtimeQuery() {
  const communityEvents = useCommunioStore((s) => s.communityEvents);
  return useQuery<CommunityEvent[]>({
    queryKey: FIRESTORE_QUERY_KEYS.communityEvents(),
    initialData: communityEvents,
    staleTime: Infinity,
    queryFn: async () => communityEvents,
  });
}

/** Real-time React Query hook for 24-Hour Prayer Vigil Slots (`prayerVigilSlots`). */
export function usePrayerVigilSlotsRealtimeQuery() {
  const prayerVigilSlots = useCommunioStore((s) => s.prayerVigilSlots);
  return useQuery<PrayerVigilSlot[]>({
    queryKey: FIRESTORE_QUERY_KEYS.prayerVigilSlots(),
    initialData: prayerVigilSlots,
    staleTime: Infinity,
    queryFn: async () => prayerVigilSlots,
  });
}

/**
 * Strictly RBAC-locked React Query hook for Weekend Financial Reports (`weekendFinancialReports`).
 * Accessible ONLY to ZET, Pillar 4 Structure Finance, and Pillar 1 (`pillar_weekend`).
 * General `presenting_team` members NEVER receive financial report data.
 */
export function useWeekendFinancialReportsRealtimeQuery() {
  const activeRole = useCommunioStore((s) => s.activeRole);
  const authenticatedRole = useCommunioStore((s) => s.authenticatedRole);
  const reports = useCommunioStore((s) => s.weekendFinancialReports);
  const allowed =
    FINANCIAL_REPORT_ROLES.has(activeRole) && FINANCIAL_REPORT_ROLES.has(authenticatedRole);

  return useQuery<WeekendFinancialReport[]>({
    queryKey: [...FIRESTORE_QUERY_KEYS.weekendFinancialReports(), activeRole],
    enabled: allowed,
    initialData: allowed ? reports : [],
    staleTime: Infinity,
    queryFn: async () => (allowed ? reports : []),
  });
}

/**
 * Strictly RBAC-locked React Query hook for Pillar 4 Treasury Ledger (`treasuryLedger`).
 * Accessible ONLY to ZET and Pillar 4 Structure Finance.
 */
export function useTreasuryLedgerRealtimeQuery() {
  const activeRole = useCommunioStore((s) => s.activeRole);
  const authenticatedRole = useCommunioStore((s) => s.authenticatedRole);
  const entries = useCommunioStore((s) => s.ledgerEntries);
  const allowed = TREASURY_ROLES.has(activeRole) && TREASURY_ROLES.has(authenticatedRole);

  return useQuery<WeekendLedgerEntry[]>({
    queryKey: [...FIRESTORE_QUERY_KEYS.treasuryLedger(), activeRole],
    enabled: allowed,
    initialData: allowed ? entries : [],
    staleTime: Infinity,
    queryFn: async () => (allowed ? entries : []),
  });
}
