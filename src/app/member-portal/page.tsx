'use client';

import { BentoHubDashboard } from '@/components/hub/BentoHubDashboard';

/**
 * WWME DOP V2 Central Hub Route (`/member-portal`)
 * Always renders the role-aware Version 2 Bento Hub Dashboard:
 *  - ZET (`zet_couple` / `zet_priest`) → V2 ZET Bento Hub (6×2 Desktop/Tablet Landscape, compact Portrait)
 *  - Pillars 1–4 → V2 dedicated operational workspaces
 *  - Presenting Team & Encountered Members → V2 Unified 3-Tier Member Portal
 */
export default function MemberPortalPage() {
  return <BentoHubDashboard />;
}
