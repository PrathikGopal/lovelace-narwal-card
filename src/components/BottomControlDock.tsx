import React from 'react';
import { Play, Pause, Square, Home, Sparkles, Droplets } from 'lucide-react';
import {
  FLOOR_DEFINITIONS,
  MopHumidity,
  NarwalRobotState,
  SuctionLevel,
  WorkMode,
  formatSuctionLabel,
  formatWorkModeLabel,
  getCurrentRoomName,
  getRoomsForFloor,
} from '../lib/narwalEngine';

interface BottomControlDockProps {
  state: NarwalRobotState;
  onStartPause: () => void;
  onStop: () => void;
  onReturnDock: () => void;
  onChangeMode: (mode: WorkMode) => void;
  onChangeSuction: (suction: SuctionLevel) => void;
  onChangeMopHumidity: (humidity: MopHumidity) => void;
  onToggleFreoMind: () => void;
}

const WORK_MODES: WorkMode[] = ['sweep', 'mop', 'sweep_and_mop', 'mop_after_sweep'];
const SUCTION_LEVELS: SuctionLevel[] = ['quiet', 'standard', 'strong', 'max'];
const HUMIDITY_LEVELS: MopHumidity[] = ['low', 'normal', 'high'];

export const BottomControlDock: React.FC<BottomControlDockProps> = ({
  state,
  onStartPause,
  onStop,
  onReturnDock,
  onChangeMode,
  onChangeSuction,
  onChangeMopHumidity,
  onToggleFreoMind,
}) => {
  const isCleaning = state.activity === 'cleaning';
  const isPaused = state.activity === 'paused';
  const isDocked = state.activity === 'docked';

  const activeFloorDef = FLOOR_DEFINITIONS[state.activeFloor];
  const floorRoomCount = getRoomsForFloor(state.activeFloor).length;
  const currentRoom = getCurrentRoomName(state);

  const primaryTitle = isCleaning ? 'Pause' : isPaused ? 'Resume' : 'Start';
  const primarySubtitle = isCleaning
    ? `${currentRoom} · ${state.taskProgressPct}%`
    : state.selectedRoomIds.length > 0
      ? `${state.selectedRoomIds.length} room${state.selectedRoomIds.length > 1 ? 's' : ''} · ${activeFloorDef.shortLabel}`
      : `${activeFloorDef.label} · ${floorRoomCount} rooms`;

  const suctionIndex = Math.max(0, SUCTION_LEVELS.indexOf(state.suction));
  const suctionPercent = (suctionIndex / (SUCTION_LEVELS.length - 1)) * 100;

  const cycleHumidity = () => {
    const idx = HUMIDITY_LEVELS.indexOf(state.mopHumidity);
    const next = HUMIDITY_LEVELS[(idx + 1) % HUMIDITY_LEVELS.length];
    onChangeMopHumidity(next);
  };

  return (
    <div className="w-full rounded-3xl xl:rounded-full liquid-pill border border-white/15 px-4 py-3">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3.5">
        {/* Left: Glossy Blue Start/Pause Pill + Circular Stop & Dock Pills */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onStartPause}
            className="flex-1 sm:flex-none min-w-[200px] h-12 rounded-full bg-gradient-to-b from-[#2f9cff] to-[#0a6fe0] hover:brightness-110 active:scale-[0.99] text-white px-4 flex items-center gap-3 shadow-[0_10px_28px_rgba(11,116,229,0.45),inset_0_1px_0_rgba(255,255,255,0.45)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            <span className="w-8 h-8 rounded-full bg-white/25 flex items-center justify-center shrink-0">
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
              <span className="block text-[11px] text-sky-100/95 tabular-nums truncate max-w-[140px]">
                {primarySubtitle}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={onStop}
            disabled={isDocked}
            aria-label="Stop cleaning"
            title="Stop"
            className="w-11 h-11 rounded-full liquid-pill border border-white/15 hover:border-white/30 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
          </button>

          <button
            type="button"
            onClick={onReturnDock}
            disabled={isDocked}
            aria-label="Return to dock"
            title="Return to dock"
            className="w-11 h-11 rounded-full liquid-pill border border-white/15 hover:border-white/30 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>

        {/* Center: Work Mode Segmented Pill + Freo Mind & Mop Moisture Options */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div
            className="grid grid-cols-2 sm:inline-flex items-center gap-0.5 p-1 rounded-full bg-black/30 border border-white/12"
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
                  className={`px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 text-center cursor-pointer ${
                    active
                      ? 'bg-white/22 text-white shadow-sm'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  {formatWorkModeLabel(mode)}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleFreoMind}
            aria-pressed={state.freoMindMode}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              state.freoMindMode
                ? 'bg-sky-500/25 border-sky-300/50 text-sky-100'
                : 'bg-black/25 border-white/12 text-stone-300 hover:text-white'
            }`}
            title="Toggle Narwal Freo Mind adaptive cleaning"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Freo Mind</span>
          </button>

          <button
            type="button"
            onClick={cycleHumidity}
            disabled={state.workMode === 'sweep'}
            title="Cycle FlowWash mop moisture (Low / Normal / High)"
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              state.workMode !== 'sweep'
                ? 'bg-white/[0.08] border-white/15 text-stone-100 hover:bg-white/[0.15]'
                : 'bg-black/20 border-white/10 text-stone-400'
            }`}
          >
            <Droplets className="w-3.5 h-3.5 text-sky-300 shrink-0" />
            <span className="capitalize">{state.mopHumidity}</span>
          </button>
        </div>

        {/* Right: Tactile Liquid Glass Horizontal Suction Slider (mova-local signature) */}
        <div className="min-w-[215px] sm:min-w-[235px] flex flex-col gap-1.5 px-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-stone-300/85">Suction</span>
            <strong className="text-white font-semibold">
              {formatSuctionLabel(state.suction)}
            </strong>
          </div>

          {/* Horizontal Slider Track + Sliding Frosted Pill Thumb */}
          <div className="relative h-5 flex items-center">
            <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-white/85 rounded-full transition-all duration-150 ease-out"
                style={{ width: `${Math.max(10, suctionPercent)}%` }}
              />
            </div>

            {/* Frosted White Pill Thumb */}
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-4.5 rounded-full bg-white shadow-[0_2px_10px_rgba(0,0,0,0.45)] pointer-events-none transition-all duration-150 ease-out"
              style={{
                left: `calc(${suctionPercent}% + ${18 - suctionPercent * 0.36}px)`,
              }}
            />

            {/* Accessible Invisible Clickable Stops across Rail */}
            <div
              className="absolute inset-0 grid grid-cols-4"
              role="radiogroup"
              aria-label="Suction power level"
            >
              {SUCTION_LEVELS.map((level) => {
                const active = state.suction === level;
                return (
                  <button
                    key={level}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={formatSuctionLabel(level)}
                    onClick={() => onChangeSuction(level)}
                    className="w-full h-full opacity-0 cursor-pointer"
                  />
                );
              })}
            </div>
          </div>

          {/* Suction Stop Labels */}
          <div className="grid grid-cols-4 text-[10.5px]">
            {SUCTION_LEVELS.map((level, idx) => {
              const active = state.suction === level;
              const align =
                idx === 0
                  ? 'text-left'
                  : idx === SUCTION_LEVELS.length - 1
                    ? 'text-right'
                    : 'text-center';
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => onChangeSuction(level)}
                  className={`${align} cursor-pointer transition-colors ${
                    active ? 'text-white font-semibold' : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {formatSuctionLabel(level)}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
