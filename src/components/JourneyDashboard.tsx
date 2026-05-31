import React from 'react';
import type { MetroStation, AlertPreference } from '../types';
import { lineThemes } from '../data/metroStations';
import { MapPin, Bell, ChevronRight, HelpCircle } from 'lucide-react';

interface JourneyDashboardProps {
  currentStation: MetroStation | null;
  nextStation: MetroStation | null;
  destination: MetroStation | null;
  stationsRemaining: number;
  distanceRemaining: number;
  eta: number;
  progress: number;
  travelDirection: string;
  alertPreference: AlertPreference;
  onAlertPrefChange: (pref: AlertPreference) => void;
  onOpenManualOverride: () => void;
  onStopJourney: () => void;
  route: MetroStation[];
}

export const JourneyDashboard: React.FC<JourneyDashboardProps> = ({
  currentStation,
  nextStation,
  destination,
  stationsRemaining,
  distanceRemaining,
  eta,
  progress,
  travelDirection,
  alertPreference,
  onAlertPrefChange,
  onOpenManualOverride,
  onStopJourney,
  route,
}) => {
  const currentLine = currentStation?.line || 'Purple';
  const theme = lineThemes[currentLine];
  
  const accentColor = theme.textClass;
  const accentGlow = currentLine === 'Purple' 
    ? 'shadow-violet-950/20' 
    : currentLine === 'Green' 
      ? 'shadow-emerald-950/20' 
      : 'shadow-yellow-950/20';
  const progressBg = theme.bgClass;

  const currentIndex = currentStation ? route.findIndex((s) => s.id === currentStation.id) : -1;

  // Calculate remaining line changes and interchange stations
  let remainingLineChanges = 0;
  let remainingInterchanges: string[] = [];
  if (route && route.length > 0 && currentIndex !== -1) {
    for (let i = currentIndex; i < route.length - 1; i++) {
      if (route[i].line !== route[i + 1].line && route[i].name === route[i + 1].name) {
        remainingLineChanges++;
        if (!remainingInterchanges.includes(route[i].name)) {
          remainingInterchanges.push(route[i].name);
        }
      }
    }
  }

  // Find next interchange (if any)
  let nextInterchangeStation = '';
  let nextInterchangeSwitchTo = '';
  if (route && route.length > 0 && currentIndex !== -1) {
    for (let i = currentIndex; i < route.length - 1; i++) {
      if (route[i].line !== route[i + 1].line && route[i].name === route[i + 1].name) {
        nextInterchangeStation = route[i].name;
        nextInterchangeSwitchTo = route[i + 1].line;
        break;
      }
    }
  }

  // Shorten station names helper for layout cleanliness
  const getShortName = (fullName: string): string => {
    if (fullName.includes('Majestic')) return 'Majestic';
    if (fullName.includes('MG Road')) return 'MG Road';
    if (fullName.includes('Vidhana Soudha')) return 'Vidhana Soudha';
    if (fullName.includes('Hosahalli')) return 'Hosahalli';
    if (fullName.includes('Nayandahalli')) return 'Nayandahalli';
    return fullName;
  };

  return (
    <div className="w-full max-w-md px-4 py-4 mx-auto flex flex-col gap-4">
      {/* Header Info Panel */}
      <div className={`p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 backdrop-blur-md flex items-center justify-between`}>
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Direction of Travel</span>
          <span className="text-sm font-semibold text-white flex items-center gap-1">
            {travelDirection}
          </span>
        </div>
        <button
          onClick={onStopJourney}
          className="px-3 py-1.5 rounded-lg bg-red-950/20 hover:bg-red-950/50 border border-red-900/30 text-red-400 hover:text-red-300 font-semibold text-xs transition duration-200 cursor-pointer"
        >
          End Journey
        </button>
      </div>

      {/* 1. Journey Overview Card */}
      <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 shadow-lg flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2 animate-fade-in">
          <span className="text-[10px] font-black text-violet-400 uppercase tracking-widest flex items-center gap-1.5">
            🗺️ Journey Overview
          </span>
          <span className="text-[9px] text-zinc-500 font-extrabold uppercase tracking-widest">Live Briefing</span>
        </div>
        <div className="grid grid-cols-2 gap-3.5 text-xs">
          <div className="flex flex-col gap-0.5">
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Destination</span>
            <span className="font-extrabold text-white text-sm truncate">{destination?.name || 'Locating...'}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Stations Remaining</span>
            <span className="font-extrabold text-white text-sm">{stationsRemaining}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Estimated Time</span>
            <span className="font-extrabold text-violet-400 text-sm">{eta} min</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Current Line</span>
            <span className="font-extrabold text-white text-sm flex items-center gap-1">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${progressBg}`}></span>
              {currentStation?.line} Line
            </span>
          </div>
          <div className="flex flex-col gap-0.5 col-span-2 border-t border-zinc-800/30 pt-2">
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Direction</span>
            <span className="font-extrabold text-white text-xs leading-normal">{travelDirection}</span>
          </div>
          <div className="flex flex-col gap-0.5 border-t border-zinc-800/30 pt-2">
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Line Changes</span>
            <span className="font-extrabold text-white text-sm">{remainingLineChanges}</span>
          </div>
          {remainingLineChanges > 0 && (
            <div className="flex flex-col gap-0.5 border-t border-zinc-800/30 pt-2">
              <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Change At</span>
              <span className="font-extrabold text-amber-400 text-sm">{remainingInterchanges.map(getShortName).join(', ')}</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. Next Interchange Card */}
      {nextInterchangeStation !== '' && (
        <div className="p-4 rounded-2xl bg-amber-950/15 border border-amber-500/40 shadow-lg shadow-amber-950/15 flex flex-col gap-3 border-l-4">
          <div className="flex items-center justify-between border-b border-amber-900/30 pb-2">
            <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
              🔄 Next Interchange
            </span>
            <span className="text-[9px] text-amber-500 font-extrabold uppercase tracking-widest">Required</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="flex flex-col gap-0.5">
              <span className="text-[9px] font-bold text-amber-500/70 uppercase tracking-wider">Station</span>
              <span className="font-extrabold text-white text-sm">{nextInterchangeStation}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[9px] font-bold text-amber-500/70 uppercase tracking-wider">Switch To</span>
              <span className="font-extrabold text-white text-sm flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: lineThemes[nextInterchangeSwitchTo as 'Purple' | 'Green' | 'Yellow']?.color }}></span>
                {nextInterchangeSwitchTo} Line
              </span>
            </div>
            <div className="flex flex-col gap-0.5 col-span-2 border-t border-amber-900/10 pt-2">
              <span className="text-[9px] font-bold text-amber-500/70 uppercase tracking-wider">Direction</span>
              <span className="font-extrabold text-white text-sm">{destination?.name}</span>
            </div>
          </div>
        </div>
      )}

      {/* Grid of Key Journey Statistics */}
      <div className="grid grid-cols-2 gap-3.5">
        {/* 1. Stations Remaining (Giant Font) */}
        <div className="col-span-2 p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 shadow-md flex items-center justify-between relative overflow-hidden">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Stops Remaining</span>
            <span className="text-6xl font-black text-white tracking-tight mt-1">
              {stationsRemaining}
            </span>
          </div>
          <div className="flex flex-col items-end text-right">
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">ETA</span>
            <span className={`text-4xl font-extrabold tracking-tight mt-1 flex items-baseline gap-1 ${accentColor}`}>
              {eta}
              <span className="text-xs font-normal text-zinc-400 lowercase">mins</span>
            </span>
            <span className="text-[10px] text-zinc-500 mt-1">
              {distanceRemaining.toFixed(2)} km left
            </span>
          </div>
          {/* Subtle background track styling */}
          <div className="absolute right-0 bottom-0 top-0 w-24 opacity-5 pointer-events-none">
            <div className={`w-1 h-full mx-auto ${progressBg}`}></div>
          </div>
        </div>

        {/* 2. Current Station Card */}
        <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 flex flex-col gap-2 relative">
          <div className="flex items-center gap-1.5 text-zinc-500">
            <MapPin className="w-4 h-4 text-red-500 shrink-0" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Current Stop</span>
          </div>
          <span className="text-lg font-bold text-white leading-tight truncate">
            {currentStation?.name || 'Locating...'}
          </span>
          <div className="flex items-center justify-between mt-0.5">
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full w-max border ${theme.bgMutedClass} ${theme.textClass} ${theme.borderClass}`}>
              {currentStation?.line || 'Metro'} Line
            </span>
          </div>
        </div>

        {/* 3. Next Station Card */}
        <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-zinc-500">
            <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Next Stop</span>
          </div>
          <span className="text-lg font-bold text-white leading-tight truncate">
            {nextStation ? nextStation.name : 'Destination Approaching'}
          </span>
          <span className="text-[10px] text-zinc-500">
            {nextStation ? `Next stop: ${nextStation.line} Line` : 'Prepare to disembark'}
          </span>
        </div>

        {/* 4. Journey Progress Card */}
        <div className="col-span-2 p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 flex flex-col gap-3">
          <div className="flex justify-between items-center text-xs text-zinc-400">
            <span className="font-semibold">Journey Progress</span>
            <span className="font-bold text-white">{progress}% Complete</span>
          </div>
          <div className="w-full h-3 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800/80">
            <div
              className={`h-full rounded-full transition-all duration-500 ${progressBg} shadow-lg ${accentGlow}`}
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-[10px] text-zinc-500">
            <span className="truncate max-w-[45%] font-medium">{route[0]?.name}</span>
            <span className="truncate max-w-[45%] text-right font-medium">{destination?.name}</span>
          </div>
        </div>
      </div>

      {/* Notifications Control Section */}
      <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800 flex flex-col gap-3">
        <div className="flex items-center gap-2 text-zinc-300">
          <Bell className="w-4 h-4 text-violet-400" />
          <span className="text-xs font-bold uppercase tracking-wider">Arrival Alert Preferences</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(['arrival', '1stop', '2stops'] as AlertPreference[]).map((pref) => {
            const isSelected = alertPreference === pref;
            const label = pref === 'arrival' ? 'Arrival Only' : pref === '1stop' ? '1 Stop Before' : '2 Stops Before';
            return (
              <button
                key={pref}
                type="button"
                onClick={() => onAlertPrefChange(pref)}
                className={`py-2 px-1 rounded-xl font-semibold text-xs border text-center transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-violet-600/10 border-violet-500 text-white shadow-sm'
                    : 'bg-zinc-950/60 border-zinc-800/80 text-zinc-400 hover:text-zinc-300 hover:bg-zinc-900/50'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Manual GPS Fallback Button */}
      <button
        onClick={onOpenManualOverride}
        className="w-full py-3.5 px-4 rounded-xl bg-zinc-900/30 hover:bg-zinc-900/60 border border-zinc-800/80 text-zinc-400 hover:text-white font-medium text-xs flex items-center justify-center gap-2 transition duration-200 cursor-pointer"
      >
        <HelpCircle className="w-4 h-4 shrink-0 text-zinc-500" />
        Can't detect location? Adjust station manually
      </button>
    </div>
  );
};
