import React, { useRef, useState } from 'react';
import {
  Plane,
  Compass,
  Upload,
  Video,
  MapPin,
  CheckCircle2,
  ArrowUpRight,
  Film,
} from 'lucide-react';
import { getPanoramaNode } from '../utils/panorama';

export interface DroneViewProps {
  /** Optional URL to genuine campus aerial drone footage (e.g., '/media/atria-drone.mp4') */
  droneVideoUrl?: string;
  onJumpToStreetNode: (panoId: string) => void;
  onOpenStreetView: () => void;
}

const EXTERIOR_LANDMARK_IDS = [
  'maingate.jpeg',
  'au.jpeg',
  'adminblock.jpeg',
  'canteenentrance.jpeg',
  'boyshostel.jpeg',
  'praking.jpeg',
];

export const DroneView: React.FC<DroneViewProps> = ({
  droneVideoUrl,
  onJumpToStreetNode,
  onOpenStreetView,
}) => {
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [localVideoUrl, setLocalVideoUrl] = useState<string | null>(null);
  const [localVideoName, setLocalVideoName] = useState<string | null>(null);

  const activeVideoSrc = localVideoUrl || droneVideoUrl || null;

  const landmarks = EXTERIOR_LANDMARK_IDS.map((id) => getPanoramaNode(id)).filter(
    (node): node is NonNullable<typeof node> => Boolean(node)
  );

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localVideoUrl) {
      URL.revokeObjectURL(localVideoUrl);
    }
    const url = URL.createObjectURL(file);
    setLocalVideoUrl(url);
    setLocalVideoName(file.name);
  };

  return (
    <div className="relative w-full min-h-[calc(100vh-45px)] bg-slate-950 text-white overflow-hidden flex flex-col justify-between">
      {/* Background: Genuine Drone Video if supplied, otherwise atmospheric dark-sky gradient */}
      {activeVideoSrc ? (
        <video
          src={activeVideoSrc}
          autoPlay
          loop
          muted
          playsInline
          controls
          className="absolute inset-0 w-full h-full object-cover z-0"
        />
      ) : (
        <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-950/60 via-slate-950 to-black">
          {/* Subtle HUD grid lines */}
          <div
            className="absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(56,189,248,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.2) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
            }}
          />
        </div>
      )}

      {/* Cinematic Vignette */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/70 via-transparent to-slate-950/90 z-10" />

      {/* Top Aerial HUD Bar */}
      <div className="relative z-20 p-4 sm:p-6 md:p-8 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-700/60 rounded-2xl p-5 max-w-lg shadow-2xl">
          <div className="flex items-center gap-2.5 mb-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30">
              <Plane className="w-3 h-3" />
              Drone View · Aerial Mode
            </span>
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                activeVideoSrc
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                  : 'bg-amber-500/15 text-amber-300 border border-amber-400/30'
              }`}
            >
              {activeVideoSrc ? 'Aerial Feed Active' : 'Awaiting Drone Footage'}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Atria Aerial Campus Exploration
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
            {activeVideoSrc
              ? `Playing aerial feed${localVideoName ? `: ${localVideoName}` : ''}. Select any campus landmark below to drop straight into 360° Street View.`
              : 'Dedicated aerial flyover viewport prepared for genuine Atria campus drone footage and interactive aerial-to-ground transitions.'}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <input
              ref={videoInputRef}
              type="file"
              accept="video/mp4,video/webm,video/*"
              onChange={handleVideoFileChange}
              className="hidden"
            />
            <button
              onClick={() => videoInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-all shadow-lg shadow-sky-600/25 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Preview Local Drone Video</span>
            </button>

            <button
              onClick={onOpenStreetView}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition-all cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-blue-400" />
              <span>Open Street View</span>
            </button>
          </div>
        </div>

        {/* Aerial Requirements Checklist Card */}
        {!activeVideoSrc && (
          <div className="bg-slate-900/75 backdrop-blur-xl border border-slate-700/60 rounded-2xl p-4 sm:p-5 max-w-sm shadow-2xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              <Film className="w-3.5 h-3.5 text-sky-400" />
              <span>Required for Live Drone View</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <Video className="w-3.5 h-3.5 text-sky-400 mt-0.5 flex-shrink-0" />
                <span>Genuine Atria campus aerial MP4/WebM flyover footage (1080p/4K)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                <span>Timestamped aerial waypoint markers mapped to campus node IDs</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                <span>Optional 3D aerial orbit path once Blender campus .glb is integrated</span>
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* Bottom Exterior Landmarks Strip (Real Atria Panoramas -> Drop to Street View) */}
      <div className="relative z-20 p-4 sm:p-6 md:p-8">
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-4 shadow-2xl">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-sky-400" />
              <span>Exterior Campus Drop-In Points (Real 360° Street View)</span>
            </div>
            <span className="text-[11px] text-slate-400 hidden sm:inline">
              Click any landmark to transition to ground-level 360°
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {landmarks.map((node) => (
              <button
                key={node.id}
                onClick={() => onJumpToStreetNode(node.id)}
                className="group relative rounded-xl overflow-hidden border border-slate-700/70 hover:border-sky-400/70 bg-slate-950 text-left transition-all cursor-pointer"
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={node.imagePath}
                    alt={node.displayName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-2 flex items-center justify-between gap-1">
                  <span className="text-[11px] font-semibold text-white truncate">
                    {node.displayName}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-sky-300 opacity-75 group-hover:opacity-100 flex-shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
