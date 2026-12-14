# WWME Philippines Web Portal (Diocese of Parañaque) — V2 Architecture & Handoff Tracker

> **Single Source of Truth:** Firebase Authentication + Cloud Firestore (`iconic-summit-9dtd0` / named DB `ai-studio-wwmedoptestwebpo-1a17df35-d0f9-44f5-aa35-1017a07af89a`)
> **Framework:** Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · TypeScript 5 · Radix UI · Zustand (5 Domain Slices) + `@tanstack/react-query`

---

## (a) Confirmed Firestore Named Database & Collection Map

### Connection Layer (`src/lib/firebase.ts` & `firebase-applet-config.json`)
- **Firebase Project ID:** `iconic-summit-9dtd0` (`NEXT_PUBLIC_FIREBASE_PROJECT_ID`)
- **Named Firestore Database ID:** `ai-studio-wwmedoptestwebpo-1a17df35-d0f9-44f5-aa35-1017a07af89a` (`NEXT_PUBLIC_FIREBASE_FIRESTORE_DATABASE_ID`)
- **Explicit Binding:** Both `initializeFirestore(app, { experimentalAutoDetectLongPolling: true }, FIRESTORE_DATABASE_ID)` (browser) and `getFirestore(app, FIRESTORE_DATABASE_ID)` (SSR/fallback) explicitly pass `FIRESTORE_DATABASE_ID` so V2 never reads/writes `(default)`.
- **Legacy Backend Removal:** Zero Supabase, Upstash Redis, or Vercel KV code, packages, or routes remain.

### Collection & Subcollection Schema Map (V1 ↔ V2 Parity)
All 24 top-level Firestore collections + nested subcollections match V1 (`firestore.rules` & `firebase-blueprint.json`) with zero schema drift:

| Collection / Path | Domain / Pillar | Key V2 Fields & Security Rules |
|---|---|---|
| `/portalUsers/{uid}` | Auth & RBAC | `uid`, `email`, `displayName`, `profileId`, `role`, `status`, `defaultEntryMode`, `dqMode`, `dqJourneyDay` |
| `/communityProfiles/{profileId}` | Pillar 3 / Roster | Public/community-safe fields only (`displayName`, `homeParish`, `batchNumber`, `loveCircleId`, `isClaimed`, `claimedByUid`, `approvalStatus`) |
| `/communityProfiles/{profileId}/private/details` | RA 10173 PII Vault | Isolated phone numbers, emails, `homeAddress`, dietary/medical notes, emergency contacts (owner / ZET / Continuity only) |
| `/communityProfiles/{profileId}/adminMeta/claimInvite` | Secretariat | Admin metadata for 7-day placeholder claims |
| `/profileClaimInvites/{tokenHash}` | Secretariat / `/claim` | 64-char SHA-256 `tokenHash`, 7-day `expiresAt`, atomic `getAfter()` claim redemption (`list: false`) |
| `/publicWeekendApplications/{applicationId}` | `/apply` → Pillar 1 | Public sign-up queue; includes `needsFinancialAssistance`, `consentGiven`, `status`, `source: 'portal_apply'` |
| `/weekends/{weekendId}` | Pillar 1 | `formatMode`, `conductedMode`, venue, dates, presenting team, `sundayTakeReportStatus`, `operationalFinance` |
| `/weekends/{weekendId}/registrations/{regId}` | Pillar 1 | Candidate pipeline; includes `needsFinancialAssistance`, `registrationFeeStatus`, `prayerCoupleProfileId` (financial fields masked for `presenting_team` in [`useWeekendRegistrationsRealtimeQuery`](src/hooks/queries/useFirestoreQueries.ts)) |
| `/weekends/{weekendId}/tasks/{taskId}` | Pillar 1 | Pre-Weekend T-minus tasks |
| `/weekends/{weekendId}/salubongConfirmations/{rsvpId}` | Pillar 1 | Sunday Salubong RSVPs & Prayer Couple cross-checks |
| `/weekendFinancialReports/{reportId}` | Pillar 1 & 4 Finance | Strictly locked to `isZetAdmin()`, `isStructureFinance()`, `isWeekendPillar()` (`isPresentingTeamMember()` **blocked**); supports `proofPurgedSummary` |
| `/treasuryLedger/{entryId}` | Pillar 4 Finance | Strictly `isZetAdmin()` & `isStructureFinance()`; validates `fundraisingApprovalRef` & `proofPurgedSummary` |
| `/preTeamCandidates/{candidateId}` | Pillar 2 | KO1 (`kickOff1Done`), KO2 (`kickOff2Done`), Deeper (`deeperBatchId`), synced to Tier B Portal |
| `/deeperWeekends/{batchId}` | Pillar 2 | National NET Deeper Weekend batches & attendee handoffs |
| `/workshopPairings/{pairingId}` | Pillar 2 | Mentee ↔ Workshopper pairing, `talkSet`, `talkChecklists` |
| `/workshopPairings/{pairingId}/sessions/{sessionId}` | Pillar 2 | Workshopper session logs |
| `/teamFormationEvents/{eventId}` | Pillar 2 | Team meetings, enrichment, Workshoppers' workshops |
| `/loveCircles/{circleId}` | Pillar 3 | Parish Love Circles, LCDJ topic, meeting cadence |
| `/communityEvents/{eventId}` & `/rsvps/{rsvpId}` | Pillar 3 / Scheduler | Diocesan gatherings & RSVPs |
| `/prayerVigilSignups/{signupId}` | Pillar 1 / 3 | 24-hour Prayer Vigil slots |
| `/prayerCoupleOffers/{offerId}` | Sustain Modal | 1:1 Prayer Couple volunteer offers |
| `/weekendLogisticsOffers/{offerId}` | Sustain Modal | Food, rideshare, supplies volunteer offers |
| `/weekendVolunteerSignups/{signupId}` | Sustain Modal | Auxiliary service sign-ups |
| `/weekendGifts/{giftId}` & `/weekendAnonymousGiftSummaries/{summaryId}` | Sustain / ZET | Gift pledges & anonymous gift confirmations |
| `/weekendGraduates/{gradId}` | Pillar 1 → 3 | Post-Weekend Love Circle bridging handoff |
| `/pastoralCareNotes/{noteId}` | Pillar 3 | Pastoral accompaniment & widow/widower continuity |
| `/safeguardingIncidents/{incidentId}` | Pillar 4 Governance | Confidential safeguarding reports (ZET & `pillar_structure_governance` only) |
| `/salubongRsvps/{rsvpId}` | Pillar 1 / 3 | Community Salubong attendance & carpool offers |
| `/portalModuleStates/{moduleId}` & `/structurePortfolios/{portfolio}` | Shared Modules | Cross-pillar module state & Pillar 4 Secretariat/Finance/Governance summaries |

---

## (b) Google Sheets Tab & Environment Variable Map

### Spreadsheet IDs & Tabs (`src/lib/google-sheets-server.ts`)
| Spreadsheet | ID | Tabs & Purpose | `valueInputOption` & Sanitization |
|---|---|---|---|
| **WWME DOP Master Directory** (Active Target) | `1tC1xQafdNBzkeD7PRVjUK5OjXYob3QVsbBBuv4rfCM8` | `Form responses 1` (22-col `/apply` & `AttendeeRegistrationModal` upsert), `Couples Directory`, `Priests & Religious`, `Weekends`, `Weekend_Rosters`, `Couple_Registrations`, `Clergy_Registrations`, `Audit_Logs` | `USER_ENTERED` on `Form responses 1`, `Couple_Registrations`, `Clergy_Registrations` with [`sanitizeUserEnteredCellValue`](src/lib/google-sheets-server.ts) blocking leading `=`, `+`, `-`, `@` formula injection and preserving `09xx` leading zeros; `PUT B{row}:V{row}` in-place upsert on modal edits via [`syncRegistrationModalToSheet`](src/lib/sheets-client-sync.ts) |
| **Legacy 2026–2028 Responses Sheet** (Retired) | `1s5fwHXHgq70BkTBZxhXl1HvYj-Wfiik6Bot4LRtwZbM` | No longer written to (consolidated into Master Directory `Form responses 1` to match native Google Forms rows) | N/A |

### Environment Variables (`.env.example`)
- **Firebase Client (Public):** `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_FIRESTORE_DATABASE_ID`, `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_APP_ID`
- **Google Sheets v4 One-Way Export Bridge:** `GOOGLE_SHEETS_SPREADSHEET_ID`, `GOOGLE_FORMS_REGISTRATIONS_SPREADSHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` (supports `GOOGLE_PRIVATE_KEY` fallback)
- **Email & Auth Security:** `RESEND_API_KEY`, `PILLAR_INVITE_FROM_EMAIL`, `BOARD_INVITE_FROM_EMAIL`, `MASTER_ZET_EMAIL`, `MASTER_ZET_INITIAL_PASSWORD`, `PORTAL_SESSION_SECRET`, `PILLAR_INVITE_SECRET`

### Google Sheets API Routes Security
- `/api/sheets/health` — Strictly gated behind ZET (`zet_couple`, `zet_priest`) and Pillar 1 (`pillar_weekend`, `weekend_admin`) authentication + `Cache-Control: no-store`.
- `/api/sheets/registrations`, `/api/sheets/roster`, `/api/sheets/weekends` — Same-origin + authenticated session / Firebase ID token verification.

---

## (c) V1-to-V2 Parity Checklist (44 Pages + 23 API Routes)

### Completed V2 Architecture & Core Foundations
- [x] **Firebase SSOT & Legacy Purge:** Removed all Supabase, Upstash Redis, and Vercel KV packages/files (`0` lingering hits).
- [x] **Modular Zustand Domain Slices + React Query:** Split `useCommunioStore` into `authSlice`, `weekendSlice`, `teamsSlice`, `communitySlice`, `structureSlice` (`284/284` keys preserved) + `useFirestoreQueries.ts`.
- [x] **4-Mode `ScreenAdaptationProvider` & `AppShell`:** Detects `phone`, `tablet-portrait`, `tablet-landscape`, `desktop`; `min-h-svh` globally (`0` `dvh` occurrences); `>= 44x44px` tap targets; `A / A+ / A++` text scaling.
- [x] **React 19 `set-state-in-effect` Elimination:** Refactored modal/drawer form initializers (`key`-reset inner forms) & hydration (`useSyncExternalStore`).
- [x] **Hardened `firestore.rules` & `security_spec.md`:** Covers `needsFinancialAssistance`, `fundraisingApprovalRef`, `proofPurgedSummary`, and locks `weekendFinancialReports` away from `isPresentingTeamMember()`.

### Completed Routes & Operational Modules (100% V1 Page Parity)
- [x] **Onboarding & 3-Way Welcome:** `/`, `/welcome`, `/apply` (with `needsFinancialAssistance`), `/register`, `/login`, `/claim`, `/setup-profile`, `/choose-view`, `/dialogue` (Sacred Space, 5 dialects, 3 modes, 10-min timer).
- [x] **Unified 3-Tier Member Portal:** `/member-portal` & `/team-portal` (`UnifiedMemberPortalView` + `MemberEncouragementWidget`, Tier A Participating Couples synced from Pillar 1 with zero financial exposure, Tier B KO1/KO2/Deeper + Workshopper synced from Pillar 2, Tier C Love Circle).
- [x] **Pillar 1 (The Weekend — Unified `/weekends/[id]/*`):** `/weekends`, `/weekends/new`, `/weekends/[id]` (including Past Weekends Archive via `PastWeekendsDirectory`), `/weekends/[id]/pre-weekend`, `/weekends/[id]/nametags`, `/weekends/[id]/prayer-vigil`, `/weekends/[id]/salubong`, `/weekends/[id]/staging`, `/weekend-scheduler`, `/weekend-admin-report`, plus `redirect()` shims on `/weekend`, `/weekend/new`, `/weekend/[id]/staging`, and Pillar 1 Fee Handoff to Finance (`computeWeekendFeeHandoffSummary`).
- [x] **Pillar 2 (Teams):** `/teams`, `/teams/pre-teams`, `/teams/deeper`.
- [x] **Pillar 3 (Community):** `/community`, `/roster` (includes 7-day Claim Links via `ClaimInviteModal`), `/scheduler`.
- [x] **Pillar 4 (Structure, Finance, Secretariat & Governance):** `/structure` (`pillar_structure_secretariat`: Board agendas/minutes, Semiannual NET reports; `pillar_structure_governance`: Safeguarding vault, Satellite Units, RA 10173 audits; `pillar_structure_finance`: Financial Pulse, Manual Transaction Logger, Receipt Vault, Monthly Reconciliation, `fundraisingApprovalRef`, `proofPurgedSummary`), `/structure/finance/weekends`.
- [x] **Governance & Audit:** `/audit-log` (SHA-256 hash-chained append-only audit log), `/zet`, `/zet/board`, `/zet-approvals`, `/leadership/hall-of-servants`.
- [x] **Member & Pillar Utilities:** `/my-profile` (RA 10173 erasure & default view preference via `SignInExperienceCard`), `/photos`, `/notifications`, `/library`, `/pillar-workspace`, `/invitations/board/[token]`, `/invite/pillar`.

### Remaining Follow-Ups / Environment Verification
- [ ] Run local `npx tsc --noEmit && npm run lint` in an environment with `node_modules` installed (verified remotely on Vercel build `af69f50`, which succeeded).
- [ ] Grant **Antigravity for GitHub** app access to `jonathanscatalla-creator/wwme-dop-web-portal-v2A` if pushing V2 directly to that replacement repository.

---

## (d) Handoff Protocol (Antigravity ↔ Google AI Studio)

To keep context synchronized seamlessly between **Antigravity** and **Google AI Studio** after every commit:
1. **Update Section (c)** whenever a route, Firestore collection, or Pillar module is added, moved, or retired.
2. **Update Section (a)/(b)** if any new Firestore field key (`firestore.rules` + `firebase-blueprint.json`), Google Sheet tab, or `.env.example` variable is introduced.
3. **Commit `ARCHITECTURE_V2.md` alongside code changes** in the same commit so both tools always read the exact current state at repo root.
4. **Never remove the `<!-- BEGIN:nextjs-agent-rules -->` block** in `AGENTS.md`.
