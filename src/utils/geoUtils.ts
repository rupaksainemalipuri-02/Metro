import type { MetroStation } from '../types';

/**
 * Calculates the distance between two GPS coordinates using the Haversine formula.
 * Returns the distance in kilometers.
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Finds the nearest metro station to a given coordinate.
 */
export function findNearestStation(
  lat: number,
  lon: number,
  stations: MetroStation[]
): MetroStation {
  if (stations.length === 0) {
    throw new Error("No stations available");
  }

  let minDistance = Infinity;
  let nearest = stations[0];

  for (const station of stations) {
    const dist = calculateDistance(lat, lon, station.latitude, station.longitude);
    if (dist < minDistance) {
      minDistance = dist;
      nearest = station;
    }
  }

  return nearest;
}

/**
 * Calculates the shortest path between start and end stations using BFS on the metro network.
 * Supports cross-line transfers through Majestic.
 */
export function getRoute(
  startId: string,
  endId: string,
  stations: MetroStation[]
): MetroStation[] {
  const startStation = stations.find((s) => s.id === startId);
  if (!startStation) return [];

  const queue: MetroStation[][] = [[startStation]];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const path = queue.shift()!;
    const lastNode = path[path.length - 1];

    if (!lastNode) continue;

    if (lastNode.id === endId) {
      return path;
    }

    if (!visited.has(lastNode.id)) {
      visited.add(lastNode.id);
      for (const neighborId of lastNode.connectedStations) {
        const neighbor = stations.find((s) => s.id === neighborId);
        if (neighbor && !visited.has(neighbor.id)) {
          queue.push([...path, neighbor]);
        }
      }
    }
  }

  return [];
}

/**
 * Calculates Estimated Time of Arrival (ETA) in minutes.
 * Assumes average train speed is 35 km/h (including station dwell time).
 */
export function calculateETA(distanceLeftKm: number): number {
  if (distanceLeftKm <= 0.05) return 0;
  
  const averageSpeedKmh = 35; // average metro speed in km/h
  const timeHours = distanceLeftKm / averageSpeedKmh;
  const timeMinutes = timeHours * 60;
  
  // Return minimum 1 minute if distance is positive, otherwise ceil
  return Math.max(1, Math.ceil(timeMinutes));
}
