import React, { useEffect, useState } from 'react';
import {
  Map as MapIcon,
  Activity,
  Navigation,
  Heart,
  Moon,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ConsumablesState,
  NarwalRobotState,
  SuctionLevel,
  WorkMode,
  createInitialRobotState,
  formatActivityHeading,
  formatSuctionLabel,
  formatWorkModeLabel,
  getCurrentRoomName,
  returnToDock,
  startCleaning,
  stepRobotSimulation,
  stopRobot,
  toggleRoomSelection,
  triggerStationAction,
} from './lib/narwalEngine';
import {
  HaConnectionConfig,
  callHomeAssistantService,
  fetchHomeAssistantStates,
  loadSavedHaConfig,
  saveHaConfig,
} from './lib/haClient';
import { DockStationHero } from './components/DockStationHero';
import { FloorplanMapView } from './components/FloorplanMapView';
import { SensorsTelemetryView } from './components/SensorsTelemetryView';
import { DriveRemoteView } from './components/DriveRemoteView';
import { CareMaintenanceView } from './components/CareMaintenanceView';
import { BottomControlDock } from './components/BottomControlDock';
import { HaConnectModal } from './components/HaConnectModal';

type RightPanelTab = 'map' | 'sensors' | 'drive' | 'care';
type MobileTab = 'clean' | 'map' | 'sensors' | 'care';

export default function App() {
  const [robotState, setRobotState] = useState<NarwalRobotState>(() =>
    createInitialRobotState()
  );
  const [rightTab, setRightTab] = useState<RightPanelTab>('map');
  const [mobileTab, setMobileTab] = useState<MobileTab>('clean');

  const [haConfig, setHaConfig] = useState<HaConnectionConfig>(() =>
    loadSavedHaConfig()
  );
  const [haModalOpen, setHaModalOpen] = useState(false);
  const [haConnected, setHaConnected] = useState(false);
  const [haConnecting, setHaConnecting] = useState(false);
  const [haError, setHaError] = useState<string | null>(null);

  // Real-time simulation tick (1.2s cadence during active cleaning or dock cycles)
  useEffect(() => {
    if (haConnected) {
      return;
    }
    const isActiveCycle =
      robotState.activity === 'cleaning' ||
      robotState.activity === 'returning' ||
      robotState.activity === 'washing_mops' ||
      robotState.activity === 'drying_mops' ||
      robotState.activity === 'emptying_bin' ||
      (robotState.activity === 'docked' && robotState.batteryPct < 100);

    if (!isActiveCycle) {
      return;
    }

    const timer = window.setInterval(() => {
      setRobotState((prev) => stepRobotSimulation(prev));
    }, 1200);

    return () => window.clearInterval(timer);
  }, [haConnected, robotState.activity, robotState.batteryPct]);

  // Live Home Assistant polling when user connects a real HA instance
  useEffect(() => {
    if (!haConnected || !haConfig.baseUrl || !haConfig.token) {
      return;
    }

    let cancelled = false;
    const syncOnce = async () => {
      try {
        const states = await fetchHomeAssistantStates(haConfig);
        if (cancelled) return;

        const prefix = haConfig.entityPrefix || 'narwal_flow_2';
        const vacEntity = states[`vacuum.${prefix}`];
        const batteryEntity =
          states[`sensor.${prefix}_battery`] ??
          states[`sensor.${haConfig.matterEntityPrefix}_battery`];
        const cleanWaterEntity = states[`sensor.${prefix}_clean_water_level`];
        const dirtyWaterEntity = states[`sensor.${prefix}_dirty_water_level`];
        const detergentEntity = states[`sensor.${prefix}_detergent_level`];
        const dustBagEntity = states[`sensor.${prefix}_dust_bag_level`];
        const progressEntity = states[`sensor.${prefix}_task_progress`];

        setRobotState((prev) => {
          const next = { ...prev, lastUpdatedIso: new Date().toISOString() };
          if (vacEntity) {
            const st = vacEntity.state.toLowerCase();
            if (st === 'cleaning') next.activity = 'cleaning';
            else if (st === 'paused') next.activity = 'paused';
            else if (st === 'returning') next.activity = 'returning';
            else if (st === 'error') next.activity = 'error';
            else next.activity = 'docked';
          }
          if (batteryEntity && !Number.isNaN(Number(batteryEntity.state))) {
            next.batteryPct = Math.round(Number(batteryEntity.state));
          }
          if (cleanWaterEntity && !Number.isNaN(Number(cleanWaterEntity.state))) {
            next.tanks = { ...next.tanks, cleanWaterPct: Math.round(Number(cleanWaterEntity.state)) };
          }
          if (dirtyWaterEntity && !Number.isNaN(Number(dirtyWaterEntity.state))) {
            next.tanks = { ...next.tanks, dirtyWaterPct: Math.round(Number(dirtyWaterEntity.state)) };
          }
          if (detergentEntity && !Number.isNaN(Number(detergentEntity.state))) {
            next.tanks = { ...next.tanks, detergentPct: Math.round(Number(detergentEntity.state)) };
          }
          if (dustBagEntity && !Number.isNaN(Number(dustBagEntity.state))) {
            next.tanks = { ...next.tanks, dustBagUsedPct: Math.round(Number(dustBagEntity.state)) };
          }
          if (progressEntity && !Number.isNaN(Number(progressEntity.state))) {
            next.taskProgressPct = Math.round(Number(progressEntity.state));
          }
          return next;
        });
      } catch (err) {
        if (!cancelled) {
          setHaError(err instanceof Error ? err.message : 'Failed to poll Home Assistant');
        }
      }
    };

    void syncOnce();
    const poll = window.setInterval(() => void syncOnce(), 4000);
    return () => {
      cancelled = true;
      window.clearInterval(poll);
    };
  }, [haConnected, haConfig]);

  const dispatchHaServiceIfConnected = (
    domain: string,
    service: string,
    data: Record<string, unknown>
  ) => {
    if (!haConnected) return;
    void callHomeAssistantService(haConfig, domain, service, data).catch((err) => {
      setHaError(err instanceof Error ? err.message : 'Service call failed');
    });
  };

  const handleStartPause = () => {
    setRobotState((prev) => startCleaning(prev));
    const prefix = haConfig.entityPrefix || 'narwal_flow_2';
    if (robotState.activity === 'cleaning') {
      dispatchHaServiceIfConnected('vacuum', 'pause', { entity_id: `vacuum.${prefix}` });
    } else {
      dispatchHaServiceIfConnected('vacuum', 'start', { entity_id: `vacuum.${prefix}` });
    }
  };

  const handleStop = () => {
    setRobotState((prev) => stopRobot(prev));
    const prefix = haConfig.entityPrefix || 'narwal_flow_2';
    dispatchHaServiceIfConnected('vacuum', 'stop', { entity_id: `vacuum.${prefix}` });
  };

  const handleReturnDock = () => {
    setRobotState((prev) => returnToDock(prev));
    const prefix = haConfig.entityPrefix || 'narwal_flow_2';
    dispatchHaServiceIfConnected('vacuum', 'return_to_base', { entity_id: `vacuum.${prefix}` });
  };

  const handleStationAction = (action: 'wash_mops' | 'dry_mops' | 'empty_bin') => {
    setRobotState((prev) => triggerStationAction(prev, action));
    const prefix = haConfig.entityPrefix || 'narwal_flow_2';
    const btnMap = {
      wash_mops: `button.${prefix}_wash_mops`,
      dry_mops: `button.${prefix}_dry_mops`,
      empty_bin: `button.${prefix}_empty_dustbin`,
    };
    dispatchHaServiceIfConnected('button', 'press', { entity_id: btnMap[action] });
  };

  const handleChangeMode = (mode: WorkMode) => {
    setRobotState((prev) => ({ ...prev, workMode: mode }));
    const prefix = haConfig.entityPrefix || 'narwal_flow_2';
    dispatchHaServiceIfConnected('select', 'select_option', {
      entity_id: `select.${prefix}_work_mode`,
      option: formatWorkModeLabel(mode),
    });
  };

  const handleChangeSuction = (suction: SuctionLevel) => {
    setRobotState((prev) => ({ ...prev, suction }));
    const prefix = haConfig.entityPrefix || 'narwal_flow_2';
    dispatchHaServiceIfConnected('vacuum', 'set_fan_speed', {
      entity_id: `vacuum.${prefix}`,
      fan_speed: formatSuctionLabel(suction),
    });
  };

  const handleToggleRoom = (roomId: string) => {
    setRobotState((prev) => toggleRoomSelection(prev, roomId));
  };

  const handleClearRooms = () => {
    setRobotState((prev) => ({ ...prev, selectedRoomIds: [] }));
  };

  const handleLocateRobot = () => {
    setRobotState((prev) => ({
      ...prev,
      locatePulseCount: prev.locatePulseCount + 1,
    }));
    const prefix = haConfig.entityPrefix || 'narwal_flow_2';
    dispatchHaServiceIfConnected('vacuum', 'locate', { entity_id: `vacuum.${prefix}` });
  };

  const handleNudgeRobot = (dx: number, dy: number) => {
    setRobotState((prev) => ({
      ...prev,
      activity: prev.activity === 'docked' ? 'paused' : prev.activity,
      robotPos: {
        x: Math.max(30, Math.min(530, prev.robotPos.x + dx)),
        y: Math.max(26, Math.min(294, prev.robotPos.y + dy)),
      },
    }));
  };

  const handleSpotClean = () => {
    setRobotState((prev) => ({
      ...prev,
      activity: 'cleaning',
      taskProgressPct: Math.max(10, prev.taskProgressPct),
      currentCleanMinutes: Math.max(1, prev.currentCleanMinutes),
      currentCleanedSqm: Math.max(2, prev.currentCleanedSqm),
    }));
  };

  const handleResetConsumable = (key: keyof ConsumablesState) => {
    setRobotState((prev) => ({
      ...prev,
      consumables: {
        ...prev.consumables,
        [key]: 100,
      },
    }));
  };

  const handleRefillTank = (tank: 'clean' | 'dirty' | 'detergent' | 'dustbag') => {
    setRobotState((prev) => {
      const nextTanks = { ...prev.tanks };
      if (tank === 'clean') nextTanks.cleanWaterPct = 100;
      if (tank === 'dirty') nextTanks.dirtyWaterPct = 0;
      if (tank === 'detergent') nextTanks.detergentPct = 100;
      if (tank === 'dustbag') nextTanks.dustBagUsedPct = 0;
      return { ...prev, tanks: nextTanks };
    });
  };

  const handleConnectHa = async (nextConfig: HaConnectionConfig) => {
    setHaConnecting(true);
    setHaError(null);
    saveHaConfig(nextConfig);
    setHaConfig(nextConfig);

    try {
      await fetchHomeAssistantStates(nextConfig);
      setHaConnected(true);
      setHaModalOpen(false);
    } catch (err) {
      setHaConnected(false);
      setHaError(
        err instanceof Error
          ? `${err.message}. Ensure CORS is configured in Home Assistant configuration.yaml.`
          : 'Unable to reach Home Assistant.'
      );
    } finally {
      setHaConnecting(false);
    }
  };

  const handleDisconnectHa = () => {
    setHaConnected(false);
    setHaError(null);
  };

  const statusHeading = formatActivityHeading(robotState.activity);
  const currentRoom = getCurrentRoomName(robotState);

  const batteryColorClass =
    robotState.batteryPct <= 20
      ? 'bg-red-400'
      : robotState.batteryPct <= 45
        ? 'bg-amber-400'
        : 'bg-emerald-400';

  const statusSubtitle =
    robotState.activity === 'cleaning'
      ? `${formatWorkModeLabel(robotState.workMode)} · ${formatSuctionLabel(robotState.suction)} suction · ${currentRoom}`
      : robotState.activity === 'washing_mops'
        ? 'Base station washing FlowWash roller mop'
        : robotState.activity === 'drying_mops'
          ? 'Base station 45°C warm-air drying'
          : robotState.activity === 'emptying_bin'
            ? 'Auto-emptying onboard dustbin into dock bag'
            : `${formatWorkModeLabel(robotState.workMode)} · ${formatSuctionLabel(robotState.suction)} suction · Ready`;

  return (
    <div className="min-h-screen w-full relative overflow-x-hidden flex flex-col justify-between bg-[#1a1410] text-stone-100">
      {/* Warm Architectural Espresso & Hardwood Floor Ambient Backdrop */}
      <div
        className="fixed inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 22% 18%, rgba(120, 92, 62, 0.34) 0%, rgba(36, 28, 22, 0.92) 48%, rgba(20, 16, 13, 1) 100%)',
        }}
      />
      {/* Floor horizon glow */}
      <div
        className="fixed inset-x-0 bottom-0 h-[36vh] pointer-events-none opacity-80"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(180deg, rgba(24,18,14,0) 0%, rgba(92,63,39,0.34) 36%, rgba(122,84,52,0.44) 100%)',
        }}
      />

      {/* Main Home Assistant Card Canvas */}
      <main className="relative z-10 w-full max-w-[1220px] mx-auto px-4 sm:px-8 pt-6 pb-28 md:pb-8 flex-1 flex flex-col justify-between gap-5">
        {/* Top Status Header */}
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold tracking-[0.16em] text-stone-300/80 uppercase">
              NARWAL FLOW 2
            </div>

            <div className="mt-1 flex items-center gap-2.5 sm:gap-3 flex-wrap">
              <h1 className="font-display text-3xl sm:text-[44px] font-bold tracking-tight leading-none text-white">
                {statusHeading}
              </h1>
              <span className="font-display text-3xl sm:text-[42px] font-light tracking-tight leading-none text-stone-200 tabular-nums">
                {robotState.batteryPct}
                <span className="text-xl sm:text-2xl ml-0.5 text-stone-300">%</span>
              </span>

              {/* Sleek Battery Glyph */}
              <div
                className="inline-flex items-center"
                aria-label={`Battery ${robotState.batteryPct} percent`}
              >
                <div className="w-8 h-4 rounded-[5px] border border-white/40 p-0.5 flex items-center">
                  <div
                    className={`h-full rounded-[2px] transition-all duration-300 ${batteryColorClass}`}
                    style={{ width: `${Math.max(8, robotState.batteryPct)}%` }}
                  />
                </div>
                <div className="w-[3px] h-2 rounded-r-[2px] bg-white/45" />
              </div>
            </div>

            <p className="mt-2 text-xs sm:text-sm text-stone-300/90">
              {statusSubtitle}
            </p>
          </div>

          {/* Right Header Utility: Clean HA Connect & Card YAML trigger */}
          <div className="flex items-center gap-2 self-start shrink-0">
            <button
              type="button"
              onClick={() => setHaModalOpen(true)}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-full border border-white/15 bg-white/[0.08] hover:bg-white/[0.14] backdrop-blur-xl text-xs font-medium text-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-sky-300" />
              <span className="hidden sm:inline">
                {haConnected ? 'HA Live Connected' : 'HA Connect / YAML'}
              </span>
              <span className="sm:hidden">{haConnected ? 'HA Live' : 'HA / YAML'}</span>
            </button>
          </div>
        </header>

        {/* Desktop 2-Column Workspace (matches reference composition) */}
        <div className="hidden md:grid md:grid-cols-[0.86fr_1.14fr] gap-6 items-stretch flex-1">
          {/* Left Hero Dock & Tank Status */}
          <section
            aria-label="Narwal Flow 2 base station and tank status"
            className="flex flex-col items-center justify-center py-2"
          >
            <DockStationHero
              state={robotState}
              onStationAction={handleStationAction}
              onRefillTank={handleRefillTank}
            />
          </section>

          {/* Right Frosted Glass Multi-View Panel */}
          <section
            aria-label="Floorplan map and sensor telemetry"
            className="rounded-[28px] border border-white/15 bg-black/30 backdrop-blur-2xl p-4 sm:p-5 shadow-[0_24px_60px_rgba(0,0,0,0.45)] flex flex-col justify-between gap-4"
          >
            {/* Panel Header: Segmented Navigation + DND Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="inline-flex items-center p-1 rounded-full bg-black/35 border border-white/12"
                role="tablist"
                aria-label="Dashboard detail view"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === 'map'}
                  onClick={() => setRightTab('map')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    rightTab === 'map'
                      ? 'bg-white/[0.2] text-white shadow-sm'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  <span>Map</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === 'sensors'}
                  onClick={() => setRightTab('sensors')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    rightTab === 'sensors'
                      ? 'bg-white/[0.2] text-white shadow-sm'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>Sensors</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === 'drive'}
                  onClick={() => setRightTab('drive')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    rightTab === 'drive'
                      ? 'bg-white/[0.2] text-white shadow-sm'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Drive</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === 'care'}
                  onClick={() => setRightTab('care')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    rightTab === 'care'
                      ? 'bg-white/[0.2] text-white shadow-sm'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span>Care</span>
                </button>
              </div>

              {/* DND Schedule Pill Toggle */}
              <button
                type="button"
                onClick={() =>
                  setRobotState((prev) => ({ ...prev, dndEnabled: !prev.dndEnabled }))
                }
                aria-pressed={robotState.dndEnabled}
                title="Toggle Do Not Disturb schedule"
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  robotState.dndEnabled
                    ? 'bg-black/40 border-white/15 text-stone-100 hover:bg-black/55'
                    : 'bg-white/[0.04] border-white/10 text-stone-400 hover:text-stone-200'
                }`}
              >
                <Moon className="w-3.5 h-3.5 text-stone-300" />
                <span>{robotState.dndSchedule}</span>
              </button>
            </div>

            {/* Active Panel Body */}
            <div className="flex-1 flex flex-col">
              {rightTab === 'map' && (
                <FloorplanMapView
                  state={robotState}
                  onToggleRoom={handleToggleRoom}
                  onClearRooms={handleClearRooms}
                  onLocateRobot={handleLocateRobot}
                />
              )}
              {rightTab === 'sensors' && (
                <SensorsTelemetryView state={robotState} haConnected={haConnected} />
              )}
              {rightTab === 'drive' && (
                <DriveRemoteView
                  state={robotState}
                  onNudgeRobot={handleNudgeRobot}
                  onLocate={handleLocateRobot}
                  onSpotClean={handleSpotClean}
                />
              )}
              {rightTab === 'care' && (
                <CareMaintenanceView
                  state={robotState}
                  onResetConsumable={handleResetConsumable}
                  onRefillTank={handleRefillTank}
                />
              )}
            </div>
          </section>
        </div>

        {/* Mobile Stacked View (matches mobile reference screenshot) */}
        <div className="flex flex-col gap-4 md:hidden">
          {mobileTab === 'clean' && (
            <>
              <DockStationHero
                state={robotState}
                onStationAction={handleStationAction}
                onRefillTank={handleRefillTank}
              />
              <BottomControlDock
                state={robotState}
                onStartPause={handleStartPause}
                onStop={handleStop}
                onReturnDock={handleReturnDock}
                onChangeMode={handleChangeMode}
                onChangeSuction={handleChangeSuction}
              />
            </>
          )}

          {mobileTab === 'map' && (
            <div className="rounded-[24px] border border-white/15 bg-black/30 backdrop-blur-2xl p-4">
              <FloorplanMapView
                state={robotState}
                onToggleRoom={handleToggleRoom}
                onClearRooms={handleClearRooms}
                onLocateRobot={handleLocateRobot}
              />
            </div>
          )}

          {mobileTab === 'sensors' && (
            <div className="rounded-[24px] border border-white/15 bg-black/30 backdrop-blur-2xl p-4">
              <SensorsTelemetryView state={robotState} haConnected={haConnected} />
            </div>
          )}

          {mobileTab === 'care' && (
            <div className="rounded-[24px] border border-white/15 bg-black/30 backdrop-blur-2xl p-4">
              <CareMaintenanceView
                state={robotState}
                onResetConsumable={handleResetConsumable}
                onRefillTank={handleRefillTank}
              />
            </div>
          )}
        </div>

        {/* Desktop Unified Bottom Control Dock */}
        <div className="hidden md:block">
          <BottomControlDock
            state={robotState}
            onStartPause={handleStartPause}
            onStop={handleStop}
            onReturnDock={handleReturnDock}
            onChangeMode={handleChangeMode}
            onChangeSuction={handleChangeSuction}
          />
        </div>
      </main>

      {/* Mobile Compact Bottom Tab Navigation (<= 64px height, <= 15% cap) */}
      <nav
        aria-label="Mobile sections"
        className="md:hidden fixed bottom-3 inset-x-4 z-30 rounded-full border border-white/15 bg-stone-900/85 backdrop-blur-2xl p-1 flex items-center justify-around shadow-2xl"
      >
        <button
          type="button"
          onClick={() => setMobileTab('clean')}
          className={`flex-1 py-1.5 rounded-full flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
            mobileTab === 'clean' ? 'bg-white/20 text-white' : 'text-stone-300'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Clean</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileTab('map')}
          className={`flex-1 py-1.5 rounded-full flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
            mobileTab === 'map' ? 'bg-white/20 text-white' : 'text-stone-300'
          }`}
        >
          <MapIcon className="w-3.5 h-3.5" />
          <span>Map</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileTab('sensors')}
          className={`flex-1 py-1.5 rounded-full flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
            mobileTab === 'sensors' ? 'bg-white/20 text-white' : 'text-stone-300'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Sensors</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileTab('care')}
          className={`flex-1 py-1.5 rounded-full flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
            mobileTab === 'care' ? 'bg-white/20 text-white' : 'text-stone-300'
          }`}
        >
          <Heart className="w-3.5 h-3.5" />
          <span>Care</span>
        </button>
      </nav>

      {/* Home Assistant Live Connection & Lovelace YAML Dialog */}
      <HaConnectModal
        isOpen={haModalOpen}
        config={haConfig}
        haConnected={haConnected}
        haError={haError}
        isConnecting={haConnecting}
        onClose={() => setHaModalOpen(false)}
        onConnect={handleConnectHa}
        onDisconnect={handleDisconnectHa}
      />
    </div>
  );
}
