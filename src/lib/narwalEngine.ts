export type FloorId = 'ground' | 'first';
export type WorkMode = 'sweep' | 'mop' | 'sweep_and_mop' | 'mop_after_sweep';
export type SuctionLevel = 'quiet' | 'standard' | 'strong' | 'max';
export type MopHumidity = 'low' | 'normal' | 'high';
export type DriveSpeed = 'slow' | 'normal';

export interface CleaningShortcut {
  id: string;
  name: string;
  subtitle: string;
  floorId: FloorId;
  roomIds: string[];
  workMode: WorkMode;
  suction: SuctionLevel;
  mopHumidity: MopHumidity;
  freoMindMode: boolean;
  stationAction?: 'wash_mops' | 'dry_mops' | 'empty_bin';
}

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
  | 'switch'
  | 'camera';

export interface FloorDefinition {
  id: FloorId;
  label: string;
  shortLabel: string;
  imagePath: string;
  dockPos: { x: number; y: number };
}

export interface RoomDefinition {
  id: string;
  floorId: FloorId;
  matterAreaId: number;
  name: string;
  areaSqm: number;
  floorType: 'hardwood' | 'tile' | 'carpet';
  /** Percentage coordinates (0-100) over the floorplan canvas */
  pinPos: { x: number; y: number };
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
  activeFloor: FloorId;
  robotFloor: FloorId;
  batteryPct: number;
  workMode: WorkMode;
  freoMindMode: boolean;
  suction: SuctionLevel;
  mopHumidity: MopHumidity;
  cleaningPasses: number;
  driveSpeed: DriveSpeed;
  liveVideoActive: boolean;
  dndEnabled: boolean;
  dndSchedule: string;
  dockLightOn: boolean;
  dryDisinfectBagOn: boolean;
  dryDisinfectBinOn: boolean;
  rebootCount: number;
  uptimeDays: number;
  selectedRoomIds: string[];
  completedRoomIds: string[];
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

export const FLOOR_DEFINITIONS: Record<FloorId, FloorDefinition> = {
  ground: {
    id: 'ground',
    label: 'Ground Floor',
    shortLabel: 'Ground',
    imagePath: '/assets/aistudio/gnd_floor_bfcf8ea3.png',
    dockPos: { x: 47, y: 40 },
  },
  first: {
    id: 'first',
    label: 'First Floor',
    shortLabel: 'First',
    imagePath: '/assets/aistudio/first_floor_ec841718.png',
    dockPos: { x: 43, y: 39 },
  },
};

export const FLOORPLAN_ROOMS: RoomDefinition[] = [
  // --- GROUND FLOOR (gnd_floor_bfcf8ea3.png) ---
  {
    id: 'gnd_living',
    floorId: 'ground',
    matterAreaId: 101,
    name: 'Living Room',
    areaSqm: 28,
    floorType: 'tile',
    pinPos: { x: 58, y: 35 },
    waypoints: [
      { x: 48, y: 28 },
      { x: 56, y: 34 },
      { x: 50, y: 42 },
      { x: 45, y: 35 },
    ],
  },
  {
    id: 'gnd_kitchen_dining',
    floorId: 'ground',
    matterAreaId: 102,
    name: 'Kitchen & Dining',
    areaSqm: 22,
    floorType: 'tile',
    pinPos: { x: 57, y: 66 },
    waypoints: [
      { x: 50, y: 58 },
      { x: 60, y: 64 },
      { x: 56, y: 74 },
      { x: 48, y: 68 },
    ],
  },
  {
    id: 'gnd_north_bedroom',
    floorId: 'ground',
    matterAreaId: 103,
    name: 'North Bedroom',
    areaSqm: 16,
    floorType: 'hardwood',
    pinPos: { x: 25, y: 31 },
    waypoints: [
      { x: 21, y: 28 },
      { x: 29, y: 29 },
      { x: 27, y: 36 },
      { x: 20, y: 34 },
    ],
  },
  {
    id: 'gnd_south_bedroom',
    floorId: 'ground',
    matterAreaId: 104,
    name: 'South Bedroom',
    areaSqm: 19,
    floorType: 'hardwood',
    pinPos: { x: 31, y: 72 },
    waypoints: [
      { x: 26, y: 66 },
      { x: 36, y: 71 },
      { x: 33, y: 80 },
      { x: 25, y: 75 },
    ],
  },
  {
    id: 'gnd_bathroom',
    floorId: 'ground',
    matterAreaId: 105,
    name: 'Ground Bath',
    areaSqm: 7,
    floorType: 'tile',
    pinPos: { x: 24, y: 52 },
    waypoints: [
      { x: 21, y: 49 },
      { x: 28, y: 53 },
      { x: 24, y: 57 },
    ],
  },
  {
    id: 'gnd_foyer_utility',
    floorId: 'ground',
    matterAreaId: 106,
    name: 'Foyer & Utility',
    areaSqm: 18,
    floorType: 'tile',
    pinPos: { x: 78, y: 55 },
    waypoints: [
      { x: 74, y: 46 },
      { x: 82, y: 54 },
      { x: 77, y: 65 },
      { x: 71, y: 56 },
    ],
  },

  // --- FIRST FLOOR (first_floor_ec841718.png) ---
  {
    id: 'fst_primary_suite',
    floorId: 'first',
    matterAreaId: 201,
    name: 'Primary Suite',
    areaSqm: 26,
    floorType: 'hardwood',
    pinPos: { x: 48, y: 67 },
    waypoints: [
      { x: 41, y: 60 },
      { x: 54, y: 66 },
      { x: 49, y: 77 },
      { x: 39, y: 69 },
    ],
  },
  {
    id: 'fst_corridor',
    floorId: 'first',
    matterAreaId: 202,
    name: 'Upper Corridor',
    areaSqm: 11,
    floorType: 'hardwood',
    pinPos: { x: 50, y: 41 },
    waypoints: [
      { x: 38, y: 35 },
      { x: 48, y: 43 },
      { x: 55, y: 49 },
    ],
  },
  {
    id: 'fst_upper_lounge',
    floorId: 'first',
    matterAreaId: 203,
    name: 'Upper Lounge',
    areaSqm: 21,
    floorType: 'tile',
    pinPos: { x: 73, y: 26 },
    waypoints: [
      { x: 67, y: 23 },
      { x: 79, y: 24 },
      { x: 76, y: 33 },
      { x: 66, y: 30 },
    ],
  },
  {
    id: 'fst_east_study',
    floorId: 'first',
    matterAreaId: 204,
    name: 'East Study',
    areaSqm: 14,
    floorType: 'hardwood',
    pinPos: { x: 74, y: 48 },
    waypoints: [
      { x: 68, y: 41 },
      { x: 77, y: 46 },
      { x: 71, y: 52 },
    ],
  },
  {
    id: 'fst_ensuite_bath',
    floorId: 'first',
    matterAreaId: 205,
    name: 'Ensuite Bath',
    areaSqm: 8,
    floorType: 'tile',
    pinPos: { x: 25, y: 34 },
    waypoints: [
      { x: 26, y: 36 },
      { x: 32, y: 41 },
      { x: 28, y: 44 },
    ],
  },
  {
    id: 'fst_closet',
    floorId: 'first',
    matterAreaId: 206,
    name: 'Walk-in Closet',
    areaSqm: 9,
    floorType: 'hardwood',
    pinPos: { x: 20, y: 50 },
    waypoints: [
      { x: 18, y: 48 },
      { x: 24, y: 53 },
      { x: 20, y: 56 },
    ],
  },
];

export const DOCK_COORDINATES = FLOOR_DEFINITIONS.ground.dockPos;

export function getRoomsForFloor(floorId: FloorId): RoomDefinition[] {
  return FLOORPLAN_ROOMS.filter((room) => room.floorId === floorId);
}

export const DEFAULT_SHORTCUTS: CleaningShortcut[] = [
  {
    id: 'after_meal_kitchen',
    name: 'After-Meal Kitchen & Dining',
    subtitle: 'Ground Floor · Kitchen & Dining · Deep Mop',
    floorId: 'ground',
    roomIds: ['gnd_kitchen_dining', 'gnd_living'],
    workMode: 'mop_after_sweep',
    suction: 'strong',
    mopHumidity: 'high',
    freoMindMode: true,
  },
  {
    id: 'ground_whole_clean',
    name: 'Whole Ground Floor',
    subtitle: 'Ground Floor · All 6 rooms · Freo Mind Sweep & Mop',
    floorId: 'ground',
    roomIds: [],
    workMode: 'sweep_and_mop',
    suction: 'standard',
    mopHumidity: 'normal',
    freoMindMode: true,
  },
  {
    id: 'first_floor_quiet',
    name: 'First Floor Quiet Sweep',
    subtitle: 'First Floor · Primary Suite & Lounge · Quiet',
    floorId: 'first',
    roomIds: ['fst_primary_suite', 'fst_corridor', 'fst_upper_lounge'],
    workMode: 'sweep',
    suction: 'quiet',
    mopHumidity: 'low',
    freoMindMode: false,
  },
  {
    id: 'quick_foyer_living',
    name: 'Quick Living & Foyer',
    subtitle: 'Ground Floor · Entry & Living Room · Fast',
    floorId: 'ground',
    roomIds: ['gnd_foyer_utility', 'gnd_living'],
    workMode: 'sweep',
    suction: 'standard',
    mopHumidity: 'low',
    freoMindMode: false,
  },
  {
    id: 'dock_wash_sanitize',
    name: 'FlowWash Hot Mop Care',
    subtitle: 'Base Station · Hot Water Mop Wash Cycle',
    floorId: 'ground',
    roomIds: [],
    workMode: 'sweep_and_mop',
    suction: 'standard',
    mopHumidity: 'normal',
    freoMindMode: true,
    stationAction: 'wash_mops',
  },
];

export function createInitialRobotState(nowIso = '2026-12-08T12:35:00.000Z'): NarwalRobotState {
  return {
    activity: 'docked',
    activeFloor: 'ground',
    robotFloor: 'ground',
    batteryPct: 100,
    workMode: 'sweep_and_mop',
    freoMindMode: true,
    suction: 'standard',
    mopHumidity: 'normal',
    cleaningPasses: 1,
    driveSpeed: 'slow',
    liveVideoActive: false,
    dndEnabled: true,
    dndSchedule: '22:00–08:00',
    dockLightOn: false,
    dryDisinfectBagOn: true,
    dryDisinfectBinOn: true,
    rebootCount: 31,
    uptimeDays: 3,
    selectedRoomIds: [],
    completedRoomIds: [],
    activeRoomIndex: 0,
    taskProgressPct: 0,
    currentCleanMinutes: 0,
    currentCleanedSqm: 0,
    lastCleanMinutes: 24,
    lastCleanedSqm: 34,
    lastCleanResult: 'Completed · 100%',
    robotPos: { ...FLOOR_DEFINITIONS.ground.dockPos },
    trail: [],
    stationCycleTicksRemaining: 0,
    tanks: {
      cleanWaterPct: 84,
      dirtyWaterPct: 18,
      detergentPct: 100,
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

export function switchFloorView(state: NarwalRobotState, floorId: FloorId): NarwalRobotState {
  if (state.activeFloor === floorId) {
    return state;
  }
  return {
    ...state,
    activeFloor: floorId,
  };
}

export function formatWorkModeLabel(mode: WorkMode): string {
  switch (mode) {
    case 'sweep':
      return 'Sweep';
    case 'mop':
      return 'Mop';
    case 'sweep_and_mop':
      return 'Sweep & Mop';
    case 'mop_after_sweep':
      return 'Mop After Sweep';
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
      return 'Washing Mops';
    case 'drying_mops':
      return 'Drying Mops';
    case 'emptying_bin':
      return 'Emptying Bin';
    case 'error':
      return 'Attention';
  }
}

export function getTargetRooms(state: NarwalRobotState): RoomDefinition[] {
  const floorRooms = getRoomsForFloor(state.activeFloor);
  if (state.selectedRoomIds.length === 0) {
    return floorRooms;
  }
  const selectedSet = new Set(state.selectedRoomIds);
  const selectedOnFloor = floorRooms.filter((room) => selectedSet.has(room.id));
  if (selectedOnFloor.length > 0) {
    return selectedOnFloor;
  }
  const anySelected = FLOORPLAN_ROOMS.filter((room) => selectedSet.has(room.id));
  return anySelected.length > 0 ? anySelected : floorRooms;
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
  const targetFloor = targetRooms[0]?.floorId ?? state.activeFloor;
  const dockStart = FLOOR_DEFINITIONS[targetFloor].dockPos;
  const firstWaypoint = targetRooms[0]?.waypoints[0] ?? { ...dockStart };

  return {
    ...state,
    activity: 'cleaning',
    robotFloor: targetFloor,
    activeFloor: targetFloor,
    completedRoomIds: [],
    activeRoomIndex: 0,
    taskProgressPct: 4,
    currentCleanMinutes: 1,
    currentCleanedSqm: 1,
    stationCycleTicksRemaining: 0,
    robotPos: { ...firstWaypoint },
    trail: [{ ...dockStart }, { ...firstWaypoint }],
    errorMessage: null,
    lastUpdatedIso: nowIso,
  };
}

export function applyShortcut(
  state: NarwalRobotState,
  shortcut: CleaningShortcut,
  nowIso = new Date().toISOString()
): NarwalRobotState {
  const updated: NarwalRobotState = {
    ...state,
    activeFloor: shortcut.floorId,
    selectedRoomIds: [...shortcut.roomIds],
    workMode: shortcut.workMode,
    suction: shortcut.suction,
    mopHumidity: shortcut.mopHumidity,
    freoMindMode: shortcut.freoMindMode,
    lastUpdatedIso: nowIso,
  };

  if (shortcut.stationAction) {
    return triggerStationAction(updated, shortcut.stationAction, nowIso);
  }

  // Start cleaning fresh from this shortcut even if previously paused/docked
  const targetRooms = getTargetRooms(updated);
  const targetFloor = targetRooms[0]?.floorId ?? shortcut.floorId;
  const dockStart = FLOOR_DEFINITIONS[targetFloor].dockPos;
  const firstWaypoint = targetRooms[0]?.waypoints[0] ?? { ...dockStart };

  return {
    ...updated,
    activity: 'cleaning',
    robotFloor: targetFloor,
    activeFloor: targetFloor,
    completedRoomIds: [],
    activeRoomIndex: 0,
    taskProgressPct: 4,
    currentCleanMinutes: 1,
    currentCleanedSqm: 1,
    stationCycleTicksRemaining: 0,
    robotPos: { ...firstWaypoint },
    trail: [{ ...dockStart }, { ...firstWaypoint }],
    errorMessage: null,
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
    robotFloor: 'ground',
    robotPos: { ...FLOOR_DEFINITIONS.ground.dockPos },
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
    const dockTarget = FLOOR_DEFINITIONS[state.robotFloor].dockPos;
    if (remaining === 0) {
      return {
        ...state,
        activity: 'docked',
        robotFloor: 'ground',
        robotPos: { ...FLOOR_DEFINITIONS.ground.dockPos },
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
      x: Math.round((state.robotPos.x + dockTarget.x) / 2),
      y: Math.round((state.robotPos.y + dockTarget.y) / 2),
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

  const newlyCompleted = targetRooms
    .slice(0, nextRoomIdx)
    .map((r) => r.id);

  if (nextProgress >= 100) {
    const allDone = targetRooms.map((r) => r.id);
    return {
      ...state,
      activity: 'returning',
      activeRoomIndex: nextRoomIdx,
      completedRoomIds: allDone,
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
    completedRoomIds: Array.from(new Set([...state.completedRoomIds, ...newlyCompleted])),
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
  if (state.freoMindMode && state.workMode === 'sweep') {
    return 'Freo Mind Vac';
  }
  if (state.freoMindMode && state.workMode === 'sweep_and_mop') {
    return 'Freo Mind Vac & Mop';
  }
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
  if (
    state.activity === 'docked' ||
    state.activity === 'washing_mops' ||
    state.activity === 'drying_mops' ||
    state.activity === 'emptying_bin'
  ) {
    return 'Base Station (Ground)';
  }
  if (state.activity === 'returning') {
    return 'Returning to Dock';
  }
  const targetRooms = getTargetRooms(state);
  return targetRooms[state.activeRoomIndex]?.name ?? 'Living Room';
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

  const floorLabel = FLOOR_DEFINITIONS[state.activeFloor].label;
  const matterSelectedAreas =
    state.selectedRoomIds.length === 0
      ? `All ${floorLabel} (${getRoomsForFloor(state.activeFloor).length})`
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
      detail: `CurrentArea: ${currentRoom} · Maps Ground & First Floor Areas`,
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
      value: state.errorMessage ?? 'No error',
      source: 'matter',
      platform: 'sensor',
      clusterOrTransport: 'Cluster: OperationalState.Error',
      severity: state.errorMessage ? 'alert' : 'nominal',
      detail: 'Standard Matter RVC fault codes (stuck, tank empty, dustbin)',
      availableInMatter: true,
    },
    {
      id: 'matter-identify',
      entityId: 'button.narwal_flow_2_matter_identify',
      label: 'Identify Chime',
      value: state.locatePulseCount > 0 ? `Pinged (${state.locatePulseCount})` : 'Ready',
      source: 'matter',
      platform: 'button',
      clusterOrTransport: 'Cluster: Identify (0x0003)',
      severity: 'nominal',
      detail: 'Flow 2 (3163) Matter Identify button for audible chime',
      availableInMatter: true,
    },
    {
      id: 'matter-hw-faults',
      entityId: 'sensor.narwal_flow_2_matter_hardware_faults',
      label: 'Hardware Faults',
      value: 'OK',
      source: 'matter',
      platform: 'sensor',
      clusterOrTransport: 'GeneralDiagnostics (0x0033)',
      severity: 'nominal',
      detail: 'FW 1.1.3 · HW 27.00.00.00 · SN YXCAAM264PXB05N0762',
      availableInMatter: true,
    },
    {
      id: 'matter-net-faults',
      entityId: 'sensor.narwal_flow_2_matter_network_faults',
      label: 'Network & Radio Faults',
      value: 'OK',
      source: 'matter',
      platform: 'sensor',
      clusterOrTransport: 'GeneralDiagnostics (0x0033)',
      severity: 'nominal',
      detail: 'Zero packet drop or Wi-Fi Matter session disconnects',
      availableInMatter: true,
    },
    {
      id: 'matter-uptime',
      entityId: 'sensor.narwal_flow_2_matter_uptime',
      label: 'Device Uptime / Reboots',
      value: `${state.uptimeDays}d (${state.rebootCount} reboots)`,
      source: 'matter',
      platform: 'sensor',
      clusterOrTransport: 'GeneralDiagnostics (0x0033)',
      severity: 'nominal',
      detail: 'Continuous Matter fabric uptime & boot telemetry',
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
      label: 'Multi-Floor Map Stream',
      value: `${FLOOR_DEFINITIONS[state.robotFloor].label} · ${state.activity === 'cleaning' ? 'Streaming' : 'Synced'}`,
      source: 'narwal_integration',
      platform: 'camera',
      clusterOrTransport: 'Local WS :9002 · Binary Map',
      severity: state.activity === 'cleaning' ? 'active' : 'nominal',
      detail: '2-floor 3D map boundaries, dock pin, live pose & driven trail',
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
      detail: 'Real-time segment telemetry across Ground & First Floors',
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
      clusterOrTransport: 'Local WS :9002 · Flow 2 Dock',
      severity:
        state.activity === 'washing_mops' ||
        state.activity === 'drying_mops' ||
        state.activity === 'emptying_bin'
          ? 'active'
          : 'nominal',
      detail: 'Flow 2 Dock (FW v01.10.31.07) wash, dry & dustbin cycles',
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
      detail: 'Flow 2 Dock fresh water reservoir (Diagnostic: OK)',
      availableInMatter: false,
    },
    {
      id: 'ni-sewage-tank',
      entityId: 'sensor.narwal_flow_2_dirty_water_level',
      label: 'Sewage / Dirty Water Tank',
      value: `${state.tanks.dirtyWaterPct}`,
      unit: '%',
      source: 'narwal_integration',
      platform: 'sensor',
      clusterOrTransport: 'Local WS :9002 · Sewage Tank',
      severity: dirtyWaterFull ? 'alert' : state.tanks.dirtyWaterPct >= 65 ? 'warning' : 'nominal',
      detail: 'Flow 2 Dock wastewater recovery tank capacity',
      availableInMatter: false,
    },
    {
      id: 'ni-detergent',
      entityId: 'sensor.narwal_flow_2_detergent_level',
      label: 'Detergent Remaining',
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
      label: 'Station Dust Bag',
      value: `${state.tanks.dustBagUsedPct}`,
      unit: '%',
      source: 'narwal_integration',
      platform: 'sensor',
      clusterOrTransport: 'Local WS :9002 · Dock Bag',
      severity: dustBagFull ? 'alert' : state.tanks.dustBagUsedPct >= 75 ? 'warning' : 'nominal',
      detail: 'Flow 2 Dock station dust bag usage & health',
      availableInMatter: false,
    },
    {
      id: 'ni-dust-box',
      entityId: 'sensor.narwal_flow_2_dust_box',
      label: 'Onboard Dust Box',
      value: 'OK',
      source: 'narwal_integration',
      platform: 'sensor',
      clusterOrTransport: 'Local WS :9002 · Diagnostic',
      severity: 'nominal',
      detail: 'Robot onboard dustbin seated & ready',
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
      id: 'ni-switch-dock-light',
      entityId: 'switch.narwal_flow_2_dock_light',
      label: 'Dock Light',
      value: state.dockLightOn ? 'on' : 'off',
      source: 'narwal_integration',
      platform: 'switch',
      clusterOrTransport: 'Local WS :9002 · Dock Switch',
      severity: state.dockLightOn ? 'active' : 'nominal',
      detail: 'Controls Flow 2 Dock status strip & bay LED illumination',
      availableInMatter: false,
    },
    {
      id: 'ni-switch-disinfect-bag',
      entityId: 'switch.narwal_flow_2_dry_and_disinfect_dock_bag',
      label: 'Dry & Disinfect Dock Bag',
      value: state.dryDisinfectBagOn ? 'on' : 'off',
      source: 'narwal_integration',
      platform: 'switch',
      clusterOrTransport: 'Local WS :9002 · Dock Switch',
      severity: state.dryDisinfectBagOn ? 'nominal' : 'warning',
      detail: 'Auto-dry and sanitize base station dust bag after empty',
      availableInMatter: false,
    },
    {
      id: 'ni-switch-disinfect-bin',
      entityId: 'switch.narwal_flow_2_dry_and_disinfect_dust_bin',
      label: 'Dry & Disinfect Dust Bin',
      value: state.dryDisinfectBinOn ? 'on' : 'off',
      source: 'narwal_integration',
      platform: 'switch',
      clusterOrTransport: 'Local WS :9002 · Dock Switch',
      severity: state.dryDisinfectBinOn ? 'nominal' : 'warning',
      detail: 'Dries and sanitizes internal onboard dustbin chamber',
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
      detail: 'Sweep · Mop · Sweep & Mop · Mop After Sweep',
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
      entityId: 'button.narwal_flow_2_wash_mop',
      label: 'Wash Mop Action',
      value: state.activity === 'washing_mops' ? 'Running' : 'Ready',
      source: 'narwal_integration',
      platform: 'button',
      clusterOrTransport: 'Local WS :9002 · Dock Switch',
      severity: state.activity === 'washing_mops' ? 'active' : 'nominal',
      detail: 'Triggers hot-water self-cleaning cycle on Flow 2 Dock',
      availableInMatter: false,
    },
    {
      id: 'ni-btn-dry',
      entityId: 'button.narwal_flow_2_dry_mop',
      label: 'Dry Mop Action',
      value: state.activity === 'drying_mops' ? 'Running' : 'Ready',
      source: 'narwal_integration',
      platform: 'button',
      clusterOrTransport: 'Local WS :9002 · Dock Switch',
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
      clusterOrTransport: 'Local WS :9002 · Dock Switch',
      severity: state.activity === 'emptying_bin' ? 'active' : 'nominal',
      detail: 'Evacuates onboard dustbin into Flow 2 Dock bag',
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
  return `type: custom:narwal-flow-2-card
name: Narwal Flow 2
entity_prefix: ${entityPrefix}
matter_entity_prefix: ${entityPrefix}_matter
default_tab: map
default_floor: ground
ground_floor_image: /local/narwal-flow-2/gnd_floor.png
first_floor_image: /local/narwal-flow-2/first_floor.png
dnd_schedule: "22:00–08:00"
show_camera_map: true`;
}
