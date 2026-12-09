import React from 'react';
import { RotateCcw } from 'lucide-react';
import {
  ConsumablesState,
  NarwalRobotState,
  getTankReadoutLabel,
} from '../lib/narwalEngine';

interface CareMaintenanceViewProps {
  state: NarwalRobotState;
  onResetConsumable: (key: keyof ConsumablesState) => void;
  onRefillTank: (tank: 'clean' | 'dirty' | 'detergent' | 'dustbag') => void;
  onWashMops?: () => void;
}

export const CareMaintenanceView: React.FC<CareMaintenanceViewProps> = ({
  state,
  onResetConsumable,
  onRefillTank,
  onWashMops,
}) => {
  const consumableItems: Array<{
    key: keyof ConsumablesState;
    shortLabel: string;
    label: string;
    pct: number;
    maxHours: number;
  }> = [
    {
      key: 'mainBrushPct',
      shortLabel: 'Main brush',
      label: 'Zero-Tangle Main Brush',
      pct: state.consumables.mainBrushPct,
      maxHours: 300,
    },
    {
      key: 'sideBrushPct',
      shortLabel: 'Side brush',
      label: 'Dual Side Brushes',
      pct: state.consumables.sideBrushPct,
      maxHours: 180,
    },
    {
      key: 'hepaFilterPct',
      shortLabel: 'Filter',
      label: 'Dustbin HEPA Filter',
      pct: state.consumables.hepaFilterPct,
      maxHours: 150,
    },
    {
      key: 'rollerMopPct',
      shortLabel: 'Roller mop',
      label: 'FlowWash Roller Mop',
      pct: state.consumables.rollerMopPct,
      maxHours: 120,
    },
    {
      key: 'dockSpongePct',
      shortLabel: 'Dock sponge',
      label: 'Base Station Wiper Sponge',
      pct: state.consumables.dockSpongePct,
      maxHours: 180,
    },
  ];

  const cleanReadout = getTankReadoutLabel('clean', state.tanks.cleanWaterPct);
  const dirtyReadout = getTankReadoutLabel('dirty', state.tanks.dirtyWaterPct);
  const bagReadout = getTankReadoutLabel('dustbag', state.tanks.dustBagUsedPct);
  const detergentReadout = getTankReadoutLabel('detergent', state.tanks.detergentPct);

  const stationTiles: Array<{
    id: string;
    label: string;
    status: string;
    severity: 'nominal' | 'warning' | 'alert';
    meta: string;
    onClick: () => void;
  }> = [
    {
      id: 'clean',
      label: 'Clean water',
      status: cleanReadout.status,
      severity: cleanReadout.severity,
      meta: `${state.tanks.cleanWaterPct}% · Refill`,
      onClick: () => onRefillTank('clean'),
    },
    {
      id: 'dirty',
      label: 'Dirty water',
      status: dirtyReadout.status,
      severity: dirtyReadout.severity,
      meta: `${state.tanks.dirtyWaterPct}% · Empty`,
      onClick: () => onRefillTank('dirty'),
    },
    {
      id: 'dustbag',
      label: 'Dust bag',
      status: bagReadout.status,
      severity: bagReadout.severity,
      meta: `${state.tanks.dustBagUsedPct}% · Reset`,
      onClick: () => onRefillTank('dustbag'),
    },
    {
      id: 'detergent',
      label: 'Detergent',
      status: detergentReadout.status,
      severity: detergentReadout.severity,
      meta: `${state.tanks.detergentPct}% · Top up`,
      onClick: () => onRefillTank('detergent'),
    },
    {
      id: 'mop',
      label: 'Track mop',
      status: state.activity === 'washing_mops' ? 'WASH' : 'OK',
      severity: 'nominal',
      meta: state.activity === 'washing_mops' ? 'Active' : 'Wash now',
      onClick: () => onWashMops?.(),
    },
  ];

  const sortedNextCare = [...consumableItems].sort((a, b) => a.pct - b.pct);

  const ringStroke = (pct: number) =>
    pct <= 15 ? '#fb7185' : pct <= 35 ? '#fbbf24' : '#22c55e';

  const dotClass = (sev: 'nominal' | 'warning' | 'alert') =>
    sev === 'alert' ? 'bg-rose-400' : sev === 'warning' ? 'bg-amber-400' : 'bg-emerald-400';

  const radius = 21;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex flex-col justify-between h-full min-h-[340px] gap-4">
      {/* 1. Consumables Circular SVG Progress Rings matching frame_10 */}
      <div>
        <div className="flex items-center justify-between text-xs mb-2.5">
          <span className="font-semibold text-white">Consumables</span>
          <span className="text-[11px] text-stone-400">Remaining life · tap to reset</span>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {consumableItems.map((item) => {
            const hoursLeft = Math.round((item.pct / 100) * item.maxHours);
            const dashOffset = circumference - (item.pct / 100) * circumference;

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onResetConsumable(item.key)}
                title={`Reset ${item.label} to 100%`}
                className="flex flex-col items-center gap-1.5 rounded-2xl bg-white/[0.045] hover:bg-white/[0.09] border border-white/10 py-3 px-1.5 transition-colors cursor-pointer group"
              >
                <div className="relative w-13 h-13 flex items-center justify-center">
                  <svg className="w-13 h-13 -rotate-90" viewBox="0 0 52 52" aria-hidden="true">
                    <circle
                      cx="26"
                      cy="26"
                      r={radius}
                      fill="none"
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="3.5"
                    />
                    <circle
                      cx="26"
                      cy="26"
                      r={radius}
                      fill="none"
                      stroke={ringStroke(item.pct)}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                      className="transition-all duration-300"
                    />
                  </svg>
                  <span className="absolute font-mono text-[11px] font-semibold text-white tabular-nums">
                    {item.pct}%
                  </span>
                </div>

                <span className="text-[10.5px] font-medium text-stone-100 leading-tight text-center truncate w-full">
                  {item.shortLabel}
                </span>
                <span className="font-mono text-[9.5px] text-stone-400 tabular-nums">
                  {hoursLeft}h
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Station Status Grid matching frame_10 */}
      <div>
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-semibold text-white">Station</span>
          <span className="text-[11px] text-stone-400 tabular-nums">
            Last clean {state.lastCleanedSqm} m² · {state.lastCleanMinutes} min
          </span>
        </div>

        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {stationTiles.map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={tile.onClick}
              className="rounded-xl border border-white/10 bg-white/[0.05] hover:bg-white/[0.11] px-2 py-2 flex flex-col items-start justify-between gap-1 text-left transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-white uppercase tracking-wide">
                <span className={`w-1.5 h-1.5 rounded-full ${dotClass(tile.severity)}`} />
                {tile.status}
              </span>
              <span className="text-[10.5px] font-medium text-stone-200 leading-tight truncate w-full">
                {tile.label}
              </span>
              <span className="font-mono text-[9px] text-stone-400 truncate w-full">
                {tile.meta}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. Next Care (Lowest First) matching frame_10 */}
      <div className="pt-1 border-t border-white/10">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-semibold text-white">Next care</span>
          <span className="text-[11px] text-stone-400">Lowest first</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {sortedNextCare.slice(0, 2).map((item) => (
            <div
              key={item.key}
              className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-white truncate">
                  {item.label}
                </div>
                <div className="font-mono text-[10px] text-stone-400 tabular-nums">
                  {item.pct}% left · {Math.round((item.pct / 100) * item.maxHours)}h remaining
                </div>
              </div>
              <button
                type="button"
                onClick={() => onResetConsumable(item.key)}
                aria-label={`Reset ${item.label}`}
                className="p-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.16] border border-white/10 text-stone-200 hover:text-white transition-colors cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
