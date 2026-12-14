# WWME Philippines Web Portal V2 (Diocese of Parañaque) — Architecture & V1-to-V2 Parity Audit

> **Audit Scope:** Read-only V1-to-V2 parity, data wiring, security hardening, and UI/testing-phase audit of the imported `wwme-dop-web-portal-v2` Next.js 16 codebase (AI Studio / Antigravity handoff reference).
> **Build & Static Checks:** `npx tsc --noEmit` (**0 errors**) · `next build` (**Pass**) · `eslint src/{app,components,hooks}` (**0 errors**, **0 `react-hooks/set-state-in-effect`**, 48 warnings).

---

## 1. Firestore Named Database & Collection Map

### 1.1 Confirmed Firebase / Firestore Target
- **Firebase Project ID:** `iconic-summit-9dtd0` (`firebase-applet-config.json` & `src/lib/firebase.ts`)
- **Named Firestore Database ID:** `ai-studio-wwmedoptestwebpo-1a17df35-d0f9-44f5-aa35-1017a07af89a`
  - Server initialization: `getFirestore(app, FIRESTORE_DATABASE_ID)`
  - Browser initialization: `initializeFirestore(app, { experimentalAutoDetectLongPolling: true }, FIRESTORE_DATABASE_ID)`
  - Never falls back to `(default)`.
- **Legacy Backend Removal:** Confirmed **zero** references to Supabase, Upstash Redis, or Vercel KV across `src/`, `package.json`, `next.config.ts`, and `.env.example`.

### 1.2 Firestore Collections & Subcollections (`firestore.rules` + `src/`)

| Collection / Path | V1 Parity Status | Notes |
|---|---|---|
| `/portalUsers/{uid}` | **Match** | User auth profile, role, `defaultEntryMode`, active flags |
| `/publicWeekendApplications/{applicationId}` | **Match** | Public `/apply` weekend registration intake |
| `/weekendFinancialReports/{reportId}` | **Match** | Strictly locked to `isZetAdmin()`, `isStructureFinance()`, `isWeekendPillar()` (`pillar_weekend`). Excludes general `isPresentingTeamMember()`. Allows `proofPurgedSummary` (≤ 240 chars). |
| `/preTeamCandidates/{candidateId}` | **Match** | Pillar 2 pre-team discernment & formation pipeline |
| `/workshopPairings/{pairingId}` (+ `/sessions/{sessionId}`) | **Match** | Pillar 2 talk-writing workshopper pairings & sessions |
| `/weekends/{weekendId}/registrations/{regId}` | **Schema Drift ⚠️** | **V1 expected top-level `weekendRegistrations`.** V2 stores registrations as a subcollection under `/weekends/{weekendId}/registrations/{regId}` (`weekendRegistrations` only appears as a React Query key in `useFirestoreQueries.ts`). Allows `needsFinancialAssistance` (bool). |
| `/weekends/{weekendId}` (+ `/tasks`, `/salubongConfirmations`) | **Active V2** | Core Weekend batches, operational tasks, and Salubong confirmations |
| `/communityProfiles/{profileId}` (+ `/private/{docId}`, `/adminMeta/{metaId}`) | **Active V2** | Master directory profiles, private PII split, 7-day claim metadata |
| `/profileClaimInvites/{inviteId}` | **Active V2** | Single-use 7-day profile claim tokens |
| `/treasuryLedger/{entryId}` | **Active V2** | Strictly locked to `isZetAdmin()` & `isStructureFinance()`. Allows `fundraisingApprovalRef` (≤ 160 chars) and `proofPurgedSummary` (≤ 240 chars). |
| `/safeguardingIncidents/{incidentId}` | **Active V2** | Pillar 4 Governance & ZET confidential vault |
| `/loveCircles/{circleId}` | **Active V2** | Pillar 3 Love Circles & LCDJ |
| `/communityEvents/{eventId}` (+ `/rsvps/{rsvpId}`) | **Active V2** | Pillar 3 diocesan & community gatherings |
| `/prayerVigilSignups/{slotId}` | **Active V2** | 24-hour Prayer Vigil slots |
| `/prayerCoupleOffers/{offerId}` | **Active V2** | Prayer couple sign-ups |
| `/salubongRsvps/{rsvpId}` | **Active V2** | Grand Salubong RSVPs |
| `/weekendLogisticsOffers/{offerId}` | **Active V2** | Clear the Way logistics offers |
| `/weekendGifts/{giftId}` & `/weekendAnonymousGiftSummaries/{summaryId}` | **Active V2** | Pass On the Light gifts & anonymous totals |
| `/portalModules/{moduleId}` | **Active V2** | Library / portal module records |
| `/deeperWeekends/{batchId}` | **Active V2** | Deeper Weekend cohorts |
| `/teamFormationEvents/{eventId}` | **Active V2** | Pillar 2 Kick-Off & formation events |
| `/weekendGraduates/{gradId}` | **Active V2** | Newly encountered graduates & bridging |
| `/weekendVolunteerSignups/{signupId}` | **Active V2** | Volunteer roster sign-ups |
| `/pastoralCareNotes/{noteId}` | **Active V2** | Pastoral care notes |
| `/structureSummary/{portfolio}` | **Active V2** | Pillar 4 isolated portfolio summaries |

---

## 2. Google Sheets Integration, Tabs & Environment Variables

### 2.1 Spreadsheets & Tabs (`src/lib/google-sheets-server.ts`)
- **Active Master Directory Sheet:** `1tC1xQafdNBzkeD7PRVjUK5OjXYob3QVsbBBuv4rfCM8` (`DEFAULT_SPREADSHEET_ID`)
  - Defined tabs: `Form responses 1` (A:V), `Couple_Registrations` (A:AF), `Clergy_Registrations` (A:V), `Weekends` (A:L), `Weekend_Rosters` (A:G), `Audit_Logs` (A:K), `Weekend_Venues` (A:H), plus read tabs `Couples Directory` and `Priests & Religious`.
- **Deprecated Legacy Registration Responses Sheet (Divergence ⚠️):**
  - `1s5fwHXHgq70BkTBZxhXl1HvYj-Wfiik6Bot4LRtwZbM` (`Form Responses 2`) is **not written to** in V2 (`google-sheets-server.ts` lines 11–15 redirect `DEFAULT_FORMS_REGISTRATIONS_SPREADSHEET_ID` to the Master Directory `Form responses 1` unless overridden via `GOOGLE_PORTAL_SIGNUPS_SPREADSHEET_ID`).
  - `POST /api/sheets/registrations` currently writes exclusively to `Form responses 1` and does **not** invoke `appendCoupleRegistrationToSheet` or `appendClergyRegistrationToSheet` (though both helpers remain in `google-sheets-server.ts`).

### 2.2 Sheets Security Hardening Audit
- **Private Key Fallback:** ✅ `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` falls back to `GOOGLE_PRIVATE_KEY`, then `GOOGLE_SERVICE_ACCOUNT_JSON`. (Minor: error strings still mention "Vercel".)
- **Formula Injection Sanitization (`valueInputOption=USER_ENTERED`):** ⚠️ **Partial**
  - `appendPortalRegistrationsToFormsSheet` sanitizes cols 1..21 for `/^[=+\-@]/` (and `^0\d{6,}` phone preservation) on `trimmed` strings, **but**:
    1. Skips column 0 (`colIndex === 0`) even though `formsRowValues[0]` is client-supplied in the `POST` body.
    2. Does not explicitly prefix leading `\t` or `\r` when not followed by `=,+,-,@`.
    3. `appendCoupleRegistrationToSheet` and `appendClergyRegistrationToSheet` pass raw `rowValues` with `USER_ENTERED` and **zero** formula-injection sanitization.
- **`/api/sheets/health` & `/api/sheets/registrations` Auth Gate:** ⚠️ **Partial (Firebase Role-Check Gap)**
  - Both routes require either a portal `session` cookie or a verified Firebase ID token (`x-firebase-id-token`).
  - Portal cookie sessions enforce `SHEETS_HEALTH_ROLES` / `FORMS_SYNC_ROLES` (`zet_couple`, `zet_priest`, `pillar_weekend`, `weekend_admin`), **but** callers authenticating via `verifyFirebaseIdTokenFromRequest` bypass the role allowlist because `verifyFirebaseIdTokenFromRequest` only verifies email verification (`uid` + `email`), not Firestore role.

### 2.3 Required & Optional Environment Variables (`.env.example`)
- **Firebase Client Overrides (default to `firebase-applet-config.json`):**
  - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
  - `NEXT_PUBLIC_FIREBASE_FIRESTORE_DATABASE_ID`
- **Google Sheets / Drive Bridge:**
  - `GOOGLE_SERVICE_ACCOUNT_EMAIL`
  - `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` *(fallback: `GOOGLE_PRIVATE_KEY`, `GOOGLE_SERVICE_ACCOUNT_JSON`)*
  - `GOOGLE_SHEETS_SPREADSHEET_ID` *(defaults to `1tC1xQafdNBzkeD7PRVjUK5OjXYob3QVsbBBuv4rfCM8`)*
  - `GOOGLE_PORTAL_SIGNUPS_SPREADSHEET_ID` *(optional override if targeting `1s5fwHXHgq70BkTBZxhXl1HvYj-Wfiik6Bot4LRtwZbM`)*
  - `GOOGLE_DRIVE_ROOT_FOLDER_ID` *(Pillar 4 Receipt Vault fallback)*
- **App URL & Signing Secrets:**
  - `NEXT_PUBLIC_APP_URL`
  - `PORTAL_SESSION_SECRET`
  - `PILLAR_INVITE_SECRET`
- **Outbound Email (Resend):**
  - `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `BOARD_INVITE_FROM_EMAIL`, `PILLAR_INVITE_FROM_EMAIL`
- **Optional Bootstrap / Notifications:**
  - `MASTER_ZET_EMAIL`, `MASTER_ZET_INITIAL_PASSWORD`, `MESSENGER_PAGE_ACCESS_TOKEN`, `MESSENGER_WEBHOOK_URL`
- **Testing-Phase Auth Bypass Flag:**
  - `NEXT_PUBLIC_BYPASS_AUTH_FOR_TESTING` *(defaults to `true` when omitted during testing in `src/lib/testing-auth.ts`; set explicitly to `false` before production launch to re-enable mandatory Firebase Auth login redirects)*

---

## 3. V1-to-V2 Parity & Readiness Checklist

### 3.1 Firestore & Data Layer
- [x] Named Firestore DB `ai-studio-wwmedoptestwebpo-1a17df35-d0f9-44f5-aa35-1017a07af89a` explicitly targeted in `src/lib/firebase.ts`
- [x] Zero Supabase, Upstash Redis, or Vercel KV references
- [x] `portalUsers`, `publicWeekendApplications`, `weekendFinancialReports`, `preTeamCandidates`, `workshopPairings` collections aligned
- [ ] Reconcile V1 top-level `weekendRegistrations` vs. V2 subcollection `/weekends/{weekendId}/registrations/{regId}` (migrate or bridge live V1 docs)
- [x] `firestore.rules` allows `needsFinancialAssistance`, `fundraisingApprovalRef`, and `proofPurgedSummary`
- [x] `firestore.rules` strictly locks `weekendFinancialReports` to `isZetAdmin()`, `isStructureFinance()`, and `pillar_weekend` (excludes general `isPresentingTeamMember()`)

### 3.2 Google Sheets & API Hardening
- [x] Master Directory (`1tC1xQafdNBzkeD7PRVjUK5OjXYob3QVsbBBuv4rfCM8`) tabs defined (`Form responses 1`, `Couple_Registrations`, `Clergy_Registrations`, `Weekends`, `Weekend_Rosters`, `Audit_Logs`)
- [x] `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` supports `GOOGLE_PRIVATE_KEY` fallback
- [ ] Decide/restore dual-write or override for Registration Form Responses (`1s5fwHXHgq70BkTBZxhXl1HvYj-Wfiik6Bot4LRtwZbM` → `Form Responses 2`) and `Couple_Registrations` / `Clergy_Registrations` if still required in production
- [ ] Harden formula-injection sanitizer: include leading `\t` and `\r`, sanitize column 0 in `appendPortalRegistrationsToFormsSheet`, and apply the same sanitizer to `appendCoupleRegistrationToSheet` and `appendClergyRegistrationToSheet`
- [ ] Enforce ZET / Pillar 1 Firestore role verification for Firebase ID token callers on `GET /api/sheets/health` and `GET /api/sheets/registrations`

### 3.3 Governance & Audit Routes
- [x] `/audit-log` — SHA-256 hash-chained append-only Audit Log + `/api/audit/verify` *(minor copy cleanup: remove legacy "PostgreSQL RLS" reference on line 203)*
- [x] `/zet` — Shepherd's Dashboard (`ZoneBoardDashboardView`)
- [x] `/zet/board` — Zone Board (`ZoneBoardDashboardView`)
- [x] `/zet-approvals` — Cross-Pillar Approvals (`src/app/zet-approvals/page.tsx`)
- [x] `/leadership/hall-of-servants` — Hall of Servants (`src/app/leadership/hall-of-servants/page.tsx`)

### 3.4 Pillar 4 Isolated Portfolios (`/structure`)
- [x] Secretariat (`pillar_structure_secretariat`): Board agendas/minutes, Semiannual NET reports, 7-day Claim Links
- [x] Finance (`pillar_structure_finance`): 2-Part Weekend Financial Pulse (`WeekendFinancialPulseWidget` + `/structure/finance/weekends`), Manual Transaction Logger, Receipt Vault (`FinanceReceiptVaultUI`), Monthly Reconciliation (`MonthlyReconciliationPanel`), Pillar 1 Fee Handoff, Art. 9.3 Fundraising Gate (`fundraisingApprovalRef`), and RA 10173 Proof Retention / `proofPurgedSummary` (`FinanceProofRetentionPanel`)
- [x] Governance & Care (`pillar_structure_governance`): Safeguarding Vault, Satellite Units (`GovernanceSatellitesAndReportCard`), RA 10173 audits

### 3.5 Member & Pillar Utilities & Unified Routing
- [x] `/my-profile` — RA 10173 privacy/erasure controls & `<SignInExperienceCard />` default entry preference
- [x] `/photos` — Event Photo Gallery (`EventPhotoGallery`)
- [x] `/notifications` — Notifications & Gentle Reminders
- [x] `/library` — Outlines & Formation Library
- [x] `/invitations/board/[token]` — Board Invitation acceptance route
- [x] `/invite/pillar` — Pillar Invite acceptance route
- [x] `/weekend-admin-report` — Weekend Admin & Financial Report workspace
- [x] Past Weekends Archive (`src/components/weekend/PastWeekendsDirectory.tsx`, rendered on Hub & Pillar 1)
- [x] Canonical Weekend dynamic routes under `/weekends/[id]/*` (`page`, `staging`, `nametags`, `prayer-vigil`, `pre-weekend`, `salubong`, `new`)
- [ ] Remove legacy redirect shims `src/app/weekend/[id]/staging/page.tsx` and `src/app/weekend/new/page.tsx` once external bookmarks are retired (keep `/weekend/page.tsx` Pillar 1 Hub or alias consistently)

### 3.6 V2 Bento UI, Global Couple Rule & Testing-Phase Controls
- [x] WWME color palette (`#CB333B`, `#F0B323`, `#00A3AD`, `#E06D5E`, `#53565A`, `#FAF9F6`), `min-h-svh` (zero `dvh`), `overflow-x-clip`, `>= 44x44px` tap targets, and 4-mode `ScreenAdaptationProvider`
- [x] Base body typography upgraded to **Montserrat Regular (`400`)** across `layout.tsx`, `globals.css`, and portal components
- [x] Global `formatCoupleName` (`src/lib/formatters.ts`) enforces `❤️` between husband and wife names across all 4 screen modes and seed files
- [x] Phone Portrait (`mode === 'phone'`) Bento UI: compact sticky top app bar (`h-14`), `80vw` collapsible mobile drawer, merged panoramic Weekend banner, and `2×2` square Four Pillars matrix (`pillar-matrix-2x2`)
- [x] **Testing-Phase Auth Bypass (`NEXT_PUBLIC_BYPASS_AUTH_FOR_TESTING`):** Implemented in `src/lib/testing-auth.ts`, `src/app/page.tsx`, `src/components/layout/AppShell.tsx`, `src/store/slices/authSlice.ts`, and `src/store/useCommunioStore.ts`. Keeps Firebase Auth & Firestore initialization completely intact while bypassing mandatory login redirects during testing.
- [x] **ZET Modal-Only Hub Access (No View Switching):** Removed inline ZET "Switch View" / "View As" dropdowns and preview banners from `AppShell.tsx`, `SpokeHeader.tsx`, and `rbac.ts`. ZET stays on their unified Bento Dashboard (`BentoHubDashboard.tsx`) with direct modal cards for all Four Pillars (`pillar_weekend`, `pillar_teams`, `pillar_community`, `pillar_structure`) plus Non-Board Perspectives (`Presenting Teams` & `Encountered Users`).
- [x] **Interactive 13-Role Testing Switcher (`src/components/layout/TestingRoleSwitcher.tsx`):** Mounted inline in desktop sidebar & mobile drawer footers and as a compact `min-h-[44px]` floating `Test Role` pill across Desktop, Tablet, and Phone layouts (auto-hidden when `NEXT_PUBLIC_BYPASS_AUTH_FOR_TESTING=false`). Supports all 13 testing presets:
  1. ZET Couple (`zet_couple`)
  2. ZET Priest (`zet_priest`)
  3. Pillar 1 — Weekend (`pillar_weekend`)
  4. Pillar 2 — Teams & Formation (`pillar_teams`)
  5. Pillar 3 — Community (`pillar_community`)
  6. Pillar 4 — Structure (Secretariat) (`pillar_structure_secretariat`)
  7. Pillar 4 — Structure (Finance) (`pillar_structure_finance`)
  8. Pillar 4 — Structure (Governance & Care) (`pillar_structure_governance`)
  9. Presenting Team — Couple (`presenting_team`, `vocation: 'couple'`)
  10. Presenting Team — Priest (Has Talks) (`presenting_team`, `vocation: 'priest'`, `hasWrittenTalks: true`)
  11. Presenting Team — Priest (No Talks Yet) (`presenting_team`, `vocation: 'priest'`, `hasWrittenTalks: false`)
  12. Discerned Encountered Couple (Pre-Team / Tier B)
  13. Non-Discerned Encountered Couple (Encountered Member / Tier C)
- [x] **Automatic Priest Presenting Team Rule:** Enforced in `src/lib/auth-security.ts` (`resolvePortalRoleForProfile`), `src/lib/member-portal-tier.ts` (`isPriestVocation` + `resolveMemberPortalContext`), and `src/components/portal/MemberEncouragementWidget.tsx`. All ordained Priests are automatically classified as **Presenting Team (Tier A)** (never Tier B Pre-Team or Tier C Non-Discerned Encountered), with tailored encouragement cards branching on `hasWrittenTalks`:
  - `hasWrittenTalks === true`: Prompts updating current Priest talks with **AO 2019** outlines (`/library`) and volunteering for upcoming Weekends.
  - `hasWrittenTalks === false`: Welcomes them automatically into the Presenting Team, encourages starting to write their Weekend talks (`/library`), and links directly to the Pillar 2 formation & workshopping team (`/teams`).
- [x] **Dedicated Pillar 1 Operational Dashboard (`src/components/hub/Pillar1OperationalDashboard.tsx`):** When `activeRole === 'pillar_weekend'`, `BentoHubDashboard` renders a dedicated Weekend Experience operational workspace instead of the ZET 4-pillar governance grid:
  - **Compact Operational Hero Banner:** Full-width panoramic WWME banner with dark-amber gradient overlay, `Pillar 1 • Weekend Experience Workspace` pill, `❤️` couple greeting (`Good Afternoon, Jay ❤️ Ana!`), active Weekend staging subtitle, and Calm Teal (`#00A3AD`) readiness progress bar.
  - **2×2 Operational Bento Matrix (`grid-cols-2`, `aspect-square`, `↗`):** Clickable tiles for **Candidates & Roster** (`#00A3AD`), **Presenting Team** (`#F0B323`), **Prayer Couples** (`#E06D5E`), and **Weekend Calendar** (`#CB333B` → `MemberEventsCalendarModal`) opening interactive Radix UI dialogs with zero redundant "Open Modal" buttons.
  - **Quick Operation Action Strip:** Horizontally scrollable `min-h-[44px]` one-tap chips (`Add Couple` → live registration modal calling `addCandidate`, `Prayer Pairs`, `Calendar`, `Nametags` → `/weekends/[id]/nametags`, `Rooming` → inline room editor calling `updateCandidateRoom`).
  - **Above-the-Fold Daily 10/10 Dialogue Question Widget:** Compact Sacred Space card with `For Couples` / `Priests & Religious` toggle, prompt box, and `min-h-[44px]` `10m Timer`, `Copy`, and `Guidelines` controls.
- [x] **Tablet Portrait (`mode === 'tablet-portrait'`) Vertical Bento Parity:** Both ZET and Pillar 1 reuse the Phone Portrait vertical Bento hierarchy centered in `max-w-3xl mx-auto` with scaled padding (`p-5`), grid gap (`gap-4`), larger typography, and unobstructed floating `Test Role` pill clearance above the fixed bottom navigation bar.
- [x] **ZET Desktop (`mode === 'desktop'`) 3-Zone Bento Layout:** Collapsible left sidebar (`w-64` ↔ `w-16`), top full-width merged `OriginalWeekendBanner` (~3/4 pillar height with live ZET summary stats), and a 4-column Bento grid (`lg:grid-cols-4 gap-5 items-stretch`):
  - **Left Zone (`lg:col-span-2`):** 2×2 square Four Pillars modal matrix.
  - **Middle Zone (`lg:col-span-1`):** 1-pillar-wide × 2-pillars-tall Daily 10/10 Dialogue Question Sacred Space widget (`h-full flex flex-col`).
  - **Right Zone (`lg:col-span-1`):** Stacked Non-Board Perspectives (`Presenting Teams` & `Encountered Users` modal cards) paired with `SustainWeekendCard`.
- [x] **Dedicated Pillar 2 (Teams & Formation) Workspace — Phone, Tablet Portrait, & Desktop Complete (`src/components/hub/Pillar2TeamsDashboard.tsx` & `src/store/slices/modalSlice.ts`):** When `activeRole === 'pillar_teams'`, `BentoHubDashboard` renders the dedicated Pillar 2 Workspace connected to real-time Firestore `onSnapshot` listeners (`ai-studio-wwmedoptestwebpo-1a17df35-d0f9-44f5-aa35-1017a07af89a` in `iconic-summit-9dtd0`) and Zustand transient modal controls (`openModal` / `closeModal`):
  - **Phone Portrait (`mode === 'phone'`) & Tablet Portrait (`mode === 'tablet-portrait'`):** Compact merged community banner (`Pillar 2 • Teams & Formation Workspace`, `❤️` couple greeting `Jay ❤️ Ana`, live presenter/pre-team totals) → clickable 2×2 square Bento matrix (**Pre-Teams** `#00A3AD`, **Workshopping** `#F0B323`, **Team Heartbeat** `#E06D5E`, **Outlines & Library** `#CB333B`, top-right `↗` opening Radix UI Dialogs) → Quick Operations Strip (`Add Pre-Team`, `Workshopper`, `Rookie Tracker`, `Outlines`) → above-the-fold Daily 10/10 Dialogue Question widget. Tablet Portrait scales proportionally in `max-w-3xl mx-auto` with `p-5` and `gap-4`.
  - **Desktop (`mode === 'desktop'`) 3-Zone Bento Layout:** Full-width top merged banner (~3/4 pillar height with `Pillar 2 Lead` / `Diocese of Parañaque` badges, Search, Notifications bell, and `JA` avatar) → 3-zone grid (`lg:grid-cols-5`): Left Zone (`lg:col-span-2`) 2×2 Pillar 2 square matrix, Middle Zone (`lg:col-span-1`) 1×2 Daily 10/10 Dialogue Question widget, and Right Zone (`lg:col-span-2`) stacked **Presenting Teams Roster ↗** (Active Presenters, Next Weekend Assignment, Rookie & Formation Pipeline) + **Sustain the Next Weekend ↗** (3×2 grid of 6 interactive companioning mini-widgets).
- [x] **10/10 Daily Dialogue Auto-Vocation Detection (No Manual Toggle):** Removed the manual `For Couples` / `Priests & Religious` segmented toggle from `DailyDialogueGeneratorCard.tsx` (across Desktop, Tablet Landscape, Tablet Portrait, and Phone Portrait), `DialogueGeneratorModal.tsx`, and `/dialogue`. Vocation (`couple` vs. `religious`) is now derived automatically via `detectDefaultDialogueVocation(resolvedProfile, activeRole, testingRolePresetId)` in `src/lib/dialogue-questions.ts`, displaying a subtle non-interactive indicator (`Sacred Space • For Couples` or `Sacred Space • For Priests & Religious`) while reclaiming vertical space for fuller, more legible prompt display and keeping the zero-persistence RA 10173 Sacred Space boundary intact.
- [x] **Dedicated Pillar 3 (Community Life) Workspace — Phone, Tablet Portrait, & Desktop Complete (`src/components/hub/Pillar3CommunityDashboard.tsx`):** When `activeRole === 'pillar_community'`, `BentoHubDashboard` renders the dedicated Pillar 3 Community Life Workspace backed by real-time Firestore `onSnapshot` listeners (`ai-studio-wwmedoptestwebpo-1a17df35-d0f9-44f5-aa35-1017a07af89a` in `iconic-summit-9dtd0`) and Zustand modal actions (`openModal` / `closeModal` for `love_circles`, `add_love_circle`, `bridging_welcome`, `pastoral_care`, `roster_photos`, `upload_photo`):
  - **Phone Portrait & Tablet Portrait (`max-w-3xl mx-auto px-6`):** Community banner (`Pillar 3 • Community Life Workspace`, `Jay ❤️ Ana`, live Love Circle & member metrics) → clickable 2×2 square Bento matrix (**Love Circles & Baby DJ** `#00A3AD`, **Bridging & 4th-Night** `#F0B323`, **Pastoral Care & Alerts** `#E06D5E`, **Roster & Photos** `#CB333B`, top-right `↗`) → Quick Action Strip (`Add Circle`, `Welcome Funnel`, `Pastoral Alert`, `Upload Photo`) → Daily 10/10 Dialogue Question widget (auto-detected vocation, zero toggle).
  - **Desktop (`mode === 'desktop'`) 3-Zone Bento Layout:** Full-width compact banner → 3-zone grid (`lg:grid-cols-5`): Left Zone (`lg:col-span-2`) 2×2 Pillar 3 matrix, Middle Zone (`lg:col-span-1`) 1×2 Daily 10/10 Dialogue widget, and Right Zone (`lg:col-span-2`) stacked **Bridging & Community Pulse ↗** + **Sustain the Next Weekend ↗** (6-tile companioning suite).
- [x] **Dedicated Pillar 4 (Structure & Finance) Workspace — Phone, Tablet Portrait, & Desktop Complete (`src/components/hub/Pillar4StructureDashboard.tsx`):** When `isStructureRole(activeRole)` (`pillar_structure`, `pillar_structure_secretariat`, `pillar_structure_finance`, `pillar_structure_governance`), `BentoHubDashboard` renders the dedicated Pillar 4 Structure & Finance Workspace wired to Firestore `onSnapshot` data and Zustand modal actions (`secretariat_claims`, `governance_care`, `audit_retention`, `finance_ledger`, `log_transaction`, `issue_claim_link`):
  - **Phone Portrait & Tablet Portrait (`max-w-3xl mx-auto px-6`):** Structure banner (`Pillar 4 • Structure & Finance Workspace`, `Jay ❤️ Ana`, collected ledger & verified audit log totals) → clickable 2×2 square Bento matrix (**Secretariat & Claims** `#00A3AD`, **Governance & Care** `#F0B323`, **Audit Log & Retention** `#E06D5E`, **Finance Pulse & Ledger** `#CB333B`, top-right `↗`) → Quick Action Strip (`Log Transaction` enforcing Art. 9.3 `fundraisingApprovalRef`, `Claim Link`, `Audit Report`, `Safeguarding`) → Daily 10/10 Dialogue Question widget (auto-detected vocation, zero toggle).
  - **Desktop (`mode === 'desktop'`) & Tablet Landscape (`mode === 'tablet-landscape'`):** Uses `<BentoThreePanelShell>` strict **6-column × 2-row Bento Grid** (`grid-cols-6 grid-rows-2`, equal 1/3 column groups).
- [x] **Strict 6×2 Proportional Bento Grid on Desktop & Tablet Landscape Across ALL Roles (`src/components/hub/BentoThreePanelShell.tsx`, `src/app/globals.css`, `src/components/portal/DailyDialogueGeneratorCard.tsx`, `src/components/SustainWeekendCard.tsx`, `src/components/portal/UnifiedMemberPortalView.tsx`, `src/components/portal/MemberEncouragementWidget.tsx`, and all 5 Board Dashboards):**
  - Enforces a single base unit (`1×1`) proportional **`grid-cols-6 grid-rows-2`** CSS Grid (`.bento-6x2-grid`, active immediately on both `mode === 'desktop'` and `mode === 'tablet-landscape'` with bounded above-the-fold height: `h-[calc(100svh-14.5rem)] min-h-[460px] max-h-[580px]` on Desktop; `h-[calc(100svh-13.5rem)] min-h-[430px] max-h-[540px]` on Tablet Landscape) below the tightened full-width compact banner (~108–116px):
    - **Left Group (`col-span-2 row-span-2` — 1/3 width, 2 rows tall):** Nested `grid-cols-2 grid-rows-2 h-full min-h-0` of 4 proportional `1×1` cards (`h-full min-h-0`, `aspect-square` removed on Desktop/Tablet Landscape so row 2 never drops off-screen) for all Board roles (ZET, Pillar 1, Pillar 2, Pillar 3, Pillar 4); or bounded internally scrollable (`overflow-y-auto overscroll-contain`) **Role Encouragement & Journey Panel** (`MemberEncouragementWidget` with `inlineAlways`) for Non-Board Tiers (zero financial data).
    - **Middle Widget (`col-span-2 row-span-2` — 1/3 width, 2 rows tall):** Full-width **Daily 10/10 Dialogue Question** widget (`DailyDialogueGeneratorCard` with auto-detected vocation and zero manual vocation toggle) displaying the untruncated `daily 10/10 dialogue question ↗` header, single-line `< date >` + `Copy` navigation row, and internally scrollable quote container (`overflow-y-auto min-h-0 flex-1`).
    - **Top-Right Widget (`col-span-2 row-span-1` — 1/3 width, 1 row tall):** Role-specific 3-subcard overview (**ZET:** Upcoming Weekend; **Pillar 1:** Upcoming Weekend Staging; **Pillar 2:** Presenting Teams Roster; **Pillar 3:** Bridging & Community Pulse; **Pillar 4:** Financial Ledger & Claims Queue; **Non-Board Tiers:** Read-Only Community Snapshot with zero financial data) using `justify-center gap-1` inside each sub-card to eliminate vertical empty voids.
    - **Bottom-Right Widget (`col-span-2 row-span-1` — 1/3 width, 1 row tall):** **Sustain the Next Weekend** (`SustainWeekendCard` `pillarDesktop3x2` — strict `grid-cols-3 grid-rows-2 min-h-0 flex-1` of 6 clickable companioning mini-widgets with zero vertical clipping).
  - **Phone Portrait & Tablet Portrait Preserved:** Portrait Bento layouts remain untouched (`aspect-square` / compact half-height tiles on Phone, scaled portrait cards on Tablet Portrait).
  - **Tablet Landscape Ergonomics:** Sidebar defaults to collapsed icon rail (`w-16`, expandable on tap), `--base-font-size` calibrated to `15px`, tighter card padding (`p-3`) and `gap-3` with `min-w-0 min-h-0` on every grid child for zero overflow.
- [x] **Daily 10/10 Dialogue (Sacred Space) Modal Redesign & Global Phone-Mode Modal Audit Complete:**
  - **Daily 10/10 Dialogue Modal (`src/components/portal/DialogueGeneratorModal.tsx` & `DailyDialogueGeneratorCard.tsx`):**
    - Compact sticky header (`SACRED SPACE • <COUPLE/PRIEST>` auto-detected via `formatCoupleFirstNames` with `❤️`, title `daily 10/10 dialogue question`, `>= 44x44px` close button).
    - Zero-truncation single-row 3-mode segmented control (`365-Day Feast` | `90-Day Journey` | `Random`) calibrated with proportional flex widths and `whitespace-nowrap` so all 3 labels fit completely untruncated down to 375px.
    - Single horizontal row date/day navigation (`< Prev`, `flex-1 min-w-0` picker, `Next >`) using sleek compact pills (`min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 py-2 text-xs`), removing standalone `Copy` from nav bars.
    - Evenly spaced `grid-cols-3` action chip row (`10m Timer`, `Copy`, `Guidelines`) integrated inside the bottom of the Daily Liturgical Companion / 90-Day / Random quote card with expandable timer controls & inline WWME Guidelines/Abbreviations panel.
    - Sticky footer via `UniversalCardModal`'s new `footer` slot: full-width `#CB333B` `Start Dialogue Session` primary CTA + subtle `Close Sacred Space` text button with `safe-pb`.
  - **Global Phone-Mode Modal Shell & Z-Index Audit:** Standardized shared modal shells (`UniversalCardModal`, `MobileQuickGlanceModal`, `AdaptiveWidgetCard`, `primitives.tsx` Card/StatCard dialogs) and all feature modals across Sustain (`SustainWeekendCard` + 6 Sustain modals), Weekend (`WeekendDetailModal`, `WeekendFinancialReportModal`, `WeekendSheetManager`, `SundayProgramCard`, `LegacyAdminReportImporter`, `Pillar1WeekendHub`, staging modals), Calendar (`MemberEventsCalendarModal`), Teams (6 modals), Community (5 modals + Jubilee Palanca modal), Roster/Leadership/ZET/Photos/Privacy to `w-[calc(100vw-1.5rem)] max-h-[90svh] rounded-2xl overflow-hidden`, `overflow-x-clip`, `break-words`, `>= 44x44px` close buttons, and `z-[60]`/`z-[61]` strictly above the `z-30` mobile bottom navigation bar and `z-30` floating `TestingRoleSwitcher`.
- [x] **Pillar 1–4 Phone Portrait Compact First-Screen Parity with ZET (`Pillar1OperationalDashboard.tsx`, `Pillar2TeamsDashboard.tsx`, `Pillar3CommunityDashboard.tsx`, `Pillar4StructureDashboard.tsx`):**
  - **Compact Hero Banner (`p-3.5 rounded-2xl min-h-[88px]`):** Matches ZET's Phone Portrait banner rhythm with greeting (`Good Evening, Jay ❤️ Ana!`), one concise live-metrics subtitle line, and compact role + `Diocese of Parañaque` pills.
  - **Standardized Compact 2×2 Matrix (No `aspect-square` on Phone):** Replaced tall square phone tiles with `grid-cols-2 gap-2.5` compact rectangular cards (`p-3 rounded-2xl min-h-[96px]`) using the 3-row anatomy (Row 1: compact `h-6 w-6` icon badge + single-line widget title + `↗` arrow; Row 2: bold `text-lg font-semibold` primary metric; Row 3: short metadata left + compact status pill right) across all 4 Pillars (`Candidates & Roster`, `Presenting Team`, `Prayer Couples`, `Weekend Calendar`; `Pre-Teams`, `Workshopping`, `Team Heartbeat`, `Outlines & Library`; `Love Circles`, `Bridging & 4th-Night`, `Pastoral Care`, `Roster & Photos`; `Secretariat & Claims`, `Governance & Care`, `Audit Log`, `Finance Pulse`).
  - **Above-the-Fold Daily 10/10 Dialogue Question Widget:** Moved each Pillar's Quick Action Strip below the Daily 10/10 Dialogue Question widget on Phone Portrait so the top banner, 2×2 matrix, and DQ widget with quote preview are all visible above the fold, while preserving Tablet Portrait (`aspect-square` scaled layout) and the strict 6×2 Desktop & Tablet Landscape Bento Grid (`BentoThreePanelShell`).
- [x] **Removed Redundant Portrait Bottom Navigation Bar & Solid Widget Fills (`AppShell.tsx`, `globals.css`, `BentoHubDashboard.tsx`, `Pillar1OperationalDashboard.tsx`, `Pillar2TeamsDashboard.tsx`, `Pillar3CommunityDashboard.tsx`, `Pillar4StructureDashboard.tsx`):**
  - Removed the fixed `.app-mobile-bottom-nav` bar across all Phone Portrait and Tablet Portrait views (all links already live in the top bar and slide-over menu drawer), tightened bottom viewport padding (`4.5rem`), and anchored the floating `TestingRoleSwitcher` cleanly at `bottom-4`.
  - Replaced solid color fills on the four 2×2 widgets across ZET and Pillars 1–4 (all screen modes) with crisp white surfaces (`bg-white text-[#53565A]`) accented by subtle WWME brand color borders, tinted icon badges, arrows, and status pills (`#00A3AD`, `#F0B323`, `#E06D5E`, `#CB333B`).

---

## 4. Static Verification Summary

- **TypeScript (`npx tsc --noEmit`):** Verified `0` errors
- **Production Build (`next build` / `compile_applet`):** Verified Passed
- **ESLint (`lint_applet`):** Verified `0` errors and `0` `react-hooks/set-state-in-effect` violations

