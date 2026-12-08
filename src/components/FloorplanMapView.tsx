import React, { useId, useState } from 'react';
import { Maximize2, MapPin, Volume2 } from 'lucide-react';
import {
  DOCK_COORDINATES,
  FLOORPLAN_ROOMS,
  NarwalRobotState,
  getCurrentRoomName,
} from '../lib/narwalEngine';

interface FloorplanMapViewProps {
  state: NarwalRobotState;
  onToggleRoom: (roomId: string) => void;
  onClearRooms: () => void;
  onLocateRobot: () => void;
}

export const FloorplanMapView: React.FC<FloorplanMapViewProps> = ({
  state,
  onToggleRoom,
  onClearRooms,
  onLocateRobot,
}) => {
  const uid = useId().replace(/:/g, '');
  const woodPatternId = `woodPlanks-${uid}`;
  const tilePatternId = `tileGrid-${uid}`;

  const [showAreaIds, setShowAreaIds] = useState(false);
  const [chimeFeedback, setChimeFeedback] = useState(false);

  const selectedSet = new Set(state.selectedRoomIds);
  const currentRoomName = getCurrentRoomName(state);

  const trailPoints = state.trail.map((p) => `${p.x},${p.y}`).join(' ');

  const handleChime = () => {
    onLocateRobot();
    setChimeFeedback(true);
    window.setTimeout(() => setChimeFeedback(false), 1600);
  };

  return (
    <div className="flex flex-col h-full justify-between gap-3">
      {/* Interactive Floorplan Container */}
      <div className="relative flex-1 min-h-[270px] flex items-center justify-center rounded-xl bg-black/20 border border-white/[0.08] overflow-hidden p-3">
        {/* Floating Left Map Toolbar (Fit/IDs · Locate · Chime) */}
        <div className="absolute left-3.5 bottom-3.5 z-20 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              if (state.selectedRoomIds.length > 0) {
                onClearRooms();
              } else {
                setShowAreaIds((prev) => !prev);
              }
            }}
            title={
              state.selectedRoomIds.length > 0
                ? 'Clear room selection'
                : 'Toggle Matter ServiceArea IDs'
            }
            aria-label={
              state.selectedRoomIds.length > 0
                ? 'Clear room selection'
                : 'Toggle Matter ServiceArea IDs'
            }
            className={`w-9 h-9 rounded-full border backdrop-blur-xl flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
              showAreaIds || state.selectedRoomIds.length > 0
                ? 'bg-sky-500/30 border-sky-400/60 text-white'
                : 'bg-stone-800/70 border-white/15 text-stone-200 hover:bg-stone-700/80'
            }`}
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onLocateRobot}
            title="Locate Narwal Flow 2 on map"
            aria-label="Locate Narwal Flow 2 on map"
            className="w-9 h-9 rounded-full border border-white/15 bg-stone-800/70 text-stone-200 hover:bg-stone-700/80 backdrop-blur-xl flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <MapPin className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleChime}
            title="Play locate chime (vacuum.locate)"
            aria-label="Play locate chime"
            className={`w-9 h-9 rounded-full border backdrop-blur-xl flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
              chimeFeedback
                ? 'bg-sky-500/35 border-sky-400 text-white'
                : 'bg-stone-800/70 border-white/15 text-stone-200 hover:bg-stone-700/80'
            }`}
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        {/* Chime feedback banner */}
        {chimeFeedback && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 rounded-full bg-sky-500/90 px-3 py-1 text-[11px] font-medium text-white shadow-lg">
            Playing locate chime via Matter Identify / Narwal WS
          </div>
        )}

        {/* Architectural Floorplan SVG */}
        <svg
          viewBox="0 0 560 320"
          className="w-full h-full max-h-[340px]"
          role="group"
          aria-label="Interactive 9-room home floorplan"
        >
          <defs>
            <pattern id={woodPatternId} width="26" height="14" patternUnits="userSpaceOnUse">
              <rect width="26" height="14" fill="#c7ab8b" />
              <line x1="0" y1="7" x2="26" y2="7" stroke="#b69877" strokeWidth="0.7" />
              <line x1="13" y1="0" x2="13" y2="7" stroke="#b69877" strokeWidth="0.6" />
              <line x1="6" y1="7" x2="6" y2="14" stroke="#b69877" strokeWidth="0.6" />
            </pattern>
            <pattern id={tilePatternId} width="16" height="16" patternUnits="userSpaceOnUse">
              <rect width="16" height="16" fill="#d9dad6" />
              <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#c0c2bd" strokeWidth="0.7" />
            </pattern>
          </defs>

          {/* Outer Apartment Walls */}
          <rect
            x="18"
            y="14"
            width="524"
            height="290"
            rx="4"
            fill="#e5e2dc"
            stroke="#d4cfc7"
            strokeWidth="4"
          />

          {/* Rooms */}
          {FLOORPLAN_ROOMS.map((room) => {
            const isSelected = selectedSet.has(room.id);
            const isCurrent =
              state.activity === 'cleaning' && currentRoomName === room.name;

            return (
              <g
                key={room.id}
                onClick={() => onToggleRoom(room.id)}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`Toggle ${room.name} (${room.areaSqm} square meters)`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onToggleRoom(room.id);
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <rect
                  x={room.rect.x}
                  y={room.rect.y}
                  width={room.rect.w}
                  height={room.rect.h}
                  fill={room.floorType === 'tile' ? `url(#${tilePatternId})` : `url(#${woodPatternId})`}
                  stroke="#f5f3ef"
                  strokeWidth="3"
                />

                {/* Subtle architectural furniture outlines per room */}
                {room.id === 'bedroom' && (
                  <g opacity="0.88" pointerEvents="none">
                    <rect x="44" y="28" width="76" height="72" rx="4" fill="#f1efe9" stroke="#cbd5e1" strokeWidth="1" />
                    <rect x="52" y="34" width="26" height="14" rx="3" fill="#e2e8f0" />
                    <rect x="86" y="34" width="26" height="14" rx="3" fill="#e2e8f0" />
                  </g>
                )}
                {room.id === 'kids_room' && (
                  <g opacity="0.88" pointerEvents="none">
                    <rect x="158" y="28" width="42" height="66" rx="4" fill="#f1efe9" stroke="#cbd5e1" strokeWidth="1" />
                    <rect x="164" y="34" width="30" height="12" rx="2" fill="#e2e8f0" />
                  </g>
                )}
                {room.id === 'office' && (
                  <g opacity="0.85" pointerEvents="none">
                    <rect x="316" y="26" width="64" height="24" rx="3" fill="#e6dfd5" stroke="#b9ad9e" strokeWidth="1" />
                  </g>
                )}
                {room.id === 'living_room' && (
                  <g opacity="0.88" pointerEvents="none">
                    <rect x="78" y="182" width="106" height="44" rx="6" fill="#d6d3cd" stroke="#b4afa7" strokeWidth="1" />
                    <rect x="196" y="220" width="32" height="32" rx="4" fill="#a87c56" />
                  </g>
                )}
                {room.id === 'dining' && (
                  <g opacity="0.88" pointerEvents="none">
                    <rect x="284" y="232" width="68" height="42" rx="4" fill="#e5e3de" stroke="#c8c4bc" strokeWidth="1" />
                  </g>
                )}
                {room.id === 'bathroom' && (
                  <g opacity="0.9" pointerEvents="none">
                    <rect x="394" y="140" width="24" height="74" rx="3" fill="#cfd6dc" />
                    <rect x="424" y="140" width="46" height="40" rx="3" fill="#e2e8f0" stroke="#cbd5e1" />
                  </g>
                )}

                {/* Selection or active cleaning tint */}
                {(isSelected || isCurrent) && (
                  <rect
                    x={room.rect.x + 2}
                    y={room.rect.y + 2}
                    width={room.rect.w - 4}
                    height={room.rect.h - 4}
                    fill={isCurrent ? 'rgba(56, 189, 248, 0.28)' : 'rgba(59, 130, 246, 0.24)'}
                    stroke={isCurrent ? '#38bdf8' : '#2563eb'}
                    strokeWidth="2.5"
                  />
                )}

                {/* Room Name Badge */}
                <g transform={`translate(${room.labelPos.x}, ${room.labelPos.y})`} pointerEvents="none">
                  <rect
                    x={room.id === 'laundry' ? -24 : -38}
                    y="-10"
                    width={room.id === 'laundry' ? 48 : 76}
                    height="20"
                    rx="10"
                    fill={isSelected || isCurrent ? '#1d4ed8' : 'rgba(255,255,255,0.92)'}
                    stroke={isSelected || isCurrent ? '#93c5fd' : 'rgba(0,0,0,0.08)'}
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="3.5"
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="600"
                    fill={isSelected || isCurrent ? '#ffffff' : '#292524'}
                  >
                    {showAreaIds ? `#${room.matterAreaId} ${room.name}` : room.name}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Driven Trail Polyline */}
          {state.trail.length > 1 && (
            <polyline
              points={trailPoints}
              fill="none"
              stroke="#0284c7"
              strokeWidth="2.5"
              strokeDasharray="4 4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Base Station Dock Pin */}
          <g transform={`translate(${DOCK_COORDINATES.x}, ${DOCK_COORDINATES.y})`} pointerEvents="none">
            <rect x="-10" y="-6" width="20" height="12" rx="3" fill="#1e293b" stroke="#ffffff" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="2.5" fill="#4ade80" />
          </g>

          {/* Live Narwal Flow 2 Robot Marker */}
          <g
            transform={`translate(${state.robotPos.x}, ${state.robotPos.y})`}
            style={{ transition: 'transform 600ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            pointerEvents="none"
          >
            {state.locatePulseCount > 0 && (
              <circle
                cx="0"
                cy="0"
                r="18"
                fill="rgba(56, 189, 248, 0.25)"
                stroke="#38bdf8"
                strokeWidth="1.5"
              />
            )}
            <circle cx="0" cy="0" r="10" fill="#18181b" stroke="#ffffff" strokeWidth="2" />
            <circle
              cx="0"
              cy="0"
              r="5"
              fill={state.activity === 'cleaning' ? '#38bdf8' : '#4ade80'}
            />
          </g>
        </svg>
      </div>

      {/* Bottom Map Metadata Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-300 px-1">
        <span>
          {state.selectedRoomIds.length === 0 ? (
            <>
              <strong className="font-semibold text-white">9 rooms</strong> · tap a room to clean it
            </>
          ) : (
            <>
              <strong className="font-semibold text-sky-300">
                {state.selectedRoomIds.length} room{state.selectedRoomIds.length > 1 ? 's' : ''}
              </strong>{' '}
              selected ·{' '}
              <button
                type="button"
                onClick={onClearRooms}
                className="underline decoration-white/40 hover:text-white cursor-pointer"
              >
                reset to whole house
              </button>
            </>
          )}
        </span>

        <span className="tabular-nums text-stone-300">
          {state.activity === 'cleaning' ? (
            <>
              Cleaning <strong className="font-semibold text-sky-300">{currentRoomName}</strong> ·{' '}
              <strong className="font-semibold text-white">{state.currentCleanedSqm} m²</strong> ·{' '}
              <strong className="font-semibold text-white">{state.taskProgressPct}%</strong>
            </>
          ) : (
            <>
              Last clean{' '}
              <strong className="font-semibold text-white">{state.lastCleanedSqm} m²</strong> ·{' '}
              <strong className="font-semibold text-white">{state.lastCleanMinutes} min</strong>
            </>
          )}
        </span>
      </div>
    </div>
  );
};
