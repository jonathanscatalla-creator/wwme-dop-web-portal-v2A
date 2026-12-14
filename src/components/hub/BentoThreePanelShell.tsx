'use client';

import type { ReactNode } from 'react';
import type { ScreenMode } from '@/components/providers/ScreenAdaptationProvider';
import { cn } from '@/lib/utils';

export interface BentoThreePanelShellProps {
  /** Active screen mode — expected to be 'desktop' or 'tablet-landscape' */
  screenMode: ScreenMode;
  /** Top full-width compact banner (~120–132px, spanning 100% of main workspace) */
  banner?: ReactNode;
  /** Left Panel (col-span-5): 2×2 role matrix for Board roles, or Role Encouragement & Journey Panel for Non-Board tiers */
  leftPanel: ReactNode;
  /** Middle Panel (col-span-3): Daily 10/10 Dialogue Question card stretching full height */
  middlePanel: ReactNode;
  /** Top-Right Panel (col-span-4, upper half): Role-specific workspace/overview card */
  topRightPanel: ReactNode;
  /** Bottom-Right Panel (col-span-4, lower half): Sustain the Next Weekend 3×2 mini-widget card */
  bottomRightPanel: ReactNode;
  /** Optional content rendered cleanly below the 3-panel hero Bento grid */
  belowGrid?: ReactNode;
  /** Accessible section label for the 3-panel Bento grid */
  ariaLabel?: string;
  /** Optional additional wrapper className */
  className?: string;
}

/**
 * Unified 3-Panel Bento Layout Shell for Desktop (`mode === 'desktop'`) and
 * Tablet Landscape (`mode === 'tablet-landscape'`) across ALL portal roles.
 *
 * Enforces the exact 5 / 3 / 4 horizontal proportion (`grid-cols-12 items-stretch`)
 * immediately without `lg:` gating so Tablet Landscape never collapses into stacked columns.
 */
export function BentoThreePanelShell({
  screenMode,
  banner,
  leftPanel,
  middlePanel,
  topRightPanel,
  bottomRightPanel,
  belowGrid,
  ariaLabel = '3-Panel Bento Workspace',
  className,
}: BentoThreePanelShellProps) {
  const isTabletLandscape = screenMode === 'tablet-landscape';

  return (
    <div
      className={cn(
        'min-w-0 overflow-x-clip',
        isTabletLandscape ? 'space-y-3' : 'space-y-4',
        className
      )}
    >
      {/* Top Full-Width Compact Banner */}
      {banner ? <div className="min-w-0 w-full">{banner}</div> : null}

      {/* Main 3-Panel Grid (Strict 5 / 3 / 4 Proportion) */}
      <section
        aria-label={ariaLabel}
        className={cn(
          'bento-3panel-grid grid min-w-0 grid-cols-12 items-stretch',
          isTabletLandscape ? 'gap-3' : 'gap-4'
        )}
      >
        {/* Left Panel (5/12 width) */}
        <div className="col-span-5 flex min-w-0 flex-col">{leftPanel}</div>

        {/* Middle Panel (3/12 width): Full-height Daily 10/10 Dialogue Question */}
        <div className="col-span-3 flex min-w-0 flex-col [&>*]:flex-1">{middlePanel}</div>

        {/* Right Panel (4/12 width): Stacked Top-Right + Bottom-Right (50/50 height split) */}
        <div
          className={cn(
            'col-span-4 flex min-w-0 flex-col',
            isTabletLandscape ? 'gap-3' : 'gap-4'
          )}
        >
          <div className="flex min-w-0 flex-1 flex-col [&>*]:flex-1">{topRightPanel}</div>
          <div className="flex min-w-0 flex-1 flex-col [&>*]:flex-1">{bottomRightPanel}</div>
        </div>
      </section>

      {/* Optional Below-the-Fold Content */}
      {belowGrid ? (
        <div className={cn('min-w-0', isTabletLandscape ? 'space-y-3' : 'space-y-4')}>
          {belowGrid}
        </div>
      ) : null}
    </div>
  );
}
