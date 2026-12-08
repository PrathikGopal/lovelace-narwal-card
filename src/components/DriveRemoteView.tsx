import React from 'react';
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Crosshair,
  Volume2,
} from 'lucide-react';
import { NarwalRobotState, getCurrentRoomName } from '../lib/narwalEngine';

interface DriveRemoteViewProps {
  state: NarwalRobotState;
  onNudgeRobot: (dx: number, dy: number) => void;
  onLocate: () => void;
  onSpotClean: () => void;
}

export const DriveRemoteView: React.FC<DriveRemoteViewProps> = ({
  state,
  onNudgeRobot,
  onLocate,
  onSpotClean,
}) => {
  const currentRoom = getCurrentRoomName(state);

  return (
    <div className="flex flex-col justify-between h-full min-h-[290px] gap-4">
      <div className="flex items-center justify-between text-xs text-stone-300 pb-2 border-b border-white/10">
        <span>
          Manual Teleop · <strong className="text-white">{currentRoom}</strong>
        </span>
        <span className="font-mono text-[11px] tabular-nums text-stone-400">
          X:{state.robotPos.x} Y:{state.robotPos.y}
        </span>
      </div>

      {/* Tactile D-Pad */}
      <div className="flex flex-col items-center justify-center py-2">
        <div className="grid grid-cols-3 gap-2.5 w-[180px]">
          <div />
          <button
            type="button"
            onClick={() => onNudgeRobot(0, -14)}
            aria-label="Drive robot forward"
            className="h-12 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] active:scale-95 border border-white/15 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <div />

          <button
            type="button"
            onClick={() => onNudgeRobot(-14, 0)}
            aria-label="Turn and drive robot left"
            className="h-12 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] active:scale-95 border border-white/15 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onSpotClean}
            aria-label="Spot clean 1.5m zone"
            className="h-12 rounded-xl bg-sky-500/25 hover:bg-sky-500/40 active:scale-95 border border-sky-400/50 flex items-center justify-center text-sky-200 transition-all cursor-pointer"
            title="Spot Clean 1.5m × 1.5m"
          >
            <Crosshair className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => onNudgeRobot(14, 0)}
            aria-label="Turn and drive robot right"
            className="h-12 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] active:scale-95 border border-white/15 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ArrowRight className="w-5 h-5" />
          </button>

          <div />
          <button
            type="button"
            onClick={() => onNudgeRobot(0, 14)}
            aria-label="Drive robot backward"
            className="h-12 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] active:scale-95 border border-white/15 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <div />
        </div>
      </div>

      {/* Bottom Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
        <button
          type="button"
          onClick={onSpotClean}
          className="px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs font-medium text-white transition-colors cursor-pointer"
        >
          Spot clean here
        </button>

        <button
          type="button"
          onClick={onLocate}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs font-medium text-white transition-colors cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5 text-sky-300" />
          <span>Ping locate chime</span>
        </button>
      </div>
    </div>
  );
};
