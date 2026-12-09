<p align="center">
  <img src="icons/narwal-flow-2-logo.svg" alt="Narwal Flow 2 Home Assistant Card" width="520" />
</p>

# Narwal Flow 2 — Home Assistant Dashboard & Custom Card

> **Work in Progress:** This dashboard and custom Lovelace card are under active development. Core entity bindings for Matter RVC and [`sjmotew/NarwalIntegration`](https://github.com/sjmotew/NarwalIntegration), stacked dock reservoir readouts, and two-floor previews work today, while advanced interactive features (`Drive` live camera teleop, room-level multi-floor hit-box calibration inside the standalone Lovelace card, and HACS release automation) are still being refined.

A warm Liquid Glass Home Assistant Lovelace card and live telemetry dashboard designed for the **Narwal Flow 2** robot vacuum. It showcases real-time entities from **both** your **Matter RVC** connection and the local [`sjmotew/NarwalIntegration`](https://github.com/sjmotew/NarwalIntegration) custom integration in a single unified view.

<p align="center">
  <img src="icons/dashboard-preview.png" alt="Narwal Flow 2 Home Assistant Dashboard — Stacked Dock Sensors, Two-Floor 3D Map & Control Dock" width="100%" />
</p>

## Dashboard Views

<table>
  <tr>
    <td align="center" width="50%">
      <img src="icons/dashboard-sensors-preview.png" alt="Matter RVC & sjmotew/NarwalIntegration Sensor Inspector" width="100%" /><br />
      <sub><b>Matter RVC &amp; NarwalIntegration Telemetry (40 Entities)</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="icons/dashboard-care-preview.png" alt="Consumables Life Rings, Station Status & Maintenance Care View" width="100%" /><br />
      <sub><b>Consumables Rings, Station Tanks &amp; Lowest-First Care</b></sub>
    </td>
  </tr>
</table>

---

## Features

- **Stacked Narwal Flow 2 Dock Telemetry & Switches**: View live Clean Water, Dirty Water, Detergent, Dust Bag, and Matter status stacked directly over the Flow 2 Dock front panel, with Wash mops, Dry, Empty bin, Dock light, and Disinfect switches.
- **Two-Floor 3D Floorplan Map & Room Queue**: Switch seamlessly between **Ground Floor** and **First Floor** 3D renders, tap rooms to trigger the floating `Clean` action bar, monitor green completion dots, and track live robot position and trails.
- **Drive, Shortcuts & Care Panels**: Manual remote teleop (`TwinAI Dodge 1080P` on-demand live view, circular D-Pad dial, `Slow`/`Normal` speed, floorplan radar), 1-tap & custom saved cleaning shortcuts, and circular consumable life rings.
- **Matter vs. `NarwalIntegration` Sensor Inspector**: Filter and search **40 entities** grouped by protocol:
  - **Matter RVC (`0x0074`)**: `OperationalState`, `RvcRunMode`, `RvcCleanMode`, `ServiceArea`, `PowerSource`, `OperationalError`, and `GeneralDiagnostics`.
  - **`sjmotew/NarwalIntegration` (Local WebSocket `:9002`)**: Live map camera stream, clean/dirty water tanks, detergent, dust bag, current room, task progress %, cleaning duration/area, consumable wear tracking, work mode & moisture selectors, and dock action buttons/switches.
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

### Step 3: Images Included Automatically (+ Optional Custom Overrides)

**All four default images** (**Flow 2 Dock**, **Flow 2 Robot**, **Ground Floor**, and **First Floor**) are **bundled directly inside `narwal-flow-2-card.js`**, so installing via **HACS** or copying `narwal-flow-2-card.js` requires **zero manual image uploads**.

If you want to replace the floorplans with custom renders of your own home:

1. Create a folder at **`/config/www/narwal-flow-2/`** in Home Assistant (create `/config/www/` first if needed, then restart Home Assistant once so `/local/` becomes active):
   ```text
   /config/www/narwal-flow-2/
   ├── gnd_floor.png       (optional custom Ground Floor render)
   ├── first_floor.png     (optional custom First Floor render)
   ├── dock_station.png    (optional custom Dock PNG)
   └── robot_unit.jpg      (optional custom Robot photo)
   ```
2. Add `ground_floor_image: /local/narwal-flow-2/gnd_floor.png` and `first_floor_image: /local/narwal-flow-2/first_floor.png` to your card YAML. If any `/local/` image is missing or fails to load, the card falls back automatically to the built-in bundled assets (or live `camera.<entity_prefix>_map` when available).

---

## Card Configuration (YAML)

Add the card via the UI **Add Card → Narwal Flow 2 Card**, or paste this YAML into **Add Card → Manual** (without a leading `- `; only use `- type:` inside a dashboard's `cards:` list):

```yaml
type: custom:narwal-flow-2-card
name: Narwal Flow 2
entity_prefix: narwal_flow_2
matter_entity_prefix: flow_2
default_tab: map
default_floor: ground
dnd_schedule: "22:00–08:00"
show_camera_map: true
```

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | `Narwal Flow 2` | Display title shown in the card header. |
| `entity_prefix` | `string` | `narwal_flow_2` | Entity prefix created by `sjmotew/NarwalIntegration` (leading `vacuum.` is stripped automatically). |
| `matter_entity_prefix` | `string` | `narwal_flow_2_matter` | Entity prefix created by Matter RVC (e.g. `flow_2` or `vacuum.flow_2`). |
| `default_tab` | `string` | `map` | Initial tab (`map` or `sensors`). |
| `default_floor` | `string` | `ground` | Initial floor plan shown (`ground` or `first`). |
| `ground_floor_image` | `string` | Built-in bundled WebP | Optional custom `/local/` URL for the Ground Floor render. |
| `first_floor_image` | `string` | Built-in bundled WebP | Optional custom `/local/` URL for the First Floor render. |
| `dock_image` | `string` | Built-in bundled WebP | Optional custom `/local/` URL for the Flow 2 Dock image. |
| `robot_image` | `string` | Built-in bundled WebP | Optional custom `/local/` URL for the standalone Flow 2 Robot image. |
| `dnd_schedule` | `string` | `22:00–08:00` | Quiet hours label displayed in the card header. |
| `show_camera_map` | `boolean` | `true` | Renders floorplan renders / `camera.<entity_prefix>_map` inside the Map tab. |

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
| `icons/dashboard-preview.png` | Full desktop dashboard showcase screenshot for README |
| `icons/dashboard-sensors-preview.png` & `icons/dashboard-care-preview.png` | Sensors telemetry & Care maintenance tab example screenshots |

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
