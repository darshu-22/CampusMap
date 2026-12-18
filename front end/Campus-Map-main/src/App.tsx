import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Header, type TabType } from './components/Header';
import { ModeBar } from './components/ModeBar';
import { CinematicLanding } from './components/CinematicLanding';
import { World3DView } from './components/World3DView';
import { DroneView } from './components/DroneView';
import { Home } from './pages/Home';
import { View360Page } from './pages/View360Page';
import { NetworkMapPage } from './pages/NetworkMapPage';
import { AdminPage } from './pages/AdminPage';
import type { RouteStep } from './data/routes';
import type { ExperienceMode } from './types/experience';

export interface ActiveRouteInfo {
  path: string[];
  fromId: string;
  toId: string;
  routeSteps: RouteStep[];
  selectedOptionId?: 'lift' | 'stairs';
}

function App() {
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);
  const [mode, setMode] = useState<ExperienceMode>('landing');
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [streetInitialPanoId, setStreetInitialPanoId] = useState<string>('maingate.jpeg');
  const [activeRoute, setActiveRoute] = useState<ActiveRouteInfo | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const normalizedPath = currentPath.replace(/\/$/, '').toLowerCase();
  const isAdminRoute = normalizedPath === '/admin';

  if (isAdminRoute) {
    return <AdminPage />;
  }

  const handleRouteCalculated = (route: ActiveRouteInfo | null) => {
    setActiveRoute(route);
  };

  const handleClearRoute = () => {
    setActiveRoute(null);
  };

  const handleJumpToStreetNode = (panoId: string) => {
    setStreetInitialPanoId(panoId);
    setActiveTab('360');
    setMode('street');
  };

  return (
    <AnimatePresence mode="wait">
      {mode === 'landing' && (
        <motion.div
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <CinematicLanding
            onSelectMode={(nextMode) => {
              if (nextMode === 'street') {
                setActiveTab('home');
              }
              setMode(nextMode);
            }}
            onQuickRouteNavigate={() => {
              setActiveTab('home');
              setMode('street');
            }}
          />
        </motion.div>
      )}

      {mode === 'street' && (
        <motion.div
          key="street"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="flex flex-col min-h-screen bg-white text-slate-800 font-sans antialiased"
        >
          <ModeBar activeMode={mode} onSelectMode={setMode} />
          {/* Top Header Navigation */}
          <Header activeTab={activeTab} onSelectTab={setActiveTab} />

          {/* Active Tab View Container */}
          <main className="flex-grow pb-16">
            {activeTab === 'home' && (
              <Home
                activeRoute={activeRoute}
                onRouteCalculated={handleRouteCalculated}
                onClearRoute={handleClearRoute}
              />
            )}
            {activeTab === '360' && <View360Page initialPanoId={streetInitialPanoId} />}
            {activeTab === 'map' && (
              <NetworkMapPage
                fromId={activeRoute?.fromId || ''}
                toId={activeRoute?.toId || ''}
                routePath={activeRoute?.path || []}
                initialPanoId={activeRoute?.fromId || 'maingate.jpeg'}
              />
            )}
          </main>
        </motion.div>
      )}

      {mode === 'world3d' && (
        <motion.div
          key="world3d"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col min-h-screen bg-slate-950 font-sans antialiased"
        >
          <ModeBar activeMode={mode} onSelectMode={setMode} />
          <World3DView
            activeRoute={activeRoute}
            onOpenStreetView={() => {
              setActiveTab('home');
              setMode('street');
            }}
          />
        </motion.div>
      )}

      {mode === 'drone' && (
        <motion.div
          key="drone"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col min-h-screen bg-slate-950 font-sans antialiased"
        >
          <ModeBar activeMode={mode} onSelectMode={setMode} />
          <DroneView
            onJumpToStreetNode={handleJumpToStreetNode}
            onOpenStreetView={() => {
              setActiveTab('home');
              setMode('street');
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default App;
