export interface MetroStation {
  id: string;
  name: string;
  line: 'Purple' | 'Green' | 'Yellow';
  order: number;
  latitude: number;
  longitude: number;
  interchange: boolean;
  connectedStations: string[];
}

export interface Coordinate {
  latitude: number;
  longitude: number;
}

export type AlertPreference = 'arrival' | '1stop' | '2stops';

export interface JourneyState {
  destination: MetroStation | null;
  currentStation: MetroStation | null;
  nextStation: MetroStation | null;
  route: MetroStation[];
  stationsRemaining: number;
  eta: number; // in minutes
  journeyStarted: boolean;
  alertPreference: AlertPreference;
  currentCoordinates: Coordinate | null;
  isArrived: boolean;
  isSimulated: boolean;
}
