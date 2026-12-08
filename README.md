<p align="center">
  <img src="icons/narwal-flow-2-logo.svg" alt="Narwal Flow 2 Home Assistant Card" width="520" />
</p>

# Narwal Flow 2 — Home Assistant Dashboard & Custom Card

A sleek, translucent Home Assistant Lovelace card and live telemetry dashboard designed for the **Narwal Flow 2** robot vacuum. It showcases real-time entities from **both** your **Matter RVC** connection and the local [`sjmotew/NarwalIntegration`](https://github.com/sjmotew/NarwalIntegration) custom integration in a single unified view.

---

## Features

- **Architectural Slate Two-Floor Spatial Map**: Switch seamlessly between **Ground Floor** and **First Floor** 3D renders, tap any of 12 rooms (`#101–#106`, `#201–#206`) to queue Matter `ServiceArea` or `vacuum.clean_area` runs, and track live robot position and cleaning trails.
- **Station Tank Gauges & FlowWash Cycles**: Monitor Clean Water, Dirty Water, Auto-Detergent, and Dust Bag capacity alongside FlowWash hot-wash, 45°C warm-air drying, and dustbin auto-emptying controls.
- **Matter vs. `NarwalIntegration` Sensor Inspector**: Filter and search 32 entities grouped by protocol:
  - **Matter RVC (`0x0074`)**: `OperationalState`, `RvcRunMode`, `RvcCleanMode`, `ServiceArea`, `PowerSource`, and `OperationalError`.
  - **`sjmotew/NarwalIntegration` (Local WebSocket `:9002`)**: Live map camera stream, clean/dirty water tanks, detergent, dust bag, current room, task progress %, cleaning duration/area, consumable wear tracking, work mode selectors, and dock action buttons.
- **Visual Card Editor**: Registered on `window.customCards` so `custom:narwal-flow-2-card` appears in Home Assistant's **Add Card** picker.

---

## Prerequisites

1. **Matter Connection (Optional / Recommended for Ecosystem Bridging)**  
   Pair your Narwal Flow 2 with Home Assistant's native **Matter** integration to expose standard Matter RVC clusters (`vacuum.narwal_flow_2_matter` and related diagnostic sensors).
2. **`sjmotew/NarwalIntegration` (Local WebSocket Port 9002)**  
   Install [`https://github.com/sjmotew/NarwalIntegration`](https://github.com/sjmotew/NarwalIntegration) via **HACS → Integrations → Custom Repositories**, restart Home Assistant, and add your Narwal Flow 2 using its local IP address.

---

## Home Assistant Installation

### Option 1: HACS (Custom Repository)

1. Open **HACS → Frontend** in Home Assistant.
2. Open the three-dot menu in the top-right corner and select **Custom repositories**.
3. Add this repository URL with category **Dashboard** (or **Lovelace**).
4. Click **Download**, then reload your browser cache.

### Option 2: Manual Installation (`/config/www/`)

1. Copy [`narwal-flow-2-card.js`](narwal-flow-2-card.js) into your Home Assistant `/config/www/` directory:
   ```text
   /config/www/narwal-flow-2-card.js
   ```
2. In Home Assistant, go to **Settings → Dashboards → Resources** (three-dot menu).
3. Add a new resource:
   - **URL**: `/local/narwal-flow-2-card.js`
   - **Resource Type**: `JavaScript Module`

---

## Card Configuration (YAML)

Add the card via the UI **Add Card → Narwal Flow 2 Card**, or paste the YAML directly from [`examples/lovelace-dashboard.yaml`](examples/lovelace-dashboard.yaml):

```yaml
type: custom:narwal-flow-2-card
name: Narwal Flow 2
entity_prefix: narwal_flow_2
matter_entity_prefix: narwal_flow_2_matter
default_tab: map
default_floor: ground
ground_floor_image: /local/narwal-flow-2/gnd_floor.png
first_floor_image: /local/narwal-flow-2/first_floor.png
dnd_schedule: "22:00–08:00"
show_camera_map: true
```

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | `Narwal Flow 2` | Display title shown in the card header. |
| `entity_prefix` | `string` | `narwal_flow_2` | Entity prefix created by `sjmotew/NarwalIntegration`. |
| `matter_entity_prefix` | `string` | `narwal_flow_2_matter` | Entity prefix created by the Matter RVC integration. |
| `default_tab` | `string` | `map` | Initial tab (`map`, `sensors`, or `station`). |
| `default_floor` | `string` | `ground` | Initial floor plan shown (`ground` or `first`). |
| `ground_floor_image` | `string` | `/local/narwal-flow-2/gnd_floor.png` | Hosted image URL for the Ground Floor render. |
| `first_floor_image` | `string` | `/local/narwal-flow-2/first_floor.png` | Hosted image URL for the First Floor render. |
| `dnd_schedule` | `string` | `22:00–08:00` | Quiet hours label displayed in the card header. |
| `show_camera_map` | `boolean` | `true` | Renders floorplan renders / `camera.<entity_prefix>_map` inside the Floors tab. |

---

## Entity Mapping Reference

### Matter RVC Clusters
- `vacuum.<matter_prefix>` — Primary Matter RVC entity (`0x0074`)
- `sensor.<matter_prefix>_operational_state` — `OperationalState` (`0x0061`)
- `sensor.<matter_prefix>_run_mode` — `RvcRunMode` (`0x0054`)
- `sensor.<matter_prefix>_clean_mode` — `RvcCleanMode` (`0x0055`)
- `sensor.<matter_prefix>_service_area` — `ServiceArea` (`0x0150`)
- `sensor.<matter_prefix>_battery` — `PowerSource.BatPercentRemaining` (`0x002F`)
- `binary_sensor.<matter_prefix>_charging` — `PowerSource.BatChargeState`
- `sensor.<matter_prefix>_operational_error` — `OperationalState.OperationalError`

### `sjmotew/NarwalIntegration` (Local WebSocket `:9002`)
- `vacuum.<prefix>` & `camera.<prefix>_map`
- `sensor.<prefix>_current_room`, `sensor.<prefix>_task_progress`, `sensor.<prefix>_cleaning_time`, `sensor.<prefix>_cleaned_area`, `sensor.<prefix>_last_clean_result`
- `sensor.<prefix>_base_station_status`, `sensor.<prefix>_clean_water_level`, `sensor.<prefix>_dirty_water_level`, `sensor.<prefix>_detergent_level`, `sensor.<prefix>_dust_bag_level`
- `sensor.<prefix>_roller_mop_life`, `sensor.<prefix>_side_brush_life`, `sensor.<prefix>_main_brush_life`, `sensor.<prefix>_hepa_filter_life`
- `binary_sensor.<prefix>_docked`, `binary_sensor.<prefix>_maintenance_required`
- `select.<prefix>_work_mode`, `select.<prefix>_suction_level`, `select.<prefix>_mop_humidity`
- `button.<prefix>_wash_mops`, `button.<prefix>_dry_mops`, `button.<prefix>_empty_dustbin`

---

## Repository Assets & Icons

| File | Purpose |
| --- | --- |
| `hacs.json` | HACS Frontend repository manifest |
| `info.md` | HACS store summary description |
| `narwal-flow-2-card.js` | Standalone Lovelace custom element + UI editor |
| `examples/lovelace-dashboard.yaml` | Ready-to-use dashboard YAML configuration |
| `icons/icon.png` & `icons/icon@2x.png` | 256×256 and 512×512 PNG icons for Home Assistant / HACS |
| `icons/narwal-flow-2-icon.svg` & `icons/narwal-flow-2-logo.svg` | Scalable vector brand icon and documentation logo |

---

## Local Interactive Dashboard Development

To run the interactive React telemetry dashboard and live HA REST connector locally:

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
