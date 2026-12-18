import React from 'react';
import { motion } from 'framer-motion';
import {
  Compass,
  Box,
  Plane,
  ArrowRight,
  Sparkles,
  Route,
  CheckCircle2,
} from 'lucide-react';
import { EXPERIENCE_MODES, type ExperienceMode } from '../types/experience';
import { campusGraphData } from '../data/campusGraph';

interface CinematicLandingProps {
  onSelectMode: (mode: Exclude<ExperienceMode, 'landing'>) => void;
  onQuickRouteNavigate: () => void;
}

export const CinematicLanding: React.FC<CinematicLandingProps> = ({
  onSelectMode,
  onQuickRouteNavigate,
}) => {
  const totalNodes = Object.keys(campusGraphData.nodes).length;

  const getModeIcon = (id: Exclude<ExperienceMode, 'landing'>) => {
    switch (id) {
      case 'street':
        return <Compass className="w-6 h-6 text-blue-400" />;
      case 'world3d':
        return <Box className="w-6 h-6 text-indigo-400" />;
      case 'drone':
        return <Plane className="w-6 h-6 text-sky-400" />;
    }
  };

  const getModeAccent = (id: Exclude<ExperienceMode, 'landing'>) => {
    switch (id) {
      case 'street':
        return 'hover:border-blue-400/60 hover:shadow-blue-500/20 group-hover:bg-blue-500/10';
      case 'world3d':
        return 'hover:border-indigo-400/60 hover:shadow-indigo-500/20 group-hover:bg-indigo-500/10';
      case 'drone':
        return 'hover:border-sky-400/60 hover:shadow-sky-500/20 group-hover:bg-sky-500/10';
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-slate-950 text-white overflow-hidden flex flex-col justify-between">
      {/* Ambient Real Campus Panorama Backdrop with Slow Cinematic Motion */}
      <motion.div
        initial={{ scale: 1.08, opacity: 0.35 }}
        animate={{ scale: 1.0, opacity: 0.45 }}
        transition={{ duration: 1.8, ease: 'easeOut' }}
        className="absolute inset-0 z-0 pointer-events-none"
      >
        <img
          src="/campus/maingate.jpeg"
          alt="Atria Institute of Technology Campus"
          className="w-full h-full object-cover object-center filter saturate-110 brightness-75"
        />
      </motion.div>

      {/* Atmospheric Vignette & Volumetric Glows */}
      <div className="absolute inset-0 z-0 pointer-events-none bg-gradient-to-b from-slate-950/90 via-slate-950/65 to-slate-950" />
      <div className="absolute -top-40 -left-40 w-[34rem] h-[34rem] rounded-full bg-blue-600/20 blur-[140px] pointer-events-none z-0" />
      <div className="absolute -bottom-40 -right-40 w-[34rem] h-[34rem] rounded-full bg-indigo-600/20 blur-[140px] pointer-events-none z-0" />

      {/* Top Cinematic Header */}
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-20 max-w-7xl w-full mx-auto px-5 sm:px-8 pt-6 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3.5">
          <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-lg border border-white/20">
            <img
              src="/atria-logo.png"
              alt="ATRIA Institute of Technology"
              className="h-9 sm:h-10 w-auto object-contain"
            />
          </div>
          <div className="hidden sm:block">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
              Atria Institute of Technology
            </div>
            <div className="text-xs text-slate-400">
              Bengaluru · Immersive Campus Platform
            </div>
          </div>
        </div>

        <button
          onClick={onQuickRouteNavigate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-xs sm:text-sm font-semibold text-white transition-all cursor-pointer"
        >
          <Route className="w-4 h-4 text-blue-400" />
          <span>Route Finder</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
        </button>
      </motion.header>

      {/* Center Hero & 3 Mode Cards */}
      <main className="relative z-20 max-w-7xl w-full mx-auto px-5 sm:px-8 py-10 sm:py-14 flex-grow flex flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="max-w-3xl space-y-5"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-xs font-semibold tracking-wide">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{totalNodes} Interactive Nodes · Multi-Floor Lift &amp; Stairs Routing</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
            Experience Atria
            <span className="block bg-gradient-to-r from-blue-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent">
              In Every Dimension.
            </span>
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Navigate classrooms, labs, and campus blocks with precision shortest-path
            directions—seamlessly bridging real 360° Street View, upcoming Blender 3D
            architecture, and aerial Drone exploration.
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onSelectMode('street')}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm sm:text-base shadow-xl shadow-blue-600/30 transition-all hover:translate-y-[-1px] cursor-pointer"
            >
              <Compass className="w-5 h-5" />
              <span>Enter Street View</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

        {/* Three Exploration Modes Grid */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.25 }}
          className="mt-10 sm:mt-14 grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          {EXPERIENCE_MODES.map((mode) => (
            <button
              key={mode.id}
              onClick={() => onSelectMode(mode.id)}
              className={`group text-left relative rounded-3xl bg-slate-900/75 backdrop-blur-xl border border-slate-700/70 p-6 transition-all duration-300 shadow-2xl hover:-translate-y-1 cursor-pointer flex flex-col justify-between ${getModeAccent(
                mode.id
              )}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="p-3 rounded-2xl bg-slate-800/90 border border-slate-700/80">
                    {getModeIcon(mode.id)}
                  </div>
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                      mode.status === 'live'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}
                  >
                    {mode.badge}
                  </span>
                </div>

                <h2 className="text-xl font-bold text-white tracking-tight">
                  {mode.title}
                </h2>
                <p className="text-xs font-semibold text-blue-300/90 mt-0.5">
                  {mode.subtitle}
                </p>
                <p className="text-xs sm:text-sm text-slate-300 mt-3 leading-relaxed">
                  {mode.description}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-800/90 space-y-2">
                {mode.highlights.map((item) => (
                  <div key={item} className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
                <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-white group-hover:text-blue-300 transition-colors">
                  <span>Launch {mode.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </button>
          ))}
        </motion.div>
      </main>

      {/* Subtle Footer */}
      <footer className="relative z-20 max-w-7xl w-full mx-auto px-5 sm:px-8 pb-6 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span>Atria Institute of Technology · CampusMap Platform</span>
        <span>Street View Live · 3D World &amp; Drone View Integration Ready</span>
      </footer>
    </div>
  );
};
