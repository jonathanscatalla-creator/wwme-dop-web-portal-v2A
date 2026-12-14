'use client';

import { UnifiedMemberPortalView } from '@/components/portal/UnifiedMemberPortalView';

/**
 * WWME DOP V2 Unified 3-Tier Member Portal (`/member-portal`)
 * Consolidates Tier A (Presenting Team), Tier B (Discerned Pre-Team), and
 * Tier C (Encountered Member) into one cohesive 4-mode responsive home.
 */
export default function MemberPortalPage() {
  return <UnifiedMemberPortalView />;
}
