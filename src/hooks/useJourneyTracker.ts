import { useState, useEffect, useRef } from 'react';
import type { MetroStation, Coordinate, AlertPreference } from '../types';
import { calculateDistance, getRoute, calculateETA } from '../utils/geoUtils';
import { metroStations } from '../data/metroStations';
import {
  playApproachingChime,
  playInterchangeChime,
  playArrivalChime,
  unlockAudio,
} from '../utils/audioUtils';

const STATION_RADIUS_KM = 0.2; // 200 meters


export function useJourneyTracker() {
  const [journeyStarted, setJourneyStarted] = useState<boolean>(false);
  const [route, setRoute] = useState<MetroStation[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const [destination, setDestination] = useState<MetroStation | null>(null);
  
  const [currentCoordinates, setCurrentCoordinates] = useState<Coordinate | null>(null);
  const [isSimulated, setIsSimulated] = useState<boolean>(false);
  
  const [alertPreference, setAlertPreference] = useState<AlertPreference>(() => {
    const saved = localStorage.getItem('metromate_alert_pref');
    return (saved as AlertPreference) || '1stop';
  });

  const [isArrived, setIsArrived] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState<boolean>(false);
  
  // Notification flags to prevent duplicate alerts
  const [hasNotified1Stop, setHasNotified1Stop] = useState<boolean>(false);
  const [hasNotifiedArrival, setHasNotifiedArrival] = useState<boolean>(false);

  const [hasNotifiedInterchangePrepare, setHasNotifiedInterchangePrepare] = useState<string | null>(null);
  const [hasNotifiedInterchangeArrived, setHasNotifiedInterchangeArrived] = useState<string | null>(null);

  // Geolocation watch ID ref
  const watchIdRef = useRef<number | null>(null);

  // Simulation state
  const [simStep, setSimStep] = useState<number>(0); // 0 to 5 between stations
  const [autoSimInterval, setAutoSimInterval] = useState<boolean>(false);

  // Load and request notifications permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Save alert preference to localstorage
  const updateAlertPreference = (pref: AlertPreference) => {
    setAlertPreference(pref);
    localStorage.setItem('metromate_alert_pref', pref);
  };

  // Helper to trigger browser notifications and vibration
  const triggerNotification = (title: string, body: string) => {
    // 1. Browser Notification
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body,
          icon: '/favicon.ico',
        });
      } catch (e) {
        console.warn('Failed to create browser Notification object:', e);
      }
    }
    
    // 2. Vibration Feedback (e.g. Vibrate 200ms, pause 100ms, vibrate 200ms)
    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200]);
    }
  };

  // 3. Clear Geolocation tracking when journey stops
  const clearTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setGpsLoading(false);
  };

  // Start Journey
  const startJourney = async (startStation: MetroStation, destStation: MetroStation) => {
    // Unlock AudioContext on this user gesture so chimes work without interruption
    unlockAudio();

    setErrorMsg(null);
    setDestination(destStation);
    setIsArrived(false);
    setHasNotified1Stop(false);
    setHasNotifiedArrival(false);
    setHasNotifiedInterchangePrepare(null);
    setHasNotifiedInterchangeArrived(null);
    setSimStep(0);

    const computedRoute = getRoute(startStation.id, destStation.id, metroStations);
    if (computedRoute.length === 0) {
      setErrorMsg('Could not find a valid route between these stations.');
      return;
    }

    setRoute(computedRoute);
    setCurrentIndex(0);
    setCurrentCoordinates({
      latitude: startStation.latitude,
      longitude: startStation.longitude,
    });
    setJourneyStarted(true);
  };

  // Stop / Reset Journey
  const stopJourney = () => {
    clearTracking();
    setAutoSimInterval(false);
    setJourneyStarted(false);
    setRoute([]);
    setCurrentIndex(-1);
    setDestination(null);
    setCurrentCoordinates(null);
    setIsArrived(false);
    setHasNotified1Stop(false);
    setHasNotifiedArrival(false);
    setHasNotifiedInterchangePrepare(null);
    setHasNotifiedInterchangeArrived(null);
    setIsSimulated(false);
  };

  // Manually override/adjust current station
  const manuallySetCurrentStation = (stationId: string) => {
    const idx = route.findIndex((s) => s.id === stationId);
    if (idx !== -1) {
      setCurrentIndex(idx);
      const station = route[idx];
      setCurrentCoordinates({
        latitude: station.latitude,
        longitude: station.longitude,
      });
      setSimStep(0);
      
      // If we jump ahead, we check if we should reset/re-evaluate notifications
      if (idx === route.length - 1) {
        setIsArrived(true);
      } else {
        setIsArrived(false);
      }
    }
  };

  // Process new coordinates and check progression
  const handleLocationUpdate = (latitude: number, longitude: number) => {
    setCurrentCoordinates({ latitude, longitude });

    if (route.length === 0 || currentIndex === -1 || isArrived) return;

    // Check if we are at the destination
    const dest = route[route.length - 1];
    const distToDest = calculateDistance(latitude, longitude, dest.latitude, dest.longitude);

    if (distToDest <= STATION_RADIUS_KM) {
      setCurrentIndex(route.length - 1);
      setIsArrived(true);
      return;
    }

    // Check if we reached the next station in the route
    const nextIdx = currentIndex + 1;
    if (nextIdx < route.length) {
      const nextStation = route[nextIdx];
      const distToNext = calculateDistance(latitude, longitude, nextStation.latitude, nextStation.longitude);

      if (distToNext <= STATION_RADIUS_KM) {
        // Move progression forward
        setCurrentIndex(nextIdx);
        setSimStep(0);

        // Check if this new station is the destination
        if (nextIdx === route.length - 1) {
          setIsArrived(true);
        }
      }
    }
  };

  // Watch real position when journey is active and NOT simulated
  useEffect(() => {
    if (journeyStarted && !isSimulated && !isArrived) {
      if (navigator.geolocation) {
        watchIdRef.current = navigator.geolocation.watchPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            handleLocationUpdate(latitude, longitude);
          },
          (error) => {
            console.error('GPS Watch error:', error);
            setErrorMsg('GPS signal lost or unavailable.');
          },
          { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
        );
      }
    } else {
      clearTracking();
    }

    return () => clearTracking();
  }, [journeyStarted, isSimulated, route, currentIndex, isArrived]);

  // Notifications triggering effect
  useEffect(() => {
    if (!journeyStarted || route.length === 0 || currentIndex === -1) return;

    const stopsLeft = route.length - 1 - currentIndex;

    const getShortName = (fullName: string): string => {
      if (fullName.includes('Majestic')) return 'Majestic';
      return fullName;
    };

    // --- Destination Alerts ---

    // Arrival Notification (0 stops left)
    if (stopsLeft === 0 && !hasNotifiedArrival) {
      setHasNotifiedArrival(true);
      playArrivalChime();
      triggerNotification(
        '🚇 Arrived!',
        'You have arrived at your destination.'
      );
    }

    // 1 Stop Left Notification
    if (stopsLeft === 1 && !hasNotified1Stop) {
      setHasNotified1Stop(true);
      playApproachingChime();
      triggerNotification(
        '⚠️ Destination Approaching',
        'Your destination is next. Get ready to exit.'
      );
    }

    // --- Interchange Alerts ---

    // A. Next Station is Interchange (Prepare Switch)
    if (currentIndex + 2 < route.length) {
      const nextStation = route[currentIndex + 1];
      const afterNext = route[currentIndex + 2];

      if (nextStation.name === afterNext.name && nextStation.line !== afterNext.line) {
        if (hasNotifiedInterchangePrepare !== nextStation.id) {
          setHasNotifiedInterchangePrepare(nextStation.id);
          playInterchangeChime();
          triggerNotification(
            '🔄 Interchange Ahead',
            `Prepare to switch to ${afterNext.line} Line at ${getShortName(nextStation.name)}.`
          );
        }
      }
    }

    // B. Arrived at Interchange Station
    if (currentIndex + 1 < route.length) {
      const currentStation = route[currentIndex];
      const nextStation = route[currentIndex + 1];

      if (currentStation.name === nextStation.name && currentStation.line !== nextStation.line) {
        if (hasNotifiedInterchangeArrived !== currentStation.id) {
          setHasNotifiedInterchangeArrived(currentStation.id);
          playInterchangeChime();
          triggerNotification(
            '🚉 Exit Train',
            `You have reached ${getShortName(currentStation.name)}. Exit here and switch to ${nextStation.line} Line.`
          );
        }
      }
    }

  }, [
    currentIndex,
    route,
    journeyStarted,
    hasNotifiedArrival,
    hasNotified1Stop,
    hasNotifiedInterchangePrepare,
    hasNotifiedInterchangeArrived,
  ]);

  // --- SIMULATOR FUNCTIONS ---

  // Toggle simulator mode
  const toggleSimulation = (enable: boolean) => {
    setIsSimulated(enable);
    clearTracking();
    if (enable && route.length > 0 && currentIndex !== -1) {
      // Set to current station coordinates initially
      const station = route[currentIndex];
      setCurrentCoordinates({
        latitude: station.latitude,
        longitude: station.longitude,
      });
      setSimStep(0);
    }
  };

  // Simulates incremental movement from current station to next station
  const advanceSimulation = () => {
    if (!journeyStarted || route.length === 0 || currentIndex === -1 || isArrived) return;

    const nextIdx = currentIndex + 1;
    if (nextIdx >= route.length) return;

    const currStation = route[currentIndex];
    const nextStation = route[nextIdx];

    // Incremental step logic: 5 steps from A to B
    const nextStep = simStep + 1;
    if (nextStep >= 5) {
      // Teleport exactly to next station
      setSimStep(0);
      handleLocationUpdate(nextStation.latitude, nextStation.longitude);
    } else {
      setSimStep(nextStep);
      // Interpolate coordinates
      const ratio = nextStep / 5;
      const lat = currStation.latitude + (nextStation.latitude - currStation.latitude) * ratio;
      const lon = currStation.longitude + (nextStation.longitude - currStation.longitude) * ratio;
      setCurrentCoordinates({ latitude: lat, longitude: lon });
    }
  };

  // Instant teleport to the next station
  const teleportToNextStation = () => {
    if (!journeyStarted || route.length === 0 || currentIndex === -1 || isArrived) return;
    const nextIdx = currentIndex + 1;
    if (nextIdx < route.length) {
      setSimStep(0);
      handleLocationUpdate(route[nextIdx].latitude, route[nextIdx].longitude);
    }
  };

  // Introduce small random drift to coordinates
  const simulateGPSDrift = () => {
    if (!currentCoordinates) return;
    const driftLat = (Math.random() - 0.5) * 0.0005; // tiny drift
    const driftLon = (Math.random() - 0.5) * 0.0005;
    setCurrentCoordinates({
      latitude: currentCoordinates.latitude + driftLat,
      longitude: currentCoordinates.longitude + driftLon,
    });
  };

  // Autopilot interval simulation
  useEffect(() => {
    let timer: any = null;
    if (autoSimInterval && journeyStarted && isSimulated && !isArrived) {
      timer = setInterval(() => {
        advanceSimulation();
      }, 1500); // Step every 1.5 seconds
    } else {
      if (timer) clearInterval(timer);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [autoSimInterval, journeyStarted, isSimulated, currentIndex, simStep, isArrived, route]);

  // --- STATS COMPUTATION ---

  const currentStation = currentIndex !== -1 ? route[currentIndex] : null;
  const nextStation = (currentIndex !== -1 && currentIndex + 1 < route.length) ? route[currentIndex + 1] : null;
  const stationsRemaining = currentIndex !== -1 ? route.length - 1 - currentIndex : 0;

  // Calculate total route distance and distance traveled
  let totalDistance = 0;
  let distanceTraveled = 0;

  if (route.length > 1) {
    // Total route distance
    for (let i = 0; i < route.length - 1; i++) {
      totalDistance += calculateDistance(
        route[i].latitude,
        route[i].longitude,
        route[i + 1].latitude,
        route[i + 1].longitude
      );
    }

    if (currentIndex !== -1) {
      // Distance of fully completed segments
      for (let i = 0; i < currentIndex; i++) {
        distanceTraveled += calculateDistance(
          route[i].latitude,
          route[i].longitude,
          route[i + 1].latitude,
          route[i + 1].longitude
        );
      }

      // Fraction of current active segment completed
      if (currentIndex < route.length - 1 && currentCoordinates) {
        const curr = route[currentIndex];
        const next = route[currentIndex + 1];
        
        const distFromPrev = calculateDistance(
          curr.latitude,
          curr.longitude,
          currentCoordinates.latitude,
          currentCoordinates.longitude
        );
        const distToNext = calculateDistance(
          currentCoordinates.latitude,
          currentCoordinates.longitude,
          next.latitude,
          next.longitude
        );

        const segmentTotal = distFromPrev + distToNext;
        if (segmentTotal > 0) {
          const segmentFraction = distFromPrev / segmentTotal;
          const segmentDistance = calculateDistance(
            curr.latitude,
            curr.longitude,
            next.latitude,
            next.longitude
          );
          distanceTraveled += segmentFraction * segmentDistance;
        }
      }
    }
  }

  // Calculate distance remaining (along the tracks)
  let distanceRemaining = 0;
  if (journeyStarted && currentIndex !== -1 && currentCoordinates) {
    if (currentIndex < route.length - 1) {
      // Dist to next stop
      const next = route[currentIndex + 1];
      distanceRemaining += calculateDistance(
        currentCoordinates.latitude,
        currentCoordinates.longitude,
        next.latitude,
        next.longitude
      );
      // Sum of consecutive stations onwards
      for (let i = currentIndex + 1; i < route.length - 1; i++) {
        distanceRemaining += calculateDistance(
          route[i].latitude,
          route[i].longitude,
          route[i + 1].latitude,
          route[i + 1].longitude
        );
      }
    }
  }

  const eta = calculateETA(distanceRemaining);
  const progress = isArrived
    ? 100
    : totalDistance > 0
      ? Math.min(100, Math.max(0, Math.round((distanceTraveled / totalDistance) * 100)))
      : 0;

  // Get travel direction (from start to destination name)
  let travelDirection = '';
  if (route.length > 0) {
    const start = route[0];
    const end = route[route.length - 1];
    
    // Determine terminal direction based on which line the end station is on
    const terminalStations: Record<string, { start: string; end: string }> = {
      Purple: { start: 'Challaghatta', end: 'Whitefield (Kadugodi)' },
      Green: { start: 'Madavara', end: 'Silk Institute' },
      Yellow: { start: 'Rashtreeya Vidyalaya Road (RV Road)', end: 'Bommasandra' },
    };

    const lineTerminus = terminalStations[end.line];
    if (lineTerminus) {
      travelDirection = end.order > start.order
        ? `Towards ${lineTerminus.end}`
        : `Towards ${lineTerminus.start}`;
    } else {
      travelDirection = `Towards ${end.name}`;
    }
  }

  return {
    journeyStarted,
    route,
    currentIndex,
    currentStation,
    nextStation,
    destination,
    stationsRemaining,
    distanceRemaining,
    eta,
    progress,
    currentCoordinates,
    isSimulated,
    alertPreference,
    isArrived,
    errorMsg,
    gpsLoading,
    travelDirection,
    startJourney,
    stopJourney,
    manuallySetCurrentStation,
    updateAlertPreference,
    toggleSimulation,
    advanceSimulation,
    teleportToNextStation,
    simulateGPSDrift,
    autoSimInterval,
    setAutoSimInterval,
    setErrorMsg,
  };
}
