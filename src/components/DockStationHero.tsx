import React, { useId, useState } from 'react';
import { Droplets, Wind, Trash2, RotateCcw } from 'lucide-react';
import {
  NarwalRobotState,
  getTankReadoutLabel,
} from '../lib/narwalEngine';

interface DockStationHeroProps {
  state: NarwalRobotState;
  onStationAction: (action: 'wash_mops' | 'dry_mops' | 'empty_bin') => void;
  onRefillTank: (tank: 'clean' | 'dirty' | 'detergent' | 'dustbag') => void;
}

export const DockStationHero: React.FC<DockStationHeroProps> = ({
  state,
  onStationAction,
  onRefillTank,
}) => {
  const uid = useId().replace(/:/g, '');
  const dockBodyGradId = `dockBodyGrad-${uid}`;
  const dockInnerBayId = `dockInnerBay-${uid}`;
  const rampGradId = `rampGrad-${uid}`;
  const robotTopGradId = `robotTopGrad-${uid}`;

  const [selectedBay, setSelectedBay] = useState<'dirty' | 'clean' | 'detergent' | 'dustbag' | null>(null);

  const isDocked =
    state.activity === 'docked' ||
    state.activity === 'washing_mops' ||
    state.activity === 'drying_mops' ||
    state.activity === 'emptying_bin';

  const dirtyReadout = getTankReadoutLabel('dirty', state.tanks.dirtyWaterPct);
  const cleanReadout = getTankReadoutLabel('clean', state.tanks.cleanWaterPct);
  const detergentReadout = getTankReadoutLabel('detergent', state.tanks.detergentPct);
  const dustbagReadout = getTankReadoutLabel('dustbag', state.tanks.dustBagUsedPct);

  const ringColor =
    state.activity === 'error'
      ? '#ef4444'
      : state.activity === 'washing_mops' ||
          state.activity === 'drying_mops' ||
          state.activity === 'emptying_bin'
        ? '#38bdf8'
        : '#4ade80';

  const bayActionLabels: Record<'dirty' | 'clean' | 'detergent' | 'dustbag', string> = {
    dirty: 'Empty dirty tank (reset to 0%)',
    clean: 'Refill clean tank (100%)',
    detergent: 'Replace detergent cartridge (100%)',
    dustbag: 'Replace dust bag (reset to 0%)',
  };

  return (
    <div className="flex flex-col items-center w-full select-none">
      {/* Sculptural Narwal Flow 2 Dock + Robot Container */}
      <div className="relative w-full max-w-[330px] aspect-[330/340] flex items-center justify-center">
        {/* Soft floor contact shadow */}
        <div
          className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[82%] h-7 rounded-full blur-xl opacity-80 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.45) 60%, transparent 100%)',
          }}
        />

        {/* Base Station SVG Shell */}
        <svg
          viewBox="0 0 340 350"
          className="w-full h-full drop-shadow-[0_24px_36px_rgba(0,0,0,0.6)]"
          role="img"
          aria-label="Narwal Flow 2 base station and robot vacuum status illustration"
        >
          <defs>
            <linearGradient id={dockBodyGradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d9d5ce" />
              <stop offset="52%" stopColor="#b8b2a8" />
              <stop offset="100%" stopColor="#8f8980" />
            </linearGradient>
            <linearGradient id={dockInnerBayId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1b1815" />
              <stop offset="100%" stopColor="#2e2924" />
            </linearGradient>
            <linearGradient id={rampGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#777169" />
              <stop offset="100%" stopColor="#999288" />
            </linearGradient>
            <linearGradient id={robotTopGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#cac5bd" />
              <stop offset="65%" stopColor="#9e9890" />
              <stop offset="100%" stopColor="#736e67" />
            </linearGradient>
          </defs>

          {/* Main rounded Narwal Flow 2 tower */}
          <rect
            x="42"
            y="14"
            width="256"
            height="294"
            rx="28"
            fill={`url(#${dockBodyGradId})`}
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1.5"
          />
          {/* Subtle top lid seam */}
          <path
            d="M 46 38 Q 170 43 294 38"
            fill="none"
            stroke="rgba(0,0,0,0.16)"
            strokeWidth="1.2"
          />
          {/* Subtle NARWAL wordmark etched on upper bezel */}
          <text
            x="170"
            y="30"
            textAnchor="middle"
            fill="rgba(55,50,45,0.58)"
            fontSize="9"
            fontWeight="600"
            letterSpacing="2.8"
          >
            NARWAL
          </text>

          {/* Mid-compartment service cover recess */}
          <rect
            x="55"
            y="134"
            width="230"
            height="88"
            rx="16"
            fill="rgba(42,36,31,0.18)"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1"
          />

          {/* Lower robot docking garage */}
          <path
            d="M 42 238 Q 42 218 62 218 L 278 218 Q 298 218 298 238 L 298 308 L 42 308 Z"
            fill={`url(#${dockInnerBayId})`}
          />

          {/* Base ramp apron */}
          <path
            d="M 46 306 L 294 306 L 310 330 Q 312 335 305 335 L 35 335 Q 28 335 30 330 Z"
            fill={`url(#${rampGradId})`}
            stroke="rgba(255,255,255,0.15)"
            strokeWidth="1"
          />
          {/* Ramp traction ridges */}
          <line x1="64" y1="322" x2="276" y2="322" stroke="rgba(0,0,0,0.22)" strokeWidth="1.5" />
          <line x1="56" y1="328" x2="284" y2="328" stroke="rgba(0,0,0,0.18)" strokeWidth="1.5" />

          {/* Docked Narwal Flow 2 Robot Body (slides/fades when out cleaning) */}
          <g
            style={{
              opacity: isDocked ? 1 : 0.22,
              transform: isDocked ? 'translateY(0px)' : 'translateY(14px)',
              transition: 'opacity 250ms ease, transform 250ms ease',
            }}
          >
            {/* Robot chassis dome */}
            <ellipse cx="170" cy="272" rx="108" ry="28" fill={`url(#${robotTopGradId})`} />
            <rect x="62" y="272" width="216" height="32" rx="14" fill="#3a3632" />
            {/* Front bumper & LiDAR / AI vision window */}
            <rect
              x="128"
              y="277"
              width="84"
              height="22"
              rx="10"
              fill="#11100f"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
            {/* Twin vision stereo lenses */}
            <circle cx="156" cy="288" r="5" fill="#1e293b" stroke="#475569" strokeWidth="1" />
            <circle cx="170" cy="288" r="3.5" fill="#0f172a" />
            <circle cx="184" cy="288" r="5" fill="#1e293b" stroke="#475569" strokeWidth="1" />

            {/* Top turret with live LED ring */}
            <ellipse
              cx="170"
              cy="251"
              rx="40"
              ry="9"
              fill="#221f1c"
              stroke={ringColor}
              strokeWidth="2.4"
            />
            <ellipse cx="170" cy="249" rx="28" ry="5.5" fill="#46413b" />
          </g>
        </svg>

        {/* Translucent Tank & Bag Status Overlays directly over the base station */}
        <div className="absolute inset-x-[17.5%] top-[13.5%] bottom-[38%] grid grid-cols-2 grid-rows-[1fr_1.05fr] gap-2 pointer-events-auto">
          {/* Top-Left: Dirty Water Tank */}
          <button
            type="button"
            onClick={() => setSelectedBay(selectedBay === 'dirty' ? null : 'dirty')}
            aria-label={`Dirty water tank ${dirtyReadout.status} ${state.tanks.dirtyWaterPct} percent`}
            className={`group relative overflow-hidden rounded-xl border text-left p-2.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
              selectedBay === 'dirty'
                ? 'border-sky-400/70 bg-stone-900/65'
                : 'border-white/35 bg-stone-200/35 hover:bg-stone-200/45'
            } backdrop-blur-md shadow-inner`}
          >
            {/* Dynamic amber/brown dirty water level */}
            <div
              className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-amber-900/65 via-amber-800/35 to-transparent transition-all duration-300"
              style={{ height: `${Math.max(8, state.tanks.dirtyWaterPct)}%` }}
            />
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div>
                <div className="flex items-baseline justify-between gap-1">
                  <span
                    className={`font-display text-lg font-bold leading-none ${
                      dirtyReadout.severity === 'alert'
                        ? 'text-red-300'
                        : dirtyReadout.severity === 'warning'
                          ? 'text-amber-200'
                          : 'text-stone-900'
                    }`}
                  >
                    {dirtyReadout.status}
                  </span>
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-stone-800/80">
                    {state.tanks.dirtyWaterPct}%
                  </span>
                </div>
                <span className="block text-[10px] font-semibold tracking-wider text-stone-800/75 mt-0.5">
                  DIRTY
                </span>
              </div>
            </div>
          </button>

          {/* Top-Right: Clean Water Tank */}
          <button
            type="button"
            onClick={() => setSelectedBay(selectedBay === 'clean' ? null : 'clean')}
            aria-label={`Clean water tank ${cleanReadout.status} ${state.tanks.cleanWaterPct} percent`}
            className={`group relative overflow-hidden rounded-xl border text-left p-2.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
              selectedBay === 'clean'
                ? 'border-sky-400/70 bg-stone-900/65'
                : 'border-white/35 bg-stone-200/35 hover:bg-stone-200/45'
            } backdrop-blur-md shadow-inner`}
          >
            {/* Dynamic sky-blue clean water level */}
            <div
              className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-sky-500/60 via-sky-400/40 to-sky-300/20 transition-all duration-300"
              style={{ height: `${Math.max(8, state.tanks.cleanWaterPct)}%` }}
            />
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div>
                <div className="flex items-baseline justify-between gap-1">
                  <span
                    className={`font-display text-lg font-bold leading-none ${
                      cleanReadout.severity === 'alert'
                        ? 'text-red-700'
                        : cleanReadout.severity === 'warning'
                          ? 'text-amber-800'
                          : 'text-stone-900'
                    }`}
                  >
                    {cleanReadout.status}
                  </span>
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-stone-900/80">
                    {state.tanks.cleanWaterPct}%
                  </span>
                </div>
                <span className="block text-[10px] font-semibold tracking-wider text-stone-900/75 mt-0.5">
                  CLEAN
                </span>
              </div>
            </div>
          </button>

          {/* Bottom-Left: Detergent Cartridge */}
          <button
            type="button"
            onClick={() => setSelectedBay(selectedBay === 'detergent' ? null : 'detergent')}
            aria-label={`Detergent cartridge ${detergentReadout.status} ${state.tanks.detergentPct} percent`}
            className={`group relative overflow-hidden rounded-xl border text-left p-2.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
              selectedBay === 'detergent'
                ? 'border-sky-400/70 bg-stone-900/65'
                : 'border-white/35 bg-stone-200/35 hover:bg-stone-200/45'
            } backdrop-blur-md shadow-inner`}
          >
            <div
              className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-emerald-500/45 via-teal-400/25 to-transparent transition-all duration-300"
              style={{ height: `${Math.max(8, state.tanks.detergentPct)}%` }}
            />
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="font-display text-base font-bold leading-none text-stone-900">
                    {detergentReadout.status}
                  </span>
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-stone-900/80">
                    {state.tanks.detergentPct}%
                  </span>
                </div>
                <span className="block text-[9.5px] font-semibold tracking-wider text-stone-900/75 mt-0.5">
                  DETERGENT
                </span>
              </div>
              <div className="flex items-center gap-1 mt-1">
                <span className="h-2.5 flex-1 rounded-sm bg-emerald-600/70 border border-white/30" />
                <span className="h-2.5 flex-1 rounded-sm bg-sky-500/60 border border-white/30" />
              </div>
            </div>
          </button>

          {/* Bottom-Right: Dust Bag */}
          <button
            type="button"
            onClick={() => setSelectedBay(selectedBay === 'dustbag' ? null : 'dustbag')}
            aria-label={`Dust bag ${dustbagReadout.status} ${state.tanks.dustBagUsedPct} percent used`}
            className={`group relative overflow-hidden rounded-xl border text-left p-2.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
              selectedBay === 'dustbag'
                ? 'border-sky-400/70 bg-stone-900/65'
                : 'border-white/35 bg-stone-200/35 hover:bg-stone-200/45'
            } backdrop-blur-md shadow-inner`}
          >
            <div
              className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-700/55 via-stone-600/30 to-transparent transition-all duration-300"
              style={{ height: `${Math.max(10, state.tanks.dustBagUsedPct)}%` }}
            />
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="font-display text-base font-bold leading-none text-stone-900">
                    {dustbagReadout.status}
                  </span>
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-stone-900/80">
                    {state.tanks.dustBagUsedPct}%
                  </span>
                </div>
                <span className="block text-[9.5px] font-semibold tracking-wider text-stone-900/75 mt-0.5">
                  DUST BAG
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Selected Bay Quick Action Bar (only appears when user clicks a dock tank/bag) */}
      {selectedBay && (
        <div className="mt-1 mb-2 flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 backdrop-blur-xl text-xs">
          <button
            type="button"
            onClick={() => {
              onRefillTank(selectedBay);
              setSelectedBay(null);
            }}
            className="inline-flex items-center gap-1.5 text-sky-300 hover:text-sky-200 font-medium cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{bayActionLabels[selectedBay]}</span>
          </button>
        </div>
      )}

      {/* Three Dock Action Buttons (Wash mops · Dry · Empty bin) */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => onStationAction('wash_mops')}
          aria-pressed={state.activity === 'washing_mops'}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border backdrop-blur-xl transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
            state.activity === 'washing_mops'
              ? 'bg-sky-500/25 border-sky-400/70 text-white shadow-[0_0_20px_rgba(56,189,248,0.22)]'
              : 'bg-white/[0.08] border-white/15 text-stone-100 hover:bg-white/[0.14]'
          }`}
        >
          <Droplets className="w-3.5 h-3.5 text-sky-300" />
          <span>{state.activity === 'washing_mops' ? 'Washing mops' : 'Wash mops'}</span>
        </button>

        <button
          type="button"
          onClick={() => onStationAction('dry_mops')}
          aria-pressed={state.activity === 'drying_mops'}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border backdrop-blur-xl transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
            state.activity === 'drying_mops'
              ? 'bg-amber-500/25 border-amber-400/70 text-white'
              : 'bg-white/[0.08] border-white/15 text-stone-100 hover:bg-white/[0.14]'
          }`}
        >
          <Wind className="w-3.5 h-3.5 text-stone-200" />
          <span>{state.activity === 'drying_mops' ? 'Drying' : 'Dry'}</span>
        </button>

        <button
          type="button"
          onClick={() => onStationAction('empty_bin')}
          aria-pressed={state.activity === 'emptying_bin'}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border backdrop-blur-xl transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
            state.activity === 'emptying_bin'
              ? 'bg-sky-500/25 border-sky-400/70 text-white'
              : 'bg-white/[0.08] border-white/15 text-stone-100 hover:bg-white/[0.14]'
          }`}
        >
          <Trash2 className="w-3.5 h-3.5 text-stone-200" />
          <span>{state.activity === 'emptying_bin' ? 'Emptying' : 'Empty bin'}</span>
        </button>
      </div>
    </div>
  );
};
