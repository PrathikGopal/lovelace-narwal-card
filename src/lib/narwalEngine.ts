export type WorkMode = 'sweep' | 'mop' | 'sweep_and_mop' | 'mop_after_sweep';
export type SuctionLevel = 'quiet' | 'standard' | 'strong' | 'max';
export type MopHumidity = 'low' | 'normal' | 'high';

export type VacuumActivity =
  | 'docked'
  | 'cleaning'
  | 'paused'
  | 'returning'
  | 'washing_mops'
  | 'drying_mops'
  | 'emptying_bin'
  | 'error';

export type IntegrationSource = 'matter' | 'narwal_integration';

export type EntityPlatform =
  | 'vacuum'
  | 'sensor'
  | 'binary_sensor'
  | 'select'
  | 'number'
  | 'button'
  | 'camera';

export interface RoomDefinition {
  id: string;
  matterAreaId: number;
  name: string;
  areaSqm: number;
  floorType: 'hardwood' | 'tile' | 'carpet';
  /** SVG layout coordinates inside a 560x320 floorplan viewBox */
  rect: { x: number; y: number; w: number; h: number };
  labelPos: { x: number; y: number };
  waypoints: Array<{ x: number; y: number }>;
}

export interface ConsumablesState {
  rollerMopPct: number;
  sideBrushPct: number;
  mainBrushPct: number;
  hepaFilterPct: number;
  dockSpongePct: number;
}

export interface TankState {
  cleanWaterPct: number;
  dirtyWaterPct: number;
  detergentPct: number;
  dustBagUsedPct: number;
}

export interface NarwalRobotState {
  activity: VacuumActivity;
  batteryPct: number;
  workMode: WorkMode;
  suction: SuctionLevel;
  mopHumidity: MopHumidity;
  cleaningPasses: number;
  dndEnabled: boolean;
  dndSchedule: string;
  selectedRoomIds: string[];
  activeRoomIndex: number;
  taskProgressPct: number;
  currentCleanMinutes: number;
  currentCleanedSqm: number;
  lastCleanMinutes: number;
  lastCleanedSqm: number;
  lastCleanResult: string;
  robotPos: { x: number; y: number };
  trail: Array<{ x: number; y: number }>;
  stationCycleTicksRemaining: number;
  tanks: TankState;
  consumables: ConsumablesState;
  errorMessage: string | null;
  locatePulseCount: number;
  lastUpdatedIso: string;
}

export interface SensorEntityItem {
  id: string;
  entityId: string;
  label: string;
  value: string;
  unit?: string;
  source: IntegrationSource;
  platform: EntityPlatform;
  clusterOrTransport: string;
  severity: 'nominal' | 'active' | 'warning' | 'alert';
  detail: string;
  availableInMatter: boolean;
}

export const FLOORPLAN_ROOMS: RoomDefinition[] = [
  {
    id: 'bedroom',
    matterAreaId: 101,
    name: 'Bedroom',
    areaSqm: 16,
    floorType: 'hardwood',
    rect: { x: 24, y: 20, w: 120, h: 126 },
    labelPos: { x: 84, y: 112 },
    waypoints: [
      { x: 52, y: 50 },
      { x: 118, y: 50 },
      { x: 118, y: 120 },
      { x: 52, y: 120 },
    ],
  },
  {
    id: 'kids_room',
    matterAreaId: 102,
    name: 'Kids room',
    areaSqm: 11,
    floorType: 'hardwood',
    rect: { x: 148, y: 20, w: 108, h: 126 },
    labelPos: { x: 202, y: 92 },
    waypoints: [
      { x: 170, y: 48 },
      { x: 234, y: 48 },
      { x: 234, y: 120 },
      { x: 170, y: 120 },
    ],
  },
  {
    id: 'office',
    matterAreaId: 103,
    name: 'Office',
    areaSqm: 14,
    floorType: 'hardwood',
    rect: { x: 260, y: 20, w: 168, h: 110 },
    labelPos: { x: 344, y: 74 },
    waypoints: [
      { x: 288, y: 46 },
      { x: 402, y: 46 },
      { x: 402, y: 104 },
      { x: 288, y: 104 },
    ],
  },
  {
    id: 'hallway',
    matterAreaId: 104,
    name: 'Hallway',
    areaSqm: 7,
    floorType: 'tile',
    rect: { x: 148, y: 150, w: 236, h: 42 },
    labelPos: { x: 294, y: 171 },
    waypoints: [
      { x: 172, y: 171 },
      { x: 364, y: 171 },
    ],
  },
  {
    id: 'living_room',
    matterAreaId: 105,
    name: 'Living room',
    areaSqm: 22,
    floorType: 'hardwood',
    rect: { x: 24, y: 150, w: 224, h: 148 },
    labelPos: { x: 132, y: 244 },
    waypoints: [
      { x: 56, y: 186 },
      { x: 214, y: 186 },
      { x: 214, y: 274 },
      { x: 56, y: 274 },
    ],
  },
  {
    id: 'dining',
    matterAreaId: 106,
    name: 'Dining',
    areaSqm: 15,
    floorType: 'hardwood',
    rect: { x: 252, y: 196, w: 132, h: 102 },
    labelPos: { x: 318, y: 216 },
    waypoints: [
      { x: 278, y: 220 },
      { x: 362, y: 220 },
      { x: 362, y: 276 },
      { x: 278, y: 276 },
    ],
  },
  {
    id: 'bathroom',
    matterAreaId: 107,
    name: 'Bathroom',
    areaSqm: 6,
    floorType: 'tile',
    rect: { x: 388, y: 134, w: 92, h: 86 },
    labelPos: { x: 434, y: 182 },
    waypoints: [
      { x: 412, y: 158 },
      { x: 458, y: 158 },
      { x: 458, y: 202 },
    ],
  },
  {
    id: 'kitchen',
    matterAreaId: 108,
    name: 'Kitchen',
    areaSqm: 12,
    floorType: 'tile',
    rect: { x: 388, y: 224, w: 92, h: 74 },
    labelPos: { x: 434, y: 262 },
    waypoints: [
      { x: 412, y: 246 },
      { x: 458, y: 246 },
      { x: 458, y: 278 },
    ],
  },
  {
    id: 'laundry',
    matterAreaId: 109,
    name: 'Laundry',
    areaSqm: 5,
    floorType: 'tile',
    rect: { x: 484, y: 134, w: 52, h: 164 },
    labelPos: { x: 510, y: 214 },
    waypoints: [
      { x: 510, y: 162 },
      { x: 510, y: 274 },
    ],
  },
];

export const DOCK_COORDINATES = { x: 204, y: 282 };

export function createInitialRobotState(nowIso = '2026-12-08T12:35:00.000Z'): NarwalRobotState {
  return {
    activity: 'docked',
    batteryPct: 100,
    workMode: 'sweep_and_mop',
    suction: 'standard',
    mopHumidity: 'normal',
    cleaningPasses: 1,
    dndEnabled: true,
    dndSchedule: '22:00–08:00',
    selectedRoomIds: [],
    activeRoomIndex: 0,
    taskProgressPct: 0,
    currentCleanMinutes: 0,
    currentCleanedSqm: 0,
    lastCleanMinutes: 20,
    lastCleanedSqm: 13,
    lastCleanResult: 'Completed · 100%',
    robotPos: { ...DOCK_COORDINATES },
    trail: [],
    stationCycleTicksRemaining: 0,
    tanks: {
      cleanWaterPct: 84,
      dirtyWaterPct: 18,
      detergentPct: 76,
      dustBagUsedPct: 24,
    },
    consumables: {
      rollerMopPct: 86,
      sideBrushPct: 79,
      mainBrushPct: 91,
      hepaFilterPct: 74,
      dockSpongePct: 88,
    },
    errorMessage: null,
    locatePulseCount: 0,
    lastUpdatedIso: nowIso,
  };
}

export function formatWorkModeLabel(mode: WorkMode): string {
  switch (mode) {
    case 'sweep':
      return 'Sweep';
    case 'mop':
      return 'Mop';
    case 'sweep_and_mop':
      return 'Sweep and mop';
    case 'mop_after_sweep':
      return 'Mop after sweep';
  }
}

export function formatSuctionLabel(suction: SuctionLevel): string {
  switch (suction) {
    case 'quiet':
      return 'Quiet';
    case 'standard':
      return 'Standard';
    case 'strong':
      return 'Strong';
    case 'max':
      return 'Max';
  }
}

export function formatActivityHeading(activity: VacuumActivity): string {
  switch (activity) {
    case 'docked':
      return 'Docked';
    case 'cleaning':
      return 'Cleaning';
    case 'paused':
      return 'Paused';
    case 'returning':
      return 'Returning';
    case 'washing_mops':
      return 'Washing';
    case 'drying_mops':
      return 'Drying';
    case 'emptying_bin':
      return 'Emptying';
    case 'error':
      return 'Attention';
  }
}

export function getTargetRooms(state: NarwalRobotState): RoomDefinition[] {
  if (state.selectedRoomIds.length === 0) {
    return FLOORPLAN_ROOMS;
  }
  const selectedSet = new Set(state.selectedRoomIds);
  const filtered = FLOORPLAN_ROOMS.filter((room) => selectedSet.has(room.id));
  return filtered.length > 0 ? filtered : FLOORPLAN_ROOMS;
}

export function toggleRoomSelection(state: NarwalRobotState, roomId: string): NarwalRobotState {
  const exists = state.selectedRoomIds.includes(roomId);
  const nextIds = exists
    ? state.selectedRoomIds.filter((id) => id !== roomId)
    : [...state.selectedRoomIds, roomId];

  return {
    ...state,
    selectedRoomIds: nextIds,
  };
}

export function startCleaning(state: NarwalRobotState, nowIso = new Date().toISOString()): NarwalRobotState {
  if (state.activity === 'cleaning') {
    return { ...state, activity: 'paused', lastUpdatedIso: nowIso };
  }
  if (state.activity === 'paused') {
    return { ...state, activity: 'cleaning', lastUpdatedIso: nowIso };
  }

  const targetRooms = getTargetRooms(state);
  const firstWaypoint = targetRooms[0]?.waypoints[0] ?? { ...DOCK_COORDINATES };

  return {
    ...state,
    activity: 'cleaning',
    activeRoomIndex: 0,
    taskProgressPct: 4,
    currentCleanMinutes: 1,
    currentCleanedSqm: 1,
    stationCycleTicksRemaining: 0,
    robotPos: { ...firstWaypoint },
    trail: [{ ...DOCK_COORDINATES }, { ...firstWaypoint }],
    errorMessage: null,
    lastUpdatedIso: nowIso,
  };
}

export function stopRobot(state: NarwalRobotState, nowIso = new Date().toISOString()): NarwalRobotState {
  if (state.activity === 'docked') {
    return state;
  }
  return {
    ...state,
    activity: 'paused',
    stationCycleTicksRemaining: 0,
    lastUpdatedIso: nowIso,
  };
}

export function returnToDock(state: NarwalRobotState, nowIso = new Date().toISOString()): NarwalRobotState {
  if (state.activity === 'docked') {
    return state;
  }
  return {
    ...state,
    activity: 'returning',
    stationCycleTicksRemaining: 2,
    lastUpdatedIso: nowIso,
  };
}

export function triggerStationAction(
  state: NarwalRobotState,
  action: 'wash_mops' | 'dry_mops' | 'empty_bin',
  nowIso = new Date().toISOString()
): NarwalRobotState {
  const activityMap: Record<'wash_mops' | 'dry_mops' | 'empty_bin', VacuumActivity> = {
    wash_mops: 'washing_mops',
    dry_mops: 'drying_mops',
    empty_bin: 'emptying_bin',
  };

  return {
    ...state,
    activity: activityMap[action],
    robotPos: { ...DOCK_COORDINATES },
    trail: [],
    stationCycleTicksRemaining: action === 'dry_mops' ? 5 : 4,
    errorMessage: null,
    lastUpdatedIso: nowIso,
  };
}

export function stepRobotSimulation(
  state: NarwalRobotState,
  nowIso = new Date().toISOString()
): NarwalRobotState {
  if (state.activity === 'docked') {
    const nextBattery = Math.min(100, state.batteryPct + 1);
    if (nextBattery === state.batteryPct) {
      return state;
    }
    return {
      ...state,
      batteryPct: nextBattery,
      lastUpdatedIso: nowIso,
    };
  }

  if (state.activity === 'returning') {
    const remaining = Math.max(0, state.stationCycleTicksRemaining - 1);
    if (remaining === 0) {
      return {
        ...state,
        activity: 'docked',
        robotPos: { ...DOCK_COORDINATES },
        trail: [],
        taskProgressPct: 0,
        lastCleanMinutes: Math.max(state.lastCleanMinutes, state.currentCleanMinutes),
        lastCleanedSqm: Math.max(state.lastCleanedSqm, state.currentCleanedSqm),
        lastCleanResult: 'Returned to Dock',
        stationCycleTicksRemaining: 0,
        lastUpdatedIso: nowIso,
      };
    }
    const midPos = {
      x: Math.round((state.robotPos.x + DOCK_COORDINATES.x) / 2),
      y: Math.round((state.robotPos.y + DOCK_COORDINATES.y) / 2),
    };
    return {
      ...state,
      robotPos: midPos,
      stationCycleTicksRemaining: remaining,
      lastUpdatedIso: nowIso,
    };
  }

  if (
    state.activity === 'washing_mops' ||
    state.activity === 'drying_mops' ||
    state.activity === 'emptying_bin'
  ) {
    const remaining = Math.max(0, state.stationCycleTicksRemaining - 1);
    const nextTanks = { ...state.tanks };

    if (state.activity === 'washing_mops') {
      nextTanks.cleanWaterPct = Math.max(0, nextTanks.cleanWaterPct - 2);
      nextTanks.dirtyWaterPct = Math.min(100, nextTanks.dirtyWaterPct + 2);
      nextTanks.detergentPct = Math.max(0, nextTanks.detergentPct - 1);
    } else if (state.activity === 'emptying_bin') {
      nextTanks.dustBagUsedPct = Math.min(100, nextTanks.dustBagUsedPct + 1);
    }

    if (remaining === 0) {
      return {
        ...state,
        activity: 'docked',
        stationCycleTicksRemaining: 0,
        tanks: nextTanks,
        lastUpdatedIso: nowIso,
      };
    }

    return {
      ...state,
      stationCycleTicksRemaining: remaining,
      tanks: nextTanks,
      lastUpdatedIso: nowIso,
    };
  }

  if (state.activity !== 'cleaning') {
    return state;
  }

  const targetRooms = getTargetRooms(state);
  const totalTargetArea = targetRooms.reduce((sum, r) => sum + r.areaSqm, 0) * state.cleaningPasses;
  const nextCleanedSqm = Math.min(totalTargetArea, state.currentCleanedSqm + 2);
  const nextProgress = Math.min(100, Math.round((nextCleanedSqm / Math.max(1, totalTargetArea)) * 100));

  const nextRoomIdx = Math.min(
    targetRooms.length - 1,
    Math.floor((nextProgress / 100) * targetRooms.length)
  );
  const currentRoom = targetRooms[nextRoomIdx];
  const waypointIndex = state.trail.length % currentRoom.waypoints.length;
  const nextPos = currentRoom.waypoints[waypointIndex];

  const usesWater = state.workMode !== 'sweep';
  const nextTanks: TankState = {
    cleanWaterPct: usesWater ? Math.max(0, state.tanks.cleanWaterPct - 1) : state.tanks.cleanWaterPct,
    dirtyWaterPct: usesWater ? Math.min(100, state.tanks.dirtyWaterPct + 1) : state.tanks.dirtyWaterPct,
    detergentPct: state.tanks.detergentPct,
    dustBagUsedPct: state.tanks.dustBagUsedPct,
  };

  const batteryDrain = state.suction === 'max' ? 2 : 1;
  const nextBattery = Math.max(12, state.batteryPct - batteryDrain);

  if (nextProgress >= 100) {
    return {
      ...state,
      activity: 'returning',
      activeRoomIndex: nextRoomIdx,
      taskProgressPct: 100,
      currentCleanMinutes: state.currentCleanMinutes + 1,
      currentCleanedSqm: totalTargetArea,
      lastCleanMinutes: state.currentCleanMinutes + 1,
      lastCleanedSqm: totalTargetArea,
      lastCleanResult: 'Completed · 100%',
      batteryPct: nextBattery,
      tanks: nextTanks,
      robotPos: nextPos,
      trail: [...state.trail.slice(-18), nextPos],
      stationCycleTicksRemaining: 2,
      lastUpdatedIso: nowIso,
    };
  }

  return {
    ...state,
    activeRoomIndex: nextRoomIdx,
    taskProgressPct: nextProgress,
    currentCleanMinutes: state.currentCleanMinutes + 1,
    currentCleanedSqm: nextCleanedSqm,
    batteryPct: nextBattery,
    tanks: nextTanks,
    robotPos: nextPos,
    trail: [...state.trail.slice(-18), nextPos],
    lastUpdatedIso: nowIso,
  };
}

export function getMatterOperationalState(activity: VacuumActivity): string {
  switch (activity) {
    case 'docked':
      return 'Docked';
    case 'cleaning':
      return 'Running';
    case 'paused':
      return 'Paused';
    case 'returning':
      return 'SeekingCharger';
    case 'washing_mops':
    case 'drying_mops':
    case 'emptying_bin':
      return 'Docked · Servicing';
    case 'error':
      return 'Error';
  }
}

export function getMatterCleanModeLabel(state: NarwalRobotState): string {
  if (state.workMode === 'mop') {
    return 'Mop Only';
  }
  if (state.workMode === 'sweep_and_mop') {
    return `Vac & Mop (${formatSuctionLabel(state.suction)})`;
  }
  if (state.workMode === 'mop_after_sweep') {
    return `Vac then Mop (${formatSuctionLabel(state.suction)})`;
  }
  return `Vacuum (${formatSuctionLabel(state.suction)})`;
}

export function getCurrentRoomName(state: NarwalRobotState): string {
  if (state.activity === 'docked' || state.activity === 'washing_mops' || state.activity === 'drying_mops' || state.activity === 'emptying_bin') {
    return 'Base Station';
  }
  if (state.activity === 'returning') {
    return 'Returning to Dock';
  }
  const targetRooms = getTargetRooms(state);
  return targetRooms[state.activeRoomIndex]?.name ?? 'Living room';
}

export function getTankReadoutLabel(kind: 'dirty' | 'clean' | 'detergent' | 'dustbag', pct: number): {
  status: string;
  severity: 'nominal' | 'warning' | 'alert';
} {
  if (kind === 'dirty') {
    if (pct >= 85) return { status: 'FULL', severity: 'alert' };
    if (pct >= 65) return { status: 'HIGH', severity: 'warning' };
    return { status: 'OK', severity: 'nominal' };
  }
  if (kind === 'dustbag') {
    if (pct >= 90) return { status: 'FULL', severity: 'alert' };
    if (pct >= 75) return { status: 'SOON', severity: 'warning' };
    return { status: 'OK', severity: 'nominal' };
  }
  if (pct <= 15) return { status: 'LOW', severity: 'alert' };
  if (pct <= 30) return { status: 'FILL', severity: 'warning' };
  return { status: 'OK', severity: 'nominal' };
}

export function deriveAllSensors(state: NarwalRobotState): SensorEntityItem[] {
  const targetRooms = getTargetRooms(state);
  const currentRoom = getCurrentRoomName(state);
  const matterOpState = getMatterOperationalState(state.activity);
  const cleanWaterLow = state.tanks.cleanWaterPct <= 15;
  const dirtyWaterFull = state.tanks.dirtyWaterPct >= 85;
  const dustBagFull = state.tanks.dustBagUsedPct >= 90;
  const anyConsumableLow =
    state.consumables.rollerMopPct <= 15 ||
    state.consumables.sideBrushPct <= 15 ||
    state.consumables.mainBrushPct <= 15 ||
    state.consumables.hepaFilterPct <= 15;
  const maintenanceRequired = cleanWaterLow || dirtyWaterFull || dustBagFull || anyConsumableLow;

  const isDocked =
    state.activity === 'docked' ||
    state.activity === 'washing_mops' ||
    state.activity === 'drying_mops' ||
    state.activity === 'emptying_bin';

  const isCharging = isDocked && state.batteryPct < 100;

  const baseStationStatus =
    state.activity === 'washing_mops'
      ? 'Washing Roller Mop'
      : state.activity === 'drying_mops'
        ? 'Hot-Air Drying (45°C)'
        : state.activity === 'emptying_bin'
          ? 'Emptying Dustbin'
          : isCharging
            ? 'Charging Robot'
            : 'Standby';

  const matterSelectedAreas =
    state.selectedRoomIds.length === 0
      ? 'All 9 Areas'
      : targetRooms.map((r) => `${r.name} (#${r.matterAreaId})`).join(', ');

  return [
    // --- MATTER RVC CONNECTION ENTITIES ---
    {
      id: 'matter-vacuum',
      entityId: 'vacuum.narwal_flow_2_matter',
      label: 'Matter RVC Primary Entity',
      value: state.activity === 'cleaning' ? 'cleaning' : isDocked ? 'docked' : state.activity,
      source: 'matter',
      platform: 'vacuum',
      clusterOrTransport: 'Matter 1.3 · RVC Device (0x0074)',
      severity: state.activity === 'cleaning' ? 'active' : 'nominal',
      detail: 'Start, Pause, Resume, Return to Dock & ServiceArea triggers',
      availableInMatter: true,
    },
    {
      id: 'matter-op-state',
      entityId: 'sensor.narwal_flow_2_matter_operational_state',
      label: 'Operational State',
      value: matterOpState,
      source: 'matter',
      platform: 'sensor',
      clusterOrTransport: 'Cluster: OperationalState (0x0061)',
      severity: state.activity === 'error' ? 'alert' : state.activity === 'cleaning' ? 'active' : 'nominal',
      detail: 'Standard Matter OperationalState enum reported over Matter fabric',
      availableInMatter: true,
    },
    {
      id: 'matter-run-mode',
      entityId: 'sensor.narwal_flow_2_matter_run_mode',
      label: 'RVC Run Mode',
      value: state.activity === 'cleaning' ? 'Cleaning' : 'Idle',
      source: 'matter',
      platform: 'sensor',
      clusterOrTransport: 'Cluster: RvcRunMode (0x0054)',
      severity: state.activity === 'cleaning' ? 'active' : 'nominal',
      detail: 'Supported modes: Idle (0), Cleaning (1), Mapping (2)',
      availableInMatter: true,
    },
    {
      id: 'matter-clean-mode',
      entityId: 'sensor.narwal_flow_2_matter_clean_mode',
      label: 'RVC Clean Mode',
      value: getMatterCleanModeLabel(state),
      source: 'matter',
      platform: 'sensor',
      clusterOrTransport: 'Cluster: RvcCleanMode (0x0055)',
      severity: 'nominal',
      detail: 'Supports DirectModeChange while active via HA Matter integration',
      availableInMatter: true,
    },
    {
      id: 'matter-service-area',
      entityId: 'sensor.narwal_flow_2_matter_service_area',
      label: 'Service Area Selection',
      value: matterSelectedAreas,
      source: 'matter',
      platform: 'sensor',
      clusterOrTransport: 'Cluster: ServiceArea (0x0150)',
      severity: state.selectedRoomIds.length > 0 ? 'active' : 'nominal',
      detail: `CurrentArea: ${currentRoom} · Maps directly to HA Areas`,
      availableInMatter: true,
    },
    {
      id: 'matter-battery',
      entityId: 'sensor.narwal_flow_2_matter_battery',
      label: 'Power Source Battery',
      value: `${state.batteryPct}`,
      unit: '%',
      source: 'matter',
      platform: 'sensor',
      clusterOrTransport: 'Cluster: PowerSource (0x002F)',
      severity: state.batteryPct <= 20 ? 'warning' : 'nominal',
      detail: 'BatPercentRemaining attribute (0.5% precision in Matter TLV)',
      availableInMatter: true,
    },
    {
      id: 'matter-charging',
      entityId: 'binary_sensor.narwal_flow_2_matter_charging',
      label: 'Power Source Charge State',
      value: isCharging ? 'Charging' : isDocked ? 'At Full Charge' : 'Not Charging',
      source: 'matter',
      platform: 'binary_sensor',
      clusterOrTransport: 'Cluster: PowerSource.BatChargeState',
      severity: isCharging ? 'active' : 'nominal',
      detail: 'Reported natively by Matter PowerSource cluster',
      availableInMatter: true,
    },
    {
      id: 'matter-op-error',
      entityId: 'sensor.narwal_flow_2_matter_operational_error',
      label: 'Operational Error',
      value: state.errorMessage ?? 'NoError (0x00)',
      source: 'matter',
      platform: 'sensor',
      clusterOrTransport: 'Cluster: OperationalState.Error',
      severity: state.errorMessage ? 'alert' : 'nominal',
      detail: 'Standard Matter RVC fault codes (stuck, tank empty, dustbin)',
      availableInMatter: true,
    },

    // --- sjmotew/NarwalIntegration ENTITIES (Local WebSocket :9002) ---
    {
      id: 'ni-vacuum',
      entityId: 'vacuum.narwal_flow_2',
      label: 'Narwal Vacuum Control',
      value: state.activity === 'cleaning' ? 'cleaning' : isDocked ? 'docked' : state.activity,
      source: 'narwal_integration',
      platform: 'vacuum',
      clusterOrTransport: 'Local WebSocket :9002',
      severity: state.activity === 'cleaning' ? 'active' : 'nominal',
      detail: 'Full Narwal protocol with vacuum.clean_area & custom routing',
      availableInMatter: false,
    },
    {
      id: 'ni-camera-map',
      entityId: 'camera.narwal_flow_2_map',
      label: 'Live Floorplan Map Stream',
      value: state.activity === 'cleaning' ? 'Streaming Path' : 'Synced · 9 Rooms',
      source: 'narwal_integration',
      platform: 'camera',
      clusterOrTransport: 'Local WS :9002 · Binary Map',
      severity: state.activity === 'cleaning' ? 'active' : 'nominal',
      detail: 'High-res room boundaries, dock pin, live pose & driven path',
      availableInMatter: false,
    },
    {
      id: 'ni-current-room',
      entityId: 'sensor.narwal_flow_2_current_room',
      label: 'Current Room',
      value: currentRoom,
      source: 'narwal_integration',
      platform: 'sensor',
      clusterOrTransport: 'Local WS :9002 · Segment ID',
      severity: state.activity === 'cleaning' ? 'active' : 'nominal',
      detail: 'Real-time segment telemetry during multi-room missions',
      availableInMatter: true,
    },
    {
      id: 'ni-task-progress',
      entityId: 'sensor.narwal_flow_2_task_progress',
      label: 'Task Progress',
      value: `${state.taskProgressPct}`,
      unit: '%',
      source: 'narwal_integration',
      platform: 'sensor',
      clusterOrTransport: 'Local WS :9002 · Telemetry',
      severity: state.activity === 'cleaning' ? 'active' : 'nominal',
      detail: 'Live mission percentage (not exposed in Matter RVC 1.3)',
      availableInMatter: false,
    },
    {
      id: 'ni-clean-time',
      entityId: 'sensor.narwal_flow_2_cleaning_time',
      label: 'Cleaning Duration',
      value: `${state.activity === 'cleaning' ? state.currentCleanMinutes : state.lastCleanMinutes}`,
      unit: 'min',
      source: 'narwal_integration',
      platform: 'sensor',
      clusterOrTransport: 'Local WS :9002 · Telemetry',
      severity: 'nominal',
      detail: state.activity === 'cleaning' ? 'Active cycle timer' : 'Last completed clean duration',
      availableInMatter: false,
    },
    {
      id: 'ni-clean-area',
      entityId: 'sensor.narwal_flow_2_cleaned_area',
      label: 'Cleaned Area',
      value: `${state.activity === 'cleaning' ? state.currentCleanedSqm : state.lastCleanedSqm}`,
      unit: 'm²',
      source: 'narwal_integration',
      platform: 'sensor',
      clusterOrTransport: 'Local WS :9002 · Telemetry',
      severity: 'nominal',
      detail: state.activity === 'cleaning' ? 'Live swept/mopped area' : 'Last completed area coverage',
      availableInMatter: false,
    },
    {
      id: 'ni-base-station',
      entityId: 'sensor.narwal_flow_2_base_station_status',
      label: 'Base Station Status',
      value: baseStationStatus,
      source: 'narwal_integration',
      platform: 'sensor',
      clusterOrTransport: 'Local WS :9002 · Dock State',
      severity:
        state.activity === 'washing_mops' ||
        state.activity === 'drying_mops' ||
        state.activity === 'emptying_bin'
          ? 'active'
          : 'nominal',
      detail: 'Tracks FlowWash dock mop wash, 45°C drying & bin auto-empty',
      availableInMatter: false,
    },
    {
      id: 'ni-clean-water',
      entityId: 'sensor.narwal_flow_2_clean_water_level',
      label: 'Clean Water Tank',
      value: `${state.tanks.cleanWaterPct}`,
      unit: '%',
      source: 'narwal_integration',
      platform: 'sensor',
      clusterOrTransport: 'Local WS :9002 · Dock Tank',
      severity: cleanWaterLow ? 'alert' : state.tanks.cleanWaterPct <= 30 ? 'warning' : 'nominal',
      detail: 'Base station fresh water tank optical/float level',
      availableInMatter: false,
    },
    {
      id: 'ni-dirty-water',
      entityId: 'sensor.narwal_flow_2_dirty_water_level',
      label: 'Dirty Water Tank',
      value: `${state.tanks.dirtyWaterPct}`,
      unit: '%',
      source: 'narwal_integration',
      platform: 'sensor',
      clusterOrTransport: 'Local WS :9002 · Dock Tank',
      severity: dirtyWaterFull ? 'alert' : state.tanks.dirtyWaterPct >= 65 ? 'warning' : 'nominal',
      detail: 'Base station wastewater recovery tank capacity',
      availableInMatter: false,
    },
    {
      id: 'ni-detergent',
      entityId: 'sensor.narwal_flow_2_detergent_level',
      label: 'Detergent Cartridge',
      value: `${state.tanks.detergentPct}`,
      unit: '%',
      source: 'narwal_integration',
      platform: 'sensor',
      clusterOrTransport: 'Local WS :9002 · Dispenser',
      severity: state.tanks.detergentPct <= 15 ? 'warning' : 'nominal',
      detail: 'Auto-dosing Narwal floor solution reservoir',
      availableInMatter: false,
    },
    {
      id: 'ni-dust-bag',
      entityId: 'sensor.narwal_flow_2_dust_bag_level',
      label: 'Dust Bag Usage',
      value: `${state.tanks.dustBagUsedPct}`,
      unit: '%',
      source: 'narwal_integration',
      platform: 'sensor',
      clusterOrTransport: 'Local WS :9002 · Dock Bag',
      severity: dustBagFull ? 'alert' : state.tanks.dustBagUsedPct >= 75 ? 'warning' : 'nominal',
      detail: 'Base station disposable dust bag fill estimate',
      availableInMatter: false,
    },
    {
      id: 'ni-last-result',
      entityId: 'sensor.narwal_flow_2_last_clean_result',
      label: 'Last Clean Result',
      value: state.lastCleanResult,
      source: 'narwal_integration',
      platform: 'sensor',
      clusterOrTransport: 'Local WS :9002 · History',
      severity: 'nominal',
      detail: 'Translated Narwal mission outcome summary',
      availableInMatter: false,
    },
    {
      id: 'ni-roller-life',
      entityId: 'sensor.narwal_flow_2_roller_mop_life',
      label: 'FlowWash Roller Mop Life',
      value: `${state.consumables.rollerMopPct}`,
      unit: '%',
      source: 'narwal_integration',
      platform: 'sensor',
      clusterOrTransport: 'Local WS :9002 · Consumables',
      severity: state.consumables.rollerMopPct <= 15 ? 'warning' : 'nominal',
      detail: 'Remaining service life for track/roller mop assembly',
      availableInMatter: false,
    },
    {
      id: 'ni-side-brush',
      entityId: 'sensor.narwal_flow_2_side_brush_life',
      label: 'Side Brush Life',
      value: `${state.consumables.sideBrushPct}`,
      unit: '%',
      source: 'narwal_integration',
      platform: 'sensor',
      clusterOrTransport: 'Local WS :9002 · Consumables',
      severity: state.consumables.sideBrushPct <= 15 ? 'warning' : 'nominal',
      detail: 'Remaining service life for dual spinning side brushes',
      availableInMatter: false,
    },
    {
      id: 'ni-main-brush',
      entityId: 'sensor.narwal_flow_2_main_brush_life',
      label: 'Main Brush Life',
      value: `${state.consumables.mainBrushPct}`,
      unit: '%',
      source: 'narwal_integration',
      platform: 'sensor',
      clusterOrTransport: 'Local WS :9002 · Consumables',
      severity: state.consumables.mainBrushPct <= 15 ? 'warning' : 'nominal',
      detail: 'Zero-tangle floating roller brush life remaining',
      availableInMatter: false,
    },
    {
      id: 'ni-hepa-filter',
      entityId: 'sensor.narwal_flow_2_hepa_filter_life',
      label: 'HEPA Filter Life',
      value: `${state.consumables.hepaFilterPct}`,
      unit: '%',
      source: 'narwal_integration',
      platform: 'sensor',
      clusterOrTransport: 'Local WS :9002 · Consumables',
      severity: state.consumables.hepaFilterPct <= 15 ? 'warning' : 'nominal',
      detail: 'Onboard dustbin HEPA filter replacement tracker',
      availableInMatter: false,
    },
    {
      id: 'ni-docked-bin',
      entityId: 'binary_sensor.narwal_flow_2_docked',
      label: 'Robot Docked',
      value: isDocked ? 'on' : 'off',
      source: 'narwal_integration',
      platform: 'binary_sensor',
      clusterOrTransport: 'Local WS :9002 · Binary',
      severity: isDocked ? 'nominal' : 'active',
      detail: 'Physical pogo-pin dock seating state',
      availableInMatter: true,
    },
    {
      id: 'ni-maintenance-bin',
      entityId: 'binary_sensor.narwal_flow_2_maintenance_required',
      label: 'Maintenance Required',
      value: maintenanceRequired ? 'on' : 'off',
      source: 'narwal_integration',
      platform: 'binary_sensor',
      clusterOrTransport: 'Local WS :9002 · Binary Alert',
      severity: maintenanceRequired ? 'warning' : 'nominal',
      detail: 'Aggregated alert for tanks, dust bag, or worn consumables',
      availableInMatter: false,
    },
    {
      id: 'ni-select-work-mode',
      entityId: 'select.narwal_flow_2_work_mode',
      label: 'Work Mode Selector',
      value: formatWorkModeLabel(state.workMode),
      source: 'narwal_integration',
      platform: 'select',
      clusterOrTransport: 'Local WS :9002 · Select',
      severity: 'nominal',
      detail: 'Sweep · Mop · Sweep and mop · Mop after sweep',
      availableInMatter: false,
    },
    {
      id: 'ni-select-suction',
      entityId: 'select.narwal_flow_2_suction_level',
      label: 'Suction Power Selector',
      value: formatSuctionLabel(state.suction),
      source: 'narwal_integration',
      platform: 'select',
      clusterOrTransport: 'Local WS :9002 · Select',
      severity: 'nominal',
      detail: 'Quiet · Standard · Strong · Max',
      availableInMatter: true,
    },
    {
      id: 'ni-select-humidity',
      entityId: 'select.narwal_flow_2_mop_humidity',
      label: 'Mop Humidity Level',
      value: state.mopHumidity.charAt(0).toUpperCase() + state.mopHumidity.slice(1),
      source: 'narwal_integration',
      platform: 'select',
      clusterOrTransport: 'Local WS :9002 · Select',
      severity: 'nominal',
      detail: 'Adjusts FlowWash continuous clean-water flow rate',
      availableInMatter: false,
    },
    {
      id: 'ni-btn-wash',
      entityId: 'button.narwal_flow_2_wash_mops',
      label: 'Wash Roller Mop Action',
      value: state.activity === 'washing_mops' ? 'Running' : 'Ready',
      source: 'narwal_integration',
      platform: 'button',
      clusterOrTransport: 'Local WS :9002 · Dock Button',
      severity: state.activity === 'washing_mops' ? 'active' : 'nominal',
      detail: 'Triggers hot-water self-cleaning cycle on the base station',
      availableInMatter: false,
    },
    {
      id: 'ni-btn-dry',
      entityId: 'button.narwal_flow_2_dry_mops',
      label: 'Dry Mop Action',
      value: state.activity === 'drying_mops' ? 'Running' : 'Ready',
      source: 'narwal_integration',
      platform: 'button',
      clusterOrTransport: 'Local WS :9002 · Dock Button',
      severity: state.activity === 'drying_mops' ? 'active' : 'nominal',
      detail: 'Triggers 45°C warm air mop drying in dock',
      availableInMatter: false,
    },
    {
      id: 'ni-btn-empty',
      entityId: 'button.narwal_flow_2_empty_dustbin',
      label: 'Empty Dustbin Action',
      value: state.activity === 'emptying_bin' ? 'Running' : 'Ready',
      source: 'narwal_integration',
      platform: 'button',
      clusterOrTransport: 'Local WS :9002 · Dock Button',
      severity: state.activity === 'emptying_bin' ? 'active' : 'nominal',
      detail: 'Evacuates onboard dustbin into base station bag',
      availableInMatter: false,
    },
  ];
}

export function filterSensors(
  sensors: SensorEntityItem[],
  sourceFilter: 'all' | IntegrationSource,
  query: string
): SensorEntityItem[] {
  const normalized = query.trim().toLowerCase();
  return sensors.filter((item) => {
    if (sourceFilter !== 'all' && item.source !== sourceFilter) {
      return false;
    }
    if (!normalized) {
      return true;
    }
    return (
      item.label.toLowerCase().includes(normalized) ||
      item.entityId.toLowerCase().includes(normalized) ||
      item.clusterOrTransport.toLowerCase().includes(normalized) ||
      item.value.toLowerCase().includes(normalized) ||
      item.detail.toLowerCase().includes(normalized)
    );
  });
}

export function generateHomeAssistantYaml(entityPrefix = 'narwal_flow_2'): string {
  return `type: vertical-stack
cards:
  - type: custom:mushroom-vacuum-card
    entity: vacuum.${entityPrefix}
    name: Narwal Flow 2
    icon_animation: true
    commands:
      - start_pause
      - stop
      - return_home
      - locate
  - type: entities
    title: Narwal Flow 2 — Matter & Local WS Telemetry
    show_header_toggle: false
    entities:
      - entity: sensor.${entityPrefix}_matter_operational_state
        name: Matter OperationalState
      - entity: sensor.${entityPrefix}_matter_run_mode
        name: Matter RvcRunMode
      - entity: sensor.${entityPrefix}_matter_clean_mode
        name: Matter RvcCleanMode
      - entity: sensor.${entityPrefix}_current_room
        name: Current Room (NarwalIntegration)
      - entity: sensor.${entityPrefix}_task_progress
        name: Task Progress
      - entity: sensor.${entityPrefix}_clean_water_level
        name: Clean Water Tank
      - entity: sensor.${entityPrefix}_dirty_water_level
        name: Dirty Water Tank
      - entity: sensor.${entityPrefix}_dust_bag_level
        name: Dust Bag Usage
      - entity: binary_sensor.${entityPrefix}_maintenance_required
        name: Maintenance Alert
  - type: horizontal-stack
    cards:
      - type: button
        entity: button.${entityPrefix}_wash_mops
        name: Wash Mops
        icon: mdi:water-sync
      - type: button
        entity: button.${entityPrefix}_dry_mops
        name: Dry Mops
        icon: mdi:air-filter
      - type: button
        entity: button.${entityPrefix}_empty_dustbin
        name: Empty Bin
        icon: mdi:delete-empty
  - type: picture-entity
    entity: camera.${entityPrefix}_map
    show_state: false
    show_name: false`;
}
