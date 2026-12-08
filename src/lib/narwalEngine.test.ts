import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialRobotState,
  deriveAllSensors,
  filterSensors,
  generateHomeAssistantYaml,
  getTankReadoutLabel,
  returnToDock,
  startCleaning,
  stepRobotSimulation,
  toggleRoomSelection,
  triggerStationAction,
} from './narwalEngine';

test('initial state creates docked Narwal Flow 2 at 100% battery with Matter & NarwalIntegration sensors', () => {
  const state = createInitialRobotState();
  assert.equal(state.activity, 'docked');
  assert.equal(state.batteryPct, 100);

  const sensors = deriveAllSensors(state);
  const matterSensors = filterSensors(sensors, 'matter', '');
  const narwalSensors = filterSensors(sensors, 'narwal_integration', '');

  assert.ok(matterSensors.length >= 7);
  assert.ok(narwalSensors.length >= 14);
  assert.equal(
    matterSensors.find((s) => s.entityId === 'sensor.narwal_flow_2_matter_operational_state')?.value,
    'Docked'
  );
  assert.equal(
    narwalSensors.find((s) => s.entityId === 'binary_sensor.narwal_flow_2_docked')?.value,
    'on'
  );
});

test('room selection and startCleaning transitions Matter & NarwalIntegration sensors in real time', () => {
  let state = createInitialRobotState();
  state = toggleRoomSelection(state, 'kitchen');
  state = toggleRoomSelection(state, 'living_room');
  assert.deepEqual(state.selectedRoomIds, ['kitchen', 'living_room']);

  state = startCleaning(state);
  assert.equal(state.activity, 'cleaning');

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
  assert.ok(serviceArea?.value.includes('Kitchen'));
  assert.ok(serviceArea?.value.includes('Living room'));
});

test('station wash_mops cycle adjusts water tanks and returns to docked', () => {
  let state = createInitialRobotState();
  const initialClean = state.tanks.cleanWaterPct;
  const initialDirty = state.tanks.dirtyWaterPct;

  state = triggerStationAction(state, 'wash_mops');
  assert.equal(state.activity, 'washing_mops');

  // Step through entire wash cycle (4 ticks)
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
  assert.ok(waterMatches.every((item) => item.label.toLowerCase().includes('water') || item.detail.toLowerCase().includes('water')));

  const matterMatches = filterSensors(sensors, 'matter', '0x0150');
  assert.equal(matterMatches.length, 1);
  assert.equal(matterMatches[0].entityId, 'sensor.narwal_flow_2_matter_service_area');
});

test('tank readout thresholds produce proper severity labels', () => {
  assert.deepEqual(getTankReadoutLabel('dirty', 90), { status: 'FULL', severity: 'alert' });
  assert.deepEqual(getTankReadoutLabel('clean', 12), { status: 'LOW', severity: 'alert' });
  assert.deepEqual(getTankReadoutLabel('dustbag', 24), { status: 'OK', severity: 'nominal' });
});

test('Lovelace YAML generator includes both Matter and NarwalIntegration entities', () => {
  const yaml = generateHomeAssistantYaml('narwal_flow_2');
  assert.ok(yaml.includes('sensor.narwal_flow_2_matter_operational_state'));
  assert.ok(yaml.includes('sensor.narwal_flow_2_clean_water_level'));
  assert.ok(yaml.includes('camera.narwal_flow_2_map'));
});
