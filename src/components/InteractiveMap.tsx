import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { MetroStation, Coordinate } from '../types';
import { lineThemes } from '../data/metroStations';
import { purpleLinePath, greenLinePath, yellowLinePath } from '../data/metroLines';

// Inject pulse keyframe once into the document head
function ensureKeyframes() {
  if (document.getElementById('mm-keyframes')) return;
  const s = document.createElement('style');
  s.id = 'mm-keyframes';
  s.textContent = `
    @keyframes mmRipple {
      0%   { transform: translate(-50%,-50%) scale(0.5); opacity: 0.9; }
      100% { transform: translate(-50%,-50%) scale(3.5); opacity: 0; }
    }
  `;
  document.head.appendChild(s);
}

interface InteractiveMapProps {
  route: MetroStation[];
  currentIndex: number;
  currentCoordinates: Coordinate | null;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  route,
  currentIndex,
  currentCoordinates,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const polylinesRef = useRef<L.Polyline[]>([]);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const accuracyCircleRef = useRef<L.Circle | null>(null);
  const gpsWatchRef = useRef<number | null>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [gpsState, setGpsState] = useState<'pending' | 'on' | 'error'>('pending');
  const [realCoords, setRealCoords] = useState<Coordinate | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  // ── 1. Inject keyframes & start GPS watch on mount ──
  useEffect(() => {
    ensureKeyframes();

    if (!navigator.geolocation) {
      setTimeout(() => setGpsState('error'), 0);
      return;
    }

    // First get a fast position, then keep watching
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setRealCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        setGpsState('on');
      },
      () => setGpsState('error'),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 },
    );

    gpsWatchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setRealCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        setGpsState('on');
      },
      () => setGpsState('error'),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 2000 },
    );

    return () => {
      if (gpsWatchRef.current !== null) {
        navigator.geolocation.clearWatch(gpsWatchRef.current);
      }
    };
  }, []);

  // ── 2. Initialise Leaflet map ──
  useEffect(() => {
    if (!(isExpanded || isFullscreen)) return;
    if (!mapContainerRef.current || mapRef.current) return;

    const defaultCenter: [number, number] = [12.9716, 77.5946];
    const map = L.map(mapContainerRef.current, {
      zoomControl: false,
      attributionControl: false,
      preferCanvas: false, // canvas mode hides tiles in some browsers
    }).setView(defaultCenter, 13);

    // Primary: CartoDB dark — no API key, CDN-backed
    const cartoLayer = L.tileLayer(
      'https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
      { maxZoom: 19, crossOrigin: '' },
    );

    // Fallback: plain OSM (always works, lighter style)
    const osmLayer = L.tileLayer(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      { maxZoom: 19, crossOrigin: '' },
    );

    let fallbackUsed = false;
    cartoLayer.on('tileerror', () => {
      if (!fallbackUsed) {
        fallbackUsed = true;
        cartoLayer.remove();
        osmLayer.addTo(map);
      }
    });
    cartoLayer.addTo(map);

    L.control.zoom({ position: 'topright' }).addTo(map);

    // Background metro network tracks
    L.polyline(purpleLinePath, { color: '#7C3AED', weight: 3,   opacity: 0.25, dashArray: '3,7' }).addTo(map);
    L.polyline(greenLinePath,  { color: '#10B981', weight: 3,   opacity: 0.25, dashArray: '3,7' }).addTo(map);
    L.polyline(yellowLinePath, { color: '#FACC15', weight: 3,   opacity: 0.25, dashArray: '3,7' }).addTo(map);

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [isExpanded, isFullscreen]);

  // ── 3. Draw / redraw route + station markers ──
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    polylinesRef.current.forEach((p) => p.remove());
    polylinesRef.current = [];

    if (route.length === 0) return;

    // Route lines
    for (let i = 0; i < route.length - 1; i++) {
      const a = route[i], b = route[i + 1];
      const isTransfer = a.name === b.name && a.line !== b.line;
      polylinesRef.current.push(
        L.polyline([[a.latitude, a.longitude], [b.latitude, b.longitude]], {
          color: isTransfer ? '#6b7280' : lineThemes[a.line].color,
          weight: 5, opacity: 0.9,
          dashArray: isTransfer ? '5,5' : undefined,
        }).addTo(map),
      );
    }

    // Station dots
    route.forEach((station, idx) => {
      const isCurrent = idx === currentIndex;
      const isDest    = idx === route.length - 1;
      const isPassed  = idx < currentIndex;
      const color     = lineThemes[station.line].color;

      let bg = `border:2px solid ${color};background:#09090b;`;
      let pulse = '';
      if (isDest)    { bg = 'background:#ef4444;border:2px solid #fca5a5;'; pulse = 'red'; }
      else if (isCurrent) { bg = `background:${color};border:2px solid white;`; pulse = color; }
      else if (isPassed)  { bg = 'background:#27272a;border:1px solid #3f3f46;opacity:0.4;'; }

      const pulseHtml = pulse
        ? `<div style="position:absolute;top:50%;left:50%;width:100%;height:100%;border-radius:50%;background:${pulse};animation:mmRipple 1.6s ease-out infinite;"></div>`
        : '';

      const icon = L.divIcon({
        className: '',
        html: `<div style="position:relative;width:14px;height:14px;border-radius:50%;${bg}">${pulseHtml}</div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });

      markersRef.current.push(
        L.marker([station.latitude, station.longitude], { icon })
          .bindTooltip(station.name, {
            direction: 'top', offset: [0, -8], permanent: false,
            className: 'bg-zinc-900 border border-zinc-700 text-white text-[10px] font-bold rounded px-2 py-0.5',
          })
          .addTo(map),
      );
    });

    // Only fit bounds when no real GPS (so GPS location stays centred)
    if (!realCoords) {
      const lls = route.map((s) => [s.latitude, s.longitude] as [number, number]);
      try { 
        map.fitBounds(L.latLngBounds(lls), { padding: [40, 40] }); 
      } catch {
        console.warn('Unable to fit map bounds');
      }
    }
  }, [route, currentIndex, realCoords, isExpanded, isFullscreen]);

  // ── 4. Update / create user location marker ──
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const coords = realCoords ?? currentCoordinates;

    if (!coords) {
      userMarkerRef.current?.remove();
      userMarkerRef.current = null;
      accuracyCircleRef.current?.remove();
      accuracyCircleRef.current = null;
      return;
    }

    const { latitude: lat, longitude: lng } = coords;

    if (userMarkerRef.current) {
      // Just move existing marker
      userMarkerRef.current.setLatLng([lat, lng]);
      accuracyCircleRef.current?.setLatLng([lat, lng]);
    } else {
      // Accuracy ring (soft blue circle)
      accuracyCircleRef.current = L.circle([lat, lng], {
        radius: 80,
        color: '#3b82f6',
        fillColor: '#3b82f6',
        fillOpacity: 0.1,
        weight: 1.5,
        opacity: 0.5,
      }).addTo(map);

      // Blue dot marker — uses global keyframe already injected
      const icon = L.divIcon({
        className: '',
        html: `
          <div style="position:relative;width:22px;height:22px;display:flex;align-items:center;justify-content:center;">
            <div style="
              position:absolute;top:50%;left:50%;
              width:22px;height:22px;border-radius:50%;
              background:rgba(59,130,246,0.35);
              animation:mmRipple 1.8s ease-out infinite;
            "></div>
            <div style="
              position:relative;z-index:2;
              width:14px;height:14px;border-radius:50%;
              background:#2563eb;
              border:3px solid #ffffff;
              box-shadow:0 0 0 2px rgba(37,99,235,0.5), 0 2px 6px rgba(0,0,0,0.6);
            "></div>
          </div>
        `,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });

      userMarkerRef.current = L.marker([lat, lng], { icon, zIndexOffset: 9999 })
        .bindTooltip('📍 You are here', {
          direction: 'top', offset: [0, -14], permanent: false,
          className: 'bg-blue-900 border border-blue-600 text-white text-[10px] font-bold rounded px-2 py-0.5',
        })
        .addTo(map);
    }

    // Pan to user if we have real GPS
    if (realCoords) {
      map.panTo([lat, lng], { animate: true, duration: 0.7 });
    }
  }, [realCoords, currentCoordinates, isExpanded, isFullscreen]);

  // ── 5. Invalidate on fullscreen toggle ── fire several times so Leaflet always catches the resize
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const t1 = setTimeout(() => map.invalidateSize(), 50);
    const t2 = setTimeout(() => map.invalidateSize(), 200);
    const t3 = setTimeout(() => map.invalidateSize(), 500);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [isFullscreen]);

  const centreOnMe = () => {
    const c = realCoords ?? currentCoordinates;
    if (c && mapRef.current) {
      mapRef.current.flyTo([c.latitude, c.longitude], 16, { animate: true, duration: 0.8 });
    }
  };

  const gpsBadge =
    gpsState === 'on'    ? { label: '📍 GPS On',      cls: 'bg-blue-950/80 border-blue-700/60 text-blue-200', dot: 'bg-blue-400 animate-pulse' }
  : gpsState === 'error' ? { label: 'GPS Off',         cls: 'bg-red-950/80  border-red-700/60  text-red-300',  dot: 'bg-red-400' }
  :                        { label: 'Getting GPS…',    cls: 'bg-zinc-900/80 border-zinc-700/60 text-zinc-400', dot: 'bg-zinc-500 animate-pulse' };

  return (
    <>
      {/* Fullscreen backdrop */}
      {isFullscreen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998]" onClick={() => setIsFullscreen(false)} />
      )}

      <div
        style={isFullscreen ? {
          position: 'fixed',
          inset: '12px',
          zIndex: 9999,
          borderRadius: '1rem',
          overflow: 'hidden',
        } : undefined}
        className={isFullscreen ? 'shadow-2xl border border-zinc-700' : 'w-full'}
      >
        <div
          style={isFullscreen ? { position: 'relative', width: '100%', height: '100%' } : undefined}
          className={`relative rounded-2xl bg-zinc-900/50 border border-zinc-800 backdrop-blur-md shadow-md overflow-hidden`}
        >
          {/* Header row to toggle map visibility */}
          {!isFullscreen && (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-zinc-900/30 transition duration-150 cursor-pointer"
            >
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
                Route Map
              </span>
              <span className="text-xs font-semibold text-violet-400">
                {isExpanded ? 'Collapse' : 'Expand'}
              </span>
            </button>
          )}

          {/* Map content - render only if expanded or fullscreen */}
          {(isExpanded || isFullscreen) && (
            <div className={`relative p-1 ${!isFullscreen ? 'border-t border-zinc-800/50' : ''}`}>
              <div
                ref={mapContainerRef}
                style={{
                  width: '100%',
                  height: isFullscreen ? 'calc(100vh - 24px)' : '260px',
                  borderRadius: isFullscreen ? 0 : '0.75rem',
                  overflow: 'hidden',
                  background: '#09090b',
                }}
              />
              
              {/* Live Route badge */}
              <div className="absolute top-3 left-3 z-20 bg-zinc-950/85 border border-zinc-800/80 backdrop-blur-md px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-wider text-zinc-300 pointer-events-none flex items-center gap-1.5 shadow-md">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
                Live Route
              </div>

              {/* GPS badge */}
              <div className={`absolute top-3 left-[6.5rem] z-20 backdrop-blur-md px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-wider pointer-events-none flex items-center gap-1.5 shadow-md border ${gpsBadge.cls}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${gpsBadge.dot}`} />
                {gpsBadge.label}
              </div>

              {/* My Location button */}
              {(realCoords || currentCoordinates) && (
                <button
                  onClick={centreOnMe}
                  aria-label="Centre map on my location"
                  className="absolute bottom-3 left-3 z-20 bg-blue-900/90 border border-blue-700 backdrop-blur-md rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-blue-200 hover:text-white hover:bg-blue-800 transition-all duration-200 shadow-lg flex items-center gap-1.5"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <circle cx="12" cy="12" r="3" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 2v3m0 14v3M2 12h3m14 0h3" />
                  </svg>
                  My Location
                </button>
              )}

              {/* Fullscreen toggle */}
              <button
                onClick={() => setIsFullscreen((f) => !f)}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen map'}
                className="absolute bottom-3 right-3 z-20 bg-zinc-900/90 border border-zinc-700 backdrop-blur-md rounded-lg p-1.5 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-all duration-200 shadow-lg flex items-center justify-center"
              >
                {isFullscreen ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 9L4 4m0 0h5m-5 0v5M15 9l5-5m0 0h-5m5 0v5M9 15l-5 5m0 0h5m-5 0v-5M15 15l5 5m0 0h-5m5 0v-5" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-5h-4m4 0v4m0-4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                  </svg>
                )}
              </button>

              {/* Close button in fullscreen mode */}
              {isFullscreen && (
                <button
                  onClick={() => setIsFullscreen(false)}
                  className="absolute top-3 right-3 z-20 bg-zinc-900/90 border border-zinc-700 backdrop-blur-md rounded-lg px-3 py-1.5 text-[11px] font-bold text-zinc-200 hover:text-white hover:bg-zinc-800 transition-all shadow-lg flex items-center gap-1.5"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Close
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
