'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {
  Bell,
  BookOpen,
  Building2,
  CalendarClock,
  CalendarDays,
  CalendarHeart,
  Camera,
  ClipboardCheck,
  Compass,
  Crown,
  Eye,
  FileText,
  Flame,
  Globe,
  HeartHandshake,
  History,
  Home,
  LogOut,
  Menu,
  MessageCircleHeart,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Sparkles,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCommunioStore } from '@/store/useCommunioStore';
import { usePrivacyModal } from '@/hooks/usePrivacyModal';
import {
  getAccessTier,
  getSwitchableRolesForAuthenticatedRole,
  ROLE_METADATA,
} from '@/lib/rbac';
import {
  getSidebarNavGroups,
  isSidebarItemActive,
  type SidebarIconKey,
} from '@/lib/sidebar-nav';
import { SpokeHeader } from '@/components/SpokeHeader';
import { BoardInvitationModal } from '@/components/zet/BoardInvitationModal';
import { useFirebaseAuth } from '@/components/providers/FirebaseProvider';
import { useScreenAdaptation } from '@/components/providers/ScreenAdaptationProvider';
import { SUPPORTED_DIALECTS } from '@/lib/i18n/dialects';
import type { BoardNotificationRoleKey, SupportedDialect, UserRole } from '@/types/communio';

const SIDEBAR_COLLAPSED_KEY = 'wwme_sidebar_collapsed';

function subscribeStoreHydration(onStoreChange: () => void): () => void {
  const unsubStart = useCommunioStore.persist.onHydrate(() => onStoreChange());
  const unsubFinish = useCommunioStore.persist.onFinishHydration(() => onStoreChange());
  return () => {
    unsubStart();
    unsubFinish();
  };
}

function getStoreHydratedSnapshot(): boolean {
  return useCommunioStore.persist.hasHydrated();
}

function getServerHydratedSnapshot(): boolean {
  return false;
}

function renderSidebarIcon(icon: SidebarIconKey, className = 'h-[18px] w-[18px] shrink-0') {
  switch (icon) {
    case 'home':
      return <Home className={className} />;
    case 'dialogue':
      return <MessageCircleHeart className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'approvals':
      return <ClipboardCheck className={className} />;
    case 'history':
      return <History className={className} />;
    case 'weekend':
      return <CalendarHeart className={className} />;
    case 'weekend_scheduler':
      return <CalendarClock className={className} />;
    case 'admin_report':
      return <FileText className={className} />;
    case 'teams':
      return <Flame className={className} />;
    case 'pre_teams':
      return <Sparkles className={className} />;
    case 'deeper':
      return <Compass className={className} />;
    case 'library':
      return <BookOpen className={className} />;
    case 'community':
      return <HeartHandshake className={className} />;
    case 'structure':
      return <Building2 className={className} />;
    case 'team_portal':
      return <HeartHandshake className={className} />;
    case 'roster':
      return <Users className={className} />;
    case 'scheduler':
      return <CalendarDays className={className} />;
    case 'photos':
      return <Camera className={className} />;
    case 'notifications':
      return <Bell className={className} />;
    case 'profile':
      return <UserCog className={className} />;
  }
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const hasHydrated = useSyncExternalStore(
    subscribeStoreHydration,
    getStoreHydratedSnapshot,
    getServerHydratedSnapshot
  );

  const { screenMode, viewMode, textScale, cycleTextScale } = useScreenAdaptation();

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [tabletLandscapeExpanded, setTabletLandscapeExpanded] = useState(false);

  // Mode 3 (Tablet Landscape) defaults to the compact 76px icon rail; Mode 4 (Desktop) honors saved preference
  const sidebarCollapsed =
    screenMode === 'tablet-landscape'
      ? !tabletLandscapeExpanded
      : desktopSidebarCollapsed;

  const toggleSidebarCollapsed = () => {
    if (screenMode === 'tablet-landscape') {
      setTabletLandscapeExpanded((prev) => !prev);
      return;
    }
    setDesktopSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  };

  const handleNavigationMenuTrigger = () => {
    if (screenMode === 'desktop' || screenMode === 'tablet-landscape') {
      toggleSidebarCollapsed();
    } else {
      setMobileDrawerOpen((prev) => !prev);
    }
  };

  const authenticatedRole = useCommunioStore((s) => s.authenticatedRole);
  const activeRole = useCommunioStore((s) => s.activeRole);
  const activeDialect = useCommunioStore((s) => s.activeDialect);
  const setActiveDialect = useCommunioStore((s) => s.setActiveDialect);
  const setActiveRole = useCommunioStore((s) => s.setActiveRole);
  const resetActiveRoleToAuthenticated = useCommunioStore(
    (s) => s.resetActiveRoleToAuthenticated
  );
  const isAuthenticated = useCommunioStore((s) => s.isAuthenticated);
  const logout = useCommunioStore((s) => s.logout);
  const communityProfiles = useCommunioStore((s) => s.communityProfiles);
  const claimedProfileId = useCommunioStore((s) => s.claimedProfileId);
  const portalNotifications = useCommunioStore((s) => s.portalNotifications);

  const { authReady, firebaseUser, signOutFirebase } = useFirebaseAuth();
  const openPrivacyModal = usePrivacyModal((s) => s.openPrivacyModal);
  const effectivelyAuthenticated = isAuthenticated || Boolean(firebaseUser?.emailVerified);

  const isSplashScreen =
    (pathname === '/' && (!hasHydrated || !effectivelyAuthenticated)) ||
    pathname === '/welcome';

  // Sacred Space (/dialogue) & 3-Way Post-Login Welcome (/choose-view) have zero sidebars or chrome
  const isDistractionFreeRoute =
    pathname === '/dialogue' || pathname === '/choose-view';

  const isPublicAuthRoute =
    isSplashScreen ||
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/apply' ||
    pathname === '/claim' ||
    pathname === '/setup-profile' ||
    pathname.startsWith('/invite');

  const isHubRoute =
    pathname === '/' || pathname === '/member-portal' || pathname === '/team-portal';

  // Dismiss mobile slide-over drawer on Escape
  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileDrawerOpen]);

  // Enforce authenticated route protection once Firebase Auth & persisted session settle
  useEffect(() => {
    if (!hasHydrated || !authReady) return;
    if (!effectivelyAuthenticated && !isPublicAuthRoute) {
      if (pathname === '/dialogue') {
        router.replace('/login?next=%2Fdialogue');
      } else if (pathname === '/choose-view') {
        router.replace('/login');
      } else {
        router.replace('/');
      }
    }
  }, [authReady, effectivelyAuthenticated, hasHydrated, isPublicAuthRoute, pathname, router]);

  const accessTier = getAccessTier(activeRole);
  const authenticatedTier = getAccessTier(authenticatedRole);
  const isAdminTier = accessTier === 'zet' || accessTier === 'pillar';
  const switchableRoles = getSwitchableRolesForAuthenticatedRole(authenticatedRole);
  const canSwitchViews = switchableRoles.length > 1;
  const isPreviewingOtherView = activeRole !== authenticatedRole;
  const currentClaimedProfile = communityProfiles.find((p) => p.id === claimedProfileId);
  const isClergyReligious =
    activeRole === 'zet_priest' || currentClaimedProfile?.entityType === 'clergy_religious';
  const roleMeta = ROLE_METADATA[activeRole];

  const navGroups = useMemo(
    () => getSidebarNavGroups(activeRole, isClergyReligious),
    [activeRole, isClergyReligious]
  );

  const unreadCount = portalNotifications.filter(
    (n) =>
      n.recipientRoles.includes(activeRole as BoardNotificationRoleKey) &&
      !n.readByRoles.includes(activeRole)
  ).length;

  const handleLogout = async () => {
    setMobileDrawerOpen(false);
    await signOutFirebase();
    logout();
    router.replace('/');
  };

  const showPortalChrome = hasHydrated && effectivelyAuthenticated && !isPublicAuthRoute;

  const renderRoleSelectOptions = () => (
    <>
      {authenticatedTier === 'zet' && (
        <optgroup label="Zone Ecclesial Team (ZET)">
          {(['zet_couple', 'zet_priest'] as UserRole[])
            .filter((r) => switchableRoles.includes(r))
            .map((r) => (
              <option key={r} value={r}>
                {ROLE_METADATA[r].label}
              </option>
            ))}
        </optgroup>
      )}
      <optgroup label="The Four Pillars">
        {(
          [
            'pillar_weekend',
            'pillar_teams',
            'pillar_community',
            'pillar_structure_secretariat',
            'pillar_structure_finance',
            'pillar_structure_governance',
            'pillar_structure',
          ] as UserRole[]
        )
          .filter((r) => switchableRoles.includes(r))
          .map((r) => (
            <option key={r} value={r}>
              {ROLE_METADATA[r].label}
            </option>
          ))}
      </optgroup>
      <optgroup label="Community Views">
        {(['presenting_team', 'encountered_member'] as UserRole[])
          .filter((r) => switchableRoles.includes(r))
          .map((r) => (
            <option key={r} value={r}>
              {r === 'presenting_team' ? 'Presenting Team' : 'Encountered Member'}
            </option>
          ))}
      </optgroup>
    </>
  );

  // Distraction-free Sacred Space (/dialogue) and Post-Login Choice (/choose-view)
  if (isDistractionFreeRoute) {
    return (
      <div className="min-h-svh min-w-0 overflow-x-clip break-words bg-[#FAF9F6] text-[#53565A]">
        {!hasHydrated || !effectivelyAuthenticated ? (
          <div className="flex min-h-svh items-center justify-center px-4 text-xs font-montserrat-light text-[#53565A]/70">
            Preparing your calm space...
          </div>
        ) : (
          children
        )}
      </div>
    );
  }

  // Public & Onboarding routes (/, /apply, /register, /login, /claim, /setup-profile)
  if (!showPortalChrome) {
    return (
      <div className="flex min-h-svh min-w-0 flex-col overflow-x-clip break-words bg-[#FAF9F6] text-[#53565A]">
        {!isSplashScreen && (
          <header className="sticky top-0 z-40 border-b border-gray-200/75 bg-white/95 backdrop-blur-md">
            <div className="mx-auto flex min-h-14 max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
              <Link
                href="/"
                className="inline-flex min-h-[44px] shrink-0 items-center px-2 py-1"
              >
                <img
                  src="/logos/WWME_Horizontal_Logo_RGB_1.png"
                  alt="Worldwide Marriage Encounter"
                  width={168}
                  height={44}
                  className="h-8 w-auto object-contain"
                />
              </Link>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={cycleTextScale}
                  title="Adjust text size (A / A+ / A++)"
                  aria-label={`Text size: ${textScale}. Tap to change.`}
                  className={cn(
                    'inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl border px-2.5 text-xs font-semibold transition-colors',
                    textScale === 'normal'
                      ? 'border-gray-200 bg-[#FAF9F6] text-[#53565A] hover:border-[#CB333B]/45 hover:bg-white'
                      : 'border-[#CB333B]/40 bg-[#FFF5F5] text-[#CB333B]'
                  )}
                >
                  {textScale === 'normal' ? 'A' : textScale === 'lg' ? 'A+' : 'A++'}
                </button>
                <Link
                  href="/login"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#CB333B]/35 bg-white px-4 text-xs font-semibold text-[#CB333B] transition-colors hover:bg-[#CB333B] hover:text-white whitespace-nowrap"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </header>
        )}

        <main
          className={
            isSplashScreen
              ? 'flex-1 w-full min-w-0'
              : 'flex-1 min-w-0 overflow-x-clip px-4 py-5 sm:px-6 sm:py-6'
          }
        >
          <div className={isSplashScreen ? 'w-full min-w-0' : 'mx-auto max-w-7xl min-w-0'}>
            {(!hasHydrated || !effectivelyAuthenticated) && !isPublicAuthRoute ? (
              <div className="flex min-h-[40svh] items-center justify-center text-xs text-[#53565A]/70">
                Redirecting...
              </div>
            ) : (
              children
            )}
          </div>
        </main>

        <footer className="border-t border-gray-200/75 bg-white py-4 safe-pb">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 sm:px-6 text-xs text-[#53565A]/75">
            <div className="flex flex-wrap items-center gap-3">
              <img
                src="/logos/WWME_Primary_Logo_BW_English.png"
                alt="WWME Official Monochrome Mark"
                width={48}
                height={24}
                className="h-5 w-auto opacity-70 object-contain"
              />
              <p className="text-[11px] sm:text-xs">
                © 2026 WWME Philippines – Diocese of Parañaque. All rights reserved.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={openPrivacyModal}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 text-xs font-medium text-[#53565A] hover:text-[#CB333B] underline underline-offset-2 transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#CB333B]" />
                Data Privacy Notice
              </button>
              <span className="text-gray-300">·</span>
              <a
                href="https://privacy.gov.ph/data-privacy-act/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1 text-xs font-medium text-[#53565A] hover:text-[#00A3AD] underline underline-offset-2 transition-colors"
              >
                Data Privacy Act (RA 10173) ↗
              </a>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // Authenticated Hub-and-Spoke V2 Portal Shell (4-Mode Responsive Adaptation)
  return (
    <div
      data-active-screen-mode={screenMode}
      className="flex min-h-svh w-full min-w-0 overflow-x-clip break-words bg-[#FAF9F6] text-[#53565A]"
    >
      {/* ===================================================================== */}
      {/* DESKTOP & TABLET LANDSCAPE SIDEBAR (w-64 expanded / w-[76px] rail)    */}
      {/* ===================================================================== */}
      <aside
        aria-label="Portal Navigation Sidebar"
        className={cn(
          'app-desktop-sidebar hidden md:flex shrink-0 flex-col sticky top-0 h-svh border-r border-gray-200/80 bg-white transition-[width] duration-200 ease-out z-30',
          sidebarCollapsed ? 'w-[76px]' : 'w-64'
        )}
      >
        {/* Sidebar Top: Official WWME Logo + Collapse/Expand Toggle */}
        <div
          className={cn(
            'flex h-16 shrink-0 items-center border-b border-gray-200/75',
            sidebarCollapsed ? 'justify-center px-2' : 'justify-between gap-2 px-3'
          )}
        >
          {!sidebarCollapsed && (
            <Link
              href="/member-portal"
              aria-label="WWME Philippines Community Hub"
              className="inline-flex min-h-[44px] min-w-0 items-center px-2 py-1"
            >
              <img
                src="/logos/WWME_Horizontal_Logo_RGB_1.png"
                alt="Worldwide Marriage Encounter"
                width={156}
                height={40}
                className="h-8 w-auto object-contain"
              />
            </Link>
          )}
          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            title={sidebarCollapsed ? 'Expand navigation menu' : 'Collapse navigation menu'}
            aria-label={sidebarCollapsed ? 'Expand navigation menu' : 'Collapse navigation menu'}
            aria-expanded={!sidebarCollapsed}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-gray-200/80 bg-[#FAF9F6] text-[#53565A] transition-colors hover:border-[#CB333B]/45 hover:bg-white hover:text-[#CB333B]"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-[18px] w-[18px]" />
            ) : (
              <PanelLeftClose className="h-[18px] w-[18px]" />
            )}
          </button>
        </div>

        {/* Sidebar Navigation Groups (Role-Permitted Hub & Spoke Links) */}
        <nav
          aria-label="Hub and Spoke Links"
          className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5"
        >
          {navGroups.map((group) => (
            <div key={group.id} className="space-y-1">
              {!sidebarCollapsed && (
                <p className="px-2.5 pb-1 text-[11px] font-montserrat-medium lowercase text-[#53565A]/65">
                  {group.label}
                </p>
              )}
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active = isSidebarItemActive(pathname, item.href);
                  const showBadge = item.badgeType === 'unread_notifications' && unreadCount > 0;
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        title={sidebarCollapsed ? item.label : undefined}
                        aria-label={item.label}
                        className={cn(
                          'relative flex min-h-[44px] items-center rounded-xl text-xs transition-colors',
                          sidebarCollapsed
                            ? 'justify-center px-2 py-2'
                            : 'justify-between gap-2.5 px-3 py-2',
                          active
                            ? 'bg-[#FFF5F5] font-semibold text-[#CB333B]'
                            : 'font-medium text-[#53565A] hover:bg-[#FAF9F6] hover:text-[#CB333B]'
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span className={active ? 'text-[#CB333B]' : 'text-[#53565A]/75'}>
                            {renderSidebarIcon(item.icon)}
                          </span>
                          {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                        </span>

                        {showBadge &&
                          (sidebarCollapsed ? (
                            <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#CB333B] px-1 text-[9px] font-bold text-white tabular-nums">
                              {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                          ) : (
                            <span className="inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[#CB333B] px-1.5 text-[10px] font-bold text-white tabular-nums">
                              {unreadCount > 99 ? '99+' : unreadCount}
                            </span>
                          ))}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer: Role Context, Dialect, Text Size (A / A+ / A++), Sign Out */}
        <div className="shrink-0 border-t border-gray-200/75 p-2.5 space-y-2">
          {!sidebarCollapsed && (
            <div className="px-2 py-1 text-[11px] text-[#53565A]/75">
              <p className="truncate font-semibold text-[#53565A]">{roleMeta.shortLabel}</p>
              {currentClaimedProfile?.displayName && (
                <p className="truncate font-montserrat-light">
                  {currentClaimedProfile.displayName}
                </p>
              )}
            </div>
          )}

          {!sidebarCollapsed && canSwitchViews && (
            <select
              aria-label="Switch leadership view"
              value={activeRole}
              onChange={(e) => {
                const nextRole = e.target.value as UserRole;
                if (!switchableRoles.includes(nextRole)) return;
                setActiveRole(nextRole);
              }}
              className={cn(
                'min-h-[44px] w-full truncate cursor-pointer rounded-xl border px-2.5 text-xs font-medium text-[#53565A] transition-colors focus:border-[#CB333B] focus:outline-none',
                isPreviewingOtherView
                  ? 'border-[#F0B323] bg-[#FFFDF4] font-semibold text-[#7A5800]'
                  : 'border-gray-200 bg-[#FAF9F6] hover:border-[#CB333B]/45 hover:bg-white'
              )}
            >
              {renderRoleSelectOptions()}
            </select>
          )}

          {!sidebarCollapsed && (
            <div className="flex items-center gap-1.5">
              <label className="inline-flex min-h-[44px] min-w-0 flex-1 items-center gap-1.5 rounded-xl border border-gray-200 bg-[#FAF9F6] px-2.5 text-xs font-montserrat-light text-[#53565A]">
                <Globe className="h-3.5 w-3.5 text-[#00A3AD] shrink-0" />
                <select
                  aria-label="Select portal dialect"
                  value={activeDialect}
                  onChange={(e) => setActiveDialect(e.target.value as SupportedDialect)}
                  className="min-h-[44px] min-w-0 flex-1 bg-transparent text-xs font-montserrat-light text-[#53565A] focus:outline-none cursor-pointer"
                >
                  {SUPPORTED_DIALECTS.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={cycleTextScale}
                title="Adjust text size (A / A+ / A++)"
                aria-label={`Text size: ${textScale}. Tap to change.`}
                className={cn(
                  'inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl border px-2 text-xs font-semibold transition-colors',
                  textScale === 'normal'
                    ? 'border-gray-200 bg-[#FAF9F6] text-[#53565A] hover:border-[#CB333B]/45 hover:bg-white'
                    : 'border-[#CB333B]/40 bg-[#FFF5F5] text-[#CB333B]'
                )}
              >
                {textScale === 'normal' ? 'A' : textScale === 'lg' ? 'A+' : 'A++'}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleLogout()}
            title="Sign Out"
            aria-label="Sign Out"
            className={cn(
              'flex min-h-[44px] w-full cursor-pointer items-center rounded-xl border border-gray-200/85 bg-white text-xs font-semibold text-[#53565A] transition-colors hover:border-[#CB333B]/45 hover:bg-[#FFF5F5] hover:text-[#CB333B]',
              sidebarCollapsed ? 'justify-center px-2' : 'justify-center gap-2 px-3'
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* ===================================================================== */}
      {/* SLIDE-OVER LEFT NAVIGATION DRAWER (Phone & Tablet Portrait)           */}
      {/* ===================================================================== */}
      {mobileDrawerOpen && (
        <div
          className="app-mobile-drawer fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            aria-hidden="true"
            onClick={() => setMobileDrawerOpen(false)}
            className="absolute inset-0 z-0 bg-slate-900/45 backdrop-blur-xs"
          />
          <div className="relative z-10 flex h-svh w-[288px] max-w-[86vw] flex-col bg-white shadow-2xl">
            <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-gray-200/80 px-4">
              <Link
                href="/member-portal"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="WWME Philippines Community Hub"
                className="inline-flex min-h-[44px] min-w-0 items-center py-1"
              >
                <img
                  src="/logos/WWME_Horizontal_Logo_RGB_1.png"
                  alt="Worldwide Marriage Encounter"
                  width={156}
                  height={40}
                  className="h-8 w-auto object-contain"
                />
              </Link>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full text-[#53565A] transition-colors hover:bg-gray-100 hover:text-[#CB333B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav
              aria-label="Mobile Hub and Spoke Links"
              className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
            >
              {navGroups.map((group) => (
                <div key={group.id} className="space-y-1">
                  <p className="px-3 pb-1 text-[11px] font-montserrat-medium lowercase text-[#53565A]/65">
                    {group.label}
                  </p>
                  <ul className="space-y-1">
                    {group.items.map((item) => {
                      const active = isSidebarItemActive(pathname, item.href);
                      const showBadge =
                        item.badgeType === 'unread_notifications' && unreadCount > 0;
                      return (
                        <li key={item.id}>
                          <Link
                            href={item.href}
                            onClick={() => setMobileDrawerOpen(false)}
                            className={cn(
                              'flex min-h-[44px] items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors',
                              active
                                ? 'bg-[#FFF5F5] font-semibold text-[#CB333B]'
                                : 'font-medium text-[#53565A] hover:bg-[#FAF9F6] hover:text-[#CB333B]'
                            )}
                          >
                            <span className="flex min-w-0 items-center gap-3">
                              <span className={active ? 'text-[#CB333B]' : 'text-[#53565A]/75'}>
                                {renderSidebarIcon(item.icon)}
                              </span>
                              <span className="truncate">{item.label}</span>
                            </span>
                            {showBadge && (
                              <span className="inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[#CB333B] px-1.5 text-[10px] font-bold text-white tabular-nums">
                                {unreadCount > 99 ? '99+' : unreadCount}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>

            <div className="shrink-0 border-t border-gray-200/80 bg-[#FAF9F6]/70 p-3.5 space-y-2.5 safe-pb">
              {canSwitchViews && (
                <div className="space-y-1">
                  <label
                    htmlFor="drawer-role-switcher"
                    className="block text-[11px] font-medium text-[#53565A]/75"
                  >
                    Stewardship View
                  </label>
                  <select
                    id="drawer-role-switcher"
                    value={activeRole}
                    onChange={(e) => {
                      const nextRole = e.target.value as UserRole;
                      if (!switchableRoles.includes(nextRole)) return;
                      setActiveRole(nextRole);
                      setMobileDrawerOpen(false);
                    }}
                    className="min-h-[44px] w-full truncate rounded-xl border border-gray-200 bg-white px-2.5 text-xs font-medium text-[#53565A] focus:border-[#CB333B] focus:outline-none"
                  >
                    {renderRoleSelectOptions()}
                  </select>
                </div>
              )}

              <div className="flex items-center gap-2">
                <label className="inline-flex min-h-[44px] min-w-0 flex-1 items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-2.5 text-xs text-[#53565A]">
                  <Globe className="h-3.5 w-3.5 text-[#00A3AD] shrink-0" />
                  <select
                    aria-label="Select portal dialect"
                    value={activeDialect}
                    onChange={(e) => setActiveDialect(e.target.value as SupportedDialect)}
                    className="min-h-[44px] min-w-0 flex-1 bg-transparent text-xs text-[#53565A] focus:outline-none"
                  >
                    {SUPPORTED_DIALECTS.map((d) => (
                      <option key={d.code} value={d.code}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  onClick={cycleTextScale}
                  aria-label={`Text size: ${textScale}. Tap to change.`}
                  className={cn(
                    'inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl border px-2.5 text-xs font-semibold',
                    textScale === 'normal'
                      ? 'border-gray-200 bg-white text-[#53565A]'
                      : 'border-[#CB333B]/40 bg-[#FFF5F5] text-[#CB333B]'
                  )}
                >
                  {textScale === 'normal' ? 'A' : textScale === 'lg' ? 'A+' : 'A++'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    openPrivacyModal();
                  }}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 text-[11px] font-medium text-[#53565A]/80 hover:text-[#CB333B]"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#CB333B]" />
                  RA 10173 Privacy
                </button>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 text-xs font-semibold text-[#53565A] hover:border-[#CB333B]/45 hover:text-[#CB333B]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* RIGHT WORKSPACE COLUMN (Sticky Top Header + Fluid Scrollable Canvas)  */}
      {/* ===================================================================== */}
      <div className="app-workspace-canvas flex min-h-svh min-w-0 flex-1 flex-col bg-[#FAF9F6]">
        {isHubRoute ? (
          <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/95 backdrop-blur-md">
            <div className="mx-auto flex min-h-[56px] sm:min-h-[64px] max-w-7xl 2xl:max-w-[1440px] items-center justify-between gap-2 px-3 py-1.5 sm:gap-3 sm:px-5 lg:px-6">
              <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
                <button
                  type="button"
                  onClick={handleNavigationMenuTrigger}
                  title="Toggle navigation menu"
                  aria-label="Open or toggle navigation menu"
                  className="app-mobile-menu-btn inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-gray-200/90 bg-white text-[#53565A] transition-colors hover:border-[#CB333B]/45 hover:text-[#CB333B]"
                >
                  <Menu className="h-5 w-5" />
                </button>

                <Link
                  href="/member-portal"
                  aria-label="WWME Philippines Community Hub"
                  className="inline-flex min-h-[44px] min-w-0 shrink items-center px-1 py-1 sm:px-2"
                >
                  <img
                    src="/logos/WWME_Horizontal_Logo_RGB_1.png"
                    alt="Worldwide Marriage Encounter"
                    width={176}
                    height={46}
                    className="h-7 w-auto max-w-[148px] object-contain sm:h-8 sm:max-w-[168px]"
                  />
                </Link>
              </div>

              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={cycleTextScale}
                  title="Adjust text size (A / A+ / A++)"
                  aria-label={`Text size: ${textScale}. Tap to change.`}
                  className={cn(
                    'inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border px-2 text-xs font-semibold transition-colors',
                    textScale === 'normal'
                      ? 'border-gray-200/90 bg-white text-[#53565A] hover:border-[#CB333B]/50 hover:bg-[#FFF7F7] hover:text-[#CB333B]'
                      : 'border-[#CB333B]/40 bg-[#FFF5F5] text-[#CB333B]'
                  )}
                >
                  {textScale === 'normal' ? 'A' : textScale === 'lg' ? 'A+' : 'A++'}
                </button>

                <Link
                  href="/dialogue"
                  title="Tonight's 10/10 Dialogue (Sacred Space)"
                  aria-label="Open 10/10 Dialogue Sacred Space"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-gray-200/90 bg-white text-[#53565A] transition-colors hover:border-[#CB333B]/50 hover:bg-[#FFF7F7] hover:text-[#CB333B]"
                >
                  <MessageCircleHeart className="h-[18px] w-[18px]" />
                </Link>

                <Link
                  href="/notifications"
                  title="Notifications & Reminders"
                  aria-label={
                    unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'
                  }
                  className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-gray-200/90 bg-white text-[#53565A] transition-colors hover:border-[#CB333B]/50 hover:bg-[#FFF7F7] hover:text-[#CB333B]"
                >
                  <Bell className="h-[18px] w-[18px]" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#CB333B] px-1 text-[10px] font-bold text-white tabular-nums">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </Link>

                <Link
                  href="/my-profile"
                  title={isClergyReligious ? 'My Profile' : 'Our Profile'}
                  aria-label={isClergyReligious ? 'My Profile' : 'Our Profile'}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-gray-200/90 bg-white text-[#53565A] transition-colors hover:border-[#CB333B]/50 hover:bg-[#FFF7F7] hover:text-[#CB333B]"
                >
                  <UserCog className="h-[18px] w-[18px]" />
                </Link>
              </div>
            </div>

            {isPreviewingOtherView && (
              <div className="border-t border-[#F0B323]/45 bg-[#FFFDF4]">
                <div className="mx-auto flex max-w-7xl 2xl:max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs text-[#7A5800] sm:px-6">
                  <span className="inline-flex min-w-0 items-center gap-1.5 font-medium">
                    <Eye className="h-3.5 w-3.5 shrink-0 text-[#CB333B]" />
                    <span className="truncate">
                      Previewing <strong>{roleMeta.label}</strong>
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => resetActiveRoleToAuthenticated()}
                    className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center rounded-lg bg-[#CB333B] px-3.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#B02A31]"
                  >
                    Return to {ROLE_METADATA[authenticatedRole].shortLabel}
                  </button>
                </div>
              </div>
            )}
          </header>
        ) : (
          <SpokeHeader
            textScale={textScale}
            onCycleTextScale={cycleTextScale}
            onOpenMobileMenu={handleNavigationMenuTrigger}
            viewMode={viewMode}
          />
        )}

        <main className="flex-1 min-w-0 overflow-x-clip break-words px-3.5 py-2.5 pb-24 sm:px-6 sm:py-6 md:pb-8">
          <div
            key={isHubRoute ? 'hub' : pathname}
            className={cn(
              'mx-auto max-w-7xl 2xl:max-w-[1440px] min-w-0 break-words',
              !isHubRoute && 'spoke-view-enter'
            )}
          >
            {children}
          </div>
        </main>

        <footer className="app-desktop-footer hidden md:block border-t border-gray-200/75 bg-white py-4">
          <div className="mx-auto flex max-w-7xl 2xl:max-w-[1440px] flex-wrap items-center justify-between gap-2.5 px-6 text-xs text-[#53565A]/75">
            <div className="flex flex-wrap items-center gap-3">
              <img
                src="/logos/WWME_Primary_Logo_BW_English.png"
                alt="WWME Official Monochrome Mark"
                width={48}
                height={24}
                className="h-5 w-auto opacity-70 object-contain"
              />
              <p className="text-[11px] sm:text-xs">
                © 2026 WWME Philippines – Diocese of Parañaque. All rights reserved.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={openPrivacyModal}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 text-xs font-medium text-[#53565A] hover:text-[#CB333B] underline underline-offset-2 transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#CB333B]" />
                Data Privacy Notice
              </button>
              <span className="text-gray-300">·</span>
              <a
                href="https://privacy.gov.ph/data-privacy-act/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1 text-xs font-medium text-[#53565A] hover:text-[#00A3AD] underline underline-offset-2 transition-colors"
              >
                Data Privacy Act (RA 10173) ↗
              </a>
              {isAdminTier && (
                <>
                  <span className="text-gray-300">·</span>
                  <span className="text-[#53565A]/80">{roleMeta.shortLabel}</span>
                </>
              )}
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile & Tablet Portrait Thumb-Friendly Bottom Bar (>= 44x44px tap targets) */}
      <nav
        aria-label="Primary Mobile Navigation"
        className="app-mobile-bottom-nav fixed bottom-0 left-0 right-0 z-30 border-t border-gray-200/85 bg-white/95 backdrop-blur-md md:hidden safe-pb"
      >
        <div className="grid h-[56px] grid-cols-4 items-center">
          <Link
            href="/member-portal"
            className={cn(
              'flex min-h-[44px] h-full flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors',
              isHubRoute ? 'text-[#CB333B] font-semibold' : 'text-[#53565A]/75'
            )}
          >
            <Home className="h-5 w-5" />
            <span>Hub</span>
          </Link>

          <Link
            href="/dialogue"
            className="flex min-h-[44px] h-full flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-[#53565A]/75 transition-colors hover:text-[#CB333B]"
          >
            <MessageCircleHeart className="h-5 w-5" />
            <span>10/10</span>
          </Link>

          <Link
            href="/notifications"
            className={cn(
              'relative flex min-h-[44px] h-full flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors',
              pathname.startsWith('/notifications')
                ? 'text-[#CB333B] font-semibold'
                : 'text-[#53565A]/75'
            )}
          >
            <span className="relative">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-2 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#CB333B] px-1 text-[9px] font-bold text-white tabular-nums">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </span>
            <span>Alerts</span>
          </Link>

          <Link
            href="/my-profile"
            className={cn(
              'flex min-h-[44px] h-full flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors',
              pathname.startsWith('/my-profile')
                ? 'text-[#CB333B] font-semibold'
                : 'text-[#53565A]/75'
            )}
          >
            <UserCog className="h-5 w-5" />
            <span>{isClergyReligious ? 'Profile' : 'Our Profile'}</span>
          </Link>
        </div>
      </nav>

      <BoardInvitationModal />
    </div>
  );
}
