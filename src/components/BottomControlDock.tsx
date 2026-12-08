import React from 'react';
import { Play, Pause, Square, Home } from 'lucide-react';
import {
  NarwalRobotState,
  SuctionLevel,
  WorkMode,
  formatSuctionLabel,
  formatWorkModeLabel,
} from '../lib/narwalEngine';

interface BottomControlDockProps {
  state: NarwalRobotState;
  onStartPause: () => void;
  onStop: () => void;
  onReturnDock: () => void;
  onChangeMode: (mode: WorkMode) => void;
  onChangeSuction: (suction: SuctionLevel) => void;
}

const WORK_MODES: WorkMode[] = ['sweep', 'mop', 'sweep_and_mop', 'mop_after_sweep'];
const SUCTION_LEVELS: SuctionLevel[] = ['quiet', 'standard', 'strong', 'max'];

export const BottomControlDock: React.FC<BottomControlDockProps> = ({
  state,
  onStartPause,
  onStop,
  onReturnDock,
  onChangeMode,
  onChangeSuction,
}) => {
  const isCleaning = state.activity === 'cleaning';
  const isPaused = state.activity === 'paused';
  const isDocked = state.activity === 'docked';

  const suctionIdx = SUCTION_LEVELS.indexOf(state.suction);
  const suctionFillPct = (suctionIdx / (SUCTION_LEVELS.length - 1)) * 100;

  const primaryTitle = isCleaning ? 'Pause' : isPaused ? 'Resume' : 'Start';
  const primarySubtitle =
    state.selectedRoomIds.length > 0
      ? `${state.selectedRoomIds.length} room${state.selectedRoomIds.length > 1 ? 's' : ''} selected`
      : 'Whole house · 9 rooms';

  return (
    <div className="w-full rounded-[28px] border border-white/15 bg-black/30 backdrop-blur-2xl px-4 py-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left: Primary Start/Pause + Stop + Home */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onStartPause}
            className="flex-1 lg:flex-none min-w-[205px] h-[54px] rounded-full bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 active:scale-[0.99] text-white px-4 flex items-center gap-3 shadow-[0_8px_24px_rgba(37,99,235,0.42)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              {isCleaning ? (
                <Pause className="w-4 h-4 fill-white" />
              ) : (
                <Play className="w-4 h-4 fill-white ml-0.5" />
              )}
            </span>
            <span className="text-left leading-tight">
              <span className="block font-display text-sm font-semibold">
                {primaryTitle}
              </span>
              <span className="block text-[11px] text-sky-100/90 tabular-nums">
                {isCleaning ? `In progress · ${state.taskProgressPct}%` : primarySubtitle}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={onStop}
            disabled={isDocked}
            aria-label="Stop cleaning"
            title="Stop"
            className="w-12 h-12 rounded-full border border-white/15 bg-white/[0.08] hover:bg-white/[0.15] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <Square className="w-4 h-4 fill-current" />
          </button>

          <button
            type="button"
            onClick={onReturnDock}
            disabled={isDocked}
            aria-label="Return to dock"
            title="Return to dock"
            className="w-12 h-12 rounded-full border border-white/15 bg-white/[0.08] hover:bg-white/[0.15] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>

        {/* Center: Work Mode Segmented Selector */}
        <div
          className="grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-black/35 border border-white/12"
          role="radiogroup"
          aria-label="Cleaning work mode"
        >
          {WORK_MODES.map((mode) => {
            const active = state.workMode === mode;
            return (
              <button
                key={mode}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChangeMode(mode)}
                className={`px-3 py-2 rounded-xl sm:rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  active
                    ? 'bg-white/[0.22] text-white shadow-sm border border-white/25'
                    : 'text-stone-300 hover:text-white border border-transparent'
                }`}
              >
                {formatWorkModeLabel(mode)}
              </button>
            );
          })}
        </div>

        {/* Right: Stepped Suction Slider */}
        <div className="flex flex-col gap-1.5 min-w-[230px] lg:w-[250px] shrink-0">
          <div className="flex items-center justify-between text-xs px-0.5">
            <span className="text-stone-300">Suction</span>
            <span className="font-semibold text-white">
              {formatSuctionLabel(state.suction)}
            </span>
          </div>

          <div className="relative h-5 flex items-center">
            <div className="w-full h-1.5 rounded-full bg-white/15 relative overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-200"
                style={{ width: `${Math.max(6, suctionFillPct)}%` }}
              />
            </div>

            {/* Step Dots & Interactive Targets */}
            <div className="absolute inset-0 flex items-center justify-between">
              {SUCTION_LEVELS.map((level) => {
                const isSelected = state.suction === level;
                return (
                  <button
                    key={level}
                    type="button"
                    aria-label={`Set suction to ${formatSuctionLabel(level)}`}
                    onClick={() => onChangeSuction(level)}
                    className="relative flex items-center justify-center w-6 h-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-full"
                  >
                    <span
                      className={`block transition-all ${
                        isSelected
                          ? 'w-7 h-5 rounded-full bg-white shadow-[0_2px_10px_rgba(0,0,0,0.45)]'
                          : 'w-1.5 h-1.5 rounded-full bg-white/50 hover:bg-white'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] px-0.5">
            {SUCTION_LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => onChangeSuction(level)}
                className={`cursor-pointer transition-colors ${
                  state.suction === level
                    ? 'text-white font-semibold'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                {formatSuctionLabel(level)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
