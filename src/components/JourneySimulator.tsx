import React, { useState } from 'react';
import { Compass, Play, Pause, FastForward, Info, ShieldCheck, ChevronUp, ChevronDown } from 'lucide-react';

interface JourneySimulatorProps {
  isSimulated: boolean;
  onToggleSim: (enable: boolean) => void;
  advanceSimulation: () => void;
  teleportToNextStation: () => void;
  simulateGPSDrift: () => void;
  autoSimInterval: boolean;
  onToggleAutoSim: (enable: boolean) => void;
  stationsRemaining: number;
}

export const JourneySimulator: React.FC<JourneySimulatorProps> = ({
  isSimulated,
  onToggleSim,
  advanceSimulation,
  teleportToNextStation,
  simulateGPSDrift,
  autoSimInterval,
  onToggleAutoSim,
  stationsRemaining,
}) => {
  const [expanded, setExpanded] = useState<boolean>(false);

  return (
    <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-80 z-40 transition-all duration-300">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950/90 backdrop-blur-xl shadow-2xl overflow-hidden">
        
        {/* Toggle Expand Header */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full px-4 py-3 bg-zinc-900/60 flex items-center justify-between text-left cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full ${isSimulated ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-600'}`}></div>
            <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1">
              🧪 Journey Simulator
            </span>
          </div>
          {expanded ? <ChevronDown className="w-4 h-4 text-zinc-400" /> : <ChevronUp className="w-4 h-4 text-zinc-400" />}
        </button>

        {expanded && (
          <div className="p-4 flex flex-col gap-3.5 border-t border-zinc-800/80 animate-slide-in">
            {/* Enable Simulation Toggle */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-400">Simulation Coordinates</span>
              <button
                type="button"
                onClick={() => {
                  onToggleSim(!isSimulated);
                  if (isSimulated) {
                    onToggleAutoSim(false);
                  }
                }}
                className={`px-3 py-1.5 rounded-lg font-semibold text-xs border transition-all duration-150 cursor-pointer ${
                  isSimulated
                    ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-400'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                {isSimulated ? 'Enabled (Mock GPS)' : 'Disabled (Live GPS)'}
              </button>
            </div>

            {isSimulated ? (
              <>
                {/* Simulated Coordinates read-out */}
                <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-[10px] font-sans text-zinc-400 flex flex-col gap-0.5">
                  <span className="text-[9px] font-bold text-zinc-500 uppercase">Mock GPS Status</span>
                  <span className="text-emerald-400 font-semibold flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    Feed Active (Simulating Movement)
                  </span>
                </div>

                {/* Control Actions Grid */}
                <div className="flex flex-col gap-2">
                  {/* Autopilot Controller */}
                  <button
                    type="button"
                    onClick={() => onToggleAutoSim(!autoSimInterval)}
                    disabled={stationsRemaining === 0}
                    className={`w-full py-2 px-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition duration-150 cursor-pointer ${
                      stationsRemaining === 0
                        ? 'bg-zinc-900 border-zinc-800 text-zinc-600 cursor-not-allowed'
                        : autoSimInterval
                          ? 'bg-amber-950/30 border-amber-500/40 text-amber-400'
                          : 'bg-violet-950/30 border-violet-500/40 text-violet-400 hover:bg-violet-900/20'
                    }`}
                  >
                    {autoSimInterval ? (
                      <>
                        <Pause className="w-3.5 h-3.5 fill-current" />
                        Pause Autopilot
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Start Autopilot
                      </>
                    )}
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    {/* Manual step progress */}
                    <button
                      type="button"
                      onClick={advanceSimulation}
                      disabled={stationsRemaining === 0}
                      className="py-2 px-1 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:text-white text-zinc-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Move closer to the next station"
                    >
                      <FastForward className="w-3.5 h-3.5" />
                      Step +20%
                    </button>

                    {/* Instant Teleport */}
                    <button
                      type="button"
                      onClick={teleportToNextStation}
                      disabled={stationsRemaining === 0}
                      className="py-2 px-1 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:text-white text-zinc-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Instantly jump to next stop"
                    >
                      <FastForward className="w-3.5 h-3.5" />
                      Jump Stop
                    </button>

                    {/* GPS Drift injection */}
                    <button
                      type="button"
                      onClick={simulateGPSDrift}
                      disabled={stationsRemaining === 0}
                      className="col-span-2 py-2 px-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:text-white text-zinc-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Compass className="w-3.5 h-3.5 animate-spin-slow" />
                      Inject GPS Noise / Drift
                    </button>
                  </div>
                </div>

                <div className="text-[10px] text-zinc-500 leading-normal flex items-start gap-1 p-1 bg-zinc-900/20 border border-zinc-800/30 rounded-lg">
                  <Info className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                  <span>Autopilot simulates the train moving from station to station. Station triggers fire at 100% leg completion.</span>
                </div>
              </>
            ) : (
              <div className="p-3 rounded-xl bg-violet-950/10 border border-violet-900/20 text-zinc-400 text-xs leading-normal flex gap-2">
                <ShieldCheck className="w-4 h-4 text-violet-400 shrink-0 mt-0.5 animate-pulse" />
                <span>The app is listening to your browser's physical GPS feed (`watchPosition`). Turn on Simulation to test routes indoors!</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
