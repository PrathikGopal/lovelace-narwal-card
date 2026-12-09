import React, { useState } from 'react';
import {
  Layers,
  MapPin,
  Volume2,
  Eye,
  EyeOff,
  RotateCcw,
  Hash,
  Play,
  X,
} from 'lucide-react';
import {
  FLOOR_DEFINITIONS,
  FLOORPLAN_ROOMS,
  FloorId,
  NarwalRobotState,
  getCurrentRoomName,
  getRoomsForFloor,
} from '../lib/narwalEngine';

interface TwoFloorMapStageProps {
  state: NarwalRobotState;
  onSwitchFloor: (floorId: FloorId) => void;
  onToggleRoom: (roomId: string) => void;
  onClearRooms: () => void;
  onCleanSelected: () => void;
  onLocateRobot: () => void;
  embedded?: boolean;
}

export const TwoFloorMapStage: React.FC<TwoFloorMapStageProps> = ({
  state,
  onSwitchFloor,
  onToggleRoom,
  onClearRooms,
  onCleanSelected,
  onLocateRobot,
  embedded = false,
}) => {
  const [showRoomPins, setShowRoomPins] = useState(true);
  const [showAreaIds, setShowAreaIds] = useState(false);
  const [chimeActive, setChimeActive] = useState(false);
  const [floorFallback, setFloorFallback] = useState<Record<FloorId, boolean>>({
    ground: false,
    first: false,
  });

  const floorDef = FLOOR_DEFINITIONS[state.activeFloor];
  const floorImgSrc = floorFallback[state.activeFloor]
    ? `/src/assets/narwal/${state.activeFloor === 'ground' ? 'gnd_floor_bfcf8ea3.png' : 'first_floor_ec841718.png'}`
    : floorDef.imagePath;
  const floorRooms = getRoomsForFloor(state.activeFloor);
  const selectedSet = new Set(state.selectedRoomIds);
  const completedSet = new Set(state.completedRoomIds);
  const currentRoomName = getCurrentRoomName(state);

  const selectedRoomNames = FLOORPLAN_ROOMS.filter((room) => selectedSet.has(room.id)).map(
    (room) => room.name
  );

  const isRobotOnVisibleFloor = state.robotFloor === state.activeFloor;
  const showDockOnFloor = state.activeFloor === 'ground';

  const trailPoints =
    isRobotOnVisibleFloor && state.trail.length > 1
      ? state.trail.map((p) => `${p.x},${p.y}`).join(' ')
      : '';

  const handleChime = () => {
    onLocateRobot();
    setChimeActive(true);
    window.setTimeout(() => setChimeActive(false), 1600);
  };

  return (
    <div
      className={
        embedded
          ? 'flex flex-col gap-3 flex-1 justify-between'
          : 'flex flex-col gap-3 rounded-[24px] border border-white/15 liquid-panel p-4'
      }
    >
      {/* Top Row: Two-Floor Switcher + Queue Counter */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex items-center p-0.5 rounded-full bg-black/30 border border-white/12 backdrop-blur-md"
          role="tablist"
          aria-label="Select home floor"
        >
          {(['ground', 'first'] as FloorId[]).map((fId) => {
            const def = FLOOR_DEFINITIONS[fId];
            const active = state.activeFloor === fId;
            const robotHere = state.robotFloor === fId;
            return (
              <button
                key={fId}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSwitchFloor(fId)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  active
                    ? 'bg-white/22 text-white shadow-sm'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                <Layers className="w-3 h-3 text-sky-300" />
                <span>{def.label}</span>
                {robotHere && (
                  <span className="text-[10px] font-mono text-emerald-300">
                    · Bot
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs text-stone-300">
          {state.selectedRoomIds.length > 0 ? (
            <>
              <span className="text-sky-300 font-medium tabular-nums">
                {state.selectedRoomIds.length} room
                {state.selectedRoomIds.length > 1 ? 's' : ''} queued
              </span>
              <button
                type="button"
                onClick={onClearRooms}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] text-white cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </>
          ) : (
            <span className="text-stone-400 text-[11px] tabular-nums">
              {floorDef.label} · {floorRooms.length} rooms
            </span>
          )}
        </div>
      </div>

      {/* Isometric 3D Two-Floor Map Viewport matching mova-local */}
      <div className="relative w-full aspect-[4/3] rounded-2xl bg-[#2a2c30] overflow-hidden select-none border border-white/10">
        {/* Attached 3D Isometric Floor Plan Render */}
        <img
          src={floorImgSrc}
          alt={`${floorDef.label} 3D architectural floor plan`}
          referrerPolicy="no-referrer"
          onError={() =>
            setFloorFallback((prev) =>
              prev[state.activeFloor] ? prev : { ...prev, [state.activeFloor]: true }
            )
          }
          className="w-full h-full object-cover object-center scale-[1.045] pointer-events-none"
        />

        {/* Soft warm-slate perimeter feather blending edges smoothly */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 84% 82% at 50% 52%, transparent 62%, rgba(28, 25, 22, 0.78) 99%)',
          }}
        />

        {/* Floating Top-Right Selected Rooms Action Bar (matching dashboard.mp4 frame_04) */}
        {state.selectedRoomIds.length > 0 && state.activity !== 'cleaning' && (
          <div className="absolute top-3 right-3 z-30 flex items-center gap-2.5 rounded-full border border-white/20 bg-stone-950/75 backdrop-blur-xl pl-3.5 pr-1.5 py-1.5 shadow-[0_12px_28px_rgba(0,0,0,0.55)] max-w-[calc(100%-24px)]">
            <div className="min-w-0 leading-tight">
              <div className="text-[11px] font-semibold text-white tabular-nums">
                {state.selectedRoomIds.length} room{state.selectedRoomIds.length > 1 ? 's' : ''}
              </div>
              <div className="text-[10px] text-stone-300 truncate max-w-[165px]">
                {selectedRoomNames.join(' · ')}
              </div>
            </div>

            <button
              type="button"
              onClick={onCleanSelected}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-gradient-to-b from-[#2f9cff] to-[#0a6fe0] hover:brightness-110 active:scale-95 text-xs font-semibold text-white shadow-[0_4px_14px_rgba(11,116,229,0.5),inset_0_1px_0_rgba(255,255,255,0.4)] transition-all cursor-pointer shrink-0"
            >
              <Play className="w-3 h-3 fill-white" />
              <span>Clean</span>
            </button>

            <button
              type="button"
              onClick={onClearRooms}
              aria-label="Clear room selection"
              title="Clear selection"
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-stone-200 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* SVG Path Trail */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
          aria-hidden="true"
        >
          {trailPoints && (
            <polyline
              points={trailPoints}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="0.7"
              strokeDasharray="1.4 1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.95"
            />
          )}
        </svg>

        {/* Base Station Dock Pin (Ground Floor) */}
        {showDockOnFloor && (
          <div
            className="absolute z-10 -translate-x-1/2 pointer-events-none"
            style={{
              left: `${FLOOR_DEFINITIONS.ground.dockPos.x}%`,
              top: `calc(${FLOOR_DEFINITIONS.ground.dockPos.y}% + 17px)`,
            }}
          >
            <div className="px-2 py-0.5 rounded-full bg-stone-900/90 border border-emerald-400/55 text-[10px] font-mono text-emerald-300 shadow-lg whitespace-nowrap">
              Dock
            </div>
          </div>
        )}

        {/* Live Robot Marker */}
        {isRobotOnVisibleFloor && (
          <div
            className="absolute z-20 -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-500 ease-out"
            style={{
              left: `${state.robotPos.x}%`,
              top: `${state.robotPos.y}%`,
            }}
          >
            {state.locatePulseCount > 0 && (
              <span className="absolute -inset-3 rounded-full border border-sky-400/75 bg-sky-400/20 animate-ping" />
            )}
            <div
              className={`w-6 h-6 rounded-full border-2 border-white shadow-[0_4px_14px_rgba(0,0,0,0.65)] flex items-center justify-center ${
                state.activity === 'cleaning'
                  ? 'bg-sky-500'
                  : state.activity === 'error'
                    ? 'bg-red-500'
                    : 'bg-emerald-500'
              }`}
              title={`Narwal Flow 2 (${currentRoomName})`}
            >
              <span className="w-2 h-2 rounded-full bg-white" />
            </div>
          </div>
        )}

        {/* Tactile Frosted Cream/White Room Pills + Active Blue + Completed Green Dot */}
        {showRoomPins &&
          floorRooms.map((room) => {
            const isSelected = selectedSet.has(room.id);
            const isCompleted = completedSet.has(room.id);
            const isCurrent =
              state.activity === 'cleaning' &&
              isRobotOnVisibleFloor &&
              currentRoomName === room.name;

            return (
              <button
                key={room.id}
                type="button"
                onClick={() => onToggleRoom(room.id)}
                aria-pressed={isSelected}
                aria-label={`Toggle ${room.name} (${room.areaSqm} square meters, Matter area ${room.matterAreaId})`}
                style={{
                  left: `${room.pinPos.x}%`,
                  top: `${room.pinPos.y}%`,
                }}
                className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border text-[10px] sm:text-[11px] font-semibold backdrop-blur-md transition-all whitespace-nowrap cursor-pointer shadow-[0_4px_12px_rgba(0,0,0,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 inline-flex items-center gap-1 ${
                  isCurrent
                    ? 'bg-[#0b74e5] text-white border-sky-200 shadow-[0_0_18px_rgba(56,189,248,0.6)]'
                    : isSelected
                      ? 'bg-[#0b74e5]/95 text-white border-sky-200'
                      : 'bg-[#f4efe9]/95 text-stone-900 border-white/80 hover:bg-white'
                }`}
              >
                {isCompleted && !isCurrent && (
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"
                    title="Room cleaned"
                  />
                )}
                <span>{showAreaIds ? `#${room.matterAreaId} ${room.name}` : room.name}</span>
                <span
                  className={`font-mono text-[9px] sm:text-[10px] tabular-nums ${
                    isCurrent || isSelected ? 'text-sky-100' : 'text-stone-500'
                  }`}
                >
                  {room.areaSqm}m²
                </span>
              </button>
            );
          })}

        {/* Chime Toast */}
        {chimeActive && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 rounded-full bg-sky-600/95 backdrop-blur-md px-3.5 py-1.5 text-xs font-medium text-white shadow-lg whitespace-nowrap">
            Playing locate chime via Matter Identify / Narwal WS
          </div>
        )}

        {/* Left-Edge Vertical Circular Liquid Glass Tools matching mova-local */}
        <div className="absolute left-3 bottom-3 z-20 flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowRoomPins((p) => !p)}
            aria-label={showRoomPins ? 'Hide room pins' : 'Show room pins'}
            title={showRoomPins ? 'Hide room pins' : 'Show room pins'}
            className="w-8 h-8 rounded-full border border-white/25 bg-white/15 hover:bg-white/25 text-white backdrop-blur-md flex items-center justify-center shadow-md transition-colors cursor-pointer"
          >
            {showRoomPins ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setShowAreaIds((p) => !p)}
            aria-label="Toggle Matter ServiceArea IDs"
            title="Toggle Matter ServiceArea IDs"
            className={`w-8 h-8 rounded-full border backdrop-blur-md flex items-center justify-center shadow-md transition-colors cursor-pointer ${
              showAreaIds
                ? 'bg-sky-500/45 border-sky-300/70 text-white'
                : 'border-white/25 bg-white/15 hover:bg-white/25 text-white'
            }`}
          >
            <Hash className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onLocateRobot}
            aria-label="Locate robot on floorplan"
            title="Locate robot on floorplan"
            className="w-8 h-8 rounded-full border border-white/25 bg-white/15 hover:bg-white/25 text-white backdrop-blur-md flex items-center justify-center shadow-md transition-colors cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleChime}
            aria-label="Play locate chime"
            title="Play locate chime"
            className="w-8 h-8 rounded-full border border-white/25 bg-white/15 hover:bg-white/25 text-white backdrop-blur-md flex items-center justify-center shadow-md transition-colors cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Quiet Caption Strip matching mova-local */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-stone-300/85">
        <span>
          <strong className="text-white font-semibold">{floorRooms.length} rooms</strong> · tap a
          room to queue it
        </span>

        <span className="tabular-nums text-stone-300">
          {state.activity === 'cleaning'
            ? `${currentRoomName} · ${state.currentCleanedSqm} m² · ${state.taskProgressPct}%`
            : `Last clean ${state.lastCleanedSqm} m² · ${state.lastCleanMinutes} min`}
        </span>
      </div>
    </div>
  );
};
