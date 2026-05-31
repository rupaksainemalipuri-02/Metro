import { purpleLineStations, greenLineStations, yellowLineStations } from './metroStations';

export const purpleLinePath: [number, number][] = purpleLineStations.map(
  (s) => [s.latitude, s.longitude] as [number, number]
);

export const greenLinePath: [number, number][] = greenLineStations.map(
  (s) => [s.latitude, s.longitude] as [number, number]
);

export const yellowLinePath: [number, number][] = yellowLineStations.map(
  (s) => [s.latitude, s.longitude] as [number, number]
);
