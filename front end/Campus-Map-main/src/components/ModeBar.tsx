import React from 'react';
import { Compass, Box, Plane, Sparkles } from 'lucide-react';
import type { ExperienceMode } from '../types/experience';

interface ModeBarProps {
  activeMode: ExperienceMode;
  onSelectMode: (mode: ExperienceMode) => void;
}

export const ModeBar: React.FC<ModeBarProps> = ({ activeMode, onSelectMode }) => {
  const modes: {
    id: Exclude<ExperienceMode, 'landing'>;
    label: string;
    icon: React.ReactNode;
    statusTag?: string;
  }[] = [
    {
      id: 'street',
      label: 'Street View',
      icon: <Compass className="w-3.5 h-3.5" />,
    },
    {
      id: 'world3d',
      label: '3D World',
      icon: <Box className="w-3.5 h-3.5" />,
      statusTag: 'GLB',
    },
    {
      id: 'drone',
      label: 'Drone View',
      icon: <Plane className="w-3.5 h-3.5" />,
      statusTag: 'Aerial',
    },
  ];

  return (
    <div className="bg-slate-950/95 backdrop-blur-md border-b border-slate-800/80 text-white px-4 sm:px-6 md:px-10 py-2 flex flex-wrap items-center justify-between gap-2 z-50">
      {/* Left: Return to Cinematic Entry */}
      <button
        onClick={() => onSelectMode('landing')}
        className="flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer group"
        title="Return to Atria CampusMap Experience Hub"
      >
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-blue-500/15 border border-blue-400/30 text-blue-400 group-hover:bg-blue-500/25 transition-colors">
          <Sparkles className="w-3.5 h-3.5" />
        </span>
        <span className="tracking-wide uppercase text-[11px] font-bold text-slate-200">
          Atria CampusMap
        </span>
        <span className="hidden sm:inline text-slate-500">·</span>
        <span className="hidden sm:inline text-slate-400 group-hover:text-slate-200 transition-colors">
          Experience Hub
        </span>
      </button>

      {/* Right: 3 Exploration Modes */}
      <div className="flex items-center gap-1.5 bg-slate-900/90 p-1 rounded-full border border-slate-800">
        {modes.map((m) => {
          const isActive = activeMode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => onSelectMode(m.id)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              {m.icon}
              <span>{m.label}</span>
              {m.statusTag && (
                <span
                  className={`hidden md:inline text-[10px] px-1.5 py-0.2 rounded-full font-bold uppercase tracking-wider ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {m.statusTag}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
