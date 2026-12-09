import React from 'react';
import {
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Video,
  VideoOff,
  Volume2,
  Crosshair,
} from 'lucide-react';
import {
  DriveSpeed,
  FLOOR_DEFINITIONS,
  NarwalRobotState,
  getCurrentRoomName,
} from '../lib/narwalEngine';

interface DriveRemoteViewProps {
  state: NarwalRobotState;
  onNudgeRobot: (dx: number, dy: number) => void;
  onLocate: () => void;
  onSpotClean: () => void;
  onToggleLiveVideo: () => void;
  onChangeDriveSpeed: (speed: DriveSpeed) => void;
  onStop: () => void;
}

export const DriveRemoteView: React.FC<DriveRemoteViewProps> = ({
  state,
  onNudgeRobot,
  onLocate,
  onSpotClean,
  onToggleLiveVideo,
  onChangeDriveSpeed,
  onStop,
}) => {
  const currentRoom = getCurrentRoomName(state);
  const floorDef = FLOOR_DEFINITIONS[state.activeFloor];
  const stepSize = state.driveSpeed === 'slow' ? 9 : 18;

  return (
    <div className="flex flex-col justify-between h-full min-h-[340px] gap-4">
      {/* Top 16:9 Live Bumper Camera Stage (matching mova-local dashboard.mp4 frame_09) */}
      <div className="relative w-full flex-1 min-h-[250px] rounded-2xl border border-white/12 bg-black/50 overflow-hidden flex flex-col items-center justify-center">
        {state.liveVideoActive ? (
          <>
            {/* Live Simulated Bumper Perspective Backdrop */}
            <img
              src={floorDef.imagePath}
              alt="Narwal Flow 2 TwinAI Dodge 1080P simulated camera view"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-50 scale-[1.35] blur-[1px] transition-all duration-500"
              style={{
                objectPosition: `${state.robotPos.x}% ${state.robotPos.y}%`,
              }}
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(14,12,10,0.45) 0%, rgba(14,12,10,0.2) 45%, rgba(14,12,10,0.8) 100%)',
              }}
            />

            {/* Optical Horizon & Dual-RGB Bounding Guides */}
            <div className="absolute inset-x-10 bottom-6 top-8 border border-sky-400/25 rounded-xl pointer-events-none flex items-center justify-center">
              <div className="w-24 h-14 border border-emerald-400/55 rounded-lg bg-emerald-500/10 flex items-end justify-center pb-1">
                <span className="font-mono text-[9px] text-emerald-200">
                  Clear path · 1.4m
                </span>
              </div>
            </div>

            {/* Camera HUD Top Strip */}
            <div className="absolute top-2.5 inset-x-3 flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 border border-white/15 text-[10.5px] font-medium text-white backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                <span>LIVE · TwinAI Dodge 1080P</span>
              </div>

              <button
                type="button"
                onClick={onToggleLiveVideo}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/65 hover:bg-black/80 border border-white/20 text-[10.5px] font-medium text-white backdrop-blur-md transition-colors cursor-pointer"
              >
                <VideoOff className="w-3 h-3 text-rose-300" />
                <span>Stop video</span>
              </button>
            </div>

            {/* Bottom HUD */}
            <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between text-[10.5px] font-mono text-stone-200">
              <span>
                {floorDef.shortLabel} · {currentRoom}
              </span>
              <span className="tabular-nums text-sky-200">
                Speed: {state.driveSpeed.toUpperCase()} · X:{state.robotPos.x} Y:{state.robotPos.y}
              </span>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2.5 px-4 text-center">
            <button
              type="button"
              onClick={onToggleLiveVideo}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/12 hover:bg-white/20 border border-white/20 text-xs font-medium text-white shadow-[0_8px_22px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all cursor-pointer"
            >
              <Video className="w-3.5 h-3.5 text-sky-300" />
              <span>Start live video</span>
            </button>
            <p className="text-[11px] text-stone-400">
              Video starts only when you tap · TwinAI Dodge 1080P
            </p>
          </div>
        )}
      </div>

      {/* Bottom 3-Column Strip: Circular Joystick Dial | Speed + Stop Controls | Mini Floorplan Radar */}
      <div className="grid grid-cols-[auto_1fr_110px] sm:grid-cols-[auto_1fr_138px] items-center gap-3 pt-1">
        {/* 1. Circular Tactile D-Pad Dial matching frame_09 */}
        <div className="relative w-[112px] h-[112px] rounded-full border border-white/18 bg-white/[0.06] shadow-[inset_0_2px_10px_rgba(255,255,255,0.12),0_10px_24px_rgba(0,0,0,0.45)] flex items-center justify-center shrink-0">
          <button
            type="button"
            onClick={() => onNudgeRobot(0, -stepSize)}
            aria-label="Drive robot forward"
            className="absolute top-1.5 left-1/2 -translate-x-1/2 w-8 h-7 flex items-center justify-center text-stone-200 hover:text-white active:scale-90 transition-all cursor-pointer"
          >
            <ChevronUp className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => onNudgeRobot(0, stepSize)}
            aria-label="Drive robot backward"
            className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-8 h-7 flex items-center justify-center text-stone-200 hover:text-white active:scale-90 transition-all cursor-pointer"
          >
            <ChevronDown className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => onNudgeRobot(-stepSize, 0)}
            aria-label="Turn and drive robot left"
            className="absolute left-1.5 top-1/2 -translate-y-1/2 w-7 h-8 flex items-center justify-center text-stone-200 hover:text-white active:scale-90 transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => onNudgeRobot(stepSize, 0)}
            aria-label="Turn and drive robot right"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-8 flex items-center justify-center text-stone-200 hover:text-white active:scale-90 transition-all cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Glossy Center Sphere Button */}
          <button
            type="button"
            onClick={onSpotClean}
            aria-label="Spot clean around robot"
            title="Spot clean 1.5m zone"
            className="w-10 h-10 rounded-full bg-gradient-to-b from-white to-stone-300 shadow-[0_6px_14px_rgba(0,0,0,0.55),inset_0_2px_2px_rgba(255,255,255,0.9)] active:scale-95 transition-transform flex items-center justify-center cursor-pointer"
          >
            <Crosshair className="w-3.5 h-3.5 text-stone-800" />
          </button>
        </div>

        {/* 2. Speed Segmented Pill + Stop / Ping Actions */}
        <div className="flex flex-col items-center justify-center gap-2">
          <div
            className="inline-flex items-center p-0.5 rounded-full bg-black/35 border border-white/12"
            role="radiogroup"
            aria-label="Manual drive speed"
          >
            {(['slow', 'normal'] as DriveSpeed[]).map((spd) => {
              const active = state.driveSpeed === spd;
              return (
                <button
                  key={spd}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChangeDriveSpeed(spd)}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium capitalize transition-colors cursor-pointer ${
                    active ? 'bg-white/22 text-white shadow-sm' : 'text-stone-400 hover:text-white'
                  }`}
                >
                  {spd}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={onStop}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 text-[11px] font-medium text-white transition-colors cursor-pointer"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.7)]" />
              <span>Stop</span>
            </button>

            <button
              type="button"
              onClick={onLocate}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 text-[11px] font-medium text-stone-200 hover:text-white transition-colors cursor-pointer"
              title="Play audible locate chime"
            >
              <Volume2 className="w-3 h-3 text-sky-300" />
              <span>Ping</span>
            </button>
          </div>
        </div>

        {/* 3. Mini Floorplan Radar Card matching frame_09 */}
        <div className="relative h-[106px] rounded-2xl border border-white/15 bg-[#2a2c30] overflow-hidden select-none shadow-inner">
          <img
            src={floorDef.imagePath}
            alt={`${floorDef.label} radar minimap`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/35 pointer-events-none" />
          <div
            className="absolute w-3.5 h-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-500 border-2 border-white shadow-[0_0_10px_rgba(56,189,248,0.8)] transition-all duration-300"
            style={{
              left: `${state.robotPos.x}%`,
              top: `${state.robotPos.y}%`,
            }}
          />
          <span className="absolute bottom-1.5 left-2 right-2 text-[9.5px] font-mono text-stone-200 truncate">
            {floorDef.shortLabel} · {currentRoom}
          </span>
        </div>
      </div>
    </div>
  );
};
