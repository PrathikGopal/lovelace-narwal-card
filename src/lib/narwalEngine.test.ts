import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialRobotState,
  deriveAllSensors,
  filterSensors,
  DEFAULT_SHORTCUTS,
  applyShortcut,
  generateHomeAssistantYaml,
  getRoomsForFloor,
  getTankReadoutLabel,
  returnToDock,
  startCleaning,
  stepRobotSimulation,
  switchFloorView,
  toggleRoomSelection,
  triggerStationAction,
} from './narwalEngine';

test('initial state creates docked Narwal Flow 2 on Ground Floor with 2-floor definitions', () => {
  const state = createInitialRobotState();
  assert.equal(state.activity, 'docked');
  assert.equal(state.activeFloor, 'ground');
  assert.equal(state.batteryPct, 100);

  assert.equal(getRoomsForFloor('ground').length, 6);
  assert.equal(getRoomsForFloor('first').length, 6);

  const sensors = deriveAllSensors(state);
  const matterSensors = filterSensors(sensors, 'matter', '');
  const narwalSensors = filterSensors(sensors, 'narwal_integration', '');

  assert.equal(matterSensors.length, 12);
  assert.equal(narwalSensors.length, 28);
  assert.equal(
    matterSensors.find((s) => s.entityId === 'sensor.narwal_flow_2_matter_operational_state')?.value,
    'Docked'
  );
  assert.equal(
    narwalSensors.find((s) => s.entityId === 'binary_sensor.narwal_flow_2_docked')?.value,
    'on'
  );
});

test('switching to First Floor, selecting rooms, and starting updates Matter & NarwalIntegration sensors', () => {
  let state = createInitialRobotState();
  state = switchFloorView(state, 'first');
  assert.equal(state.activeFloor, 'first');

  state = toggleRoomSelection(state, 'fst_primary_suite');
  state = toggleRoomSelection(state, 'fst_upper_lounge');
  assert.deepEqual(state.selectedRoomIds, ['fst_primary_suite', 'fst_upper_lounge']);

  state = startCleaning(state);
  assert.equal(state.activity, 'cleaning');
  assert.equal(state.robotFloor, 'first');

  state = stepRobotSimulation(state);
  assert.ok(state.currentCleanedSqm > 0);
  assert.ok(state.taskProgressPct > 0);

  const sensors = deriveAllSensors(state);
  assert.equal(
    sensors.find((s) => s.entityId === 'sensor.narwal_flow_2_matter_operational_state')?.value,
    'Running'
  );
  assert.equal(
    sensors.find((s) => s.entityId === 'sensor.narwal_flow_2_matter_run_mode')?.value,
    'Cleaning'
  );
  assert.equal(
    sensors.find((s) => s.entityId === 'binary_sensor.narwal_flow_2_docked')?.value,
    'off'
  );

  const serviceArea = sensors.find((s) => s.entityId === 'sensor.narwal_flow_2_matter_service_area');
  assert.ok(serviceArea?.value.includes('Primary Suite'));
  assert.ok(serviceArea?.value.includes('Upper Lounge'));
});

test('station wash_mops cycle adjusts water tanks and returns to docked', () => {
  let state = createInitialRobotState();
  const initialClean = state.tanks.cleanWaterPct;
  const initialDirty = state.tanks.dirtyWaterPct;

  state = triggerStationAction(state, 'wash_mops');
  assert.equal(state.activity, 'washing_mops');

  for (let i = 0; i < 4; i++) {
    state = stepRobotSimulation(state);
  }
  assert.equal(state.activity, 'docked');
  assert.ok(state.tanks.cleanWaterPct < initialClean);
  assert.ok(state.tanks.dirtyWaterPct > initialDirty);
});

test('returnToDock transitions from cleaning to returning and then docked', () => {
  let state = startCleaning(createInitialRobotState());
  state = returnToDock(state);
  assert.equal(state.activity, 'returning');

  state = stepRobotSimulation(state);
  state = stepRobotSimulation(state);
  assert.equal(state.activity, 'docked');
});

test('filterSensors filters accurately by source and search query', () => {
  const sensors = deriveAllSensors(createInitialRobotState());
  const waterMatches = filterSensors(sensors, 'all', 'water');
  assert.ok(waterMatches.length >= 2);

  const matterMatches = filterSensors(sensors, 'matter', '0x0150');
  assert.equal(matterMatches.length, 1);
  assert.equal(matterMatches[0].entityId, 'sensor.narwal_flow_2_matter_service_area');
});

test('tank readout thresholds produce proper severity labels', () => {
  assert.deepEqual(getTankReadoutLabel('dirty', 90), { status: 'FULL', severity: 'alert' });
  assert.deepEqual(getTankReadoutLabel('clean', 12), { status: 'LOW', severity: 'alert' });
  assert.deepEqual(getTankReadoutLabel('dustbag', 24), { status: 'OK', severity: 'nominal' });
});

test('Lovelace YAML generator outputs custom:narwal-flow-2-card config', () => {
  const yaml = generateHomeAssistantYaml('narwal_flow_2');
  assert.ok(yaml.includes('custom:narwal-flow-2-card'));
  assert.ok(yaml.includes('matter_entity_prefix: narwal_flow_2_matter'));
});

test('applyShortcut switches floor, selects target rooms, sets mode, and tracks completedRoomIds', () => {
  let state = createInitialRobotState();
  const kitchenShortcut = DEFAULT_SHORTCUTS[0];
  state = applyShortcut(state, kitchenShortcut);

  assert.equal(state.activity, 'cleaning');
  assert.equal(state.activeFloor, kitchenShortcut.floorId);
  assert.deepEqual(state.selectedRoomIds, kitchenShortcut.roomIds);
  assert.equal(state.workMode, kitchenShortcut.workMode);
  assert.equal(state.suction, kitchenShortcut.suction);

  // Step until completion -> all shortcut rooms marked in completedRoomIds
  for (let i = 0; i < 30; i++) {
    state = stepRobotSimulation(state);
    if (state.activity === 'returning' || state.activity === 'docked') break;
  }
  assert.deepEqual([...state.completedRoomIds].sort(), [...kitchenShortcut.roomIds].sort());
});
