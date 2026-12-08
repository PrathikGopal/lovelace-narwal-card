import React from 'react';
import { RotateCcw } from 'lucide-react';
import { ConsumablesState, NarwalRobotState } from '../lib/narwalEngine';

interface CareMaintenanceViewProps {
  state: NarwalRobotState;
  onResetConsumable: (key: keyof ConsumablesState) => void;
  onRefillTank: (tank: 'clean' | 'dirty' | 'detergent' | 'dustbag') => void;
}

export const CareMaintenanceView: React.FC<CareMaintenanceViewProps> = ({
  state,
  onResetConsumable,
  onRefillTank,
}) => {
  const consumableItems: Array<{
    key: keyof ConsumablesState;
    label: string;
    entityId: string;
    pct: number;
    maxHours: number;
  }> = [
    {
      key: 'rollerMopPct',
      label: 'FlowWash Track Roller Mop',
      entityId: 'sensor.narwal_flow_2_roller_mop_life',
      pct: state.consumables.rollerMopPct,
      maxHours: 120,
    },
    {
      key: 'sideBrushPct',
      label: 'Dual Side Brushes',
      entityId: 'sensor.narwal_flow_2_side_brush_life',
      pct: state.consumables.sideBrushPct,
      maxHours: 180,
    },
    {
      key: 'mainBrushPct',
      label: 'Zero-Tangle Main Brush',
      entityId: 'sensor.narwal_flow_2_main_brush_life',
      pct: state.consumables.mainBrushPct,
      maxHours: 300,
    },
    {
      key: 'hepaFilterPct',
      label: 'Dustbin HEPA Filter',
      entityId: 'sensor.narwal_flow_2_hepa_filter_life',
      pct: state.consumables.hepaFilterPct,
      maxHours: 150,
    },
    {
      key: 'dockSpongePct',
      label: 'Base Station Wiper Sponge',
      entityId: 'sensor.narwal_flow_2_dock_sponge_life',
      pct: state.consumables.dockSpongePct,
      maxHours: 180,
    },
  ];

  return (
    <div className="flex flex-col justify-between h-full min-h-[290px] gap-3">
      <div className="flex items-center justify-between text-xs text-stone-300 pb-2 border-b border-white/10">
        <span>Consumables &amp; Dock Care</span>
        <span className="font-mono text-[11px] text-stone-400">
          sjmotew/NarwalIntegration
        </span>
      </div>

      <div className="flex-1 overflow-y-auto ha-scroll space-y-3 pr-1 max-h-[230px]">
        {consumableItems.map((item) => {
          const hoursLeft = Math.round((item.pct / 100) * item.maxHours);
          const barColor =
            item.pct <= 15
              ? 'bg-red-400'
              : item.pct <= 35
                ? 'bg-amber-400'
                : 'bg-emerald-400';

          return (
            <div key={item.key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="font-medium text-white truncate">{item.label}</div>
                  <code className="font-mono text-[10.5px] text-stone-400">
                    {item.entityId}
                  </code>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="font-mono text-xs tabular-nums text-stone-200">
                    {item.pct}% · {hoursLeft}h
                  </span>
                  <button
                    type="button"
                    onClick={() => onResetConsumable(item.key)}
                    aria-label={`Reset ${item.label}`}
                    title="Reset consumable counter to 100%"
                    className="p-1.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.15] border border-white/10 text-stone-300 hover:text-white transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${item.pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Tank Service Row */}
      <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-stone-400">Station service:</span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onRefillTank('clean')}
            className="px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] border border-white/10 text-stone-100 cursor-pointer"
          >
            Refill Clean ({state.tanks.cleanWaterPct}%)
          </button>
          <button
            type="button"
            onClick={() => onRefillTank('dirty')}
            className="px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] border border-white/10 text-stone-100 cursor-pointer"
          >
            Empty Dirty ({state.tanks.dirtyWaterPct}%)
          </button>
          <button
            type="button"
            onClick={() => onRefillTank('dustbag')}
            className="px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] border border-white/10 text-stone-100 cursor-pointer"
          >
            New Bag ({state.tanks.dustBagUsedPct}%)
          </button>
        </div>
      </div>
    </div>
  );
};
