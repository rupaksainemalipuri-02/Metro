import React, { useState, useRef } from 'react';
import type { MetroStation, AlertPreference, Coordinate } from '../types';
import { lineThemes } from '../data/metroStations';
import { Bell, MapPin } from 'lucide-react';
import { InteractiveMap } from './InteractiveMap';
import { RouteVisualizer } from './RouteVisualizer';

interface JourneyDashboardProps {
  currentStation: MetroStation | null;
  nextStation: MetroStation | null;
  destination: MetroStation | null;
  stationsRemaining: number;
  distanceRemaining: number;
  eta: number;
  progress: number;
  alertPreference: AlertPreference;
  onAlertPrefChange: (pref: AlertPreference) => void;
  onOpenManualOverride: () => void;
  onStopJourney: () => void;
  route: MetroStation[];
  currentIndex: number;
  currentCoordinates: Coordinate | null;
}

export const JourneyDashboard: React.FC<JourneyDashboardProps> = ({
  currentStation,
  nextStation,
  destination,
  stationsRemaining,
  distanceRemaining,
  eta,
  progress,
  alertPreference,
  onAlertPrefChange,
  onOpenManualOverride,
  onStopJourney,
  route,
  currentIndex,
  currentCoordinates,
}) => {
  const [isTimelineExpanded, setIsTimelineExpanded] = useState(false);
  const timelineRef = useRef<HTMLDivElement>(null);

  const currentLine = currentStation?.line || 'Yellow';
  const theme = lineThemes[currentLine];
  const progressBg = theme.bgClass;

  const borderGlow = currentLine === 'Purple' 
    ? 'border-violet-500/20 shadow-violet-950/10' 
    : currentLine === 'Green' 
      ? 'border-emerald-500/20 shadow-emerald-950/10' 
      : 'border-yellow-500/20 shadow-yellow-950/10';

  // 1. Calculate next interchange (if any)
  let nextInterchangeStation = '';
  let nextInterchangeSwitchTo = '';
  let interchangeIndexInRoute = -1;

  if (route && route.length > 0 && currentIndex !== -1) {
    for (let i = currentIndex; i < route.length - 1; i++) {
      if (route[i].line !== route[i + 1].line && route[i].name === route[i + 1].name) {
        nextInterchangeStation = route[i].name;
        nextInterchangeSwitchTo = route[i + 1].line;
        interchangeIndexInRoute = i;
        break;
      }
    }
  }

  // Calculate distinct stops remaining until upcoming interchange
  let stopsToInterchange = -1;
  if (interchangeIndexInRoute !== -1 && currentIndex !== -1) {
    // Count distinct stations between currentIndex and interchangeIndexInRoute
    let count = 0;
    for (let i = currentIndex; i < interchangeIndexInRoute; i++) {
      const isSecondHalf = i > 0 && 
        route[i].name === route[i - 1].name && 
        route[i].line !== route[i - 1].line;
      if (!isSecondHalf) {
        count++;
      }
    }
    stopsToInterchange = count;
  }

  const isInterchangeNear = stopsToInterchange !== -1 && stopsToInterchange < 5;

  const handleViewRouteDetails = () => {
    setIsTimelineExpanded(true);
    setTimeout(() => {
      timelineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  return (
    <div className="w-full flex flex-col">
      {/* 1. Sticky Active Journey Header */}
      <div className="sticky top-[53px] z-20 w-full bg-zinc-950/95 border-b border-zinc-900/80 px-4 py-3 flex items-center justify-between backdrop-blur-md shadow-md">
        <div className="flex flex-col gap-0.5 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-1.5 w-1.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
            </span>
            <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Journey Active</span>
          </div>
          <span className="text-xs font-bold text-white truncate max-w-[200px] sm:max-w-xs">
            {route[0]?.name} <span className="text-zinc-600 font-normal">→</span> {destination?.name}
          </span>
          <div className="flex items-center gap-2 mt-0.5 text-[10px] text-zinc-400 font-bold">
            <span className="text-violet-400">{eta} min left</span>
            <span className="text-zinc-700">•</span>
            <span>{stationsRemaining} stops left</span>
          </div>
        </div>
        <button
          onClick={onStopJourney}
          className="px-3 py-1.5 rounded-lg bg-red-950/20 hover:bg-red-950/50 border border-red-900/30 text-red-400 hover:text-red-300 font-bold text-xs transition duration-200 cursor-pointer shrink-0"
        >
          End Journey
        </button>
      </div>

      {/* Main layout container (Padded content) */}
      <div className="px-4 py-4 flex flex-col gap-4 max-w-md mx-auto w-full">
        {/* 2. Primary Hero Card — Current Journey Status */}
        <div className={`p-5 rounded-2xl bg-zinc-900/60 border ${borderGlow} shadow-xl flex flex-col gap-4 relative overflow-hidden`}>
          <div className="absolute -right-12 -top-12 w-28 h-28 rounded-full blur-3xl opacity-10 pointer-events-none" style={{ backgroundColor: theme.color }}></div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                Current Stop
              </span>
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${theme.bgMutedClass} ${theme.textClass} ${theme.borderClass} flex items-center gap-1`}>
                <span className={`w-1.5 h-1.5 rounded-full ${theme.bgClass}`}></span>
                {currentLine} Line
              </span>
            </div>
            <h2 className="text-3xl font-black text-white tracking-tight leading-tight mt-1">
              {currentStation?.name || 'Locating...'}
            </h2>
          </div>

          <div className="h-[1px] bg-zinc-800/60 w-full"></div>

          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
              ⏭️ Next Stop
            </span>
            <span className="text-lg font-bold text-zinc-100 mt-1">
              {nextStation ? nextStation.name : 'Destination Approaching'}
            </span>
          </div>

          <div className="flex flex-col gap-2 mt-1">
            <div className="flex justify-between items-center text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
              <span>Progress</span>
              <span className="text-white">{progress}% Complete</span>
            </div>
            <div className="w-full h-2.5 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800/80">
              <div
                className={`h-full rounded-full transition-all duration-500 ${progressBg} shadow-lg`}
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* 3. Upcoming Interchange Card */}
        {nextInterchangeStation && (
          <>
            {isInterchangeNear ? (
              /* Expanded State: < 5 stops remaining */
              <div className="p-4 rounded-2xl bg-amber-950/15 border border-amber-500/30 shadow-lg flex flex-col gap-3 relative overflow-hidden border-l-4">
                <div className="flex items-center justify-between border-b border-amber-900/20 pb-2 animate-fade-in">
                  <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
                    🔄 Next Interchange
                  </span>
                  <span className="text-[9px] text-amber-500 font-extrabold uppercase tracking-widest">
                    {stopsToInterchange === 0 ? 'At Station' : `${stopsToInterchange} stops away`}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9px] font-bold text-amber-500/70 uppercase tracking-wider">Station</span>
                    <span className="font-extrabold text-white text-sm">{nextInterchangeStation}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9px] font-bold text-amber-500/70 uppercase tracking-wider">Switch</span>
                    <span className="font-extrabold text-white text-sm flex items-center gap-1.5">
                      {currentStation?.line} Line <span className="text-zinc-500 font-normal">→</span> {nextInterchangeSwitchTo} Line
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-amber-900/10 pt-2.5 mt-0.5">
                  <span className="text-[10px] font-bold text-amber-300">
                    {stopsToInterchange === 0 
                      ? 'Change train lines now!' 
                      : `Change lines in ${stopsToInterchange} stop${stopsToInterchange > 1 ? 's' : ''}`}
                  </span>
                  <button
                    type="button"
                    onClick={handleViewRouteDetails}
                    className="text-[10px] font-bold text-amber-400 hover:text-amber-300 transition duration-150 cursor-pointer"
                  >
                    View Route Details →
                  </button>
                </div>
              </div>
            ) : (
              /* Compact State: >= 5 stops remaining */
              <div className="p-3 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 flex items-center justify-between hover:bg-zinc-900/60 transition duration-150">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-sm shrink-0">🔄</span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Upcoming Interchange</span>
                    <span className="text-xs font-bold text-white truncate">
                      {nextInterchangeStation} ({stopsToInterchange} stops away)
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleViewRouteDetails}
                  className="text-[10px] font-bold text-violet-400 hover:text-violet-300 cursor-pointer shrink-0"
                >
                  View Route Details
                </button>
              </div>
            )}
          </>
        )}

        {/* 4. Arrival Card */}
        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800/85 flex justify-between items-center text-xs">
          <div className="flex flex-col gap-0.5">
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Destination</span>
            <span className="font-extrabold text-white text-sm truncate max-w-[130px] sm:max-w-[200px]">{destination?.name || 'Locating...'}</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end gap-0.5">
              <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Arrival ETA</span>
              <span className="font-extrabold text-violet-400 text-sm">{eta} min</span>
            </div>
            <div className="flex flex-col items-end gap-0.5">
              <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Distance</span>
              <span className="font-extrabold text-white text-sm">{distanceRemaining.toFixed(1)} km</span>
            </div>
          </div>
        </div>

        {/* 5. Route Progress Timeline */}
        <div ref={timelineRef} className="scroll-mt-36">
          <RouteVisualizer
            route={route}
            currentIndex={currentIndex}
            isExpanded={isTimelineExpanded}
            onToggleExpand={() => setIsTimelineExpanded(!isTimelineExpanded)}
          />
        </div>

        {/* 6. Route Map (Collapsible Internally) */}
        <InteractiveMap
          route={route}
          currentIndex={currentIndex}
          currentCoordinates={currentCoordinates}
        />

        {/* 7. Arrival Alert Preferences */}
        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-zinc-400">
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

        {/* 8. Manual Location Adjustment Link */}
        <div className="flex justify-center mt-2 pb-6">
          <button
            onClick={onOpenManualOverride}
            className="text-zinc-500 hover:text-zinc-300 text-xs font-semibold flex items-center gap-1 cursor-pointer transition duration-150"
          >
            Can't detect your location? Adjust station manually <span className="text-zinc-600 font-bold">→</span>
          </button>
        </div>
      </div>
    </div>
  );
};
