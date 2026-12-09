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

const DOCK_IMAGE_SRC = '/assets/aistudio/image_3347ff86.png';
const DOCK_FALLBACK_SRC = '/src/assets/narwal/image_3347ff86.png';
const ROBOT_IMAGE_SRC = '/assets/narwal/flow2_robot.jpg';
const ROBOT_FALLBACK_SRC = '/src/assets/narwal/flow2_robot.jpg';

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
  const [dockImgStage, setDockImgStage] = useState<0 | 1 | 2>(0);
  const [robotImgStage, setRobotImgStage] = useState<0 | 1 | 2>(0);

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

  const badgeTone = (sev: 'nominal' | 'warning' | 'alert') => {
    if (sev === 'alert') return 'text-rose-300 bg-rose-500/20 border-rose-400/35';
    if (sev === 'warning') return 'text-amber-300 bg-amber-500/20 border-amber-400/35';
    return 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30';
  };

  const dockCycleLabel =
    state.activity === 'washing_mops'
      ? 'Washing Mops'
      : state.activity === 'drying_mops'
        ? 'Drying 45°C'
        : state.activity === 'emptying_bin'
          ? 'Emptying Bin'
          : 'Standby';

  const dockImgFailed = dockImgStage === 2;
  const robotImgFailed = robotImgStage === 2;
  const resolvedDockSrc = dockImgStage === 0 ? DOCK_IMAGE_SRC : DOCK_FALLBACK_SRC;
  const resolvedRobotSrc = robotImgStage === 0 ? ROBOT_IMAGE_SRC : ROBOT_FALLBACK_SRC;

  const activeImgSrc = heroView === 'dock' ? resolvedDockSrc : resolvedRobotSrc;
  const activeImgFailed = heroView === 'dock' ? dockImgFailed : robotImgFailed;
  const secondaryImgSrc = heroView === 'dock' ? resolvedRobotSrc : resolvedDockSrc;
  const secondaryImgFailed = heroView === 'dock' ? robotImgFailed : dockImgFailed;

  const stackedTanks = [
    {
      key: 'clean' as const,
      label: 'Clean Water',
      pct: state.tanks.cleanWaterPct,
      status: cleanStatus,
      barGradient: 'from-sky-500/45 via-sky-400/28 to-sky-300/10',
      dotColor: 'bg-sky-400',
      hint: `Clean water tank ${state.tanks.cleanWaterPct}% — click to refill`,
    },
    {
      key: 'dirty' as const,
      label: 'Dirty Water',
      pct: state.tanks.dirtyWaterPct,
      status: dirtyStatus,
      barGradient: 'from-amber-600/50 via-amber-500/30 to-amber-300/10',
      dotColor: 'bg-amber-400',
      hint: `Sewage tank ${state.tanks.dirtyWaterPct}% — click to empty`,
    },
    {
      key: 'detergent' as const,
      label: 'Detergent',
      pct: state.tanks.detergentPct,
      status: detergentStatus,
      barGradient: 'from-teal-500/45 via-emerald-400/26 to-teal-300/10',
      dotColor: 'bg-teal-400',
      hint: `Detergent remaining ${state.tanks.detergentPct}% — click to refill`,
    },
    {
      key: 'dustbag' as const,
      label: 'Dust Bag',
      pct: state.tanks.dustBagUsedPct,
      status: bagStatus,
      barGradient: 'from-stone-400/40 via-stone-300/24 to-stone-200/10',
      dotColor: 'bg-stone-300',
      hint: `Station dust bag ${state.tanks.dustBagUsedPct}% used — click to replace`,
    },
  ];

  return (
    <div className="flex flex-col justify-between gap-3.5 h-full">
      {/* Left Hero Status Header */}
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

        <p className="mt-2 text-xs sm:text-[13px] text-stone-300/90 leading-relaxed tabular-nums">
          {state.activity === 'cleaning' ? (
            <>
              <span className="text-white font-medium">{currentRoom}</span> ·{' '}
              {state.taskProgressPct}% · {state.currentCleanedSqm} m² · {state.currentCleanMinutes}{' '}
              min
            </>
          ) : (
            <>
              {state.freoMindMode ? 'Freo Mind · ' : ''}
              {formatWorkModeLabel(state.workMode)} · {formatSuctionLabel(state.suction)} suction ·{' '}
              <span className="text-stone-100 font-medium whitespace-nowrap">{currentRoom}</span>
            </>
          )}
        </p>
      </div>

      {/* Product Stage: Straight-On Transparent Narwal Flow 2 Dock with Vertically Stacked Sensors */}
      <div className="relative flex flex-col items-center justify-center flex-1 min-h-[340px]">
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
        <div
          className={`relative w-full mx-auto flex items-center justify-center select-none ${
            heroView === 'dock' ? 'max-w-[300px] aspect-[10/13]' : 'max-w-[340px] aspect-square'
          }`}
        >
          {/* Warm amber floor glow under the Narwal Flow 2 dock & ramp */}
          <div
            className="absolute inset-x-6 bottom-1 h-14 rounded-full pointer-events-none blur-2xl opacity-70"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(217, 138, 62, 0.34) 0%, transparent 72%)',
            }}
          />

          {/* Hardware Image Frame (Native RGBA Transparency for Dock, Feathered Mask for Studio Robot JPEG) */}
          <div
            className={`relative w-full h-full flex items-center justify-center ${
              heroView === 'robot' ? 'rounded-3xl overflow-hidden' : ''
            }`}
            style={
              heroView === 'robot'
                ? {
                    WebkitMaskImage:
                      'radial-gradient(ellipse 72% 74% at 52% 52%, #000 52%, rgba(0,0,0,0.6) 76%, transparent 98%)',
                    maskImage:
                      'radial-gradient(ellipse 72% 74% at 52% 52%, #000 52%, rgba(0,0,0,0.6) 76%, transparent 98%)',
                  }
                : undefined
            }
          >
            {!activeImgFailed ? (
              <img
                src={activeImgSrc}
                alt={
                  heroView === 'dock'
                    ? 'Narwal Flow 2 omni base station dock with robot docked'
                    : 'Narwal Flow 2 standalone robot vacuum with FlowWash rolling mop'
                }
                referrerPolicy="no-referrer"
                onError={() =>
                  heroView === 'dock'
                    ? setDockImgStage((prev) => (prev === 0 ? 1 : 2))
                    : setRobotImgStage((prev) => (prev === 0 ? 1 : 2))
                }
                className={
                  heroView === 'dock'
                    ? 'w-full h-full object-contain drop-shadow-[0_18px_30px_rgba(0,0,0,0.65)] transition-opacity duration-300'
                    : 'w-full h-full object-cover object-[56%_52%] transition-opacity duration-300'
                }
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 text-stone-300 p-8 text-center">
                <Bot className="w-12 h-12 text-sky-300" />
                <span className="text-xs font-medium">
                  Narwal Flow 2 {heroView === 'dock' ? 'Base Station' : 'Robot Vacuum'}
                </span>
              </div>
            )}

            {/* Stacked Real-Time Sensors on the Brushed Titanium Dock Front Panel */}
            {heroView === 'dock' && !dockImgFailed && (
              <div
                className="absolute left-[18.5%] right-[18.5%] top-[13%] h-[40%] z-20 flex flex-col justify-between gap-1 pointer-events-auto"
                aria-label="Flow 2 stacked dock and Matter sensors"
              >
                {stackedTanks.map((tank) => (
                  <button
                    key={tank.key}
                    type="button"
                    onClick={() => onRefillTank(tank.key)}
                    title={tank.hint}
                    className="relative flex-1 min-h-0 rounded-lg border border-white/25 bg-stone-950/68 hover:bg-stone-950/82 backdrop-blur-md overflow-hidden px-2.5 flex items-center justify-between gap-2 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_10px_rgba(0,0,0,0.35)] transition-all cursor-pointer group"
                  >
                    <div
                      className={`absolute inset-y-0 left-0 bg-gradient-to-r ${tank.barGradient} transition-all duration-500`}
                      style={{ width: `${Math.max(8, tank.pct)}%` }}
                    />
                    <span className="relative z-10 flex items-center gap-1.5 min-w-0">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${tank.dotColor}`} />
                      <span className="text-[10.5px] font-semibold text-stone-100 whitespace-nowrap">
                        {tank.label}
                      </span>
                    </span>
                    <span className="relative z-10 flex items-center gap-1.5 shrink-0">
                      <span
                        className={`px-1.5 py-0.2 rounded text-[8.5px] font-bold uppercase tracking-wide border ${badgeTone(
                          tank.status.severity
                        )}`}
                      >
                        {tank.status.status}
                      </span>
                      <span className="font-mono text-[10.5px] font-semibold text-white tabular-nums w-7 text-right">
                        {tank.pct}%
                      </span>
                    </span>
                  </button>
                ))}

                {/* 5th Stacked Strip: Live Dock Station + Matter Diagnostic Link */}
                <div
                  className="relative flex-1 min-h-0 rounded-lg border border-white/22 bg-stone-950/72 backdrop-blur-md px-2.5 flex items-center justify-between gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_10px_rgba(0,0,0,0.35)]"
                  title="NarwalIntegration Dock & Matter RVC operational state"
                >
                  <span className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        state.errorMessage ? 'bg-rose-400' : 'bg-emerald-400'
                      }`}
                    />
                    <span className="text-[10.5px] font-semibold text-stone-100 whitespace-nowrap">
                      Matter
                    </span>
                  </span>
                  <span className="font-mono text-[10px] text-sky-200 whitespace-nowrap shrink-0">
                    {dockCycleLabel} · {state.errorMessage ? 'Fault' : 'OK'}
                  </span>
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
              className="absolute bottom-1 -right-2 sm:-right-3 z-20 w-12 h-12 rounded-2xl border border-white/25 bg-[#161310]/90 hover:border-sky-300/70 overflow-hidden shadow-lg transition-all cursor-pointer group"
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
                  className={`w-full h-full group-hover:scale-105 transition-transform ${
                    heroView === 'dock'
                      ? 'object-cover object-[78%_70%]'
                      : 'object-contain p-0.5'
                  }`}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[10px] text-stone-200">
                  {heroView === 'dock' ? 'Robot' : 'Dock'}
                </div>
              )}
              <span className="absolute inset-x-0 bottom-0 bg-black/75 py-0.5 text-[8.5px] font-medium text-white text-center">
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
