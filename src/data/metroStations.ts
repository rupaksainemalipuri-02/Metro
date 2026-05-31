import type { MetroStation } from '../types';

export interface LineTheme {
  name: 'Purple' | 'Green' | 'Yellow';
  color: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  bgMutedClass: string;
  glowClass: string;
}

export const lineThemes: Record<'Purple' | 'Green' | 'Yellow', LineTheme> = {
  Purple: {
    name: 'Purple',
    color: '#7C3AED',
    bgClass: 'bg-violet-600',
    textClass: 'text-violet-400',
    borderClass: 'border-violet-500/20',
    bgMutedClass: 'bg-violet-950/20',
    glowClass: 'glow-purple',
  },
  Green: {
    name: 'Green',
    color: '#10B981',
    bgClass: 'bg-emerald-600',
    textClass: 'text-emerald-400',
    borderClass: 'border-emerald-500/20',
    bgMutedClass: 'bg-emerald-950/20',
    glowClass: 'glow-green',
  },
  Yellow: {
    name: 'Yellow',
    color: '#FACC15',
    bgClass: 'bg-yellow-500',
    textClass: 'text-yellow-400',
    borderClass: 'border-yellow-500/20',
    bgMutedClass: 'bg-yellow-950/20',
    glowClass: 'glow-yellow',
  },
};

const rawMetroStations: Omit<MetroStation, 'connectedStations'>[] = [
  // ==================== PURPLE LINE ====================
  { id: 'challaghatta', name: 'Challaghatta', line: 'Purple', order: 1, latitude: 12.897354, longitude: 77.461288, interchange: false },
  { id: 'kengeri', name: 'Kengeri', line: 'Purple', order: 2, latitude: 12.917657, longitude: 77.483757, interchange: false },
  { id: 'kengeri-bus-terminal', name: 'Kengeri Bus Terminal', line: 'Purple', order: 3, latitude: 12.914689, longitude: 77.487856, interchange: false },
  { id: 'pattanagere', name: 'Pattanagere', line: 'Purple', order: 4, latitude: 12.924250, longitude: 77.498351, interchange: false },
  { id: 'jnanabharathi', name: 'Jnanabharathi', line: 'Purple', order: 5, latitude: 12.935436, longitude: 77.512406, interchange: false },
  { id: 'rajarajeshwari-nagar', name: 'Rajarajeshwari Nagar', line: 'Purple', order: 6, latitude: 12.936600, longitude: 77.519679, interchange: false },
  { id: 'nayandahalli', name: 'Pantharapalya (Nayandahalli)', line: 'Purple', order: 7, latitude: 12.941671, longitude: 77.525117, interchange: false },
  { id: 'mysuru-road', name: 'Mysore Road', line: 'Purple', order: 8, latitude: 12.946718, longitude: 77.530159, interchange: false },
  { id: 'deepanjali-nagar', name: 'Deepanjali Nagar', line: 'Purple', order: 9, latitude: 12.952058, longitude: 77.537012, interchange: false },
  { id: 'attiguppe', name: 'Attiguppe', line: 'Purple', order: 10, latitude: 12.961893, longitude: 77.533579, interchange: false },
  { id: 'vijayanagar', name: 'Vijayanagar', line: 'Purple', order: 11, latitude: 12.970956, longitude: 77.537404, interchange: false },
  { id: 'hosahalli', name: 'Sri Balagangadharanatha Swamiji (Hosahalli)', line: 'Purple', order: 12, latitude: 12.974293, longitude: 77.545621, interchange: false },
  { id: 'magadi-road', name: 'Magadi Road', line: 'Purple', order: 13, latitude: 12.975632, longitude: 77.555352, interchange: false },
  { id: 'city-railway-station', name: 'Krantivira Sangolli Rayanna (KSR) Railway Station', line: 'Purple', order: 14, latitude: 12.975877, longitude: 77.565377, interchange: false },
  { id: 'majestic-purple', name: 'Nadaprabhu Kempegowda Station, Majestic', line: 'Purple', order: 15, latitude: 12.975708, longitude: 77.572876, interchange: true },
  { id: 'central-college', name: 'Sir M. Visvesvaraya', line: 'Purple', order: 16, latitude: 12.974520, longitude: 77.584220, interchange: false },
  { id: 'vidhana-soudha', name: 'Dr. B. R. Ambedkar Station, Vidhana Soudha', line: 'Purple', order: 17, latitude: 12.978742, longitude: 77.591639, interchange: false },
  { id: 'cubbon-park', name: 'Cubbon Park', line: 'Purple', order: 18, latitude: 12.980958, longitude: 77.597576, interchange: false },
  { id: 'mg-road-purple', name: 'Mahatma Gandhi Road', line: 'Purple', order: 19, latitude: 12.975526, longitude: 77.606790, interchange: false },
  { id: 'trinity', name: 'Trinity', line: 'Purple', order: 20, latitude: 12.973022, longitude: 77.617020, interchange: false },
  { id: 'halasuru', name: 'Halasuru', line: 'Purple', order: 21, latitude: 12.976499, longitude: 77.626686, interchange: false },
  { id: 'indiranagar', name: 'Indiranagar', line: 'Purple', order: 22, latitude: 12.978333, longitude: 77.638661, interchange: false },
  { id: 'sv-road', name: 'Swami Vivekananda Road', line: 'Purple', order: 23, latitude: 12.985931, longitude: 77.644897, interchange: false },
  { id: 'baiyappanahalli', name: 'Baiyappanahalli', line: 'Purple', order: 24, latitude: 12.990759, longitude: 77.652361, interchange: false },
  { id: 'benniganahalli', name: 'Benniganahalli', line: 'Purple', order: 25, latitude: 12.996516, longitude: 77.668462, interchange: false },
  { id: 'kr-puram-purple', name: 'Krishnarajapura (K.R. Puram)', line: 'Purple', order: 26, latitude: 12.999902, longitude: 77.677670, interchange: true },
  { id: 'singayyanapalya', name: 'Singayyanapalya', line: 'Purple', order: 27, latitude: 12.996545, longitude: 77.692718, interchange: false },
  { id: 'garudacharpalya', name: 'Garudacharpalya', line: 'Purple', order: 28, latitude: 12.993450, longitude: 77.703677, interchange: false },
  { id: 'hoodi', name: 'Hoodi', line: 'Purple', order: 29, latitude: 12.988803, longitude: 77.711326, interchange: false },
  { id: 'seetharamapalya', name: 'Seetharamapalya', line: 'Purple', order: 30, latitude: 12.980856, longitude: 77.708785, interchange: false },
  { id: 'kundalahalli', name: 'Kundalahalli', line: 'Purple', order: 31, latitude: 12.977594, longitude: 77.715559, interchange: false },
  { id: 'nallurhalli', name: 'Nallurhalli', line: 'Purple', order: 32, latitude: 12.976641, longitude: 77.724885, interchange: false },
  { id: 'sri-sathya-sai-hospital', name: 'Sri Sathya Sai Hospital', line: 'Purple', order: 33, latitude: 12.981195, longitude: 77.727536, interchange: false },
  { id: 'pattandur-agrahara', name: 'Pattandur Agrahara', line: 'Purple', order: 34, latitude: 12.987639, longitude: 77.737772, interchange: false },
  { id: 'kadugodi-tree-park', name: 'Kadugodi Tree Park', line: 'Purple', order: 35, latitude: 12.985650, longitude: 77.747012, interchange: false },
  { id: 'hopefarm-channasandra', name: 'Hopefarm Channasandra', line: 'Purple', order: 36, latitude: 12.987343, longitude: 77.753803, interchange: false },
  { id: 'whitefield-kadugodi', name: 'Whitefield (Kadugodi)', line: 'Purple', order: 37, latitude: 12.995743, longitude: 77.757949, interchange: false },

  // ==================== GREEN LINE ====================
  { id: 'madavara', name: 'Madavara', line: 'Green', order: 1, latitude: 13.057421, longitude: 77.472806, interchange: false },
  { id: 'chikkabidarakallu', name: 'Chikkabidarakallu', line: 'Green', order: 2, latitude: 13.052362, longitude: 77.487915, interchange: false },
  { id: 'manjunathanagara', name: 'Manjunathanagara', line: 'Green', order: 3, latitude: 13.050090, longitude: 77.494446, interchange: false },
  { id: 'nagasandra', name: 'Nagasandra', line: 'Green', order: 4, latitude: 13.047954, longitude: 77.500142, interchange: false },
  { id: 'dasarahalli', name: 'Dasarahalli', line: 'Green', order: 5, latitude: 13.043261, longitude: 77.512553, interchange: false },
  { id: 'jalahalli', name: 'Jalahalli', line: 'Green', order: 6, latitude: 13.039410, longitude: 77.519735, interchange: false },
  { id: 'peenya-industry', name: 'Peenya Industry', line: 'Green', order: 7, latitude: 13.036318, longitude: 77.525492, interchange: false },
  { id: 'peenya', name: 'Peenya', line: 'Green', order: 8, latitude: 13.033019, longitude: 77.533201, interchange: false },
  { id: 'goraguntepalya', name: 'Goraguntepalya', line: 'Green', order: 9, latitude: 13.028332, longitude: 77.540848, interchange: false },
  { id: 'yeshwanthpur', name: 'Yeshwanthpur', line: 'Green', order: 10, latitude: 13.023268, longitude: 77.549875, interchange: false },
  { id: 'sandal-soap', name: 'Sandal Soap Factory', line: 'Green', order: 11, latitude: 13.014654, longitude: 77.553984, interchange: false },
  { id: 'mahalakshmi', name: 'Mahalakshmi', line: 'Green', order: 12, latitude: 13.008047, longitude: 77.548807, interchange: false },
  { id: 'rajajinagar', name: 'Rajajinagar', line: 'Green', order: 13, latitude: 13.000525, longitude: 77.549657, interchange: false },
  { id: 'kuvempu-road', name: 'Mahakavi Kuvempu Road', line: 'Green', order: 14, latitude: 12.998530, longitude: 77.556899, interchange: false },
  { id: 'srirampura', name: 'Srirampura', line: 'Green', order: 15, latitude: 12.996525, longitude: 77.563196, interchange: false },
  { id: 'sampige-road', name: 'Mantri Square Sampige Road', line: 'Green', order: 16, latitude: 12.990463, longitude: 77.570729, interchange: false },
  { id: 'majestic-green', name: 'Nadaprabhu Kempegowda Station, Majestic', line: 'Green', order: 17, latitude: 12.975708, longitude: 77.572876, interchange: true },
  { id: 'chickpete', name: 'Chickpete', line: 'Green', order: 18, latitude: 12.966897, longitude: 77.574557, interchange: false },
  { id: 'kr-market', name: 'Krishna Rajendra Market', line: 'Green', order: 19, latitude: 12.960879, longitude: 77.574658, interchange: false },
  { id: 'national-college', name: 'National College', line: 'Green', order: 20, latitude: 12.950527, longitude: 77.573690, interchange: false },
  { id: 'lalbagh', name: 'Lalbagh', line: 'Green', order: 21, latitude: 12.946526, longitude: 77.580016, interchange: false },
  { id: 'south-end-circle', name: 'South End Circle', line: 'Green', order: 22, latitude: 12.938257, longitude: 77.580056, interchange: false },
  { id: 'jayanagar', name: 'Jayanagar', line: 'Green', order: 23, latitude: 12.929507, longitude: 77.580144, interchange: false },
  { id: 'rv-road-green', name: 'Rashtreeya Vidyalaya Road (RV Road)', line: 'Green', order: 24, latitude: 12.921581, longitude: 77.580202, interchange: true },
  { id: 'banashankari', name: 'Banashankari', line: 'Green', order: 25, latitude: 12.915221, longitude: 77.573598, interchange: false },
  { id: 'jp-nagar', name: 'Jaya Prakash (JP) Nagar', line: 'Green', order: 26, latitude: 12.907475, longitude: 77.573128, interchange: false },
  { id: 'yelachenahalli', name: 'Yelachenahalli', line: 'Green', order: 27, latitude: 12.896050, longitude: 77.570119, interchange: false },
  { id: 'konanakunte-cross', name: 'Konanakunte Cross', line: 'Green', order: 28, latitude: 12.888967, longitude: 77.562667, interchange: false },
  { id: 'doddakallasandra', name: 'Doddakallasandra', line: 'Green', order: 29, latitude: 12.884643, longitude: 77.552755, interchange: false },
  { id: 'vajrahalli', name: 'Vajrahalli', line: 'Green', order: 30, latitude: 12.877450, longitude: 77.544590, interchange: false },
  { id: 'thalaghattapura', name: 'Thalaghattapura', line: 'Green', order: 31, latitude: 12.871410, longitude: 77.538396, interchange: false },
  { id: 'silk-institute', name: 'Silk Institute', line: 'Green', order: 32, latitude: 12.861730, longitude: 77.529955, interchange: false },

  // ==================== YELLOW LINE ====================
  { id: 'rv-road-yellow', name: 'Rashtreeya Vidyalaya Road (RV Road)', line: 'Yellow', order: 1, latitude: 12.921581, longitude: 77.580202, interchange: true },
  { id: 'ragigudda', name: 'Ragigudda', line: 'Yellow', order: 2, latitude: 12.917081, longitude: 77.588302, interchange: false },
  { id: 'jayadeva-hospital', name: 'Jayadeva Hospital', line: 'Yellow', order: 3, latitude: 12.916731, longitude: 77.599966, interchange: false },
  { id: 'btm-layout', name: 'BTM Layout', line: 'Yellow', order: 4, latitude: 12.916588, longitude: 77.608118, interchange: false },
  { id: 'silk-board-yellow', name: 'Central Silk Board', line: 'Yellow', order: 5, latitude: 12.916582, longitude: 77.620567, interchange: true },
  { id: 'bommanahalli', name: 'Bommanahalli', line: 'Yellow', order: 6, latitude: 12.910616, longitude: 77.626478, interchange: false },
  { id: 'hongasandra', name: 'Hongasandra', line: 'Yellow', order: 7, latitude: 12.901695, longitude: 77.631986, interchange: false },
  { id: 'kudlu-gate', name: 'Kudlu Gate', line: 'Yellow', order: 8, latitude: 12.889926, longitude: 77.639216, interchange: false },
  { id: 'singasandra', name: 'Singasandra', line: 'Yellow', order: 9, latitude: 12.880818, longitude: 77.644846, interchange: false },
  { id: 'hosa-road', name: 'Hosa Road', line: 'Yellow', order: 10, latitude: 12.870749, longitude: 77.652447, interchange: false },
  { id: 'beratena-agrahara', name: 'Beratena Agrahara', line: 'Yellow', order: 11, latitude: 12.863867, longitude: 77.657862, interchange: false },
  { id: 'konappana-agrahara', name: 'Infosys Foundation Konappana Agrahara', line: 'Yellow', order: 12, latitude: 12.846413, longitude: 77.671166, interchange: false },
  { id: 'electronic-city', name: 'Electronic City', line: 'Yellow', order: 13, latitude: 12.856505, longitude: 77.663523, interchange: false },
  { id: 'huskur-road', name: 'Huskur Road', line: 'Yellow', order: 14, latitude: 12.839157, longitude: 77.677372, interchange: false },
  { id: 'hebbagodi', name: 'Biocon Hebbagodi', line: 'Yellow', order: 15, latitude: 12.829033, longitude: 77.681374, interchange: false },
  { id: 'bommasandra', name: 'Bommasandra', line: 'Yellow', order: 16, latitude: 12.819394, longitude: 77.688345, interchange: false },

];

export const metroStations: MetroStation[] = rawMetroStations.map((s) => ({
  ...s,
  connectedStations: [],
}));

// Build proper graph connections
const stationsByLine: { [line: string]: MetroStation[] } = {};
for (const station of metroStations) {
  if (!stationsByLine[station.line]) {
    stationsByLine[station.line] = [];
  }
  stationsByLine[station.line].push(station);
}

// Connect consecutive stations along each line
for (const line in stationsByLine) {
  const lineStations = [...stationsByLine[line]].sort((a, b) => a.order - b.order);
  for (let i = 0; i < lineStations.length; i++) {
    const current = lineStations[i];
    if (i > 0) {
      current.connectedStations.push(lineStations[i - 1].id);
    }
    if (i < lineStations.length - 1) {
      current.connectedStations.push(lineStations[i + 1].id);
    }
  }
}

// Connect interchange stations (same name, different line)
for (let i = 0; i < metroStations.length; i++) {
  for (let j = i + 1; j < metroStations.length; j++) {
    const s1 = metroStations[i];
    const s2 = metroStations[j];
    if (s1.name === s2.name && s1.id !== s2.id) {
      s1.connectedStations.push(s2.id);
      s2.connectedStations.push(s1.id);
    }
  }
}

// Helper Exports filtering by line
export const purpleLineStations = metroStations.filter((s) => s.line === 'Purple');
export const greenLineStations = metroStations.filter((s) => s.line === 'Green');
export const yellowLineStations = metroStations.filter((s) => s.line === 'Yellow');

// Utility functions
export const getStationsByLine = (line: 'Purple' | 'Green' | 'Yellow'): MetroStation[] => {
  return metroStations.filter((s) => s.line === line);
};

export const getStationById = (id: string): MetroStation | undefined => {
  return metroStations.find((s) => s.id === id);
};

export const getStationByName = (name: string): MetroStation | undefined => {
  return metroStations.find((s) => s.name.toLowerCase() === name.toLowerCase());
};
