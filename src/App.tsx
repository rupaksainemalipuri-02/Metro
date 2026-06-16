import { useState, useEffect } from 'react';
import { useJourneyTracker } from './hooks/useJourneyTracker';
import { lineThemes } from './data/metroStations';
import { LandingScreen } from './components/LandingScreen';
import { JourneyDashboard } from './components/JourneyDashboard';
import { ManualFallbackModal } from './components/ManualFallbackModal';
import { ArrivalScreen } from './components/ArrivalScreen';
import { JourneySimulator } from './components/JourneySimulator';
import { Sun, Moon } from 'lucide-react';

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
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('metromate_theme');
    return (saved as 'light' | 'dark') || 'dark';
  });

  useEffect(() => {
    if (themeMode === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, [themeMode]);

  const toggleTheme = () => {
    setThemeMode((t) => (t === 'light' ? 'dark' : 'light'));
  };

  const currentLine = currentStation?.line || 'Purple';
  const theme = lineThemes[currentLine];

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
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🚇</span>
            <span className="font-black text-white text-base tracking-tight">
              Metro<span className="text-violet-500">Mate</span>
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition duration-150 cursor-pointer"
              title="Toggle Theme"
              aria-label="Toggle Theme"
            >
              {themeMode === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" />
              )}
            </button>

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
            {/* Redesigned Journey dashboard orchestrating all sub-components */}
            <JourneyDashboard
              currentStation={currentStation}
              nextStation={nextStation}
              destination={destination}
              stationsRemaining={stationsRemaining}
              distanceRemaining={distanceRemaining}
              eta={eta}
              progress={progress}
              alertPreference={alertPreference}
              onAlertPrefChange={updateAlertPreference}
              onOpenManualOverride={() => setIsManualModalOpen(true)}
              onStopJourney={stopJourney}
              route={route}
              currentIndex={currentIndex}
              currentCoordinates={currentCoordinates}
            />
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
