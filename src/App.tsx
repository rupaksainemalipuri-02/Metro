import { useState } from 'react';
import { useJourneyTracker } from './hooks/useJourneyTracker';
import { lineThemes } from './data/metroStations';
import { LandingScreen } from './components/LandingScreen';
import { JourneyDashboard } from './components/JourneyDashboard';
import { RouteVisualizer } from './components/RouteVisualizer';
import { InteractiveMap } from './components/InteractiveMap';
import { ManualFallbackModal } from './components/ManualFallbackModal';
import { ArrivalScreen } from './components/ArrivalScreen';
import { JourneySimulator } from './components/JourneySimulator';
import { ChevronDown, ChevronUp, Info } from 'lucide-react';

function App() {
  const {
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
  } = useJourneyTracker();

  const [isManualModalOpen, setIsManualModalOpen] = useState<boolean>(false);
  const [accordionOpen, setAccordionOpen] = useState<boolean>(false);

  const currentLine = currentStation?.line || 'Purple';
  const theme = lineThemes[currentLine];
  const progressBg = theme.bgClass;
  const accentColor = theme.textClass;

  return (
    <div className="flex-1 w-full min-h-screen bg-zinc-950 flex flex-col relative text-white pb-36">
      
      {/* Dynamic Colored Glowing Header Ring */}
      <div 
        className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-lg h-[2px] blur-sm transition-all duration-500"
        style={{
          backgroundColor: (journeyStarted && !isArrived) ? theme.color : 'transparent'
        }}
      ></div>

      {/* Global Application Nav Bar */}
      <header className="w-full border-b border-zinc-900 bg-zinc-950/70 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-md mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🚇</span>
            <span className="font-black text-white text-base tracking-tight">
              Metro<span className="text-violet-500">Mate</span>
            </span>
          </div>
          
          {journeyStarted && !isArrived && (
            <div className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800/80 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider">
              <span className={`w-2 h-2 rounded-full signal ${
                isSimulated 
                  ? 'bg-emerald-500' 
                  : (gpsLoading ? 'bg-amber-500 animate-pulse' : 'bg-violet-500')
              }`}></span>
              <span className="text-zinc-300">
                {isSimulated ? 'Mock GPS' : (gpsLoading ? 'GPS Locating' : 'GPS Tracking')}
              </span>
            </div>
          )}
        </div>
      </header>

      {/* Primary Application Layout Shell */}
      <main className="flex-1 w-full max-w-md mx-auto flex flex-col justify-center">
        {isArrived ? (
          <ArrivalScreen
            destination={destination}
            route={route}
            onRestart={stopJourney}
          />
        ) : !journeyStarted ? (
          <LandingScreen
            onStart={startJourney}
          />
        ) : (
          <div className="flex-1 flex flex-col py-4 animate-fade-in">
            {/* Active journey metadata widgets */}
            <JourneyDashboard
              currentStation={currentStation}
              nextStation={nextStation}
              destination={destination}
              stationsRemaining={stationsRemaining}
              distanceRemaining={distanceRemaining}
              eta={eta}
              progress={progress}
              travelDirection={travelDirection}
              alertPreference={alertPreference}
              onAlertPrefChange={updateAlertPreference}
              onOpenManualOverride={() => setIsManualModalOpen(true)}
              onStopJourney={stopJourney}
              route={route}
            />

            {/* Interactive map visualization */}
            <InteractiveMap
              route={route}
              currentIndex={currentIndex}
              currentCoordinates={currentCoordinates}
            />

            {/* Route visual map element */}
            <RouteVisualizer
              route={route}
              currentIndex={currentIndex}
            />

            {/* Journey Details Accordion */}
            <div className="w-full max-w-md px-4 mx-auto mb-4">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setAccordionOpen(!accordionOpen)}
                  className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-zinc-900/30 transition duration-150 cursor-pointer"
                >
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-zinc-500" />
                    Journey Details
                  </span>
                  {accordionOpen ? (
                    <ChevronUp className="w-4 h-4 text-zinc-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-zinc-400" />
                  )}
                </button>

                {accordionOpen && (
                  <div className="px-4 pb-4 pt-1 border-t border-zinc-800/50 flex flex-col gap-2.5 text-xs text-zinc-300 animate-slide-in">
                    <div className="flex justify-between items-center py-1 border-b border-zinc-900">
                      <span className="text-zinc-500 font-semibold">Active Line</span>
                      <span className={`font-bold flex items-center gap-1.5 ${accentColor}`}>
                        <span className={`w-2.5 h-2.5 rounded-full ${progressBg}`}></span>
                        {currentStation?.line} Line
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1 border-b border-zinc-900">
                      <span className="text-zinc-500 font-semibold">Direction</span>
                      <span className="font-bold text-white text-right truncate max-w-[70%]">
                        {travelDirection}
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1 border-b border-zinc-900">
                      <span className="text-zinc-500 font-semibold">Distance Remaining</span>
                      <span className="font-bold text-white">
                        {distanceRemaining.toFixed(2)} km
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1">
                      <span className="text-zinc-500 font-semibold">ETA</span>
                      <span className="font-bold text-white">
                        {eta} mins ({progress}% finished)
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Floating Simulator Dashboard for developer/user route tracking testing */}
      {journeyStarted && (
        <JourneySimulator
          isSimulated={isSimulated}
          onToggleSim={toggleSimulation}
          advanceSimulation={advanceSimulation}
          teleportToNextStation={teleportToNextStation}
          simulateGPSDrift={simulateGPSDrift}
          autoSimInterval={autoSimInterval}
          onToggleAutoSim={setAutoSimInterval}
          stationsRemaining={stationsRemaining}
        />
      )}

      {/* Manual GPS adjustment modal component */}
      <ManualFallbackModal
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        route={route}
        currentIndex={currentIndex}
        onSelectStation={manuallySetCurrentStation}
      />
    </div>
  );
}

export default App;
