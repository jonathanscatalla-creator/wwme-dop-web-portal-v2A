'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronUp, FlaskConical, RotateCcw, X } from 'lucide-react';
import { useCommunioStore } from '@/store/useCommunioStore';
import {
  BYPASS_AUTH_FOR_TESTING,
  getTestingRolePreset,
  isZetSuperAdminRole,
  TESTING_ROLE_PRESETS,
  type TestingRoleGroup,
  type TestingRolePresetId,
} from '@/lib/testing-auth';
import { cn } from '@/lib/utils';

const TESTING_ROLE_GROUPS: readonly TestingRoleGroup[] = [
  'Zone Ecclesial Team (ZET)',
  'The Four Pillars',
  'Presenting Teams (Tier A)',
  'Encountered Couples',
];

interface TestingRoleSwitcherProps {
  /** 'inline' renders a compact select for sidebar/drawer footers; 'floating' renders an unobtrusive floating pill. */
  variant?: 'inline' | 'floating';
  /** Optional callback invoked after switching role (e.g., to close mobile drawer). */
  onRoleSelected?: () => void;
  className?: string;
}

/**
 * Interactive Testing Role Switcher — strictly available ONLY to authenticated ZET Super Admins
 * (`zet_couple` / `zet_priest`) so ZET can preview all 13 Pillar, Presenting Team, and Member views
 * without giving non-ZET users access to role switching.
 */
export function TestingRoleSwitcher({
  variant = 'inline',
  onRoleSelected,
  className,
}: TestingRoleSwitcherProps) {
  const isAuthenticated = useCommunioStore((s) => s.isAuthenticated);
  const authenticatedRole = useCommunioStore((s) => s.authenticatedRole);
  const activeRole = useCommunioStore((s) => s.activeRole);
  const testingRolePresetId = useCommunioStore((s) => s.testingRolePresetId);
  const selectTestingRolePreset = useCommunioStore((s) => s.selectTestingRolePreset);
  const resetActiveRoleToAuthenticated = useCommunioStore(
    (s) => s.resetActiveRoleToAuthenticated
  );

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open || variant !== 'floating') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [open, variant]);

  const canUseTestRole =
    BYPASS_AUTH_FOR_TESTING ||
    (isAuthenticated && isZetSuperAdminRole(authenticatedRole));

  if (!canUseTestRole) return null;

  const activePreset = getTestingRolePreset(testingRolePresetId);
  const isPreviewingOtherRole = activeRole !== authenticatedRole;

  const handleSelect = (presetId: TestingRolePresetId) => {
    selectTestingRolePreset(presetId);
    setOpen(false);
    onRoleSelected?.();
  };

  const handleResetToZet = () => {
    resetActiveRoleToAuthenticated();
    setOpen(false);
    onRoleSelected?.();
  };

  if (variant === 'inline') {
    return (
      <div className={cn('space-y-1.5', className)}>
        <div className="flex items-center justify-between gap-2">
          <label className="flex items-center gap-1.5 text-[11px] font-medium text-[#CB333B]">
            <FlaskConical className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Test Role (ZET Only)</span>
          </label>
          {isPreviewingOtherRole && (
            <button
              type="button"
              onClick={handleResetToZet}
              className="inline-flex cursor-pointer items-center gap-1 text-[10px] font-semibold text-[#007a82] hover:text-[#CB333B] hover:underline"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>
        <select
          aria-label="Test Role (ZET Only)"
          value={activePreset.id}
          onChange={(e) => handleSelect(e.target.value as TestingRolePresetId)}
          className="min-h-[44px] w-full truncate cursor-pointer rounded-xl border border-[#CB333B]/35 bg-[#FFF9F6] px-2.5 text-xs font-medium text-[#53565A] transition-colors hover:border-[#CB333B] hover:bg-white focus:border-[#CB333B] focus:outline-none"
        >
          {TESTING_ROLE_GROUPS.map((group) => (
            <optgroup key={group} label={group}>
              {TESTING_ROLE_PRESETS.filter((p) => p.group === group).map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        'fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2 safe-pb',
        className
      )}
    >
      {open && (
        <div
          role="region"
          aria-label="Select Test Role"
          className="w-[min(92vw,320px)] max-h-[70svh] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl flex flex-col"
        >
          <div className="flex items-center justify-between gap-2 border-b border-gray-100 bg-[#FAF9F6] px-3.5 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <FlaskConical className="h-4 w-4 shrink-0 text-[#CB333B]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-heading text-xs font-semibold text-[#53565A]">
                  Test Role
                </p>
                <p className="truncate text-[10px] font-normal text-[#53565A]/70">
                  ZET Super Admin · Role &amp; RBAC preview
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {isPreviewingOtherRole && (
                <button
                  type="button"
                  onClick={handleResetToZet}
                  className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg border border-[#00A3AD]/35 bg-[#00A3AD]/10 px-2 text-[10px] font-semibold text-[#007a82] hover:bg-[#00A3AD]/20"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  ZET
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Test Role menu"
                className="inline-flex min-h-[36px] min-w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full text-[#53565A] hover:bg-gray-200/60 hover:text-[#CB333B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-2.5">
            {TESTING_ROLE_GROUPS.map((group) => (
              <div key={group} className="space-y-1">
                <p className="px-2.5 pt-1 text-[10px] font-semibold uppercase tracking-wider text-[#53565A]/60">
                  {group}
                </p>
                <div className="space-y-0.5">
                  {TESTING_ROLE_PRESETS.filter((p) => p.group === group).map((preset) => {
                    const isSelected = preset.id === activePreset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelect(preset.id)}
                        className={cn(
                          'flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors',
                          isSelected
                            ? 'bg-[#FFF5F5] font-semibold text-[#CB333B]'
                            : 'font-normal text-[#53565A] hover:bg-[#FAF9F6] hover:text-[#CB333B]'
                        )}
                      >
                        <span className="min-w-0 break-words">{preset.label}</span>
                        {isSelected && (
                          <Check className="h-4 w-4 shrink-0 text-[#CB333B]" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={`Test Role: ${activePreset.shortLabel}. Tap to switch role.`}
        className="inline-flex min-h-[44px] max-w-[240px] cursor-pointer items-center gap-2 rounded-full border border-[#CB333B]/35 bg-white/95 px-3.5 py-2 text-xs font-medium text-[#53565A] shadow-lg backdrop-blur-md transition-colors hover:border-[#CB333B] hover:bg-white"
      >
        <span
          aria-hidden="true"
          className="inline-flex h-2 w-2 shrink-0 rounded-full bg-[#CB333B]"
        />
        <span className="shrink-0 font-semibold text-[#CB333B]">Test Role</span>
        <span className="truncate font-normal text-[#53565A]">{activePreset.shortLabel}</span>
        <ChevronUp
          className={cn(
            'h-3.5 w-3.5 shrink-0 text-[#53565A]/70 transition-transform duration-150',
            open && 'rotate-180'
          )}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
