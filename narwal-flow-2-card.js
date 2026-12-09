/**
 * Narwal Flow 2 — Home Assistant Lovelace Custom Card
 * Split Layout: Dock & Robot Status + Stacked Sensor Bars on the Left,
 * Interactive Two-Floor Rooms / Sensors on the Right, Full-Width Controls Below.
 * Combines Matter RVC (Flow 2 3163) with sjmotew/NarwalIntegration (Flow 2 Dock).
 */

(() => {
const DEFAULT_CONFIG = {
  name: 'Narwal Flow 2',
  entity_prefix: 'narwal_flow_2',
  matter_entity_prefix: 'narwal_flow_2_matter',
  default_tab: 'map',
  default_floor: 'ground',
  dnd_schedule: '22:00–08:00',
  dock_image: '/local/narwal-flow-2/dock_station.png',
  robot_image: '/local/narwal-flow-2/robot_unit.jpg',
  ground_floor_image: '/local/narwal-flow-2/gnd_floor.png',
  first_floor_image: '/local/narwal-flow-2/first_floor.png',
  show_camera_map: true,
};

function normalizeEntityPrefix(rawValue, fallback) {
  if (typeof rawValue !== 'string') return fallback;
  const trimmed = rawValue.trim();
  if (!trimmed) return fallback;
  // Strip accidental domain prefix if user enters e.g. "vacuum.flow_2"
  return trimmed.replace(
    /^(vacuum|sensor|binary_sensor|camera|switch|select|button)\./i,
    ''
  );
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

class NarwalFlow2Card extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = { ...DEFAULT_CONFIG };
    this._hass = null;
    this._activeTab = 'map';
    this._activeFloor = 'ground';
    this._hardwareView = 'dock';
    this._sourceFilter = 'all';
  }

  static getConfigElement() {
    return document.createElement('narwal-flow-2-card-editor');
  }

  static getStubConfig() {
    return {
      type: 'custom:narwal-flow-2-card',
      name: DEFAULT_CONFIG.name,
      entity_prefix: DEFAULT_CONFIG.entity_prefix,
      matter_entity_prefix: DEFAULT_CONFIG.matter_entity_prefix,
      default_tab: DEFAULT_CONFIG.default_tab,
      default_floor: DEFAULT_CONFIG.default_floor,
      ground_floor_image: DEFAULT_CONFIG.ground_floor_image,
      first_floor_image: DEFAULT_CONFIG.first_floor_image,
      dnd_schedule: DEFAULT_CONFIG.dnd_schedule,
      show_camera_map: DEFAULT_CONFIG.show_camera_map,
    };
  }

  setConfig(config) {
    const resolved = Array.isArray(config) ? config[0] : config;
    if (!resolved || typeof resolved !== 'object') {
      throw new Error('Invalid configuration object for Narwal Flow 2 Card.');
    }

    this._config = {
      ...DEFAULT_CONFIG,
      ...resolved,
      entity_prefix: normalizeEntityPrefix(resolved.entity_prefix, DEFAULT_CONFIG.entity_prefix),
      matter_entity_prefix: normalizeEntityPrefix(
        resolved.matter_entity_prefix,
        DEFAULT_CONFIG.matter_entity_prefix
      ),
    };

    if (['sensors', 'map'].includes(this._config.default_tab)) {
      this._activeTab = this._config.default_tab;
    } else {
      this._activeTab = 'map';
    }

    if (['ground', 'first'].includes(this._config.default_floor)) {
      this._activeFloor = this._config.default_floor;
    } else {
      this._activeFloor = 'ground';
    }

    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  getCardSize() {
    return 7;
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 6,
      rows: 7,
      min_rows: 5,
    };
  }

  _entityState(entityId, fallback = 'unavailable') {
    if (!this._hass || !this._hass.states) return fallback;
    const obj = this._hass.states[entityId];
    return obj && obj.state !== undefined && obj.state !== null ? String(obj.state) : fallback;
  }

  _entityAttr(entityId, attr, fallback = null) {
    if (!this._hass || !this._hass.states) return fallback;
    const obj = this._hass.states[entityId];
    if (!obj || !obj.attributes) return fallback;
    return obj.attributes[attr] !== undefined && obj.attributes[attr] !== null
      ? obj.attributes[attr]
      : fallback;
  }

  _callService(domain, service, serviceData) {
    if (!this._hass || typeof this._hass.callService !== 'function') return;
    this._hass.callService(domain, service, serviceData);
  }

  _collectTelemetry() {
    const p = normalizeEntityPrefix(this._config.entity_prefix, 'narwal_flow_2');
    const mp = normalizeEntityPrefix(this._config.matter_entity_prefix, `${p}_matter`);

    const vacState = this._entityState(`vacuum.${p}`, this._entityState(`vacuum.${mp}`, 'docked'));
    const battery = this._entityState(
      `sensor.${p}_battery`,
      this._entityState(
        `sensor.${mp}_battery`,
        String(this._entityAttr(`vacuum.${p}`, 'battery_level', '100'))
      )
    );
    const cleanWater = this._entityState(`sensor.${p}_clean_water_level`, '84');
    const dirtyWater = this._entityState(`sensor.${p}_dirty_water_level`, '18');
    const detergent = this._entityState(
      `sensor.${p}_detergent_remaining`,
      this._entityState(`sensor.${p}_detergent_level`, '100')
    );
    const dustBag = this._entityState(`sensor.${p}_dust_bag_level`, '24');
    const currentRoom = this._entityState(`sensor.${p}_current_room`, 'Base Station (Ground)');
    const taskProgress = this._entityState(`sensor.${p}_task_progress`, '0');
    const cleanTime = this._entityState(`sensor.${p}_cleaning_time`, '24');
    const cleanArea = this._entityState(`sensor.${p}_cleaned_area`, '34');
    const dockStatus = this._entityState(`sensor.${p}_base_station_status`, 'Standby');
    const workMode = this._entityState(`select.${p}_work_mode`, 'Freo Mind Vac');
    const suction = this._entityState(
      `select.${p}_suction_level`,
      String(this._entityAttr(`vacuum.${p}`, 'fan_speed', 'Standard'))
    );
    const dockLight = this._entityState(`switch.${p}_dock_light`, 'off');
    const disinfectBag = this._entityState(`switch.${p}_dry_and_disinfect_dock_bag`, 'on');
    const disinfectBin = this._entityState(`switch.${p}_dry_and_disinfect_dust_bin`, 'on');

    const matterOpState = this._entityState(
      `sensor.${mp}_operational_state`,
      vacState === 'cleaning' ? 'Running' : 'Docked'
    );
    const matterRunMode = this._entityState(
      `sensor.${mp}_run_mode`,
      vacState === 'cleaning' ? 'Cleaning' : 'Idle'
    );
    const matterCleanMode = this._entityState(`sensor.${mp}_clean_mode`, workMode);
    const matterServiceArea = this._entityState(
      `sensor.${mp}_service_area`,
      'All Ground Floor (6)'
    );
    const matterError = this._entityState(`sensor.${mp}_operational_error`, 'No error');

    const entities = [
      { id: `vacuum.${mp}`, label: 'Flow 2 (Matter)', val: this._entityState(`vacuum.${mp}`, vacState), src: 'matter', meta: 'RVC (0x0074)' },
      { id: `sensor.${mp}_operational_state`, label: 'Operational State', val: matterOpState, src: 'matter', meta: 'OperationalState' },
      { id: `sensor.${mp}_run_mode`, label: 'RVC Run Mode', val: matterRunMode, src: 'matter', meta: 'RvcRunMode' },
      { id: `sensor.${mp}_clean_mode`, label: 'Clean Mode', val: matterCleanMode, src: 'matter', meta: 'RvcCleanMode' },
      { id: `sensor.${mp}_service_area`, label: 'Service Area', val: matterServiceArea, src: 'matter', meta: 'ServiceArea (0x0150)' },
      { id: `sensor.${mp}_battery`, label: 'Battery', val: `${battery}%`, src: 'matter', meta: 'PowerSource' },
      { id: `sensor.${mp}_operational_error`, label: 'Operational Error', val: matterError, src: 'matter', meta: 'Diagnostics' },
      { id: `sensor.${mp}_hardware_faults`, label: 'Hardware Faults', val: this._entityState(`sensor.${mp}_hardware_faults`, 'OK'), src: 'matter', meta: 'Diagnostics' },
      { id: `sensor.${mp}_uptime`, label: 'Uptime', val: this._entityState(`sensor.${mp}_uptime`, '3 days'), src: 'matter', meta: 'Diagnostics' },

      { id: `vacuum.${p}`, label: 'Narwal Vacuum', val: vacState, src: 'narwal', meta: 'Local WS :9002' },
      { id: `sensor.${p}_current_room`, label: 'Current Room', val: currentRoom, src: 'narwal', meta: 'Segment ID' },
      { id: `sensor.${p}_task_progress`, label: 'Task Progress', val: `${taskProgress}%`, src: 'narwal', meta: 'Telemetry' },
      { id: `sensor.${p}_cleaning_time`, label: 'Cleaning Duration', val: `${cleanTime} min`, src: 'narwal', meta: 'Timer' },
      { id: `sensor.${p}_cleaned_area`, label: 'Cleaned Area', val: `${cleanArea} m²`, src: 'narwal', meta: 'Coverage' },
      { id: `sensor.${p}_base_station_status`, label: 'Flow 2 Dock Status', val: dockStatus, src: 'narwal', meta: 'Dock State' },
      { id: `sensor.${p}_clean_water_level`, label: 'Clean Water Tank', val: `${cleanWater}%`, src: 'narwal', meta: 'Dock Tank' },
      { id: `sensor.${p}_dirty_water_level`, label: 'Sewage Tank', val: `${dirtyWater}%`, src: 'narwal', meta: 'Dock Tank' },
      { id: `sensor.${p}_detergent_remaining`, label: 'Detergent Remaining', val: `${detergent}%`, src: 'narwal', meta: 'Dispenser' },
      { id: `sensor.${p}_dust_bag_level`, label: 'Station Dust Bag', val: `${dustBag}%`, src: 'narwal', meta: 'Dock Bag' },
      { id: `switch.${p}_dock_light`, label: 'Dock Light', val: dockLight, src: 'narwal', meta: 'Dock Switch' },
      { id: `switch.${p}_dry_and_disinfect_dock_bag`, label: 'Disinfect Dock Bag', val: disinfectBag, src: 'narwal', meta: 'Dock Switch' },
      { id: `switch.${p}_dry_and_disinfect_dust_bin`, label: 'Disinfect Dust Bin', val: disinfectBin, src: 'narwal', meta: 'Dock Switch' },
      { id: `camera.${p}_map`, label: 'Multi-Floor Map', val: this._entityState(`camera.${p}_map`, 'idle'), src: 'narwal', meta: 'Map Stream' },
    ];

    return {
      prefix: p,
      matterPrefix: mp,
      vacState,
      battery,
      cleanWater,
      dirtyWater,
      detergent,
      dustBag,
      workMode,
      suction,
      currentRoom,
      cleanArea,
      cleanTime,
      dockStatus,
      dockLight,
      entities,
    };
  }

  _render() {
    if (!this.shadowRoot) return;
    const data = this._collectTelemetry();
    const title = escapeHtml(this._config.name || 'Narwal Flow 2');
    const filtered = data.entities.filter((e) =>
      this._sourceFilter === 'all' ? true : e.src === this._sourceFilter
    );

    const safeVac = String(data.vacState || 'docked');
    const statusTitle = escapeHtml(
      safeVac.charAt(0).toUpperCase() + safeVac.slice(1).replace(/_/g, ' ')
    );

    const mapEntity = `camera.${data.prefix}_map`;
    const liveCameraPic = this._entityAttr(mapEntity, 'entity_picture', null);
    const floorImg = escapeHtml(
      this._activeFloor === 'first'
        ? this._config.first_floor_image || liveCameraPic || ''
        : this._config.ground_floor_image || liveCameraPic || ''
    );

    const hardwareImg = escapeHtml(
      this._hardwareView === 'robot'
        ? this._config.robot_image || ''
        : this._config.dock_image || ''
    );

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: var(--ha-card-font-family, "Plus Jakarta Sans", "DM Sans", system-ui, sans-serif);
        }
        .card {
          background: radial-gradient(ellipse 75% 60% at 24% 25%, rgba(118, 88, 58, 0.34), transparent 65%),
                      linear-gradient(160deg, rgba(44, 38, 33, 0.94) 0%, rgba(22, 19, 16, 0.98) 100%);
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 28px;
          padding: 20px;
          color: #f5f2ed;
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 28px 64px rgba(0, 0, 0, 0.58);
          backdrop-filter: blur(24px);
        }
        .split {
          display: grid;
          grid-template-columns: 0.86fr 1.14fr;
          gap: 18px;
          align-items: stretch;
        }
        .kicker {
          font-size: 10.5px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(214, 211, 209, 0.72);
          font-weight: 600;
        }
        .status-row {
          display: flex;
          align-items: baseline;
          gap: 10px;
          margin-top: 2px;
        }
        .status-title {
          font-size: 34px;
          font-weight: 700;
          color: #ffffff;
          line-height: 1.05;
        }
        .battery {
          font-size: 30px;
          font-weight: 300;
          color: #e7e5e4;
          font-variant-numeric: tabular-nums;
        }
        .subtitle {
          font-size: 12px;
          color: #d6d3d1;
          margin-top: 4px;
          margin-bottom: 10px;
        }
        .hero-box {
          position: relative;
          border-radius: 22px;
          overflow: visible;
          background: transparent;
          aspect-ratio: 10 / 13;
          max-width: 295px;
          margin: 0 auto;
        }
        .hero-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
          filter: drop-shadow(0 16px 26px rgba(0, 0, 0, 0.6));
        }
        .sensor-stack {
          position: absolute;
          left: 18.5%;
          right: 18.5%;
          top: 13%;
          height: 40%;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 4px;
        }
        .tank {
          position: relative;
          flex: 1;
          min-height: 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          background: rgba(12, 10, 9, 0.7);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.24);
          border-radius: 8px;
          padding: 0 9px;
          overflow: hidden;
          color: #fafaf9;
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.2), 0 4px 10px rgba(0,0,0,0.34);
        }
        .tank-fill {
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          pointer-events: none;
        }
        .tank-lbl {
          position: relative;
          font-size: 10px;
          font-weight: 600;
          color: #f5f5f4;
        }
        .tank-val {
          position: relative;
          font-family: ui-monospace, monospace;
          font-size: 10.5px;
          font-weight: 700;
          color: #ffffff;
        }
        .station-row {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
          margin-top: 10px;
        }
        .right-panel {
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.065) 0%, rgba(255, 255, 255, 0.03) 100%);
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 22px;
          padding: 14px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 10px;
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.14);
        }
        .tabs {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .seg {
          display: inline-flex;
          background: rgba(0, 0, 0, 0.34);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 999px;
          padding: 3px;
          gap: 2px;
        }
        .seg button {
          background: transparent;
          border: none;
          color: #d6d3d1;
          font-size: 11px;
          font-weight: 600;
          padding: 5px 12px;
          border-radius: 999px;
          cursor: pointer;
        }
        .seg button.active {
          background: rgba(255, 255, 255, 0.22);
          color: #ffffff;
        }
        .dnd-chip {
          font-family: ui-monospace, monospace;
          font-size: 11px;
          padding: 5px 11px;
          border-radius: 999px;
          background: rgba(0, 0, 0, 0.34);
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #f5f2ed;
        }
        .map-frame {
          width: 100%;
          aspect-ratio: 4 / 3;
          border-radius: 16px;
          overflow: hidden;
          background: #2a2c30;
          border: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .map-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .sensor-list {
          max-height: 290px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .sensor-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding: 6px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .sensor-name { font-size: 12px; font-weight: 600; color: #f5f2ed; }
        .sensor-id { font-family: ui-monospace, monospace; font-size: 10.5px; color: #a8a29e; }
        .sensor-val { font-family: ui-monospace, monospace; font-size: 12px; font-weight: 600; color: #7dd3fc; }
        .controls {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          margin-top: 14px;
          padding: 10px 14px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.07);
          border: 1px solid rgba(255, 255, 255, 0.15);
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.16);
        }
        .btn {
          border: 1px solid rgba(255, 255, 255, 0.16);
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.11), rgba(255, 255, 255, 0.05));
          color: #f5f2ed;
          border-radius: 999px;
          padding: 8px 14px;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
        }
        .btn:hover { border-color: rgba(255, 255, 255, 0.32); }
        .btn-primary {
          background: linear-gradient(180deg, #2f9cff 0%, #0a6fe0 100%);
          border-color: rgba(125, 211, 252, 0.5);
          color: #ffffff;
          font-weight: 600;
          padding: 9px 20px;
          box-shadow: 0 8px 20px rgba(11, 116, 229, 0.42);
        }
        @media (max-width: 780px) {
          .split { grid-template-columns: 1fr; }
          .controls { border-radius: 20px; }
        }
      </style>

      <ha-card>
        <div class="card">
          <div class="split">
            <!-- LEFT: Dock & Robot Hero -->
            <div>
              <div class="kicker">${title} · FW 1.1.3</div>
              <div class="status-row">
                <span class="status-title">${statusTitle}</span>
                <span class="battery">${escapeHtml(data.battery)}%</span>
              </div>
              <div class="subtitle">${escapeHtml(data.workMode)} · ${escapeHtml(data.suction)} · ${escapeHtml(data.currentRoom)}</div>

              <div class="hero-box">
                ${
                  hardwareImg
                    ? `<img class="hero-img" src="${hardwareImg}" alt="Narwal Flow 2 Dock and Robot" onerror="this.style.opacity='0.18'" />`
                    : ''
                }
                ${
                  this._hardwareView === 'dock'
                    ? `<div class="sensor-stack">
                        <div class="tank">
                          <div class="tank-fill" style="width:${Math.max(10, Number(data.cleanWater) || 84)}%; background:rgba(14,165,233,0.42);"></div>
                          <div class="tank-lbl">Clean Water</div>
                          <div class="tank-val">${escapeHtml(data.cleanWater)}%</div>
                        </div>
                        <div class="tank">
                          <div class="tank-fill" style="width:${Math.max(10, Number(data.dirtyWater) || 18)}%; background:rgba(217,119,6,0.44);"></div>
                          <div class="tank-lbl">Dirty Water</div>
                          <div class="tank-val">${escapeHtml(data.dirtyWater)}%</div>
                        </div>
                        <div class="tank">
                          <div class="tank-fill" style="width:${Math.max(10, Number(data.detergent) || 100)}%; background:rgba(20,184,166,0.40);"></div>
                          <div class="tank-lbl">Detergent</div>
                          <div class="tank-val">${escapeHtml(data.detergent)}%</div>
                        </div>
                        <div class="tank">
                          <div class="tank-fill" style="width:${Math.max(10, Number(data.dustBag) || 24)}%; background:rgba(168,162,158,0.36);"></div>
                          <div class="tank-lbl">Dust Bag</div>
                          <div class="tank-val">${escapeHtml(data.dustBag)}%</div>
                        </div>
                        <div class="tank">
                          <div class="tank-lbl">Matter</div>
                          <div class="tank-val" style="color:#7dd3fc;">${escapeHtml(data.dockStatus)}</div>
                        </div>
                      </div>`
                    : ''
                }
              </div>

              <div class="station-row">
                <button class="btn" data-action="wash">Wash mops</button>
                <button class="btn" data-action="dry">Dry</button>
                <button class="btn" data-action="empty">Empty bin</button>
              </div>
            </div>

            <!-- RIGHT: Two-Floor Map & Sensors -->
            <div class="right-panel">
              <div class="tabs">
                <div class="seg">
                  <button class="${this._activeTab === 'map' ? 'active' : ''}" data-tab="map">Map</button>
                  <button class="${this._activeTab === 'sensors' ? 'active' : ''}" data-tab="sensors">Sensors (${data.entities.length})</button>
                </div>
                <div style="display:flex; gap:6px; align-items:center;">
                  ${
                    this._activeTab === 'map'
                      ? `<div class="seg">
                          <button class="${this._activeFloor === 'ground' ? 'active' : ''}" data-floor="ground">Ground</button>
                          <button class="${this._activeFloor === 'first' ? 'active' : ''}" data-floor="first">First</button>
                        </div>`
                      : `<div class="seg">
                          <button class="${this._sourceFilter === 'all' ? 'active' : ''}" data-filter="all">All</button>
                          <button class="${this._sourceFilter === 'matter' ? 'active' : ''}" data-filter="matter">Matter</button>
                          <button class="${this._sourceFilter === 'narwal' ? 'active' : ''}" data-filter="narwal">NarwalWS</button>
                        </div>`
                  }
                  <div class="dnd-chip">${escapeHtml(this._config.dnd_schedule || '22:00–08:00')}</div>
                </div>
              </div>

              ${
                this._activeTab === 'map'
                  ? `<div class="map-frame">
                       ${
                         this._config.show_camera_map !== false && floorImg
                           ? `<img class="map-img" src="${floorImg}" alt="Narwal Flow 2 ${this._activeFloor} Floor" onerror="this.style.opacity='0.2'" />`
                           : `<span style="font-size:12px; color:#94a3b8;">Floorplan preview disabled or image missing</span>`
                       }
                     </div>
                     <div style="display:flex; justify-content:space-between; font-size:11px; color:#94a3b8;">
                       <span>${this._activeFloor === 'first' ? 'First Floor' : 'Ground Floor'}</span>
                       <span>Last clean: ${escapeHtml(data.cleanArea)} m² · ${escapeHtml(data.cleanTime)} min</span>
                     </div>`
                  : `<div class="sensor-list">
                      ${filtered
                        .map(
                          (s) => `
                          <div class="sensor-row">
                            <div>
                              <div class="sensor-name">${escapeHtml(s.label)} · <span style="color:${s.src === 'matter' ? '#7dd3fc' : '#6ee7b7'}">${s.src === 'matter' ? 'Matter' : 'NarwalWS'}</span></div>
                              <div class="sensor-id">${escapeHtml(s.id)} · ${escapeHtml(s.meta)}</div>
                            </div>
                            <div class="sensor-val">${escapeHtml(s.val)}</div>
                          </div>
                        `
                        )
                        .join('')}
                    </div>`
              }
            </div>
          </div>

          <!-- BOTTOM BAR: Primary Controls -->
          <div class="controls">
            <button class="btn btn-primary" data-action="start">${data.vacState === 'cleaning' ? 'Pause' : 'Start'}</button>
            <button class="btn" data-action="stop">Stop</button>
            <button class="btn" data-action="dock">Return to dock</button>
            <button class="btn" data-action="identify">Identify</button>
            <button class="btn" data-action="docklight">Dock light (${escapeHtml(data.dockLight)})</button>
            <button class="btn" data-hw="toggle">Show ${this._hardwareView === 'dock' ? 'Robot' : 'Dock'}</button>
          </div>
        </div>
      </ha-card>
    `;

    this.shadowRoot.querySelectorAll('[data-tab]').forEach((el) => {
      el.addEventListener('click', () => {
        this._activeTab = el.getAttribute('data-tab');
        this._render();
      });
    });

    this.shadowRoot.querySelectorAll('[data-floor]').forEach((el) => {
      el.addEventListener('click', () => {
        this._activeFloor = el.getAttribute('data-floor');
        this._render();
      });
    });

    this.shadowRoot.querySelectorAll('[data-filter]').forEach((el) => {
      el.addEventListener('click', () => {
        this._sourceFilter = el.getAttribute('data-filter');
        this._render();
      });
    });

    this.shadowRoot.querySelector('[data-hw]')?.addEventListener('click', () => {
      this._hardwareView = this._hardwareView === 'dock' ? 'robot' : 'dock';
      this._render();
    });

    this.shadowRoot.querySelectorAll('[data-action]').forEach((el) => {
      el.addEventListener('click', () => {
        const action = el.getAttribute('data-action');
        const p = data.prefix;
        const mp = data.matterPrefix;
        if (action === 'start') {
          this._callService('vacuum', data.vacState === 'cleaning' ? 'pause' : 'start', {
            entity_id: `vacuum.${p}`,
          });
        } else if (action === 'stop') {
          this._callService('vacuum', 'stop', { entity_id: `vacuum.${p}` });
        } else if (action === 'dock') {
          this._callService('vacuum', 'return_to_base', { entity_id: `vacuum.${p}` });
        } else if (action === 'identify') {
          this._callService('button', 'press', { entity_id: `button.${mp}_identify` });
        } else if (action === 'docklight') {
          this._callService('switch', 'toggle', { entity_id: `switch.${p}_dock_light` });
        } else if (action === 'wash') {
          this._callService('button', 'press', { entity_id: `button.${p}_wash_mop` });
        } else if (action === 'dry') {
          this._callService('button', 'press', { entity_id: `button.${p}_dry_mop` });
        } else if (action === 'empty') {
          this._callService('button', 'press', { entity_id: `button.${p}_empty_dustbin` });
        }
      });
    });
  }
}

class NarwalFlow2CardEditor extends HTMLElement {
  set hass(hass) {
    this._hass = hass;
  }

  setConfig(config) {
    const resolved = Array.isArray(config) ? config[0] : config;
    this._config = { ...DEFAULT_CONFIG, ...(resolved || {}) };
    this._render();
  }

  _emit(key, value) {
    const next = { ...this._config, [key]: value };
    this._config = next;
    this.dispatchEvent(
      new CustomEvent('config-changed', {
        detail: { config: next },
        bubbles: true,
        composed: true,
      })
    );
  }

  _render() {
    if (!this._config) return;
    this.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:12px; padding:8px 0;">
        <label style="display:flex; flex-direction:column; gap:4px; font-size:12px;">
          <span>Card Title</span>
          <input id="nf2-name" type="text" value="${escapeHtml(this._config.name || '')}" style="padding:8px; border-radius:6px; border:1px solid var(--divider-color, #444); background:transparent; color:inherit;" />
        </label>
        <label style="display:flex; flex-direction:column; gap:4px; font-size:12px;">
          <span>NarwalIntegration Entity Prefix (without vacuum.)</span>
          <input id="nf2-prefix" type="text" value="${escapeHtml(this._config.entity_prefix || 'narwal_flow_2')}" style="padding:8px; border-radius:6px; border:1px solid var(--divider-color, #444); background:transparent; color:inherit;" />
        </label>
        <label style="display:flex; flex-direction:column; gap:4px; font-size:12px;">
          <span>Matter Entity Prefix (e.g. flow_2 or narwal_flow_2_matter)</span>
          <input id="nf2-matter" type="text" value="${escapeHtml(this._config.matter_entity_prefix || 'narwal_flow_2_matter')}" style="padding:8px; border-radius:6px; border:1px solid var(--divider-color, #444); background:transparent; color:inherit;" />
        </label>
        <label style="display:flex; flex-direction:column; gap:4px; font-size:12px;">
          <span>Ground Floor Plan Image Path</span>
          <input id="nf2-gnd" type="text" value="${escapeHtml(this._config.ground_floor_image || '/local/narwal-flow-2/gnd_floor.png')}" style="padding:8px; border-radius:6px; border:1px solid var(--divider-color, #444); background:transparent; color:inherit;" />
        </label>
        <label style="display:flex; flex-direction:column; gap:4px; font-size:12px;">
          <span>First Floor Plan Image Path</span>
          <input id="nf2-fst" type="text" value="${escapeHtml(this._config.first_floor_image || '/local/narwal-flow-2/first_floor.png')}" style="padding:8px; border-radius:6px; border:1px solid var(--divider-color, #444); background:transparent; color:inherit;" />
        </label>
      </div>
    `;
    this.querySelector('#nf2-name')?.addEventListener('change', (e) => this._emit('name', e.target.value));
    this.querySelector('#nf2-prefix')?.addEventListener('change', (e) => this._emit('entity_prefix', e.target.value));
    this.querySelector('#nf2-matter')?.addEventListener('change', (e) => this._emit('matter_entity_prefix', e.target.value));
    this.querySelector('#nf2-gnd')?.addEventListener('change', (e) => this._emit('ground_floor_image', e.target.value));
    this.querySelector('#nf2-fst')?.addEventListener('change', (e) => this._emit('first_floor_image', e.target.value));
  }
}

if (!customElements.get('narwal-flow-2-card')) {
  customElements.define('narwal-flow-2-card', NarwalFlow2Card);
}
if (!customElements.get('narwal-flow-2-card-editor')) {
  customElements.define('narwal-flow-2-card-editor', NarwalFlow2CardEditor);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card && card.type === 'narwal-flow-2-card')) {
  window.customCards.push({
    type: 'narwal-flow-2-card',
    name: 'Narwal Flow 2 Card',
    preview: true,
    description:
      'Split dashboard card showing Narwal Flow 2 dock and robot on the left with two-floor rooms and Matter/NarwalIntegration telemetry on the right.',
    documentationURL: 'https://github.com/sjmotew/NarwalIntegration',
  });
}
})();
