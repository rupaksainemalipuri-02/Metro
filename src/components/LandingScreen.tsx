import React, { useState, useEffect, useRef } from 'react';
import type { MetroStation } from '../types';
import { metroStations, lineThemes } from '../data/metroStations';
import { findNearestStation } from '../utils/geoUtils';
import { MapPin, Navigation, Compass, Search } from 'lucide-react';

interface LandingScreenProps {
  onStart: (startStation: MetroStation, destStation: MetroStation) => void;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({ onStart }) => {
  const [selectedStartId, setSelectedStartId] = useState<string>('');
  const [selectedDestId, setSelectedDestId] = useState<string>('');

  const [startSearchQuery, setStartSearchQuery] = useState<string>('');
  const [destSearchQuery, setDestSearchQuery] = useState<string>('');

  const [showStartSuggestions, setShowStartSuggestions] = useState<boolean>(false);
  const [showDestSuggestions, setShowDestSuggestions] = useState<boolean>(false);

  const [detectingGps, setDetectingGps] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const startContainerRef = useRef<HTMLDivElement>(null);
  const destContainerRef = useRef<HTMLDivElement>(null);

  const startStation = metroStations.find((s) => s.id === selectedStartId);
  const destStation = metroStations.find((s) => s.id === selectedDestId);

  // Close suggestions when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (startContainerRef.current && !startContainerRef.current.contains(event.target as Node)) {
        setShowStartSuggestions(false);
      }
      if (destContainerRef.current && !destContainerRef.current.contains(event.target as Node)) {
        setShowDestSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setGpsError('GPS location is not supported by your browser.');
      return;
    }

    setDetectingGps(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const nearest = findNearestStation(latitude, longitude, metroStations);
          setSelectedStartId(nearest.id);
          setStartSearchQuery(nearest.name);
          setDetectingGps(false);
        } catch (err) {
          console.error(err);
          setGpsError('Failed to identify nearest station.');
          setDetectingGps(false);
        }
      },
      (error) => {
        console.error(error);
        setGpsError('Location access denied or timed out.');
        setDetectingGps(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Filter & Sort suggestions
  const getFilteredSuggestions = (query: string, excludeId?: string) => {
    const trimmed = query.trim().toLowerCase();
    let list = metroStations;
    if (excludeId) {
      list = list.filter((s) => s.id !== excludeId);
    }
    if (!trimmed) return list;

    return list
      .filter((s) => s.name.toLowerCase().includes(trimmed) || s.line.toLowerCase().includes(trimmed))
      .sort((a, b) => {
        const aName = a.name.toLowerCase();
        const bName = b.name.toLowerCase();
        
        // Prioritize prefix matches
        const aStartsWith = aName.startsWith(trimmed);
        const bStartsWith = bName.startsWith(trimmed);
        
        if (aStartsWith && !bStartsWith) return -1;
        if (!aStartsWith && bStartsWith) return 1;
        
        return aName.localeCompare(bName);
      });
  };

  const startSuggestions = getFilteredSuggestions(startSearchQuery, selectedDestId);
  const destSuggestions = getFilteredSuggestions(destSearchQuery, selectedStartId);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();

    let finalStart = startStation;
    let finalDest = destStation;

    // Resolve start station if typed but not explicitly clicked in suggestions list
    if (!finalStart && startSearchQuery.trim()) {
      const query = startSearchQuery.trim().toLowerCase();
      const exact = metroStations.find((s) => s.name.toLowerCase() === query);
      if (exact) {
        finalStart = exact;
      } else {
        const filtered = getFilteredSuggestions(startSearchQuery);
        if (filtered.length > 0) {
          finalStart = filtered[0];
        }
      }
    }

    // Resolve dest station if typed but not explicitly clicked in suggestions list
    if (!finalDest && destSearchQuery.trim()) {
      const query = destSearchQuery.trim().toLowerCase();
      const exact = metroStations.find((s) => s.name.toLowerCase() === query && s.id !== finalStart?.id);
      if (exact) {
        finalDest = exact;
      } else {
        const filtered = getFilteredSuggestions(destSearchQuery, finalStart?.id);
        if (filtered.length > 0) {
          finalDest = filtered[0];
        }
      }
    }

    if (finalStart && finalDest && finalStart.id !== finalDest.id) {
      onStart(finalStart, finalDest);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center flex-1 w-full max-w-md px-6 py-8 mx-auto">
      {/* Brand Hero */}
      <div className="mb-10 text-center animate-fade-in">
        <div className="inline-flex items-center justify-center p-4 mb-4 rounded-full bg-violet-600/10 border border-violet-500/20 text-violet-400 ring-8 ring-violet-950/20">
          <Compass className="w-10 h-10 animate-spin-slow text-violet-500" />
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2">
          🚇 Metro<span className="text-violet-500">Mate</span>
        </h1>
        <p className="text-base text-zinc-400 max-w-xs mx-auto">
          Track your Bangalore Namma Metro journey and never miss your stop.
        </p>
      </div>

      {/* Main Form Card */}
      <form
        onSubmit={handleStart}
        className="w-full p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 backdrop-blur-xl shadow-xl flex flex-col gap-5"
      >
        {/* 1. Start Station (From) */}
        <div ref={startContainerRef} className="flex flex-col gap-2 relative">
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              From (Starting Station)
            </label>
            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={detectingGps}
              className="text-[10px] font-bold text-violet-400 hover:text-violet-300 flex items-center gap-1 cursor-pointer transition duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Compass className={`w-3 h-3 ${detectingGps ? 'animate-spin' : ''}`} />
              {detectingGps ? 'Detecting...' : 'Near Me'}
            </button>
          </div>
          <div className="relative font-medium">
            <input
              type="text"
              required
              placeholder="Type starting station..."
              value={startSearchQuery}
              onFocus={() => setShowStartSuggestions(true)}
              onChange={(e) => {
                setStartSearchQuery(e.target.value);
                setSelectedStartId(''); // reset selection ID on query change
                setShowStartSuggestions(true);
              }}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent text-sm cursor-text"
            />
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500">
              <Search className="w-4 h-4" />
            </div>
          </div>
          {gpsError && (
            <span className="text-[10px] text-red-400 font-semibold animate-fade-in px-1">
              ⚠️ {gpsError}
            </span>
          )}

          {/* Start Suggestions Dropdown */}
          {showStartSuggestions && startSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 z-50 rounded-xl bg-zinc-950/95 border border-zinc-800/80 backdrop-blur-xl shadow-2xl max-h-60 overflow-y-auto custom-scrollbar flex flex-col gap-0.5 p-1 animate-scale-up">
              {startSuggestions.map((station) => (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => {
                    setSelectedStartId(station.id);
                    setStartSearchQuery(station.name);
                    setShowStartSuggestions(false);
                  }}
                  className="w-full p-2.5 rounded-lg flex items-center justify-between text-left transition duration-150 hover:bg-zinc-900 text-zinc-200 hover:text-white text-xs font-semibold cursor-pointer"
                >
                  <span className="truncate pr-2">{station.name}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className="px-2 py-0.5 rounded text-[8px] font-extrabold text-black uppercase tracking-wider"
                      style={{ backgroundColor: lineThemes[station.line].color }}
                    >
                      {station.line}
                    </span>
                    {station.interchange && (
                      <span className="px-1.5 py-0.5 rounded text-[7px] font-bold bg-zinc-800 text-zinc-400 border border-zinc-700/50 uppercase tracking-wider">
                        Int
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Active Line Badge Indicator */}
          {startStation && (
            <div className="mt-1 flex items-center gap-1.5 animate-fade-in">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Line:</span>
              <span
                className="px-2.5 py-0.5 rounded-md text-[9px] font-extrabold text-black uppercase tracking-wider shadow-sm transition-all duration-300"
                style={{ backgroundColor: lineThemes[startStation.line].color }}
              >
                {startStation.line}
              </span>
              {startStation.interchange && (
                <span className="px-2 py-0.5 rounded-md text-[8px] font-extrabold bg-zinc-800 text-zinc-400 border border-zinc-700/80 uppercase tracking-wider">
                  Interchange
                </span>
              )}
            </div>
          )}
        </div>

        {/* 2. Destination Station (To) */}
        <div ref={destContainerRef} className="flex flex-col gap-2 relative">
          <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
            <Navigation className="w-3.5 h-3.5 text-violet-400" />
            To (Destination Station)
          </label>
          <div className="relative font-medium">
            <input
              type="text"
              required
              placeholder="Type destination station..."
              value={destSearchQuery}
              onFocus={() => setShowDestSuggestions(true)}
              onChange={(e) => {
                setDestSearchQuery(e.target.value);
                setSelectedDestId('');
                setShowDestSuggestions(true);
              }}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent text-sm cursor-text"
            />
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500">
              <Search className="w-4 h-4" />
            </div>
          </div>

          {/* Destination Suggestions Dropdown */}
          {showDestSuggestions && destSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 z-50 rounded-xl bg-zinc-950/95 border border-zinc-800/80 backdrop-blur-xl shadow-2xl max-h-60 overflow-y-auto custom-scrollbar flex flex-col gap-0.5 p-1 animate-scale-up">
              {destSuggestions.map((station) => (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => {
                    setSelectedDestId(station.id);
                    setDestSearchQuery(station.name);
                    setShowDestSuggestions(false);
                  }}
                  className="w-full p-2.5 rounded-lg flex items-center justify-between text-left transition duration-150 hover:bg-zinc-900 text-zinc-200 hover:text-white text-xs font-semibold cursor-pointer"
                >
                  <span className="truncate pr-2">{station.name}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className="px-2 py-0.5 rounded text-[8px] font-extrabold text-black uppercase tracking-wider"
                      style={{ backgroundColor: lineThemes[station.line].color }}
                    >
                      {station.line}
                    </span>
                    {station.interchange && (
                      <span className="px-1.5 py-0.5 rounded text-[7px] font-bold bg-zinc-800 text-zinc-400 border border-zinc-700/50 uppercase tracking-wider">
                        Int
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Active Line Badge Indicator */}
          {destStation && (
            <div className="mt-1 flex items-center gap-1.5 animate-fade-in">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Line:</span>
              <span
                className="px-2.5 py-0.5 rounded-md text-[9px] font-extrabold text-black uppercase tracking-wider shadow-sm transition-all duration-300"
                style={{ backgroundColor: lineThemes[destStation.line].color }}
              >
                {destStation.line}
              </span>
              {destStation.interchange && (
                <span className="px-2 py-0.5 rounded-md text-[8px] font-extrabold bg-zinc-800 text-zinc-400 border border-zinc-700/80 uppercase tracking-wider">
                  Interchange
                </span>
              )}
            </div>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!startSearchQuery.trim() || !destSearchQuery.trim()}
          className={`w-full py-3.5 px-4 mt-2 rounded-xl text-white font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-violet-950/20 ${
            !startSearchQuery.trim() || !destSearchQuery.trim()
              ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700/50'
              : 'bg-violet-600 hover:bg-violet-500 hover:scale-[1.01] active:scale-[0.99] border border-violet-500/20 hover:shadow-violet-500/20 hover:shadow-xl'
          }`}
        >
          Start Journey
        </button>
      </form>
    </div>
  );
};
