'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type DeviceFormFactor =
  | 'foldable-cover'
  | 'bar-phone'
  | 'bar-phone-landscape'
  | 'foldable-unfolded'
  | 'tablet'
  | 'desktop';

/**
 * Canonical 4-mode V2 responsive adaptation states:
 * 1. `phone` — Bar phones & foldable phones (cover and unfolded inner displays)
 * 2. `tablet-portrait` — iPads & Android tablets in portrait orientation
 * 3. `tablet-landscape` — iPads & Android tablets in landscape orientation
 * 4. `desktop` — Laptops & desktop monitors (>= 1024px fine pointer)
 */
export type ScreenMode =
  | 'phone'
  | 'tablet-portrait'
  | 'tablet-landscape'
  | 'desktop';

export type TextScalePreference = 'normal' | 'lg' | 'xl';
export const TEXT_SCALE_STORAGE_KEY = 'wwme_text_scale';

export type ViewportViewMode = 'desktop' | 'tablet' | 'phone';
export type ViewportViewPreference = 'auto' | ViewportViewMode;

export const VIEWPORT_PREF_STORAGE_KEY = 'wwme_viewport_view_pref';
export const VIEWPORT_MODE_STORAGE_KEY = 'wwme_viewport_view_mode';
export const VIEWPORT_MODE_EVENT = 'wwme-viewport-mode-change';

export interface ViewportModeChangeDetail {
  preference: ViewportViewPreference;
  resolved: ViewportViewMode;
  screenMode: ScreenMode;
  device: DeviceFormFactor;
  orientation: 'portrait' | 'landscape';
}

interface NavigatorUADataLike {
  mobile?: boolean;
  platform?: string;
  getHighEntropyValues?: (hints: string[]) => Promise<{
    model?: string;
    platform?: string;
    mobile?: boolean;
  }>;
}

interface NavigatorWithUAData extends Navigator {
  userAgentData?: NavigatorUADataLike;
}

const FOLDABLE_UA_PATTERN =
  /SM-F9|SM-F7|Fold|Flip|Pixel\s*Fold|OnePlus\s*Open|Magic\s*V|Mate\s*X|MIX\s*Fold|Find\s*N|X\s*Fold|Razr/i;

const MOBILE_OR_TABLET_UA_PATTERN =
  /Android|iPhone|iPad|iPod|Mobile|Tablet|SM-F9|SM-F7|Fold|Flip|Magic\s*V|Mate\s*X|Find\s*N|Razr/i;

let cachedHighEntropyHints: {
  isAndroidOrIOS: boolean;
  isFoldableModel: boolean;
} = {
  isAndroidOrIOS: false,
  isFoldableModel: false,
};

export function isValidViewportViewMode(value: unknown): value is ViewportViewMode {
  return value === 'desktop' || value === 'tablet' || value === 'phone';
}

export function isValidViewportPreference(value: unknown): value is ViewportViewPreference {
  return value === 'auto' || isValidViewportViewMode(value);
}

export function resolveScreenMode(
  resolvedViewMode: ViewportViewMode,
  orientation: 'portrait' | 'landscape'
): ScreenMode {
  if (resolvedViewMode === 'phone') return 'phone';
  if (resolvedViewMode === 'tablet') {
    return orientation === 'portrait' ? 'tablet-portrait' : 'tablet-landscape';
  }
  return 'desktop';
}

export function readSavedViewportPreference(): ViewportViewPreference {
  return 'auto';
}

export function readSavedViewportMode(): ViewportViewMode | null {
  const pref = readSavedViewportPreference();
  return pref === 'auto' ? null : pref;
}

export function readSavedTextScale(): TextScalePreference {
  if (typeof window === 'undefined') return 'normal';
  try {
    const saved = window.localStorage.getItem(TEXT_SCALE_STORAGE_KEY);
    if (saved === 'lg' || saved === 'xl') return saved;
  } catch {
    // Ignore storage access errors in restricted iframes
  }
  return 'normal';
}

export function detectDeviceFormFactor(): {
  device: DeviceFormFactor;
  orientation: 'portrait' | 'landscape';
} {
  if (typeof window === 'undefined') {
    return { device: 'desktop', orientation: 'landscape' };
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  const screenW = window.screen?.width || w;
  const screenH = window.screen?.height || h;
  const dpr = window.devicePixelRatio || 1;
  const viewportOrientation: 'portrait' | 'landscape' = w >= h ? 'landscape' : 'portrait';
  const screenOrientType = window.screen?.orientation?.type;
  const hardwareOrientation: 'portrait' | 'landscape' = screenOrientType?.startsWith('landscape')
    ? 'landscape'
    : screenOrientType?.startsWith('portrait')
      ? 'portrait'
      : viewportOrientation;

  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const hasAnyCoarsePointer = window.matchMedia('(any-pointer: coarse)').matches;
  const hasHover = window.matchMedia('(hover: hover)').matches;
  const hasTouch = navigator.maxTouchPoints > 0;
  const hasMultiTouch = navigator.maxTouchPoints > 1;
  const ua = navigator.userAgent || '';
  const uaData = (navigator as NavigatorWithUAData).userAgentData;

  const isExplicitFoldableUA =
    FOLDABLE_UA_PATTERN.test(ua) || cachedHighEntropyHints.isFoldableModel;
  const isMobileOrTabletUA =
    MOBILE_OR_TABLET_UA_PATTERN.test(ua) || cachedHighEntropyHints.isAndroidOrIOS;
  const isUADataMobileOrAndroid =
    uaData?.mobile === true || /Android|iOS/i.test(uaData?.platform ?? '');

  const isIPadOSDesktopUA = /Macintosh/i.test(ua) && hasMultiTouch;

  const isAndroidDesktopSiteUA =
    /Linux/i.test(ua) && !/CrOS/i.test(ua) && (hasMultiTouch || hasAnyCoarsePointer);

  const hasDualSegment =
    window.matchMedia('(horizontal-viewport-segments: 2)').matches ||
    window.matchMedia('(vertical-viewport-segments: 2)').matches;

  const isViewportInflatedByDesktopSite = hasTouch && screenW > 0 && w > screenW * 1.05;

  const screenMin = Math.min(screenW, screenH);
  const screenMax = Math.max(screenW, screenH);
  const screenAspect = screenMin > 0 ? screenMax / screenMin : 1;

  const isDesktopOS = /Windows NT|Macintosh|CrOS/i.test(ua) && !isIPadOSDesktopUA;
  const isCompactTouchHandheld =
    !isDesktopOS &&
    hasTouch &&
    hasAnyCoarsePointer &&
    screenMin > 0 &&
    screenMin <= 960 &&
    screenMax <= 1400;

  const isTouchHandheld =
    isExplicitFoldableUA ||
    isMobileOrTabletUA ||
    isUADataMobileOrAndroid ||
    isAndroidDesktopSiteUA ||
    isIPadOSDesktopUA ||
    isCoarsePointer ||
    (!hasHover && hasTouch) ||
    hasDualSegment ||
    isViewportInflatedByDesktopSite ||
    isCompactTouchHandheld;

  if (!isTouchHandheld) {
    return { device: 'desktop', orientation: viewportOrientation };
  }

  // Use hardware orientation on touch devices so soft keyboards / mobile address bars never flip portrait/landscape
  const orientation = hardwareOrientation;
  const effectiveW = isViewportInflatedByDesktopSite ? Math.min(w, screenW) : w;

  if (effectiveW < 360 || (isExplicitFoldableUA && effectiveW <= 430)) {
    return { device: 'foldable-cover', orientation };
  }

  if (orientation === 'landscape' && screenMin > 0 && screenMin <= 500) {
    return { device: 'bar-phone-landscape', orientation };
  }

  if (effectiveW < 640) {
    return { device: 'bar-phone', orientation };
  }

  const isIPad = /iPad/i.test(ua) || isIPadOSDesktopUA;
  const isNearSquareHardware =
    !isIPad && screenAspect >= 1 && screenAspect <= 1.32 && screenMax <= 1100;
  const isCompactHighDpiFoldable =
    !isIPad && dpr >= 2 && screenAspect <= 1.32 && screenMax <= 1100 && screenMin <= 900;

  if (
    isExplicitFoldableUA ||
    hasDualSegment ||
    isNearSquareHardware ||
    isCompactHighDpiFoldable
  ) {
    return { device: 'foldable-unfolded', orientation };
  }

  return { device: 'tablet', orientation };
}

export function detectDefaultViewportMode(): ViewportViewMode {
  if (typeof window === 'undefined') return 'desktop';
  const { device } = detectDeviceFormFactor();
  const w = window.innerWidth;

  if (
    device === 'foldable-cover' ||
    device === 'bar-phone' ||
    device === 'bar-phone-landscape' ||
    device === 'foldable-unfolded'
  ) {
    return 'phone';
  }

  if (device === 'tablet') {
    return 'tablet';
  }

  if (w < 640) return 'phone';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

export function resolveActiveViewportState(
  prefOverride?: ViewportViewPreference
): ViewportModeChangeDetail {
  const preference = prefOverride ?? readSavedViewportPreference();
  const { device, orientation } = detectDeviceFormFactor();
  const autoMode = detectDefaultViewportMode();
  const resolved: ViewportViewMode = preference === 'auto' ? autoMode : preference;
  const screenMode = resolveScreenMode(resolved, orientation);
  return { preference, resolved, screenMode, device, orientation };
}

export function applyViewportPreference(
  preference: ViewportViewPreference,
  persist = true
): ViewportModeChangeDetail {
  const detail = resolveActiveViewportState(preference);
  if (typeof window === 'undefined') return detail;

  const root = document.documentElement;
  const changed =
    root.dataset.device !== detail.device ||
    root.dataset.orientation !== detail.orientation ||
    root.dataset.viewPref !== detail.preference ||
    root.dataset.viewMode !== detail.resolved ||
    root.dataset.screenMode !== detail.screenMode;

  if (changed) {
    root.dataset.device = detail.device;
    root.dataset.orientation = detail.orientation;
    root.dataset.viewPref = detail.preference;
    root.dataset.viewMode = detail.resolved;
    root.dataset.screenMode = detail.screenMode;
  }

  if (persist) {
    try {
      window.localStorage.setItem(VIEWPORT_PREF_STORAGE_KEY, detail.preference);
      if (detail.preference === 'auto') {
        window.localStorage.removeItem(VIEWPORT_MODE_STORAGE_KEY);
      } else {
        window.localStorage.setItem(VIEWPORT_MODE_STORAGE_KEY, detail.preference);
      }
    } catch {
      // Ignore storage access errors in restricted iframes
    }
  }

  if (changed || persist) {
    window.dispatchEvent(
      new CustomEvent<ViewportModeChangeDetail>(VIEWPORT_MODE_EVENT, { detail })
    );
  }
  return detail;
}

export function applyViewportViewMode(mode: ViewportViewMode, persist = true): void {
  applyViewportPreference(mode, persist);
}

export function applyTextScaleToDocument(scale: TextScalePreference): void {
  if (typeof document === 'undefined') return;
  if (scale === 'normal') {
    delete document.documentElement.dataset.textScale;
  } else {
    document.documentElement.dataset.textScale = scale;
  }
  try {
    window.localStorage.setItem(TEXT_SCALE_STORAGE_KEY, scale);
  } catch {
    // Ignore storage access errors
  }
}

export interface ScreenAdaptationContextValue {
  /** Canonical 4-mode responsive adaptation: 'phone' | 'tablet-portrait' | 'tablet-landscape' | 'desktop' */
  screenMode: ScreenMode;
  /** Coarse 3-tier mode: 'phone' | 'tablet' | 'desktop' */
  viewMode: ViewportViewMode;
  device: DeviceFormFactor;
  orientation: 'portrait' | 'landscape';
  preference: ViewportViewPreference;
  setViewportPreference: (pref: ViewportViewPreference) => void;
  /** Senior-friendly A / A+ / A++ text scale preference */
  textScale: TextScalePreference;
  setTextScale: (scale: TextScalePreference) => void;
  cycleTextScale: () => void;
}

const DEFAULT_ADAPTATION_STATE: ViewportModeChangeDetail = {
  preference: 'auto',
  resolved: 'desktop',
  screenMode: 'desktop',
  device: 'desktop',
  orientation: 'landscape',
};

const ScreenAdaptationContext = createContext<ScreenAdaptationContextValue>({
  screenMode: 'desktop',
  viewMode: 'desktop',
  device: 'desktop',
  orientation: 'landscape',
  preference: 'auto',
  setViewportPreference: () => {},
  textScale: 'normal',
  setTextScale: () => {},
  cycleTextScale: () => {},
});

export function useScreenAdaptation(): ScreenAdaptationContextValue {
  return useContext(ScreenAdaptationContext);
}

/**
 * V2 Responsive Adaptation Framework (`ScreenAdaptationProvider`)
 * Automatically detects the 4 canonical screen modes:
 *  - `phone` (Phone)
 *  - `tablet-portrait` (Tablet Portrait)
 *  - `tablet-landscape` (Tablet Landscape)
 *  - `desktop` (Desktop)
 * Syncs `data-screen-mode`, `data-view-mode`, `data-orientation`, `data-device`, and
 * `data-text-scale` (`A / A+ / A++`) on `<html>`, ignoring height-only mobile address-bar
 * animations so `min-h-svh` layouts never suffer scroll jumps.
 */
export function ScreenAdaptationProvider({ children }: { children?: ReactNode }) {
  // Always initialize deterministically so SSR HTML and initial client hydration match 100%;
  // real viewport mode & saved textScale are synced immediately after mount via queueMicrotask.
  const [viewportState, setViewportState] = useState<ViewportModeChangeDetail>(
    DEFAULT_ADAPTATION_STATE
  );
  const [textScale, setTextScaleState] = useState<TextScalePreference>('normal');

  const setTextScale = useCallback((next: TextScalePreference) => {
    setTextScaleState(next);
    applyTextScaleToDocument(next);
  }, []);

  const cycleTextScale = useCallback(() => {
    setTextScaleState((prev) => {
      const next: TextScalePreference =
        prev === 'normal' ? 'lg' : prev === 'lg' ? 'xl' : 'normal';
      applyTextScaleToDocument(next);
      return next;
    });
  }, []);

  const setViewportPreference = useCallback((pref: ViewportViewPreference) => {
    const nextDetail = applyViewportPreference(pref, true);
    setViewportState(nextDetail);
  }, []);

  useEffect(() => {
    let lastInnerWidth = window.innerWidth;
    let lastScreenOrient = window.screen?.orientation?.type ?? '';
    let resizeTimer: number | null = null;

    const apply = () => {
      lastInnerWidth = window.innerWidth;
      lastScreenOrient = window.screen?.orientation?.type ?? '';
      const detail = applyViewportPreference(readSavedViewportPreference(), false);
      setViewportState((prev) =>
        prev.screenMode === detail.screenMode &&
        prev.resolved === detail.resolved &&
        prev.device === detail.device &&
        prev.orientation === detail.orientation &&
        prev.preference === detail.preference
          ? prev
          : detail
      );
    };

    // Ignore height-only resize events (mobile address-bar collapse/expand & soft keyboard)
    // to prevent layout recalculations and scroll-jump feedback loops.
    const onResize = () => {
      const currentWidth = window.innerWidth;
      const currentOrient = window.screen?.orientation?.type ?? '';
      const widthChanged = Math.abs(currentWidth - lastInnerWidth) >= 4;
      const orientChanged = currentOrient !== lastScreenOrient;
      if (!widthChanged && !orientChanged) return;

      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null;
        apply();
      }, 150);
    };

    const onExternalViewportEvent = (event: Event) => {
      const custom = event as CustomEvent<ViewportModeChangeDetail>;
      if (custom.detail?.screenMode) {
        setViewportState(custom.detail);
      }
    };

    // Sync initial DOM attributes and saved state on mount asynchronously via microtask (React 19 compliant)
    const savedScale = readSavedTextScale();
    if (savedScale === 'lg' || savedScale === 'xl') {
      document.documentElement.dataset.textScale = savedScale;
    } else {
      delete document.documentElement.dataset.textScale;
    }

    try {
      if (!window.localStorage.getItem(VIEWPORT_PREF_STORAGE_KEY)) {
        window.localStorage.removeItem(VIEWPORT_MODE_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }

    queueMicrotask(() => {
      if (savedScale !== 'normal') {
        setTextScaleState(savedScale);
      }
      apply();
    });

    // Query Chromium UA Client Hints for real hardware model/platform
    const uaData = (navigator as NavigatorWithUAData).userAgentData;
    if (uaData?.getHighEntropyValues) {
      uaData
        .getHighEntropyValues(['model', 'platform', 'mobile'])
        .then((values) => {
          const isAndroidOrIOS =
            values.mobile === true || /Android|iOS/i.test(values.platform ?? '');
          const isFoldableModel = FOLDABLE_UA_PATTERN.test(values.model ?? '');
          if (
            isAndroidOrIOS !== cachedHighEntropyHints.isAndroidOrIOS ||
            isFoldableModel !== cachedHighEntropyHints.isFoldableModel
          ) {
            cachedHighEntropyHints = { isAndroidOrIOS, isFoldableModel };
            apply();
          }
        })
        .catch(() => {});
    }

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', apply, { passive: true });
    window.addEventListener(VIEWPORT_MODE_EVENT, onExternalViewportEvent);
    window.screen?.orientation?.addEventListener?.('change', apply);

    const pointerMq = window.matchMedia('(pointer: coarse)');
    const anyPointerMq = window.matchMedia('(any-pointer: coarse)');
    const dualSegmentMq = window.matchMedia('(horizontal-viewport-segments: 2)');
    pointerMq.addEventListener('change', apply);
    anyPointerMq.addEventListener('change', apply);
    dualSegmentMq.addEventListener('change', apply);

    return () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', apply);
      window.removeEventListener(VIEWPORT_MODE_EVENT, onExternalViewportEvent);
      window.screen?.orientation?.removeEventListener?.('change', apply);
      pointerMq.removeEventListener('change', apply);
      anyPointerMq.removeEventListener('change', apply);
      dualSegmentMq.removeEventListener('change', apply);
    };
  }, []);

  const contextValue = useMemo<ScreenAdaptationContextValue>(
    () => ({
      screenMode: viewportState.screenMode,
      viewMode: viewportState.resolved,
      device: viewportState.device,
      orientation: viewportState.orientation,
      preference: viewportState.preference,
      setViewportPreference,
      textScale,
      setTextScale,
      cycleTextScale,
    }),
    [viewportState, setViewportPreference, textScale, setTextScale, cycleTextScale]
  );

  return (
    <ScreenAdaptationContext.Provider value={contextValue}>
      {children ?? null}
    </ScreenAdaptationContext.Provider>
  );
}
