import React, { useEffect, useState } from 'react';
import {
  Battery,
  Droplets,
  Wind,
  Trash2,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Bot,
} from 'lucide-react';
import {
  NarwalRobotState,
  formatActivityHeading,
  formatSuctionLabel,
  formatWorkModeLabel,
  getCurrentRoomName,
  getTankReadoutLabel,
} from '../lib/narwalEngine';

const DOCK_IMAGE_SRC = '/assets/narwal/flow2_dock.jpg';
const ROBOT_IMAGE_SRC = '/assets/narwal/flow2_robot.jpg';

interface NarwalDockRobotHeroProps {
  state: NarwalRobotState;
  onStationAction: (action: 'wash_mops' | 'dry_mops' | 'empty_bin') => void;
  onToggleSwitch: (which: 'dockLight' | 'disinfectBag' | 'disinfectBin') => void;
  onRefillTank: (tank: 'clean' | 'dirty' | 'detergent' | 'dustbag') => void;
}

export const NarwalDockRobotHero: React.FC<NarwalDockRobotHeroProps> = ({
  state,
  onStationAction,
  onToggleSwitch,
  onRefillTank,
}) => {
  const [heroView, setHeroView] = useState<'dock' | 'robot'>('dock');
  const [dockImgFailed, setDockImgFailed] = useState(false);
  const [robotImgFailed, setRobotImgFailed] = useState(false);

  const isAway =
    state.activity === 'cleaning' ||
    state.activity === 'paused' ||
    state.activity === 'returning';

  useEffect(() => {
    setHeroView(isAway ? 'robot' : 'dock');
  }, [isAway]);

  const statusHeading = formatActivityHeading(state.activity);
  const currentRoom = getCurrentRoomName(state);

  const dirtyStatus = getTankReadoutLabel('dirty', state.tanks.dirtyWaterPct);
  const cleanStatus = getTankReadoutLabel('clean', state.tanks.cleanWaterPct);
  const detergentStatus = getTankReadoutLabel('detergent', state.tanks.detergentPct);
  const bagStatus = getTankReadoutLabel('dustbag', state.tanks.dustBagUsedPct);

  const windowStatusTone = (sev: 'nominal' | 'warning' | 'alert') => {
    if (sev === 'alert') return 'text-rose-300';
    if (sev === 'warning') return 'text-amber-300';
    return 'text-white';
  };

  const activeImgSrc = heroView === 'dock' ? DOCK_IMAGE_SRC : ROBOT_IMAGE_SRC;
  const activeImgFailed = heroView === 'dock' ? dockImgFailed : robotImgFailed;
  const secondaryImgSrc = heroView === 'dock' ? ROBOT_IMAGE_SRC : DOCK_IMAGE_SRC;
  const secondaryImgFailed = heroView === 'dock' ? robotImgFailed : dockImgFailed;

  return (
    <div className="flex flex-col justify-between gap-3.5 h-full">
      {/* Left Hero Status Header matching mova-local typography */}
      <div className="px-1">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium tracking-wider uppercase text-stone-300/75">
          <span>Narwal Flow 2</span>
          <span className="font-mono normal-case tracking-normal text-[11px] text-stone-400">
            FW 1.1.3 · Dock v01.10.31.07
          </span>
        </div>

        <div className="mt-1 flex items-baseline gap-2.5">
          <h1 className="font-display text-4xl sm:text-[44px] font-bold tracking-tight text-white leading-none">
            {statusHeading}
          </h1>
          <span className="font-display text-3xl sm:text-[40px] font-light text-stone-200 tabular-nums leading-none">
            {state.batteryPct}%
          </span>
          <Battery className="w-6 h-6 text-emerald-400 self-center shrink-0 ml-0.5" />
        </div>

        <p className="mt-2 text-xs sm:text-[13px] text-stone-300/90 leading-relaxed">
          {state.freoMindMode ? 'Freo Mind · ' : ''}
          {formatWorkModeLabel(state.workMode)} · {formatSuctionLabel(state.suction)} suction ·{' '}
          <span className="text-stone-100 font-medium whitespace-nowrap">{currentRoom}</span>
        </p>
      </div>

      {/* Product Stage: Narwal Flow 2 Dock with Cutaway Glass Tank Windows OR Standalone Flow 2 Robot */}
      <div className="relative flex flex-col items-center justify-center flex-1 min-h-[320px]">
        {/* Compact Dock / Robot View Toggle */}
        <div className="w-full flex items-center justify-between gap-2 px-1 mb-1">
          <div
            className="inline-flex items-center p-0.5 rounded-full bg-black/35 border border-white/12 backdrop-blur-md"
            role="tablist"
            aria-label="Narwal Flow 2 hardware image"
          >
            <button
              type="button"
              role="tab"
              aria-selected={heroView === 'dock'}
              onClick={() => setHeroView('dock')}
              className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                heroView === 'dock'
                  ? 'bg-white/20 text-white shadow-sm'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              Flow 2 Dock
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={heroView === 'robot'}
              onClick={() => setHeroView('robot')}
              className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                heroView === 'robot'
                  ? 'bg-white/20 text-white shadow-sm'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              Flow 2 Robot
            </button>
          </div>

          <span className="text-[11px] text-stone-300/80 tabular-nums">
            {isAway ? 'Out on floor' : 'On base'}
          </span>
        </div>

        {/* Center Hardware Visual Container */}
        <div className="relative w-full max-w-[348px] aspect-square flex items-center justify-center mx-auto select-none">
          {/* Soft ambient pedestal glow under dock/robot */}
          <div
            className="absolute inset-x-6 bottom-2 h-16 rounded-full pointer-events-none blur-2xl opacity-60"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(168, 128, 82, 0.32) 0%, transparent 72%)',
            }}
          />

          {/* Seamless Hardware Image Frame with feathered radial mask */}
          <div
            className="relative w-full h-full rounded-3xl overflow-hidden flex items-center justify-center"
            style={{
              WebkitMaskImage:
                'radial-gradient(ellipse 72% 74% at 52% 52%, #000 52%, rgba(0,0,0,0.6) 76%, transparent 98%)',
              maskImage:
                'radial-gradient(ellipse 72% 74% at 52% 52%, #000 52%, rgba(0,0,0,0.6) 76%, transparent 98%)',
            }}
          >
            {!activeImgFailed ? (
              <img
                src={activeImgSrc}
                alt={
                  heroView === 'dock'
                    ? 'Narwal Flow 2 omni base station dock with cutaway tanks and robot docked'
                    : 'Narwal Flow 2 standalone robot vacuum with FlowWash rolling mop'
                }
                referrerPolicy="no-referrer"
                onError={() =>
                  heroView === 'dock' ? setDockImgFailed(true) : setRobotImgFailed(true)
                }
                className={`w-full h-full object-cover transition-opacity duration-300 ${
                  heroView === 'dock' ? 'object-[62%_50%]' : 'object-[56%_52%]'
                }`}
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 text-stone-300 p-8 text-center">
                <Bot className="w-12 h-12 text-sky-300" />
                <span className="text-xs font-medium">
                  Narwal Flow 2 {heroView === 'dock' ? 'Base Station' : 'Robot Vacuum'}
                </span>
              </div>
            )}

            {/* Warm studio vignette overlay */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse 68% 72% at 53% 52%, transparent 52%, rgba(28,23,19,0.58) 84%, rgba(22,19,16,0.9) 100%)',
              }}
            />

            {/* Smoked Liquid Glass Cutaway Windows Aligned Over the Flow 2 Dock Chambers (Docked Robot Unobstructed Below) */}
            {heroView === 'dock' && !dockImgFailed && (
              <div
                className="absolute left-[29%] right-[24%] top-[24%] h-[39%] z-20 flex flex-col gap-1 pointer-events-auto"
                aria-label="Flow 2 station internal reservoirs"
              >
                {/* Row 1: Dirty Water & Clean Water Tank Cutaway Windows */}
                <div className="grid grid-cols-2 gap-1 h-[49%]">
                  {/* Dirty / Sewage Water Window */}
                  <button
                    type="button"
                    onClick={() => onRefillTank('dirty')}
                    title={`Sewage tank ${state.tanks.dirtyWaterPct}% — click to empty`}
                    className="relative rounded-lg border border-white/30 bg-stone-950/45 hover:bg-stone-950/60 backdrop-blur-[6px] overflow-hidden p-1.5 text-left shadow-[inset_0_1px_1px_rgba(255,255,255,0.28),0_3px_10px_rgba(0,0,0,0.35)] transition-all cursor-pointer group"
                  >
                    <div
                      className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-amber-600/55 via-amber-500/30 to-amber-300/10 transition-all duration-500"
                      style={{ height: `${Math.max(12, state.tanks.dirtyWaterPct)}%` }}
                    />
                    <div className="relative z-10 flex flex-col justify-between h-full">
                      <div>
                        <div className={`text-[10.5px] font-bold leading-none ${windowStatusTone(dirtyStatus.severity)}`}>
                          {dirtyStatus.status}
                        </div>
                        <div className="text-[7.5px] font-semibold tracking-wider uppercase text-stone-200/85 mt-0.5">
                          Dirty
                        </div>
                      </div>
                      <div className="font-mono text-[9.5px] font-semibold text-white tabular-nums">
                        {state.tanks.dirtyWaterPct}%
                      </div>
                    </div>
                  </button>

                  {/* Clean Water Window */}
                  <button
                    type="button"
                    onClick={() => onRefillTank('clean')}
                    title={`Clean water tank ${state.tanks.cleanWaterPct}% — click to refill`}
                    className="relative rounded-lg border border-white/30 bg-stone-950/45 hover:bg-stone-950/60 backdrop-blur-[6px] overflow-hidden p-1.5 text-left shadow-[inset_0_1px_1px_rgba(255,255,255,0.28),0_3px_10px_rgba(0,0,0,0.35)] transition-all cursor-pointer group"
                  >
                    <div
                      className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-sky-500/60 via-sky-400/35 to-sky-300/15 transition-all duration-500"
                      style={{ height: `${Math.max(12, state.tanks.cleanWaterPct)}%` }}
                    />
                    <div className="relative z-10 flex flex-col justify-between h-full">
                      <div>
                        <div className={`text-[10.5px] font-bold leading-none ${windowStatusTone(cleanStatus.severity)}`}>
                          {cleanStatus.status}
                        </div>
                        <div className="text-[7.5px] font-semibold tracking-wider uppercase text-stone-200/85 mt-0.5">
                          Clean
                        </div>
                      </div>
                      <div className="font-mono text-[9.5px] font-semibold text-white tabular-nums">
                        {state.tanks.cleanWaterPct}%
                      </div>
                    </div>
                  </button>
                </div>

                {/* Row 2: Station Dust Bag (Left) & Detergent Pod (Right) Matching Flow 2 Cutaway Geometry */}
                <div className="grid grid-cols-[1.06fr_0.94fr] gap-1 h-[49%]">
                  {/* Station Dust Bag Window */}
                  <button
                    type="button"
                    onClick={() => onRefillTank('dustbag')}
                    title={`Station dust bag ${state.tanks.dustBagUsedPct}% used — click to replace`}
                    className="relative rounded-lg border border-white/30 bg-stone-950/45 hover:bg-stone-950/60 backdrop-blur-[6px] overflow-hidden p-1.5 text-left shadow-[inset_0_1px_1px_rgba(255,255,255,0.28),0_3px_10px_rgba(0,0,0,0.35)] transition-all cursor-pointer"
                  >
                    <div
                      className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-400/45 to-stone-300/15 transition-all duration-500"
                      style={{ height: `${Math.max(14, state.tanks.dustBagUsedPct)}%` }}
                    />
                    <div className="relative z-10 flex flex-col justify-between h-full">
                      <div>
                        <div className={`text-[10.5px] font-bold leading-none ${windowStatusTone(bagStatus.severity)}`}>
                          {bagStatus.status}
                        </div>
                        <div className="text-[7.5px] font-semibold tracking-wider uppercase text-stone-200/85 mt-0.5">
                          Dust Bag
                        </div>
                      </div>
                      <div className="font-mono text-[9.5px] font-semibold text-white tabular-nums">
                        {state.tanks.dustBagUsedPct}%
                      </div>
                    </div>
                  </button>

                  {/* Detergent Pod Window */}
                  <button
                    type="button"
                    onClick={() => onRefillTank('detergent')}
                    title={`Detergent remaining ${state.tanks.detergentPct}% — click to refill`}
                    className="relative rounded-lg border border-white/30 bg-stone-950/45 hover:bg-stone-950/60 backdrop-blur-[6px] overflow-hidden p-1.5 text-left shadow-[inset_0_1px_1px_rgba(255,255,255,0.28),0_3px_10px_rgba(0,0,0,0.35)] transition-all cursor-pointer"
                  >
                    <div
                      className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-teal-500/55 via-emerald-400/30 to-teal-300/10 transition-all duration-500"
                      style={{ height: `${Math.max(14, state.tanks.detergentPct)}%` }}
                    />
                    <div className="relative z-10 flex flex-col justify-between h-full">
                      <div>
                        <div className={`text-[10.5px] font-bold leading-none ${windowStatusTone(detergentStatus.severity)}`}>
                          {detergentStatus.status}
                        </div>
                        <div className="text-[7.5px] font-semibold tracking-wider uppercase text-stone-200/85 mt-0.5">
                          Deterg
                        </div>
                      </div>
                      <div className="font-mono text-[9.5px] font-semibold text-white tabular-nums">
                        {state.tanks.detergentPct}%
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* Compact Robot Telemetry Badge Overlays when inspecting standalone Flow 2 Robot */}
            {heroView === 'robot' && (
              <div className="absolute bottom-3 left-3 z-20 flex items-center gap-2 rounded-full bg-black/55 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] text-stone-200">
                <span className="font-medium text-white">Flow 2 (3163)</span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="font-mono text-emerald-300 tabular-nums">Dust Box OK</span>
              </div>
            )}

            {/* Corner Secondary Hardware Thumbnail Switcher */}
            <button
              type="button"
              onClick={() => setHeroView(heroView === 'dock' ? 'robot' : 'dock')}
              aria-label={`Switch hero photo to ${heroView === 'dock' ? 'Flow 2 Robot' : 'Flow 2 Dock'}`}
              title={`Show ${heroView === 'dock' ? 'Flow 2 Robot' : 'Flow 2 Dock'}`}
              className="absolute bottom-2.5 right-2.5 z-20 w-13 h-13 rounded-2xl border border-white/25 bg-[#161310]/90 hover:border-sky-300/70 overflow-hidden shadow-lg transition-all cursor-pointer group"
            >
              {!secondaryImgFailed ? (
                <img
                  src={secondaryImgSrc}
                  alt={
                    heroView === 'dock'
                      ? 'Narwal Flow 2 standalone robot thumbnail'
                      : 'Narwal Flow 2 base station dock thumbnail'
                  }
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover group-hover:scale-105 transition-transform ${
                    heroView === 'dock' ? 'object-[78%_70%]' : 'object-[62%_50%]'
                  }`}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[10px] text-stone-200">
                  {heroView === 'dock' ? 'Robot' : 'Dock'}
                </div>
              )}
              <span className="absolute inset-x-0 bottom-0 bg-black/75 py-0.5 text-[9px] font-medium text-white text-center">
                {heroView === 'dock' ? 'Robot' : 'Dock'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Station Cycle Glass Pill Actions (Wash mops / Dry / Empty bin) matching mova-local */}
      <div className="space-y-2">
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onStationAction('wash_mops')}
            aria-pressed={state.activity === 'washing_mops'}
            className={`liquid-pill inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full border text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
              state.activity === 'washing_mops'
                ? 'border-sky-300/60 bg-sky-500/30 text-white'
                : 'border-white/15 text-stone-100 hover:border-white/30'
            }`}
          >
            <Droplets className="w-3.5 h-3.5 text-sky-300 shrink-0" />
            <span>{state.activity === 'washing_mops' ? 'Washing' : 'Wash mops'}</span>
          </button>

          <button
            type="button"
            onClick={() => onStationAction('dry_mops')}
            aria-pressed={state.activity === 'drying_mops'}
            className={`liquid-pill inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full border text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
              state.activity === 'drying_mops'
                ? 'border-amber-300/60 bg-amber-500/30 text-white'
                : 'border-white/15 text-stone-100 hover:border-white/30'
            }`}
          >
            <Wind className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>{state.activity === 'drying_mops' ? 'Drying' : 'Dry'}</span>
          </button>

          <button
            type="button"
            onClick={() => onStationAction('empty_bin')}
            aria-pressed={state.activity === 'emptying_bin'}
            className={`liquid-pill inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full border text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
              state.activity === 'emptying_bin'
                ? 'border-sky-300/60 bg-sky-500/30 text-white'
                : 'border-white/15 text-stone-100 hover:border-white/30'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5 text-stone-200 shrink-0" />
            <span>{state.activity === 'emptying_bin' ? 'Emptying' : 'Empty bin'}</span>
          </button>
        </div>

        {/* Real Flow 2 Dock Hardware Switches (NarwalIntegration) */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onToggleSwitch('dockLight')}
            aria-pressed={state.dockLightOn}
            className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              state.dockLightOn
                ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                : 'bg-black/25 border-white/10 text-stone-300 hover:text-white'
            }`}
          >
            <Lightbulb className="w-3 h-3 shrink-0" />
            <span>Dock light</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSwitch('disinfectBag')}
            aria-pressed={state.dryDisinfectBagOn}
            className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              state.dryDisinfectBagOn
                ? 'bg-emerald-500/18 border-emerald-400/45 text-emerald-200'
                : 'bg-black/25 border-white/10 text-stone-300 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3 h-3 shrink-0" />
            <span>Disinfect bag</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSwitch('disinfectBin')}
            aria-pressed={state.dryDisinfectBinOn}
            className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              state.dryDisinfectBinOn
                ? 'bg-emerald-500/18 border-emerald-400/45 text-emerald-200'
                : 'bg-black/25 border-white/10 text-stone-300 hover:text-white'
            }`}
          >
            <Sparkles className="w-3 h-3 shrink-0" />
            <span>Disinfect bin</span>
          </button>
        </div>
      </div>
    </div>
  );
};
