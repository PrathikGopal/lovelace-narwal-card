# Narwal Flow 2 Card

A translucent Home Assistant Lovelace dashboard card built for the **Narwal Flow 2** robot vacuum, combining **Matter RVC** cluster telemetry with deep local sensors, dock tank monitoring, and live mapping from [`sjmotew/NarwalIntegration`](https://github.com/sjmotew/NarwalIntegration).

## Highlights

- **Base Station Tank Overlays**: Live readouts for Clean Water, Dirty Water, Auto-Detergent, and Dust Bag capacity.
- **Station Controls**: One-tap triggers for `Wash mops`, `Dry mops`, and `Empty dustbin`.
- **Matter + Local WS Inspector**: Real-time entity table distinguishing standard Matter RVC clusters (`OperationalState`, `RvcRunMode`, `RvcCleanMode`, `ServiceArea`, `PowerSource`) from local WebSocket `:9002` entities.
- **Visual Card Editor**: Configurable directly from the Home Assistant UI Card Picker (`custom:narwal-flow-2-card`).
