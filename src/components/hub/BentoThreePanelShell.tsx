'use client';

import type { ReactNode } from 'react';
import type { ScreenMode } from '@/components/providers/ScreenAdaptationProvider';
import { cn } from '@/lib/utils';

export interface BentoThreePanelShellProps {
  /** Active screen mode — expected to be 'desktop' or 'tablet-landscape' */
  screenMode: ScreenMode;
  /** Top full-width compact banner (~116–128px, spanning 100% of main workspace) */
  banner?: ReactNode;
  /** Left Panel (col-span-2 row-span-2): 2×2 role matrix for Board roles, or Role Encouragement & Journey Panel for Non-Board tiers */
  leftPanel: ReactNode;
  /** Middle Panel (col-span-2 row-span-2): Daily 10/10 Dialogue Question card (full 1/3 width × 2 rows tall) */
  middlePanel: ReactNode;
  /** Top-Right Panel (col-span-2 row-span-1): Role-specific workspace/overview card */
  topRightPanel: ReactNode;
  /** Bottom-Right Panel (col-span-2 row-span-1): Sustain the Next Weekend 3×2 mini-widget card */
  bottomRightPanel: ReactNode;
  /** Optional content rendered cleanly below the 6×2 Bento grid */
  belowGrid?: ReactNode;
  /** Accessible section label for the 6×2 Bento grid */
  ariaLabel?: string;
  /** Optional additional wrapper className */
  className?: string;
}

/**
 * Unified Strict 6×2 Bento Grid Shell for Desktop (`mode === 'desktop'`) and
 * Tablet Landscape (`mode === 'tablet-landscape'`) across ALL portal roles.
 *
 * Geometry: `grid-cols-6 grid-rows-2` with bounded viewport height so all 2 rows
 * fit cleanly above the fold:
 *   - Left:         `col-span-2 row-span-2` (2×2 units, 33.3% width)
 *   - Middle:       `col-span-2 row-span-2` (2×2 units, 33.3% width)
 *   - Top-Right:    `col-span-2 row-span-1` (2×1 units, 33.3% width)
 *   - Bottom-Right: `col-span-2 row-span-1` (2×1 units, 33.3% width)
 */
export function BentoThreePanelShell({
  screenMode,
  banner,
  leftPanel,
  middlePanel,
  topRightPanel,
  bottomRightPanel,
  belowGrid,
  ariaLabel = '6x2 Bento Workspace',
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

      {/* Main Strict 6-Column × 2-Row Bento Grid (Equal 1/3 Width Panels, Equal 1fr Rows) */}
      <section
        aria-label={ariaLabel}
        className={cn(
          'bento-6x2-grid grid min-w-0 grid-cols-6 grid-rows-2',
          isTabletLandscape
            ? 'h-[calc(100svh-13.5rem)] min-h-[430px] max-h-[540px] gap-3'
            : 'h-[calc(100svh-14.5rem)] min-h-[460px] max-h-[580px] gap-4'
        )}
      >
        {/* Left Group (2 units wide × 2 units tall) */}
        <div className="col-span-2 row-span-2 flex min-h-0 min-w-0 flex-col overflow-hidden">
          {leftPanel}
        </div>

        {/* Middle Widget (2 units wide × 2 units tall): Daily 10/10 Dialogue Question */}
        <div className="col-span-2 row-span-2 flex min-h-0 min-w-0 flex-col overflow-hidden [&>*]:h-full [&>*]:min-h-0">
          {middlePanel}
        </div>

        {/* Top-Right Widget (2 units wide × 1 unit tall): Role Overview / Upcoming Weekend */}
        <div className="col-span-2 row-span-1 flex min-h-0 min-w-0 flex-col overflow-hidden [&>*]:h-full [&>*]:min-h-0">
          {topRightPanel}
        </div>

        {/* Bottom-Right Widget (2 units wide × 1 unit tall): Sustain the Next Weekend */}
        <div className="col-span-2 row-span-1 flex min-h-0 min-w-0 flex-col overflow-hidden [&>*]:h-full [&>*]:min-h-0">
          {bottomRightPanel}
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
