/**
 * Narwal Flow 2 — Home Assistant Lovelace Custom Card
 * Combines Matter RVC clusters with sjmotew/NarwalIntegration local WebSocket entities.
 * Repository: https://github.com/sjmotew/NarwalIntegration (paired integration)
 */

const DEFAULT_CONFIG = {
  name: 'Narwal Flow 2',
  entity_prefix: 'narwal_flow_2',
  matter_entity_prefix: 'narwal_flow_2_matter',
  default_tab: 'sensors',
  dnd_schedule: '22:00–08:00',
  show_camera_map: true,
};

class NarwalFlow2Card extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = { ...DEFAULT_CONFIG };
    this._hass = null;
    this._activeTab = 'sensors';
    this._sourceFilter = 'all';
    this._renderedOnce = false;
  }

  static getConfigElement() {
    return document.createElement('narwal-flow-2-card-editor');
  }

  static getStubConfig() {
    return { ...DEFAULT_CONFIG };
  }

  setConfig(config) {
    if (!config) {
      throw new Error('Invalid configuration for Narwal Flow 2 Card.');
    }
    this._config = {
      ...DEFAULT_CONFIG,
      ...config,
    };
    if (['sensors', 'map', 'care'].includes(this._config.default_tab)) {
      this._activeTab = this._config.default_tab;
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

  _entityState(entityId, fallback = 'unavailable') {
    if (!this._hass || !this._hass.states) return fallback;
    const obj = this._hass.states[entityId];
    return obj ? obj.state : fallback;
  }

  _entityAttr(entityId, attr, fallback = null) {
    if (!this._hass || !this._hass.states) return fallback;
    const obj = this._hass.states[entityId];
    if (!obj || !obj.attributes) return fallback;
    return obj.attributes[attr] !== undefined ? obj.attributes[attr] : fallback;
  }

  _callService(domain, service, serviceData) {
    if (!this._hass) return;
    this._hass.callService(domain, service, serviceData);
  }

  _collectTelemetry() {
    const p = this._config.entity_prefix || 'narwal_flow_2';
    const mp = this._config.matter_entity_prefix || `${p}_matter`;

    const vacState = this._entityState(`vacuum.${p}`, this._entityState(`vacuum.${mp}`, 'docked'));
    const battery = this._entityState(
      `sensor.${p}_battery`,
      this._entityState(`sensor.${mp}_battery`, String(this._entityAttr(`vacuum.${p}`, 'battery_level', '100')))
    );
    const cleanWater = this._entityState(`sensor.${p}_clean_water_level`, '84');
    const dirtyWater = this._entityState(`sensor.${p}_dirty_water_level`, '18');
    const detergent = this._entityState(`sensor.${p}_detergent_level`, '76');
    const dustBag = this._entityState(`sensor.${p}_dust_bag_level`, '24');
    const currentRoom = this._entityState(`sensor.${p}_current_room`, 'Base Station');
    const taskProgress = this._entityState(`sensor.${p}_task_progress`, '0');
    const cleanTime = this._entityState(`sensor.${p}_cleaning_time`, '20');
    const cleanArea = this._entityState(`sensor.${p}_cleaned_area`, '13');
    const dockStatus = this._entityState(`sensor.${p}_base_station_status`, 'Standby');
    const workMode = this._entityState(`select.${p}_work_mode`, 'Sweep and mop');
    const suction = this._entityState(
      `select.${p}_suction_level`,
      String(this._entityAttr(`vacuum.${p}`, 'fan_speed', 'Standard'))
    );
    const dockedBin = this._entityState(`binary_sensor.${p}_docked`, vacState === 'docked' ? 'on' : 'off');
    const maintBin = this._entityState(`binary_sensor.${p}_maintenance_required`, 'off');

    const matterOpState = this._entityState(`sensor.${mp}_operational_state`, vacState === 'cleaning' ? 'Running' : 'Docked');
    const matterRunMode = this._entityState(`sensor.${mp}_run_mode`, vacState === 'cleaning' ? 'Cleaning' : 'Idle');
    const matterCleanMode = this._entityState(`sensor.${mp}_clean_mode`, `${workMode} (${suction})`);
    const matterServiceArea = this._entityState(`sensor.${mp}_service_area`, 'All Areas');
    const matterError = this._entityState(`sensor.${mp}_operational_error`, 'NoError');
    const matterCharging = this._entityState(`binary_sensor.${mp}_charging`, 'At Full Charge');

    const entities = [
      { id: `vacuum.${mp}`, label: 'Matter RVC Entity', val: this._entityState(`vacuum.${mp}`, vacState), src: 'matter', meta: 'RVC Device (0x0074)' },
      { id: `sensor.${mp}_operational_state`, label: 'Operational State', val: matterOpState, src: 'matter', meta: 'OperationalState (0x0061)' },
      { id: `sensor.${mp}_run_mode`, label: 'RVC Run Mode', val: matterRunMode, src: 'matter', meta: 'RvcRunMode (0x0054)' },
      { id: `sensor.${mp}_clean_mode`, label: 'RVC Clean Mode', val: matterCleanMode, src: 'matter', meta: 'RvcCleanMode (0x0055)' },
      { id: `sensor.${mp}_service_area`, label: 'Service Area', val: matterServiceArea, src: 'matter', meta: 'ServiceArea (0x0150)' },
      { id: `sensor.${mp}_battery`, label: 'Power Source Battery', val: `${battery}%`, src: 'matter', meta: 'PowerSource (0x002F)' },
      { id: `binary_sensor.${mp}_charging`, label: 'Charge State', val: matterCharging, src: 'matter', meta: 'BatChargeState' },
      { id: `sensor.${mp}_operational_error`, label: 'Operational Error', val: matterError, src: 'matter', meta: 'OperationalError' },

      { id: `vacuum.${p}`, label: 'Narwal Vacuum', val: vacState, src: 'narwal', meta: 'Local WS :9002' },
      { id: `sensor.${p}_current_room`, label: 'Current Room', val: currentRoom, src: 'narwal', meta: 'Segment ID' },
      { id: `sensor.${p}_task_progress`, label: 'Task Progress', val: `${taskProgress}%`, src: 'narwal', meta: 'Mission Telemetry' },
      { id: `sensor.${p}_cleaning_time`, label: 'Cleaning Duration', val: `${cleanTime} min`, src: 'narwal', meta: 'Timer' },
      { id: `sensor.${p}_cleaned_area`, label: 'Cleaned Area', val: `${cleanArea} m²`, src: 'narwal', meta: 'Coverage' },
      { id: `sensor.${p}_base_station_status`, label: 'Base Station Status', val: dockStatus, src: 'narwal', meta: 'Dock State' },
      { id: `sensor.${p}_clean_water_level`, label: 'Clean Water Tank', val: `${cleanWater}%`, src: 'narwal', meta: 'Dock Tank' },
      { id: `sensor.${p}_dirty_water_level`, label: 'Dirty Water Tank', val: `${dirtyWater}%`, src: 'narwal', meta: 'Dock Tank' },
      { id: `sensor.${p}_detergent_level`, label: 'Detergent Cartridge', val: `${detergent}%`, src: 'narwal', meta: 'Dispenser' },
      { id: `sensor.${p}_dust_bag_level`, label: 'Dust Bag Usage', val: `${dustBag}%`, src: 'narwal', meta: 'Dock Bag' },
      { id: `binary_sensor.${p}_docked`, label: 'Robot Docked', val: dockedBin, src: 'narwal', meta: 'Binary Sensor' },
      { id: `binary_sensor.${p}_maintenance_required`, label: 'Maintenance Required', val: maintBin, src: 'narwal', meta: 'Alert Sensor' },
      { id: `select.${p}_work_mode`, label: 'Work Mode', val: workMode, src: 'narwal', meta: 'Select' },
      { id: `select.${p}_suction_level`, label: 'Suction Level', val: suction, src: 'narwal', meta: 'Select' },
      { id: `camera.${p}_map`, label: 'Live Map Camera', val: this._entityState(`camera.${p}_map`, 'idle'), src: 'narwal', meta: 'Map Stream' },
    ];

    return {
      prefix: p,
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
      entities,
    };
  }

  _render() {
    if (!this.shadowRoot) return;
    const data = this._collectTelemetry();
    const title = this._config.name || 'Narwal Flow 2';
    const filtered = data.entities.filter((e) =>
      this._sourceFilter === 'all' ? true : e.src === this._sourceFilter
    );

    const statusTitle =
      data.vacState.charAt(0).toUpperCase() + data.vacState.slice(1).replace(/_/g, ' ');

    const mapEntity = `camera.${data.prefix}_map`;
    const mapPicture = this._entityAttr(mapEntity, 'entity_picture', null);

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: var(--ha-card-font-family, "Plus Jakarta Sans", "DM Sans", system-ui, sans-serif);
        }
        .card {
          background: radial-gradient(circle at 18% 15%, rgba(110, 84, 58, 0.35), rgba(22, 18, 15, 0.96) 65%);
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 26px;
          padding: 20px;
          color: #f5f5f4;
          box-shadow: 0 20px 44px rgba(0, 0, 0, 0.45);
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 16px;
        }
        .kicker {
          font-size: 11px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: rgba(245, 245, 244, 0.65);
          font-weight: 600;
        }
        .status-row {
          display: flex;
          align-items: baseline;
          gap: 10px;
          margin-top: 2px;
        }
        .status-title {
          font-size: 30px;
          font-weight: 700;
          color: #ffffff;
          line-height: 1.1;
        }
        .battery {
          font-size: 26px;
          font-weight: 300;
          color: #e7e5e4;
          font-variant-numeric: tabular-nums;
        }
        .subtitle {
          font-size: 12px;
          color: #d6d3d1;
          margin-top: 4px;
        }
        .dnd-chip {
          font-family: ui-monospace, monospace;
          font-size: 11px;
          padding: 5px 10px;
          border-radius: 999px;
          background: rgba(0, 0, 0, 0.35);
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #e7e5e4;
          white-space: nowrap;
        }
        .tanks {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 8px;
          margin-bottom: 12px;
        }
        .tank {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 14px;
          padding: 10px;
        }
        .tank-val {
          font-size: 16px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          color: #ffffff;
        }
        .tank-lbl {
          font-size: 10px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #a8a29e;
          margin-top: 2px;
        }
        .station-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 14px;
        }
        .btn {
          border: 1px solid rgba(255, 255, 255, 0.15);
          background: rgba(255, 255, 255, 0.08);
          color: #f5f5f4;
          border-radius: 999px;
          padding: 7px 14px;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
        }
        .btn:hover { background: rgba(255, 255, 255, 0.15); }
        .btn-primary {
          background: linear-gradient(90deg, #0ea5e9, #2563eb);
          border-color: transparent;
          color: #ffffff;
          font-weight: 600;
        }
        .panel {
          background: rgba(0, 0, 0, 0.32);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 18px;
          padding: 12px;
        }
        .tabs {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          margin-bottom: 10px;
          flex-wrap: wrap;
        }
        .seg {
          display: inline-flex;
          background: rgba(0, 0, 0, 0.35);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 999px;
          padding: 3px;
          gap: 2px;
        }
        .seg button {
          background: transparent;
          border: none;
          color: #a8a29e;
          font-size: 11px;
          font-weight: 600;
          padding: 5px 11px;
          border-radius: 999px;
          cursor: pointer;
        }
        .seg button.active {
          background: rgba(255, 255, 255, 0.18);
          color: #ffffff;
        }
        .sensor-list {
          max-height: 270px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .sensor-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding: 7px 6px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        }
        .sensor-name {
          font-size: 12px;
          font-weight: 600;
          color: #ffffff;
        }
        .sensor-id {
          font-family: ui-monospace, monospace;
          font-size: 10.5px;
          color: #a8a29e;
        }
        .sensor-val {
          font-family: ui-monospace, monospace;
          font-size: 12px;
          font-weight: 600;
          color: #38bdf8;
          text-align: right;
          font-variant-numeric: tabular-nums;
        }
        .controls {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          margin-top: 14px;
        }
        .map-img {
          width: 100%;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        @media (max-width: 520px) {
          .tanks { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
      </style>

      <ha-card>
        <div class="card">
          <div class="header">
            <div>
              <div class="kicker">${title}</div>
              <div class="status-row">
                <span class="status-title">${statusTitle}</span>
                <span class="battery">${data.battery}%</span>
              </div>
              <div class="subtitle">${data.workMode} · ${data.suction} · ${data.currentRoom}</div>
            </div>
            <div class="dnd-chip">${this._config.dnd_schedule}</div>
          </div>

          <div class="tanks">
            <div class="tank">
              <div class="tank-val">${data.dirtyWater}%</div>
              <div class="tank-lbl">Dirty Water</div>
            </div>
            <div class="tank">
              <div class="tank-val">${data.cleanWater}%</div>
              <div class="tank-lbl">Clean Water</div>
            </div>
            <div class="tank">
              <div class="tank-val">${data.detergent}%</div>
              <div class="tank-lbl">Detergent</div>
            </div>
            <div class="tank">
              <div class="tank-val">${data.dustBag}%</div>
              <div class="tank-lbl">Dust Bag</div>
            </div>
          </div>

          <div class="station-actions">
            <button class="btn" data-action="wash">Wash mops</button>
            <button class="btn" data-action="dry">Dry mops</button>
            <button class="btn" data-action="empty">Empty bin</button>
          </div>

          <div class="panel">
            <div class="tabs">
              <div class="seg">
                <button class="${this._activeTab === 'sensors' ? 'active' : ''}" data-tab="sensors">Sensors (${data.entities.length})</button>
                <button class="${this._activeTab === 'map' ? 'active' : ''}" data-tab="map">Map</button>
              </div>
              ${
                this._activeTab === 'sensors'
                  ? `<div class="seg">
                      <button class="${this._sourceFilter === 'all' ? 'active' : ''}" data-filter="all">All</button>
                      <button class="${this._sourceFilter === 'matter' ? 'active' : ''}" data-filter="matter">Matter</button>
                      <button class="${this._sourceFilter === 'narwal' ? 'active' : ''}" data-filter="narwal">NarwalIntegration</button>
                    </div>`
                  : ''
              }
            </div>

            ${
              this._activeTab === 'sensors'
                ? `<div class="sensor-list">
                    ${filtered
                      .map(
                        (s) => `
                        <div class="sensor-row">
                          <div>
                            <div class="sensor-name">${s.label} · <span style="color:${s.src === 'matter' ? '#7dd3fc' : '#6ee7b7'}">${s.src === 'matter' ? 'Matter' : 'NarwalWS'}</span></div>
                            <div class="sensor-id">${s.id} · ${s.meta}</div>
                          </div>
                          <div class="sensor-val">${s.val}</div>
                        </div>
                      `
                      )
                      .join('')}
                  </div>`
                : mapPicture
                  ? `<img class="map-img" src="${mapPicture}" alt="Narwal Flow 2 Live Map" />`
                  : `<div style="padding: 20px; text-align:center; font-size:12px; color:#a8a29e;">Last clean: ${data.cleanArea} m² · ${data.cleanTime} min (${mapEntity})</div>`
            }
          </div>

          <div class="controls">
            <button class="btn btn-primary" data-action="start">${data.vacState === 'cleaning' ? 'Pause' : 'Start'}</button>
            <button class="btn" data-action="stop">Stop</button>
            <button class="btn" data-action="dock">Return to dock</button>
            <button class="btn" data-action="locate">Locate</button>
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

    this.shadowRoot.querySelectorAll('[data-filter]').forEach((el) => {
      el.addEventListener('click', () => {
        this._sourceFilter = el.getAttribute('data-filter');
        this._render();
      });
    });

    this.shadowRoot.querySelectorAll('[data-action]').forEach((el) => {
      el.addEventListener('click', () => {
        const action = el.getAttribute('data-action');
        const p = data.prefix;
        if (action === 'start') {
          this._callService('vacuum', data.vacState === 'cleaning' ? 'pause' : 'start', {
            entity_id: `vacuum.${p}`,
          });
        } else if (action === 'stop') {
          this._callService('vacuum', 'stop', { entity_id: `vacuum.${p}` });
        } else if (action === 'dock') {
          this._callService('vacuum', 'return_to_base', { entity_id: `vacuum.${p}` });
        } else if (action === 'locate') {
          this._callService('vacuum', 'locate', { entity_id: `vacuum.${p}` });
        } else if (action === 'wash') {
          this._callService('button', 'press', { entity_id: `button.${p}_wash_mops` });
        } else if (action === 'dry') {
          this._callService('button', 'press', { entity_id: `button.${p}_dry_mops` });
        } else if (action === 'empty') {
          this._callService('button', 'press', { entity_id: `button.${p}_empty_dustbin` });
        }
      });
    });
  }
}

class NarwalFlow2CardEditor extends HTMLElement {
  setConfig(config) {
    this._config = { ...DEFAULT_CONFIG, ...config };
    this._render();
  }

  _emit(key, value) {
    const next = { ...this._config, [key]: value };
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: next } }));
  }

  _render() {
    if (!this._config) return;
    this.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:12px; padding:8px 0;">
        <label style="display:flex; flex-direction:column; gap:4px; font-size:12px;">
          <span>Card Title</span>
          <input id="nf2-name" type="text" value="${this._config.name || ''}" style="padding:8px; border-radius:6px; border:1px solid #444;" />
        </label>
        <label style="display:flex; flex-direction:column; gap:4px; font-size:12px;">
          <span>NarwalIntegration Entity Prefix</span>
          <input id="nf2-prefix" type="text" value="${this._config.entity_prefix || 'narwal_flow_2'}" style="padding:8px; border-radius:6px; border:1px solid #444;" />
        </label>
        <label style="display:flex; flex-direction:column; gap:4px; font-size:12px;">
          <span>Matter Entity Prefix</span>
          <input id="nf2-matter" type="text" value="${this._config.matter_entity_prefix || 'narwal_flow_2_matter'}" style="padding:8px; border-radius:6px; border:1px solid #444;" />
        </label>
      </div>
    `;
    this.querySelector('#nf2-name')?.addEventListener('change', (e) => this._emit('name', e.target.value));
    this.querySelector('#nf2-prefix')?.addEventListener('change', (e) => this._emit('entity_prefix', e.target.value));
    this.querySelector('#nf2-matter')?.addEventListener('change', (e) => this._emit('matter_entity_prefix', e.target.value));
  }
}

customElements.define('narwal-flow-2-card', NarwalFlow2Card);
customElements.define('narwal-flow-2-card-editor', NarwalFlow2CardEditor);

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'narwal-flow-2-card',
  name: 'Narwal Flow 2 Card',
  preview: true,
  description:
    'Displays real-time Matter RVC and sjmotew/NarwalIntegration sensors, dock tank levels, and floorplan controls for Narwal Flow 2.',
  documentationURL: 'https://github.com/sjmotew/NarwalIntegration',
});
