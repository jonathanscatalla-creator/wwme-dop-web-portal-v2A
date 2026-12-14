'use client';

import { useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Globe2,
  History,
  Info,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  Timer,
} from 'lucide-react';
import { EntityTagButton } from '@/components/ui/EntityTagButton';
import { UniversalCardModal } from '@/components/ui/UniversalCardModal';
import { SUPPORTED_DIALECTS } from '@/lib/i18n/dialects';
import type { SupportedDialect } from '@/types/communio';
import {
  NINETY_DAY_ABBREVIATIONS,
  NINETY_DAY_GUARANTEE_QUESTIONS,
  NINETY_DAY_PRAYER_INTRO,
} from '@/lib/ninety-day-guarantee';
import {
  PASTORAL_DQ_DISCLAIMER,
  type DialogueVocation,
} from '@/lib/dialogue-questions';
import { FEAST_CATEGORY_META } from '@/data/feastCompanionQuestions';
import type { ResolvedLiturgicalDay } from '@/lib/liturgicalCalendar';
import type { DqMode } from '@/lib/entry-mode';

export type DialogueSourceTab = DqMode;

const DAILY_REFLECTION_SCRIPTURES = [
  {
    ref: '1 Corinthians 13:4–7',
    verse:
      'Love is patient, love is kind… It bears all things, believes all things, hopes all things, endures all things.',
  },
  {
    ref: 'Colossians 3:14',
    verse: 'And over all these put on love, that is, the bond of perfection.',
  },
  {
    ref: 'Ephesians 4:2–3',
    verse:
      'With all humility and gentleness, with patience, bearing with one another through love, striving to preserve the unity of the spirit.',
  },
  {
    ref: 'John 13:34',
    verse:
      'I give you a new commandment: love one another. As I have loved you, so you also should love one another.',
  },
  {
    ref: 'John 15:9, 15',
    verse:
      'As the Father loves me, so I also love you. Remain in my love… I have called you friends, because I have told you everything I have heard from my Father.',
  },
  {
    ref: '1 Peter 4:8',
    verse:
      'Above all, let your love for one another be intense, because love covers a multitude of sins.',
  },
  {
    ref: 'Philippians 1:3–5',
    verse:
      'I give thanks to my God at every remembrance of you, praying always with joy in my every prayer for all of you.',
  },
];

interface DialogueGeneratorModalProps {
  open: boolean;
  onClose: () => void;
  mode: DqMode;
  onChangeMode: (mode: DqMode) => void;
  journeyDay: number; // 1..90
  onChangeJourneyDay: (day: number) => void;
  journeyQuestionText: string;
  journeyMeetingLabel: string;
  feastDateKey: string;
  onChangeFeastDateKey: (dateKey: string) => void;
  onStepFeastDate: (deltaDays: number) => void;
  onResetFeastToToday: () => void;
  resolvedFeast: ResolvedLiturgicalDay;
  feastQuestionText: string;
  vocation: DialogueVocation;
  isWidowed: boolean;
  /** Auto-detected user/couple display label for Sacred Space header (e.g. "Jay ❤️ Ana" or "Fr. Edgar") */
  sacredSpaceLabel?: string;
  activeDialect: SupportedDialect;
  onChangeDialect: (dialect: SupportedDialect) => void;
  aspectLabels: Record<string, string>;
  selectedAspect: string;
  onSelectAspect: (aspect: string) => void;
  currentAspectLabel: string;
  randomQuestionText: string;
  randomPoolCount: number;
  onNextRandomQuestion: () => void;
  copiedQuestion: boolean;
  onCopyQuestion: () => void;
  timerPhase: 'writing' | 'sharing';
  timerRunning: boolean;
  secondsLeft: number;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onSwitchTimerPhase: () => void;
  dqHeading: string;
  dqPrivacyNote: string;
}

function formatTimer(secs: number) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function DialogueGeneratorModal({
  open,
  onClose,
  mode,
  onChangeMode,
  journeyDay,
  onChangeJourneyDay,
  journeyQuestionText,
  journeyMeetingLabel,
  feastDateKey,
  onChangeFeastDateKey,
  onStepFeastDate,
  onResetFeastToToday,
  resolvedFeast,
  feastQuestionText,
  vocation,
  isWidowed,
  sacredSpaceLabel,
  activeDialect,
  onChangeDialect,
  aspectLabels,
  selectedAspect,
  onSelectAspect,
  currentAspectLabel,
  randomQuestionText,
  randomPoolCount,
  onNextRandomQuestion,
  copiedQuestion,
  onCopyQuestion,
  timerPhase,
  timerRunning,
  secondsLeft,
  onToggleTimer,
  onResetTimer,
  onSwitchTimerPhase,
  dqHeading,
  dqPrivacyNote,
}: DialogueGeneratorModalProps) {
  const [showTimerPanel, setShowTimerPanel] = useState(false);
  const [showGuidelinesPanel, setShowGuidelinesPanel] = useState(false);

  const ninetyDayIndex = Math.max(0, Math.min(89, journeyDay - 1));
  const scripture =
    DAILY_REFLECTION_SCRIPTURES[ninetyDayIndex % DAILY_REFLECTION_SCRIPTURES.length];

  const previousDays = [1, 2, 3].map((offset) => {
    const dayNum = ((journeyDay - 1 - offset + 90) % 90) + 1;
    return {
      day: dayNum,
      item: NINETY_DAY_GUARANTEE_QUESTIONS[dayNum - 1],
    };
  });

  const handleRandomJourneyDay = () => {
    const next = Math.floor(Math.random() * 90) + 1;
    onChangeJourneyDay(next === journeyDay ? (next % 90) + 1 : next);
  };

  const pastoralDisclaimer = PASTORAL_DQ_DISCLAIMER[vocation];
  const feastCategoryMeta = FEAST_CATEGORY_META[resolvedFeast.entry.category];
  const isTimerVisible = showTimerPanel || timerRunning || secondsLeft < 600;

  const headerCategory = sacredSpaceLabel
    ? `Sacred Space • ${sacredSpaceLabel}`
    : vocation === 'couple'
      ? 'Sacred Space • For Couples'
      : isWidowed
        ? 'Sacred Space • Personal & Scripture'
        : 'Sacred Space • For Priests & Religious';

  const handleStartOrPauseSession = () => {
    setShowTimerPanel(true);
    onToggleTimer();
  };

  const renderCardActionChips = (borderToneClass: string) => (
    <div
      className={`grid grid-cols-3 gap-1.5 sm:gap-2 border-t pt-3 ${borderToneClass}`}
    >
      <button
        type="button"
        onClick={() => {
          setShowTimerPanel((prev) => !prev);
          if (!timerRunning && !showTimerPanel) {
            onToggleTimer();
          }
        }}
        className={`inline-flex min-h-[40px] sm:min-h-[42px] min-w-0 cursor-pointer items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${
          timerRunning
            ? 'border-[#CB333B] bg-[#CB333B] text-white shadow-2xs'
            : showTimerPanel
              ? 'border-[#CB333B]/45 bg-[#FFF5F5] text-[#CB333B]'
              : 'border-gray-200/90 bg-white text-[#53565A] hover:border-[#CB333B]/40 hover:text-[#CB333B]'
        }`}
      >
        <Timer className="h-3.5 w-3.5 shrink-0" />
        <span className="tabular-nums">
          {timerRunning || secondsLeft < 600 ? formatTimer(secondsLeft) : '10m Timer'}
        </span>
      </button>

      <button
        type="button"
        onClick={onCopyQuestion}
        className={`inline-flex min-h-[40px] sm:min-h-[42px] min-w-0 cursor-pointer items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${
          copiedQuestion
            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
            : 'border-gray-200/90 bg-white text-[#53565A] hover:border-[#00A3AD]/50 hover:text-[#007a82]'
        }`}
      >
        {copiedQuestion ? (
          <>
            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5 shrink-0" />
            <span>Copy</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={() => setShowGuidelinesPanel((prev) => !prev)}
        aria-expanded={showGuidelinesPanel}
        className={`inline-flex min-h-[40px] sm:min-h-[42px] min-w-0 cursor-pointer items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${
          showGuidelinesPanel
            ? 'border-[#F0B323] bg-[#FFF8E1] text-[#8A6100]'
            : 'border-gray-200/90 bg-white text-[#53565A] hover:border-[#F0B323] hover:text-[#8A6100]'
        }`}
      >
        <BookOpen className="h-3.5 w-3.5 shrink-0" />
        <span>Guidelines</span>
      </button>
    </div>
  );

  return (
    <UniversalCardModal
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
      modalType="dialogue"
      entityId={
        mode === 'feast_365'
          ? `feast-${resolvedFeast.dateKey}`
          : mode === 'journey_90'
            ? `day-${journeyDay}`
            : `random-${vocation}`
      }
      entityCategory={headerCategory}
      title={dqHeading}
      maxWidthClass="max-w-2xl"
      footer={
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={handleStartOrPauseSession}
            className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#CB333B] px-5 py-2.5 font-heading text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#B02A31] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CB333B] focus-visible:ring-offset-2"
          >
            {timerRunning ? (
              <>
                <Pause className="h-4 w-4 shrink-0" />
                <span className="tabular-nums">
                  Pause Dialogue Session · {formatTimer(secondsLeft)}
                </span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 shrink-0" />
                <span>
                  {secondsLeft < 600
                    ? `Resume Dialogue Session · ${formatTimer(secondsLeft)}`
                    : 'Start Dialogue Session'}
                </span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center rounded-xl px-4 py-1.5 text-xs font-medium text-[#53565A]/80 transition-colors hover:bg-gray-100 hover:text-[#CB333B]"
          >
            Close Sacred Space
          </button>
        </div>
      }
    >
      <div className="space-y-3.5">
        {/* Compact Top Row: WEDS Rhythm + 5-Dialect Selector */}
        <div className="flex items-center justify-between gap-2 min-w-0">
          <span className="text-[11px] sm:text-xs font-normal text-[#53565A]/80 truncate">
            WEDS · Write · Exchange · Dialogue · Share
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            <Globe2 className="h-3.5 w-3.5 shrink-0 text-[#53565A]/65" aria-hidden="true" />
            <select
              aria-label="Select Dialogue Question Dialect"
              value={activeDialect}
              onChange={(e) => onChangeDialect(e.target.value as SupportedDialect)}
              className="min-h-[38px] sm:min-h-[36px] cursor-pointer rounded-lg border border-gray-200 bg-[#FAFAF8] px-2 text-xs font-medium text-[#53565A] focus:border-[#CB333B] focus:outline-none"
            >
              {SUPPORTED_DIALECTS.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 3-Mode Segmented Control — Zero Truncation at 375px */}
        <div
          role="tablist"
          aria-label="Dialogue Question Generator Mode"
          className="flex items-center gap-1 rounded-2xl bg-slate-100 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'feast_365'}
            onClick={() => onChangeMode('feast_365')}
            className={`inline-flex min-h-[40px] flex-[1.2] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[11px] sm:px-2.5 sm:text-xs font-medium whitespace-nowrap transition-all ${
              mode === 'feast_365'
                ? 'bg-[#CB333B] text-white shadow-xs'
                : 'text-[#53565A] hover:text-[#CB333B]'
            }`}
          >
            <CalendarDays className="hidden sm:inline-block h-3.5 w-3.5 shrink-0" />
            <span>365-Day Feast</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'journey_90'}
            onClick={() => onChangeMode('journey_90')}
            className={`inline-flex min-h-[40px] flex-[1.25] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[11px] sm:px-2.5 sm:text-xs font-medium whitespace-nowrap transition-all ${
              mode === 'journey_90'
                ? 'bg-[#53565A] text-white shadow-xs'
                : 'text-[#53565A] hover:text-[#CB333B]'
            }`}
          >
            <Sparkles className="hidden sm:inline-block h-3.5 w-3.5 shrink-0" />
            <span>90-Day Journey</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'random'}
            onClick={() => onChangeMode('random')}
            className={`inline-flex min-h-[40px] flex-[0.8] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[11px] sm:px-2.5 sm:text-xs font-medium whitespace-nowrap transition-all ${
              mode === 'random'
                ? 'bg-[#00A3AD] text-white shadow-xs'
                : 'text-[#53565A] hover:text-[#007a82]'
            }`}
          >
            <Shuffle className="hidden sm:inline-block h-3.5 w-3.5 shrink-0" />
            <span>Random</span>
          </button>
        </div>

        {/* ===================== MODE 1: 365-DAY FEAST COMPANION ===================== */}
        {mode === 'feast_365' && (
          <>
            {/* Single-Row Compact Date Navigation Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-1.5 sm:gap-2 rounded-2xl border border-slate-200 bg-[#FAFAF8] p-1.5">
                <button
                  type="button"
                  onClick={() => onStepFeastDate(-1)}
                  aria-label="Previous liturgical day"
                  className="inline-flex min-h-[40px] sm:min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-0.5 rounded-full border border-slate-200 bg-white px-2.5 sm:px-3 py-2 text-xs font-medium text-[#53565A] whitespace-nowrap transition-colors hover:border-[#CB333B]/45 hover:text-[#CB333B]"
                >
                  <ChevronLeft className="h-3.5 w-3.5 shrink-0" />
                  <span>Prev</span>
                </button>

                <input
                  type="date"
                  aria-label="Browse another liturgical date"
                  value={feastDateKey}
                  onChange={(e) => {
                    if (e.target.value) onChangeFeastDateKey(e.target.value);
                  }}
                  className="min-h-[40px] sm:min-h-[44px] flex-1 min-w-0 cursor-pointer rounded-full border border-slate-200 bg-white px-2.5 sm:px-3 text-center text-xs sm:text-sm font-semibold text-[#53565A] tabular-nums focus:border-[#CB333B] focus:outline-none"
                />

                <button
                  type="button"
                  onClick={() => onStepFeastDate(1)}
                  aria-label="Next liturgical day"
                  className="inline-flex min-h-[40px] sm:min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-0.5 rounded-full border border-slate-200 bg-white px-2.5 sm:px-3 py-2 text-xs font-medium text-[#53565A] whitespace-nowrap transition-colors hover:border-[#CB333B]/45 hover:text-[#CB333B]"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                </button>
              </div>

              {!resolvedFeast.isToday && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={onResetFeastToToday}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#F0B323]/20 px-3 py-1 text-[11px] font-semibold text-[#8A6100] transition-colors hover:bg-[#F0B323]/35"
                  >
                    Return to Today
                  </button>
                </div>
              )}
            </div>

            {/* Daily Liturgical Companion Quote Card */}
            <div className="rounded-2xl border-2 border-[#F0B323]/65 bg-gradient-to-br from-[#FFFDF7] to-[#FFF7E0]/85 p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${feastCategoryMeta.badgeClass}`}
                >
                  <span aria-hidden="true">{feastCategoryMeta.emoji}</span>
                  <span>{feastCategoryMeta.badgeLabel}</span>
                </span>
                <span className="text-xs font-medium text-[#53565A]/80 tabular-nums">
                  {resolvedFeast.isToday ? 'Today · ' : ''}
                  {resolvedFeast.formattedDate}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="font-heading text-sm sm:text-base font-semibold text-[#53565A] break-words">
                  {resolvedFeast.entry.title}
                </h3>
                {resolvedFeast.precedenceNotice && (
                  <p className="inline-flex items-start gap-1.5 rounded-lg border border-amber-300/70 bg-amber-50/90 px-2.5 py-1 text-xs font-medium text-amber-950">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                    <span>{resolvedFeast.precedenceNotice}</span>
                  </p>
                )}
                {resolvedFeast.liturgicalNote &&
                  resolvedFeast.liturgicalNote !== resolvedFeast.precedenceNotice && (
                    <p className="text-xs font-normal text-[#53565A]/80 break-words">
                      {resolvedFeast.liturgicalNote}
                    </p>
                  )}
              </div>

              <blockquote className="font-heading text-base sm:text-xl font-medium leading-relaxed text-[#53565A] break-words">
                &ldquo;{feastQuestionText}&rdquo;
              </blockquote>

              <p className="text-xs italic font-normal leading-relaxed text-[#53565A]/80">
                {pastoralDisclaimer}
              </p>

              {/* Compact 3-Chip Action Row Inside Quote Card */}
              {renderCardActionChips('border-[#F0B323]/35')}
            </div>
          </>
        )}

        {/* ===================== MODE 2: 90-DAY JOURNEY ===================== */}
        {mode === 'journey_90' && (
          <>
            {/* Single-Row Compact Day Navigation Bar */}
            <div className="flex items-center justify-between gap-1.5 sm:gap-2 rounded-2xl border border-slate-200 bg-[#FAFAF8] p-1.5">
              <button
                type="button"
                onClick={() => onChangeJourneyDay(((journeyDay - 2 + 90) % 90) + 1)}
                aria-label="Previous day"
                className="inline-flex min-h-[40px] sm:min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-0.5 rounded-full border border-slate-200 bg-white px-2.5 sm:px-3 py-2 text-xs font-medium text-[#53565A] whitespace-nowrap transition-colors hover:border-[#CB333B]/45 hover:text-[#CB333B]"
              >
                <ChevronLeft className="h-3.5 w-3.5 shrink-0" />
                <span>Prev</span>
              </button>

              <select
                aria-label="Select 90-Day Journey Day"
                value={journeyDay}
                onChange={(e) => onChangeJourneyDay(Number(e.target.value))}
                className="min-h-[40px] sm:min-h-[44px] flex-1 min-w-0 cursor-pointer rounded-full border border-slate-200 bg-white px-3 text-center text-xs sm:text-sm font-semibold text-[#53565A] tabular-nums focus:border-[#CB333B] focus:outline-none"
              >
                {NINETY_DAY_GUARANTEE_QUESTIONS.map((q) => (
                  <option key={q.id} value={q.day}>
                    Day {q.day} of 90
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => onChangeJourneyDay((journeyDay % 90) + 1)}
                aria-label="Next day"
                className="inline-flex min-h-[40px] sm:min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-0.5 rounded-full border border-slate-200 bg-white px-2.5 sm:px-3 py-2 text-xs font-medium text-[#53565A] whitespace-nowrap transition-colors hover:border-[#CB333B]/45 hover:text-[#CB333B]"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
              </button>
            </div>

            {/* 90-Day Journey Quote Card */}
            <div className="rounded-2xl border-2 border-[#F0B323]/60 bg-gradient-to-br from-[#FFFDF7] to-[#FFF7E0]/80 p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <EntityTagButton
                  variant={vocation === 'couple' ? 'red' : 'teal'}
                  size="sm"
                  showChevron
                  target={{
                    kind: 'info',
                    category: '90-day dialogue journey',
                    title: `Day ${journeyDay} of 90 · ${journeyMeetingLabel}`,
                    subtitle:
                      vocation === 'couple'
                        ? 'WWME Philippines 90-Day Daily Dialogue'
                        : 'WWME AO2019 90-Day Priestly & Religious Journey',
                    summary: journeyQuestionText,
                    notes: NINETY_DAY_PRAYER_INTRO,
                  }}
                >
                  Day {journeyDay} · {journeyMeetingLabel}
                </EntityTagButton>

                <button
                  type="button"
                  onClick={handleRandomJourneyDay}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-[#53565A] whitespace-nowrap transition-colors hover:border-[#CB333B]/45 hover:text-[#CB333B]"
                >
                  <Shuffle className="h-3 w-3 text-[#CB333B]" />
                  <span>Random Day</span>
                </button>
              </div>

              <blockquote className="font-heading text-base sm:text-xl font-medium leading-relaxed text-[#53565A] break-words">
                <span className="font-semibold text-[#CB333B] tabular-nums">
                  Day {journeyDay} of 90:
                </span>{' '}
                &ldquo;{journeyQuestionText}&rdquo;
              </blockquote>

              <p className="text-xs italic font-normal leading-relaxed text-[#53565A]/80">
                {pastoralDisclaimer}
              </p>

              {/* Compact 3-Chip Action Row Inside Quote Card */}
              {renderCardActionChips('border-[#F0B323]/35')}
            </div>

            {/* Previous Days Quick Switcher (Couples) */}
            {vocation === 'couple' && (
              <div className="rounded-xl border border-slate-200 bg-[#FAFAF8] p-3.5 space-y-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#53565A]">
                  <History className="h-3.5 w-3.5 text-[#00A3AD]" />
                  Recent 90-Day Prompts
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {previousDays.map(({ day, item }) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onChangeJourneyDay(day)}
                      className="cursor-pointer rounded-xl border border-slate-200 bg-white p-2.5 text-left transition-all hover:border-[#CB333B]/45 hover:shadow-xs"
                    >
                      <p className="text-[11px] font-semibold text-[#CB333B] tabular-nums">
                        Day {item.day} of 90
                      </p>
                      <p className="mt-1 text-[11px] text-[#53565A]/85 line-clamp-2">
                        &ldquo;{item.question}&rdquo;
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* ===================== MODE 3: RANDOM PROMPT ===================== */}
        {mode === 'random' && (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#53565A] truncate">
                {vocation === 'couple' ? 'Couple Aspects' : 'Areas to Reflect On'}
              </span>

              <div className="flex items-center gap-1.5 shrink-0">
                {vocation === 'religious' && (
                  <button
                    type="button"
                    onClick={() =>
                      onSelectAspect(
                        selectedAspect === 'scripture_dialogue' ? 'all' : 'scripture_dialogue'
                      )
                    }
                    className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      selectedAspect === 'scripture_dialogue'
                        ? 'border-[#00A3AD] bg-[#00A3AD] text-white'
                        : 'border-slate-200 bg-white text-[#53565A] hover:border-[#00A3AD]/50'
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5 shrink-0" />
                    <span>Scripture</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onNextRandomQuestion}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-[#00A3AD] px-3.5 py-1.5 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-[#00868E]"
                >
                  <Shuffle className="h-3.5 w-3.5 shrink-0" />
                  <span>New Prompt</span>
                </button>
              </div>
            </div>

            {/* Aspect Filter Chips — Horizontal Scroll on Phone, Clean Wrap on Larger Screens */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
              <button
                type="button"
                onClick={() => onSelectAspect('all')}
                className={`min-h-[34px] shrink-0 cursor-pointer rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedAspect === 'all'
                    ? 'bg-[#53565A] text-white'
                    : 'border border-gray-200 bg-white text-[#53565A] hover:border-[#CB333B]/40'
                }`}
              >
                {vocation === 'couple' ? 'All Aspects' : 'All Areas'}
              </button>
              {Object.entries(aspectLabels).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSelectAspect(key)}
                  className={`min-h-[34px] shrink-0 cursor-pointer rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                    selectedAspect === key
                      ? vocation === 'couple'
                        ? 'bg-[#CB333B] text-white'
                        : 'bg-[#00A3AD] text-white'
                      : 'border border-gray-200 bg-white text-[#53565A] hover:border-[#00A3AD]/50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Focused Random Question Card */}
            <div className="rounded-2xl border-2 border-[#00A3AD]/40 bg-gradient-to-br from-[#F4FCFD] to-[#FFFDF7] p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <EntityTagButton
                  variant={vocation === 'couple' ? 'red' : 'teal'}
                  size="sm"
                  icon={<Sparkles className="h-3 w-3" />}
                  showChevron
                  target={{
                    kind: 'info',
                    category:
                      vocation === 'couple'
                        ? 'couple dialogue aspect'
                        : 'priest & religious dialogue area',
                    title: currentAspectLabel,
                    subtitle: dqHeading,
                    summary: randomQuestionText,
                    notes: pastoralDisclaimer,
                  }}
                >
                  {currentAspectLabel}
                </EntityTagButton>
                <span className="text-xs text-[#53565A]/75 tabular-nums">
                  {randomPoolCount} {randomPoolCount === 1 ? 'prompt' : 'prompts'}
                </span>
              </div>

              <blockquote className="font-heading text-base sm:text-xl font-medium leading-relaxed text-[#53565A] break-words">
                &ldquo;{randomQuestionText}&rdquo;
              </blockquote>

              <p className="text-xs italic font-normal leading-relaxed text-[#53565A]/80">
                {pastoralDisclaimer}
              </p>

              {/* Compact 3-Chip Action Row Inside Quote Card */}
              {renderCardActionChips('border-[#00A3AD]/25')}
            </div>
          </>
        )}

        {/* Expandable Compact 10/10 Timer Controls (Revealed via 10m Timer chip or Start Session) */}
        {isTimerVisible && (
          <div className="rounded-2xl border border-[#CB333B]/25 bg-[#FFF9F9] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Timer className="h-4 w-4 shrink-0 text-[#CB333B]" />
                <p className="text-xs font-semibold text-[#53565A] truncate">
                  {timerPhase === 'writing'
                    ? '10-Min Love Letter Writing'
                    : vocation === 'couple'
                      ? '10-Min Couple Sharing'
                      : '10-Min Dialogue / Prayer'}
                </p>
              </div>
              <span className="font-mono text-xl font-bold text-[#CB333B] tabular-nums shrink-0">
                {formatTimer(secondsLeft)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onSwitchTimerPhase}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#53565A] whitespace-nowrap transition-colors hover:border-[#CB333B]/40 hover:text-[#CB333B]"
              >
                {timerPhase === 'writing' ? 'Switch: 10m Sharing' : 'Switch: 10m Writing'}
              </button>
              <button
                type="button"
                onClick={onResetTimer}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#53565A] whitespace-nowrap transition-colors hover:border-[#CB333B]/40 hover:text-[#CB333B]"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                <span>Reset Timer</span>
              </button>
            </div>
          </div>
        )}

        {/* Expandable Inline Guidelines, Abbreviations & Reflection Scripture */}
        {showGuidelinesPanel && (
          <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-[#FAFAF8] p-3.5 text-xs text-[#53565A]">
            <div className="space-y-1">
              <p className="font-semibold text-[#53565A]">10/10 Dialogue Guidelines (WEDS)</p>
              <p className="leading-relaxed text-[#53565A]/85">
                {vocation === 'couple'
                  ? 'Write your feelings in a 10-minute love letter without editing, exchange notebooks, read each other’s letter twice, and share gently for 10 minutes.'
                  : 'Write your feelings openly for 10 minutes, then share for 10 minutes in prayerful dialogue with your companion or the Lord.'}
              </p>
              {mode === 'journey_90' && (
                <p className="pt-1 leading-relaxed text-[#53565A]/80">{NINETY_DAY_PRAYER_INTRO}</p>
              )}
            </div>

            <div className="border-t border-slate-200/80 pt-2.5">
              <p className="font-semibold text-[#53565A] mb-1">WWME Abbreviations</p>
              <div className="flex flex-wrap gap-x-3.5 gap-y-1">
                {NINETY_DAY_ABBREVIATIONS.map((ab) => (
                  <span key={ab.code}>
                    <strong className="text-[#CB333B]">{ab.code}</strong> = {ab.meaning}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Daily Reflection Scripture */}
        <div className="rounded-2xl border border-[#00A3AD]/25 bg-[#00A3AD]/[0.04] p-3.5 flex items-start gap-2.5">
          <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#00A3AD]" />
          <div className="min-w-0 space-y-0.5 text-xs">
            <p className="font-semibold text-[#007a82]">
              Reflection Scripture · {scripture.ref}
            </p>
            <p className="italic text-[#53565A]/90 leading-relaxed break-words">
              &ldquo;{scripture.verse}&rdquo;
            </p>
          </div>
        </div>

        <p className="text-center text-[11px] font-normal text-[#53565A]/70">
          {dqPrivacyNote}
        </p>
      </div>
    </UniversalCardModal>
  );
}
