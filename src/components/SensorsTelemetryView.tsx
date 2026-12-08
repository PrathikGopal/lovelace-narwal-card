import React, { useMemo, useState } from 'react';
import { Search, Radio, Cpu } from 'lucide-react';
import {
  IntegrationSource,
  NarwalRobotState,
  deriveAllSensors,
  filterSensors,
} from '../lib/narwalEngine';

interface SensorsTelemetryViewProps {
  state: NarwalRobotState;
  haConnected: boolean;
}

export const SensorsTelemetryView: React.FC<SensorsTelemetryViewProps> = ({
  state,
  haConnected,
}) => {
  const [sourceFilter, setSourceFilter] = useState<'all' | IntegrationSource>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const allSensors = useMemo(() => deriveAllSensors(state), [state]);
  const matterCount = useMemo(
    () => allSensors.filter((s) => s.source === 'matter').length,
    [allSensors]
  );
  const narwalCount = useMemo(
    () => allSensors.filter((s) => s.source === 'narwal_integration').length,
    [allSensors]
  );

  const visibleSensors = useMemo(
    () => filterSensors(allSensors, sourceFilter, searchQuery),
    [allSensors, sourceFilter, searchQuery]
  );

  const severityBadgeClass = (severity: 'nominal' | 'active' | 'warning' | 'alert') => {
    switch (severity) {
      case 'active':
        return 'text-sky-300';
      case 'warning':
        return 'text-amber-300';
      case 'alert':
        return 'text-red-300';
      default:
        return 'text-emerald-300';
    }
  };

  return (
    <div className="flex flex-col h-full gap-3 min-h-[290px]">
      {/* Protocol Summary Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10 text-xs">
        <div className="flex items-center gap-4 text-stone-300">
          <span className="inline-flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-sky-400" />
            <span>
              <strong className="text-white font-semibold tabular-nums">{matterCount}</strong> Matter RVC
            </span>
          </span>
          <span aria-hidden="true" className="text-white/25">·</span>
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              <strong className="text-white font-semibold tabular-nums">{narwalCount}</strong>{' '}
              sjmotew/NarwalIntegration
            </span>
          </span>
        </div>

        <span className="text-[11px] text-stone-400 tabular-nums">
          {haConnected ? 'Synced via Home Assistant API' : 'Live Flow 2 Telemetry Stream'}
        </span>
      </div>

      {/* Filter Segmented Bar + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div
          className="inline-flex items-center p-1 rounded-xl bg-black/35 border border-white/10 self-start"
          role="tablist"
          aria-label="Filter sensors by integration source"
        >
          <button
            type="button"
            role="tab"
            aria-selected={sourceFilter === 'all'}
            onClick={() => setSourceFilter('all')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              sourceFilter === 'all'
                ? 'bg-white/20 text-white'
                : 'text-stone-300 hover:text-white'
            }`}
          >
            All ({allSensors.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={sourceFilter === 'matter'}
            onClick={() => setSourceFilter('matter')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              sourceFilter === 'matter'
                ? 'bg-sky-500/30 text-white'
                : 'text-stone-300 hover:text-white'
            }`}
          >
            Matter ({matterCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={sourceFilter === 'narwal_integration'}
            onClick={() => setSourceFilter('narwal_integration')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              sourceFilter === 'narwal_integration'
                ? 'bg-emerald-500/25 text-white'
                : 'text-stone-300 hover:text-white'
            }`}
          >
            NarwalIntegration ({narwalCount})
          </button>
        </div>

        <label className="relative flex-1 sm:max-w-[220px]">
          <span className="sr-only">Search sensors</span>
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search entity or tank..."
            className="w-full rounded-xl bg-black/35 border border-white/12 pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-stone-400 focus:outline-none focus:border-sky-400/70"
          />
        </label>
      </div>

      {/* Real-time Sensor Table / List */}
      <div className="flex-1 max-h-[435px] overflow-y-auto ha-scroll divide-y divide-white/[0.07] pr-1 pb-3">
        {visibleSensors.length === 0 ? (
          <div className="py-10 text-center text-xs text-stone-400">
            No entities match "{searchQuery}". Clear search to view all {allSensors.length} sensors.
          </div>
        ) : (
          visibleSensors.map((sensor) => (
            <div
              key={sensor.id}
              className="py-2.5 px-1.5 flex items-center justify-between gap-3 hover:bg-white/[0.04] rounded-lg transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-medium text-white truncate">{sensor.label}</span>
                  <span aria-hidden="true" className="text-white/25">·</span>
                  <span
                    className={`text-[11px] whitespace-nowrap shrink-0 ${
                      sensor.source === 'matter' ? 'text-sky-300/90' : 'text-emerald-300/90'
                    }`}
                  >
                    {sensor.source === 'matter' ? 'Matter' : 'NarwalIntegration'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                  <code className="font-mono text-[11px] text-stone-300/85 break-all sm:break-normal">
                    {sensor.entityId}
                  </code>
                  <span aria-hidden="true" className="text-white/20 text-[10px]">/</span>
                  <span className="text-[11px] text-stone-400 truncate">
                    {sensor.clusterOrTransport}
                  </span>
                </div>
              </div>

              <div className="text-right shrink-0 max-w-[165px]">
                <div
                  title={`${sensor.value}${sensor.unit ?? ''}`}
                  className={`font-mono text-xs font-semibold tabular-nums truncate ${severityBadgeClass(sensor.severity)}`}
                >
                  {sensor.value}
                  {sensor.unit ? sensor.unit : ''}
                </div>
                <div className="text-[10px] text-stone-400 mt-0.5">
                  {sensor.platform}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Matter vs. Local WS Footnote */}
      <div className="pt-2 border-t border-white/10 text-[11px] text-stone-300/80 flex flex-wrap items-center justify-between gap-2">
        <span>
          Matter exposes core RVC clusters (<code className="font-mono text-stone-200">0x0054</code>–<code className="font-mono text-stone-200">0x0150</code>);{' '}
          <code className="font-mono text-stone-200">NarwalIntegration</code> adds tanks, map camera &amp; consumables over local WS <code className="font-mono text-stone-200">:9002</code>.
        </span>
      </div>
    </div>
  );
};
