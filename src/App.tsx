import React, { useEffect, useState } from 'react';
import {
  Activity,
  Bot,
  Heart,
  Map as MapIcon,
  Moon,
  Navigation,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import {
  CleaningShortcut,
  ConsumablesState,
  DriveSpeed,
  FLOOR_DEFINITIONS,
  FLOORPLAN_ROOMS,
  FloorId,
  MopHumidity,
  NarwalRobotState,
  SuctionLevel,
  WorkMode,
  applyShortcut,
  createInitialRobotState,
  formatSuctionLabel,
  formatWorkModeLabel,
  getCurrentRoomName,
  returnToDock,
  startCleaning,
  stepRobotSimulation,
  stopRobot,
  switchFloorView,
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
import { NarwalDockRobotHero } from './components/NarwalDockRobotHero';
import { TwoFloorMapStage } from './components/TwoFloorMapStage';
import { SensorsTelemetryView } from './components/SensorsTelemetryView';
import { DriveRemoteView } from './components/DriveRemoteView';
import { ShortcutsView } from './components/ShortcutsView';
import { CareMaintenanceView } from './components/CareMaintenanceView';
import { BottomControlDock } from './components/BottomControlDock';
import { HaConnectModal } from './components/HaConnectModal';

type RightTab = 'map' | 'drive' | 'shortcuts' | 'care' | 'sensors';
type MobileSection = 'clean' | 'map' | 'drive' | 'shortcuts' | 'care' | 'sensors';

export default function App() {
  const [robotState, setRobotState] = useState<NarwalRobotState>(() =>
    createInitialRobotState()
  );
  const [rightTab, setRightTab] = useState<RightTab>('map');
  const [mobileSection, setMobileSection] = useState<MobileSection>('clean');
  const [customShortcuts, setCustomShortcuts] = useState<CleaningShortcut[]>([]);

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

  // Live Home Assistant polling when connected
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
        const detergentEntity =
          states[`sensor.${prefix}_detergent_level`] ??
          states[`sensor.${prefix}_detergent_remaining`];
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

  const handleSwitchFloor = (floorId: FloorId) => {
    setRobotState((prev) => switchFloorView(prev, floorId));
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

  const handleCleanSelected = () => {
    setRobotState((prev) => startCleaning(prev));
    const prefix = haConfig.entityPrefix || 'narwal_flow_2';
    dispatchHaServiceIfConnected('vacuum', 'start', { entity_id: `vacuum.${prefix}` });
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
      wash_mops: `button.${prefix}_wash_mop`,
      dry_mops: `button.${prefix}_dry_mop`,
      empty_bin: `button.${prefix}_empty_dustbin`,
    };
    dispatchHaServiceIfConnected('button', 'press', { entity_id: btnMap[action] });
  };

  const handleToggleSwitch = (which: 'dockLight' | 'disinfectBag' | 'disinfectBin') => {
    const prefix = haConfig.entityPrefix || 'narwal_flow_2';
    setRobotState((prev) => {
      const next = { ...prev };
      if (which === 'dockLight') next.dockLightOn = !prev.dockLightOn;
      if (which === 'disinfectBag') next.dryDisinfectBagOn = !prev.dryDisinfectBagOn;
      if (which === 'disinfectBin') next.dryDisinfectBinOn = !prev.dryDisinfectBinOn;
      return next;
    });
    const entityMap = {
      dockLight: `switch.${prefix}_dock_light`,
      disinfectBag: `switch.${prefix}_dry_and_disinfect_dock_bag`,
      disinfectBin: `switch.${prefix}_dry_and_disinfect_dust_bin`,
    };
    dispatchHaServiceIfConnected('switch', 'toggle', { entity_id: entityMap[which] });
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

  const handleChangeMopHumidity = (mopHumidity: MopHumidity) => {
    setRobotState((prev) => ({ ...prev, mopHumidity }));
    const prefix = haConfig.entityPrefix || 'narwal_flow_2';
    dispatchHaServiceIfConnected('select', 'select_option', {
      entity_id: `select.${prefix}_mop_humidity`,
      option: mopHumidity.charAt(0).toUpperCase() + mopHumidity.slice(1),
    });
  };

  const handleToggleFreoMind = () => {
    setRobotState((prev) => ({ ...prev, freoMindMode: !prev.freoMindMode }));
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
      robotFloor: prev.activeFloor,
      robotPos: {
        x: Math.max(14, Math.min(88, prev.robotPos.x + Math.round(dx / 3))),
        y: Math.max(16, Math.min(86, prev.robotPos.y + Math.round(dy / 3))),
      },
    }));
  };

  const handleToggleLiveVideo = () => {
    setRobotState((prev) => ({ ...prev, liveVideoActive: !prev.liveVideoActive }));
  };

  const handleChangeDriveSpeed = (driveSpeed: DriveSpeed) => {
    setRobotState((prev) => ({ ...prev, driveSpeed }));
  };

  const handleSpotClean = () => {
    setRobotState((prev) => ({
      ...prev,
      activity: 'cleaning',
      robotFloor: prev.activeFloor,
      taskProgressPct: Math.max(10, prev.taskProgressPct),
      currentCleanMinutes: Math.max(1, prev.currentCleanMinutes),
      currentCleanedSqm: Math.max(2, prev.currentCleanedSqm),
    }));
  };

  const handleRunShortcut = (shortcut: CleaningShortcut) => {
    setRobotState((prev) => applyShortcut(prev, shortcut));
    setRightTab('map');
    setMobileSection(shortcut.stationAction ? 'clean' : 'map');
    const prefix = haConfig.entityPrefix || 'narwal_flow_2';
    if (shortcut.stationAction) {
      const btnMap = {
        wash_mops: `button.${prefix}_wash_mop`,
        dry_mops: `button.${prefix}_dry_mop`,
        empty_bin: `button.${prefix}_empty_dustbin`,
      };
      dispatchHaServiceIfConnected('button', 'press', {
        entity_id: btnMap[shortcut.stationAction],
      });
    } else {
      dispatchHaServiceIfConnected('vacuum', 'start', { entity_id: `vacuum.${prefix}` });
    }
  };

  const handleSaveCurrentShortcut = () => {
    const floorLabel = FLOOR_DEFINITIONS[robotState.activeFloor].label;
    const selectedRooms = FLOORPLAN_ROOMS.filter((r) =>
      robotState.selectedRoomIds.includes(r.id)
    );
    const roomSummary =
      selectedRooms.length > 0
        ? selectedRooms.map((r) => r.name).slice(0, 2).join(' & ') +
          (selectedRooms.length > 2 ? ` +${selectedRooms.length - 2}` : '')
        : `All ${floorLabel}`;

    const newShortcut: CleaningShortcut = {
      id: `custom-${Date.now()}`,
      name: `${roomSummary} (${formatWorkModeLabel(robotState.workMode)})`,
      subtitle: `${floorLabel} · ${formatSuctionLabel(robotState.suction)} · ${robotState.mopHumidity} moisture`,
      floorId: robotState.activeFloor,
      roomIds: [...robotState.selectedRoomIds],
      workMode: robotState.workMode,
      suction: robotState.suction,
      mopHumidity: robotState.mopHumidity,
      freoMindMode: robotState.freoMindMode,
    };

    setCustomShortcuts((prev) => [newShortcut, ...prev]);
  };

  const handleDeleteShortcut = (id: string) => {
    setCustomShortcuts((prev) => prev.filter((item) => item.id !== id));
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

  const currentRoom = getCurrentRoomName(robotState);

  return (
    <div
      className="min-h-screen w-full text-stone-100 flex flex-col"
      style={{
        background:
          'radial-gradient(ellipse 85% 55% at 50% 30%, rgba(72, 54, 38, 0.36) 0%, #161310 72%)',
      }}
    >
      {/* Top 3-Zone Bar */}
      <header className="w-full border-b border-white/[0.08] bg-black/25 backdrop-blur-xl">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Wordmark */}
          <span className="font-display text-base sm:text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0">
            Narwal Flow 2
          </span>

          {/* Zone 2: Quiet Telemetry Summary */}
          <div className="hidden md:flex items-center gap-3.5 text-xs text-stone-300 tabular-nums whitespace-nowrap">
            <span className="text-white font-medium">{currentRoom}</span>
            <span aria-hidden="true" className="text-white/25">·</span>
            <span>{FLOOR_DEFINITIONS[robotState.robotFloor].label}</span>
            <span aria-hidden="true" className="text-white/25">·</span>
            <span className="text-stone-400">
              {robotState.freoMindMode ? 'Freo Mind · ' : ''}
              {formatWorkModeLabel(robotState.workMode)} / {formatSuctionLabel(robotState.suction)}
            </span>
          </div>

          {/* Zone 3: Mobile Sensors Pill + HA Connect */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileSection('sensors')}
              className={`md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                mobileSection === 'sensors'
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                  : 'border-white/15 bg-white/[0.08] text-stone-200'
              }`}
            >
              <Activity className="w-3.5 h-3.5 text-emerald-300" />
              <span>Sensors</span>
            </button>

            <button
              type="button"
              onClick={() => setHaModalOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/15 bg-white/[0.08] hover:bg-white/[0.14] text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-sky-300" />
              <span>{haConnected ? 'HA Live Connected' : 'HA Connect / YAML'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 pt-5 pb-28 md:pb-8 flex-1 flex flex-col justify-center gap-4">
        {/* Desktop Floating Apple Liquid Glass Card (Dock & Robot Left + Two-Floor Rooms/Drive/Shortcuts/Care/Sensors Right + Bottom Control Pill) */}
        <div className="hidden md:flex md:flex-col gap-5 liquid-shell rounded-[32px] border border-white/15 p-5 sm:p-6">
          <div className="grid md:grid-cols-[0.86fr_1.14fr] gap-6 items-stretch">
            {/* LEFT COLUMN: Narwal Flow 2 Dock with Stacked Sensors & Robot Hero */}
            <section aria-label="Narwal Flow 2 dock and robot status" className="flex flex-col">
              <NarwalDockRobotHero
                state={robotState}
                onStationAction={handleStationAction}
                onToggleSwitch={handleToggleSwitch}
                onRefillTank={handleRefillTank}
              />
            </section>

            {/* RIGHT COLUMN: Map | Drive | Shortcuts | Care | Sensors */}
            <section
              aria-label="Two-floor rooms, drive, shortcuts, care and telemetry panel"
              className="rounded-[24px] border border-white/15 liquid-panel p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              {/* Right Panel Top Pill Tabs + DND Schedule */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  className="inline-flex flex-wrap items-center p-1 rounded-full bg-black/35 border border-white/12"
                  role="tablist"
                  aria-label="Room map, drive, shortcuts, care and sensor panels"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={rightTab === 'map'}
                    onClick={() => setRightTab('map')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      rightTab === 'map'
                        ? 'bg-white/22 text-white shadow-sm'
                        : 'text-stone-300 hover:text-white'
                    }`}
                  >
                    <MapIcon className="w-3.5 h-3.5 text-sky-300" />
                    <span>Map</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={rightTab === 'drive'}
                    onClick={() => setRightTab('drive')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      rightTab === 'drive'
                        ? 'bg-white/22 text-white shadow-sm'
                        : 'text-stone-300 hover:text-white'
                    }`}
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Drive</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={rightTab === 'shortcuts'}
                    onClick={() => setRightTab('shortcuts')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      rightTab === 'shortcuts'
                        ? 'bg-white/22 text-white shadow-sm'
                        : 'text-stone-300 hover:text-white'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-300" />
                    <span>Shortcuts</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={rightTab === 'care'}
                    onClick={() => setRightTab('care')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      rightTab === 'care'
                        ? 'bg-white/22 text-white shadow-sm'
                        : 'text-stone-300 hover:text-white'
                    }`}
                  >
                    <Heart className="w-3.5 h-3.5" />
                    <span>Care</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={rightTab === 'sensors'}
                    onClick={() => setRightTab('sensors')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      rightTab === 'sensors'
                        ? 'bg-white/22 text-white shadow-sm'
                        : 'text-stone-300 hover:text-white'
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Sensors</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setRobotState((prev) => ({ ...prev, dndEnabled: !prev.dndEnabled }))
                  }
                  aria-pressed={robotState.dndEnabled}
                  title="Toggle Do Not Disturb schedule"
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    robotState.dndEnabled
                      ? 'bg-black/35 border-white/15 text-stone-100 hover:bg-black/50'
                      : 'bg-white/[0.04] border-white/10 text-stone-400 hover:text-stone-200'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5 text-stone-200" />
                  <span>{robotState.dndSchedule}</span>
                </button>
              </div>

              {/* Active Right Tab Panel */}
              <div className="flex-1 flex flex-col justify-center">
                {rightTab === 'map' && (
                  <TwoFloorMapStage
                    state={robotState}
                    embedded
                    onSwitchFloor={handleSwitchFloor}
                    onToggleRoom={handleToggleRoom}
                    onClearRooms={handleClearRooms}
                    onCleanSelected={handleCleanSelected}
                    onLocateRobot={handleLocateRobot}
                  />
                )}
                {rightTab === 'drive' && (
                  <DriveRemoteView
                    state={robotState}
                    onNudgeRobot={handleNudgeRobot}
                    onLocate={handleLocateRobot}
                    onSpotClean={handleSpotClean}
                    onToggleLiveVideo={handleToggleLiveVideo}
                    onChangeDriveSpeed={handleChangeDriveSpeed}
                    onStop={handleStop}
                  />
                )}
                {rightTab === 'shortcuts' && (
                  <ShortcutsView
                    state={robotState}
                    customShortcuts={customShortcuts}
                    onRunShortcut={handleRunShortcut}
                    onSaveCurrentShortcut={handleSaveCurrentShortcut}
                    onDeleteShortcut={handleDeleteShortcut}
                  />
                )}
                {rightTab === 'care' && (
                  <CareMaintenanceView
                    state={robotState}
                    onResetConsumable={handleResetConsumable}
                    onRefillTank={handleRefillTank}
                    onWashMops={() => handleStationAction('wash_mops')}
                  />
                )}
                {rightTab === 'sensors' && (
                  <SensorsTelemetryView state={robotState} haConnected={haConnected} />
                )}
              </div>
            </section>
          </div>

          {/* BOTTOM FULL-WIDTH LIQUID GLASS CONTROL DOCK */}
          <BottomControlDock
            state={robotState}
            onStartPause={handleStartPause}
            onStop={handleStop}
            onReturnDock={handleReturnDock}
            onChangeMode={handleChangeMode}
            onChangeSuction={handleChangeSuction}
            onChangeMopHumidity={handleChangeMopHumidity}
            onToggleFreoMind={handleToggleFreoMind}
          />
        </div>

        {/* Mobile Stacked Liquid Glass Views */}
        <div className="flex flex-col gap-4 md:hidden">
          {mobileSection === 'clean' && (
            <div className="liquid-shell rounded-[28px] border border-white/15 p-4 flex flex-col gap-4">
              <NarwalDockRobotHero
                state={robotState}
                onStationAction={handleStationAction}
                onToggleSwitch={handleToggleSwitch}
                onRefillTank={handleRefillTank}
              />
              <BottomControlDock
                state={robotState}
                onStartPause={handleStartPause}
                onStop={handleStop}
                onReturnDock={handleReturnDock}
                onChangeMode={handleChangeMode}
                onChangeSuction={handleChangeSuction}
                onChangeMopHumidity={handleChangeMopHumidity}
                onToggleFreoMind={handleToggleFreoMind}
              />
            </div>
          )}

          {mobileSection === 'map' && (
            <TwoFloorMapStage
              state={robotState}
              onSwitchFloor={handleSwitchFloor}
              onToggleRoom={handleToggleRoom}
              onClearRooms={handleClearRooms}
              onCleanSelected={handleCleanSelected}
              onLocateRobot={handleLocateRobot}
            />
          )}

          {mobileSection === 'drive' && (
            <div className="rounded-[24px] border border-white/15 liquid-panel p-4">
              <DriveRemoteView
                state={robotState}
                onNudgeRobot={handleNudgeRobot}
                onLocate={handleLocateRobot}
                onSpotClean={handleSpotClean}
                onToggleLiveVideo={handleToggleLiveVideo}
                onChangeDriveSpeed={handleChangeDriveSpeed}
                onStop={handleStop}
              />
            </div>
          )}

          {mobileSection === 'shortcuts' && (
            <div className="rounded-[24px] border border-white/15 liquid-panel p-4">
              <ShortcutsView
                state={robotState}
                customShortcuts={customShortcuts}
                onRunShortcut={handleRunShortcut}
                onSaveCurrentShortcut={handleSaveCurrentShortcut}
                onDeleteShortcut={handleDeleteShortcut}
              />
            </div>
          )}

          {mobileSection === 'care' && (
            <div className="rounded-[24px] border border-white/15 liquid-panel p-4">
              <CareMaintenanceView
                state={robotState}
                onResetConsumable={handleResetConsumable}
                onRefillTank={handleRefillTank}
                onWashMops={() => handleStationAction('wash_mops')}
              />
            </div>
          )}

          {mobileSection === 'sensors' && (
            <div className="rounded-[24px] border border-white/15 liquid-panel p-4">
              <SensorsTelemetryView state={robotState} haConnected={haConnected} />
            </div>
          )}
        </div>
      </main>

      {/* Mobile Bottom Liquid Glass Navigation Pill */}
      <nav
        aria-label="Mobile sections"
        className="md:hidden fixed bottom-3 inset-x-3 z-30 rounded-full border border-white/15 liquid-pill p-1 flex items-center justify-around shadow-2xl"
      >
        <button
          type="button"
          onClick={() => setMobileSection('clean')}
          className={`flex-1 py-1.5 rounded-full flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
            mobileSection === 'clean' ? 'bg-white/22 text-white' : 'text-stone-300'
          }`}
        >
          <Bot className="w-3.5 h-3.5" />
          <span>Clean</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileSection('map')}
          className={`flex-1 py-1.5 rounded-full flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
            mobileSection === 'map' ? 'bg-white/22 text-white' : 'text-stone-300'
          }`}
        >
          <MapIcon className="w-3.5 h-3.5" />
          <span>Map</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileSection('drive')}
          className={`flex-1 py-1.5 rounded-full flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
            mobileSection === 'drive' ? 'bg-white/22 text-white' : 'text-stone-300'
          }`}
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Drive</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileSection('shortcuts')}
          className={`flex-1 py-1.5 rounded-full flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
            mobileSection === 'shortcuts' ? 'bg-white/22 text-white' : 'text-stone-300'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Short</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileSection('care')}
          className={`flex-1 py-1.5 rounded-full flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
            mobileSection === 'care' ? 'bg-white/22 text-white' : 'text-stone-300'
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
