import React from 'react';
import type { MetroStation } from '../types';
import { lineThemes } from '../data/metroStations';
import { X, CheckCircle, Navigation } from 'lucide-react';

interface ManualFallbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  route: MetroStation[];
  currentIndex: number;
  onSelectStation: (stationId: string) => void;
}

export const ManualFallbackModal: React.FC<ManualFallbackModalProps> = ({
  isOpen,
  onClose,
  route,
  currentIndex,
  onSelectStation,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity duration-300"
      ></div>

      {/* Modal Dialog */}
      <div className="z-10 w-full max-w-sm overflow-hidden rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl flex flex-col max-h-[85vh] animate-scale-up">
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-violet-400" />
            <h3 className="font-bold text-white text-base">Adjust Location</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-zinc-400 hover:text-white transition duration-150 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Info label */}
        <div className="p-4 bg-zinc-950 border-b border-zinc-800/80 text-xs text-zinc-400 leading-normal">
          If your phone's GPS is inaccurate, select your actual current metro station from the list below to update tracking.
        </div>

        {/* Scrollable list of route stations */}
        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
          <div className="flex flex-col gap-1">
            {route.map((station, index) => {
              const isCurrent = index === currentIndex;

              return (
                <button
                  key={`${station.id}-fallback-${index}`}
                  onClick={() => {
                    onSelectStation(station.id);
                    onClose();
                  }}
                  className={`w-full p-3 rounded-xl flex items-center justify-between text-left transition-all duration-200 cursor-pointer ${
                    isCurrent
                      ? `${lineThemes[station.line].bgMutedClass} border ${lineThemes[station.line].borderClass} text-white`
                      : 'bg-transparent border border-transparent hover:bg-zinc-800/50 text-zinc-300'
                  }`}
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-bold leading-tight">{station.name}</span>
                    <span className="text-[10px] text-zinc-500 font-medium">
                      {station.line} Line • Stop #{station.order}
                    </span>
                  </div>

                  {isCurrent ? (
                    <CheckCircle className={`w-4 h-4 shrink-0 ${lineThemes[station.line].textClass}`} />
                  ) : (
                    <span className="text-[10px] font-bold text-zinc-600 border border-zinc-800 rounded px-1.5 py-0.5 bg-zinc-950">
                      Set Active
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-950 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold transition duration-150 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
