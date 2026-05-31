import React, { useEffect, useRef } from 'react';
import type { MetroStation } from '../types';
import { lineThemes } from '../data/metroStations';
import { Target, RefreshCw, Train } from 'lucide-react';

interface RouteVisualizerProps {
  route: MetroStation[];
  currentIndex: number;
}

export const RouteVisualizer: React.FC<RouteVisualizerProps> = ({ route, currentIndex }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to keep the active station centered in the visualizer
  useEffect(() => {
    if (containerRef.current) {
      const activeEl = containerRef.current.querySelector('[data-active="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    }
  }, [currentIndex, route]);

  if (route.length === 0) return null;

  return (
    <div className="w-full max-w-md px-4 mx-auto mb-6">
      <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800 backdrop-blur-md shadow-md">
        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
          <LayersIcon className="w-3.5 h-3.5 text-zinc-500" />
          Route Progress
        </h3>

        {/* Scrollable track wrapper */}
        <div
          ref={containerRef}
          className="max-h-[340px] overflow-y-auto pr-2 custom-scrollbar flex flex-col gap-0"
        >
          {route.map((station, index) => {
            const isCompleted = index < currentIndex;
            const isActive = index === currentIndex;
            const isDestination = index === route.length - 1;
            
            // Check if this is a transfer station
            const isTransferNext = 
              index < route.length - 1 && 
              station.name === 'Majestic (Nadaprabhu Kempegowda)' &&
              route[index + 1].name === 'Majestic (Nadaprabhu Kempegowda)';
            
            const isTransferPrev =
              index > 0 &&
              station.name === 'Majestic (Nadaprabhu Kempegowda)' &&
              route[index - 1].name === 'Majestic (Nadaprabhu Kempegowda)';

            // Determine line coloring
            const theme = lineThemes[station.line];
            const nodeTextGlow = theme.textClass;
            const trackColor = theme.bgClass;

            return (
              <div 
                key={`${station.id}-${index}`} 
                className="flex flex-col w-full relative"
                data-active={isActive ? 'true' : 'false'}
              >
                {/* Visualizer Row */}
                <div className="flex items-start gap-4 min-h-[56px] relative">
                  
                  {/* Left Column: Node indicators and connectors */}
                  <div className="flex flex-col items-center w-8 shrink-0 relative self-stretch">
                    
                    {/* Upper track segment (drawn from current to next) */}
                    {index > 0 && (
                      <div
                        className={`absolute top-0 w-[3px] h-3 -translate-y-3 ${
                          index <= currentIndex
                            ? 'bg-zinc-700'
                            : (route[index - 1].line === 'Purple'
                                ? 'bg-violet-600/30'
                                : route[index - 1].line === 'Green'
                                  ? 'bg-emerald-600/30'
                                  : 'bg-yellow-500/30')
                        }`}
                      ></div>
                    )}

                    {/* Connecting line to the next station */}
                    {index < route.length - 1 && (
                      <div
                        className={`absolute top-6 bottom-0 w-[3px] ${
                          isTransferNext 
                            ? 'border-l-2 border-dashed border-zinc-600' 
                            : index < currentIndex 
                              ? 'bg-zinc-700' 
                              : trackColor
                        }`}
                      ></div>
                    )}

                    {/* Station Node Icon */}
                    <div className="z-10 mt-1.5 flex items-center justify-center">
                      {isDestination ? (
                        <div className={`p-1 rounded-full bg-zinc-950 border-2 border-red-500 shadow-md ${isActive ? 'glow-red' : ''}`}>
                          <Target className="w-4 h-4 text-red-500 animate-pulse" />
                        </div>
                      ) : isActive ? (
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center bg-zinc-950 border-2 ${
                          station.line === 'Purple'
                            ? 'border-violet-500 glow-purple'
                            : station.line === 'Green'
                              ? 'border-emerald-500 glow-green'
                              : 'border-yellow-500 glow-yellow'
                        }`}>
                          <Train className={`w-3 h-3 ${theme.textClass}`} />
                        </div>
                      ) : isCompleted ? (
                        <div className="w-3.5 h-3.5 rounded-full bg-zinc-700 border border-zinc-600 flex items-center justify-center">
                          <div className="w-1 h-1 rounded-full bg-zinc-500"></div>
                        </div>
                      ) : (
                        <div className={`w-3.5 h-3.5 rounded-full bg-zinc-950 border-2 ${
                          station.line === 'Purple'
                            ? 'border-violet-500/50'
                            : station.line === 'Green'
                              ? 'border-emerald-500/50'
                              : 'border-yellow-500/50'
                        }`}></div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Station Details */}
                  <div className="flex-1 pb-4 flex flex-col justify-center">
                    {/* If this is the second half of a Majestic transfer, display transfer info overlay */}
                    {isTransferPrev && (
                      <div className="mb-2 p-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-[10px] text-zinc-400 font-semibold flex items-center gap-1.5 w-max">
                        <RefreshCw className="w-3.5 h-3.5 text-violet-400 animate-spin-slow shrink-0" />
                        <span>Transfer here from {route[index - 1].line} to {station.line} Line</span>
                      </div>
                    )}

                    <div className="flex items-baseline gap-1.5">
                      <span
                        className={`text-sm font-bold tracking-tight transition duration-200 ${
                          isActive
                            ? 'text-white text-base'
                            : isCompleted
                              ? 'text-zinc-500 line-through decoration-zinc-700/50'
                              : 'text-zinc-300'
                        }`}
                      >
                        {station.name}
                      </span>
                      
                      {isActive && (
                        <span className={`text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800 ${nodeTextGlow}`}>
                          Current
                        </span>
                      )}
                      {isDestination && !isActive && (
                        <span className="text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-red-950/20 border border-red-900/20 text-red-400">
                          Target Stop
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-0.5 text-xs text-zinc-500">
                      <span className="font-semibold">{station.line} Line</span>
                      <span>•</span>
                      <span>Stop #{station.order}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// Internal icon wrapper to keep it clean
const LayersIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="m12 3-10 5 10 5 10-5-10-5Z" />
    <path d="m2 17 10 5 10-5" />
    <path d="m2 12 10 5 10-5" />
  </svg>
);
