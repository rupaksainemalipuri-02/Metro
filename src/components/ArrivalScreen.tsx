import React, { useEffect } from 'react';
import type { MetroStation } from '../types';
import confetti from 'canvas-confetti';
import { Award, RefreshCw, Star } from 'lucide-react';

interface ArrivalScreenProps {
  destination: MetroStation | null;
  route: MetroStation[];
  onRestart: () => void;
}

export const ArrivalScreen: React.FC<ArrivalScreenProps> = ({ destination, route, onRestart }) => {
  
  useEffect(() => {
    // Launch a premium multi-burst confetti celebration
    const end = Date.now() + 2 * 1000;
    const colors = ['#7C3AED', '#10B981', '#F59E0B', '#EF4444'];

    (function frame() {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  }, []);

  const totalStops = route.length - 1;

  return (
    <div className="flex flex-col items-center justify-center flex-1 w-full max-w-md px-6 py-8 mx-auto animate-fade-in text-center">
      {/* Celebration Rings */}
      <div className="relative mb-8">
        <div className="absolute inset-0 rounded-full bg-violet-600/10 border border-violet-500/20 blur-xl animate-pulse scale-150"></div>
        <div className="relative z-10 w-24 h-24 rounded-full bg-zinc-900 border-2 border-violet-500 flex items-center justify-center shadow-lg shadow-violet-500/20 animate-scale-up">
          <Award className="w-12 h-12 text-violet-400 animate-bounce" />
        </div>
        {/* Floating Stars */}
        <Star className="absolute -top-2 -left-2 w-5 h-5 text-amber-400 animate-pulse" />
        <Star className="absolute -bottom-1 -right-2 w-4 h-4 text-emerald-400 animate-pulse delay-75" />
      </div>

      {/* Hero Title */}
      <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2">
        🎉 Arrived!
      </h1>
      <p className="text-zinc-400 text-sm mb-6 max-w-xs mx-auto">
        You have successfully reached your destination stop.
      </p>

      {/* Journey Stats Card */}
      <div className="w-full p-6 mb-8 rounded-2xl bg-zinc-900/60 border border-zinc-800 backdrop-blur-xl shadow-xl flex flex-col gap-4">
        <div>
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">Destination</span>
          <span className="text-2xl font-black text-white tracking-tight">
            {destination?.name || 'Your Stop'}
          </span>
          <span className="text-xs text-zinc-400 block mt-1">
            {destination?.line} Line • Stop #{destination?.order}
          </span>
        </div>

        <hr className="border-zinc-800" />

        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800/80">
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block mb-0.5">Stops Traveled</span>
            <span className="text-xl font-bold text-white">{totalStops}</span>
          </div>
          <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800/80">
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block mb-0.5">Line Transition</span>
            <span className="text-sm font-bold text-white truncate max-w-full block mt-1">
              {(() => {
                const uniqueLines = Array.from(new Set(route.map(s => s.line)));
                return uniqueLines.length > 1 ? uniqueLines.join(' ⇄ ') : `${destination?.line} Line`;
              })()}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="w-full flex flex-col gap-3">
        <button
          onClick={onRestart}
          className="w-full py-4 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 hover:scale-[1.01] active:scale-[0.99] border border-violet-500/20 text-white font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-violet-950/30 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4 shrink-0" />
          Plan Another Stop
        </button>
      </div>
    </div>
  );
};
