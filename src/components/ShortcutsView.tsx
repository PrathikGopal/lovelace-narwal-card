import React from 'react';
import {
  Play,
  Plus,
  Sparkles,
  Trash2,
  Zap,
  Droplets,
  Layers,
} from 'lucide-react';
import {
  CleaningShortcut,
  DEFAULT_SHORTCUTS,
  FLOOR_DEFINITIONS,
  FLOORPLAN_ROOMS,
  NarwalRobotState,
  formatSuctionLabel,
  formatWorkModeLabel,
} from '../lib/narwalEngine';

interface ShortcutsViewProps {
  state: NarwalRobotState;
  customShortcuts: CleaningShortcut[];
  onRunShortcut: (shortcut: CleaningShortcut) => void;
  onSaveCurrentShortcut: () => void;
  onDeleteShortcut: (id: string) => void;
}

export const ShortcutsView: React.FC<ShortcutsViewProps> = ({
  state,
  customShortcuts,
  onRunShortcut,
  onSaveCurrentShortcut,
  onDeleteShortcut,
}) => {
  const allShortcuts = [
    ...customShortcuts.map((s) => ({ shortcut: s, isCustom: true })),
    ...DEFAULT_SHORTCUTS.map((s) => ({ shortcut: s, isCustom: false })),
  ];

  const selectedNames = FLOORPLAN_ROOMS.filter((r) =>
    state.selectedRoomIds.includes(r.id)
  ).map((r) => r.name);

  const currentSummary =
    selectedNames.length > 0
      ? `${FLOOR_DEFINITIONS[state.activeFloor].shortLabel} · ${selectedNames.join(', ')}`
      : `${FLOOR_DEFINITIONS[state.activeFloor].label} · Whole floor`;

  return (
    <div className="flex flex-col justify-between h-full min-h-[290px] gap-3">
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div>
          <h2 className="text-xs font-semibold text-white">One-Tap Shortcuts</h2>
          <p className="text-[11px] text-stone-400">
            Instant floor, room &amp; Narwal FlowWash routines
          </p>
        </div>

        <button
          type="button"
          onClick={onSaveCurrentShortcut}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/12 hover:bg-white/20 border border-white/15 text-[11px] font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
          title={`Save ${currentSummary} (${formatWorkModeLabel(state.workMode)} / ${formatSuctionLabel(state.suction)})`}
        >
          <Plus className="w-3.5 h-3.5 text-sky-300" />
          <span>Save current setup</span>
        </button>
      </div>

      {/* Shortcuts List */}
      <div className="flex-1 overflow-y-auto ha-scroll space-y-2 pr-1 max-h-[268px]">
        {allShortcuts.map(({ shortcut, isCustom }) => {
          const isStationCycle = Boolean(shortcut.stationAction);
          const roomCount = shortcut.roomIds.length;
          const floorLabel = FLOOR_DEFINITIONS[shortcut.floorId].shortLabel;

          return (
            <div
              key={shortcut.id}
              className="rounded-2xl border border-white/12 bg-white/[0.05] hover:bg-white/[0.08] px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
                    isStationCycle
                      ? 'bg-amber-500/15 border-amber-400/30 text-amber-300'
                      : shortcut.freoMindMode
                        ? 'bg-sky-500/15 border-sky-400/30 text-sky-300'
                        : 'bg-white/10 border-white/15 text-stone-200'
                  }`}
                >
                  {isStationCycle ? (
                    <Droplets className="w-4 h-4" />
                  ) : shortcut.freoMindMode ? (
                    <Sparkles className="w-4 h-4" />
                  ) : (
                    <Zap className="w-4 h-4" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-white truncate">
                      {shortcut.name}
                    </span>
                    {isCustom && (
                      <span className="px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/30 text-[9px] font-medium text-sky-200 shrink-0">
                        Custom
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-stone-300/85 truncate mt-0.5">
                    {shortcut.subtitle}
                  </div>
                  {!isStationCycle && (
                    <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[10px] font-mono text-stone-400">
                      <span className="inline-flex items-center gap-1 text-stone-300">
                        <Layers className="w-2.5 h-2.5 text-sky-300" />
                        {floorLabel}
                        {roomCount > 0 ? ` (${roomCount} rooms)` : ' (All)'}
                      </span>
                      <span>·</span>
                      <span>{formatWorkModeLabel(shortcut.workMode)}</span>
                      <span>·</span>
                      <span>{formatSuctionLabel(shortcut.suction)}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {isCustom && (
                  <button
                    type="button"
                    onClick={() => onDeleteShortcut(shortcut.id)}
                    aria-label={`Delete shortcut ${shortcut.name}`}
                    className="p-2 rounded-full bg-white/[0.06] hover:bg-rose-500/25 border border-white/10 text-stone-400 hover:text-rose-200 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onRunShortcut(shortcut)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-b from-[#2f9cff] to-[#0a6fe0] hover:brightness-110 active:scale-95 text-white text-xs font-semibold shadow-[0_6px_16px_rgba(11,116,229,0.4),inset_0_1px_0_rgba(255,255,255,0.4)] transition-all cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3 h-3 fill-white" />
                  <span>Run</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Hint */}
      <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-stone-400">
        <span className="truncate">
          Current setup: <strong className="text-stone-200 font-medium">{currentSummary}</strong>
        </span>
        <span className="font-mono shrink-0 ml-2">
          {formatWorkModeLabel(state.workMode)}
        </span>
      </div>
    </div>
  );
};
