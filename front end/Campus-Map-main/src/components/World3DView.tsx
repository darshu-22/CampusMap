import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  Box,
  Compass,
  Upload,
  CheckCircle2,
  Layers,
  Navigation,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';
import { campusGraphData } from '../data/campusGraph';
import type { ActiveRouteInfo } from '../App';

export interface World3DViewProps {
  /** Optional URL to a hosted Blender .glb campus model (e.g., '/models/atria-campus.glb') */
  modelUrl?: string;
  activeRoute?: ActiveRouteInfo | null;
  onOpenStreetView: () => void;
}

interface LoadedModelStats {
  fileName: string;
  meshCount: number;
  matchedAnchors: string[];
}

export const World3DView: React.FC<World3DViewProps> = ({
  modelUrl,
  activeRoute,
  onOpenStreetView,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);

  const [isLoadingModel, setIsLoadingModel] = useState(false);
  const [modelError, setModelError] = useState<string | null>(null);
  const [loadedStats, setLoadedStats] = useState<LoadedModelStats | null>(null);

  const totalCampusNodes = Object.keys(campusGraphData.nodes).length;

  // Initialize Three.js Atmospheric Stage + OrbitControls
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060b16);
    scene.fog = new THREE.FogExp2(0x060b16, 0.008);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 2000);
    camera.position.set(42, 28, 48);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    controls.minDistance = 5;
    controls.maxDistance = 300;
    controls.target.set(0, 0, 0);
    controlsRef.current = controls;

    // Cinematic studio / outdoor lighting rig ready for Blender PBR materials
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 1.1);
    hemiLight.position.set(0, 80, 0);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff7ed, 2.0);
    sunLight.position.set(50, 80, 40);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
    rimLight.position.set(-45, 30, -40);
    scene.add(rimLight);

    // Subtle spatial reference grid (calibration plane only, not fake campus geometry)
    const grid = new THREE.GridHelper(160, 40, 0x1e3a8a, 0x0f172a);
    grid.position.y = 0;
    scene.add(grid);

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);
    modelGroupRef.current = modelGroup;

    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Dedicated GLTFLoader integration for Blender .glb models
  const loadGlbFromUrl = (url: string, fileName: string, revokeAfterLoad = false) => {
    const modelGroup = modelGroupRef.current;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!modelGroup || !camera || !controls) return;

    setIsLoadingModel(true);
    setModelError(null);

    // Clear previous model if any
    while (modelGroup.children.length > 0) {
      modelGroup.remove(modelGroup.children[0]);
    }

    const loader = new GLTFLoader();
    loader.load(
      url,
      (gltf) => {
        const root = gltf.scene;
        let meshCount = 0;
        const matchedAnchors: string[] = [];

        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            meshCount++;
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
          // Anchor binding convention: Blender Empty or Mesh named "node_<panoId>"
          if (obj.name.startsWith('node_')) {
            const candidateId = obj.name.replace(/^node_/, '');
            if (campusGraphData.nodes[candidateId]) {
              matchedAnchors.push(candidateId);
            }
          }
        });

        // Auto-frame loaded Blender model
        const box = new THREE.Box3().setFromObject(root);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z, 1);

        root.position.sub(center);
        root.position.y += size.y / 2;
        modelGroup.add(root);

        const dist = maxDim * 1.4;
        camera.position.set(dist * 0.75, dist * 0.5, dist * 0.85);
        controls.target.set(0, size.y * 0.25, 0);
        controls.update();

        setLoadedStats({ fileName, meshCount, matchedAnchors });
        setIsLoadingModel(false);
        if (revokeAfterLoad) URL.revokeObjectURL(url);
      },
      undefined,
      (err) => {
        console.error('[World3DView] GLB load failed:', err);
        setModelError('Could not load the selected .glb file. Please verify it is a valid glTF 2.0 binary.');
        setIsLoadingModel(false);
        if (revokeAfterLoad) URL.revokeObjectURL(url);
      }
    );
  };

  // Auto-load hosted model if modelUrl is provided in future phases
  useEffect(() => {
    if (modelUrl) {
      loadGlbFromUrl(modelUrl, modelUrl.split('/').pop() || 'atria-campus.glb');
    }
  }, [modelUrl]);

  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    loadGlbFromUrl(objectUrl, file.name, true);
  };

  const handleResetCamera = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(42, 28, 48);
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
  };

  return (
    <div className="relative w-full h-[calc(100vh-45px)] bg-slate-950 overflow-hidden select-none">
      {/* Three.js WebGL Canvas */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top-Left Cinematic Mode Header */}
      <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20 max-w-md pointer-events-none">
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-700/60 rounded-2xl p-4 sm:p-5 shadow-2xl pointer-events-auto">
          <div className="flex items-center gap-2.5 mb-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
              <Box className="w-3 h-3" />
              3D World · Three.js
            </span>
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                loadedStats
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                  : 'bg-amber-500/15 text-amber-300 border border-amber-400/30'
              }`}
            >
              {loadedStats ? 'GLB Loaded' : 'Awaiting Blender GLB'}
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
            Atria 3D Campus Environment
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
            {loadedStats
              ? `Loaded "${loadedStats.fileName}" (${loadedStats.meshCount} meshes, ${loadedStats.matchedAnchors.length} graph anchors matched).`
              : 'Geometric 3D campus stage is initialized with Three.js GLTFLoader, PBR lighting, and OrbitControls—ready for the Blender .glb export.'}
          </p>

          {modelError && (
            <div className="mt-3 p-2.5 rounded-xl bg-rose-950/80 border border-rose-700/60 text-rose-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <span>{modelError}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".glb,.gltf"
              onChange={handleLocalFileChange}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoadingModel}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all shadow-lg shadow-indigo-600/25 cursor-pointer disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{isLoadingModel ? 'Loading .glb...' : 'Preview Local .glb'}</span>
            </button>

            <button
              onClick={onOpenStreetView}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition-all cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-blue-400" />
              <span>Open Street View</span>
            </button>

            <button
              onClick={handleResetCamera}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-800/70 hover:bg-slate-700 text-slate-300 border border-slate-700/70 text-xs font-medium transition-all cursor-pointer"
              title="Reset 3D Camera"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom-Right Integration Readiness Panel */}
      <div className="hidden md:block absolute bottom-6 right-6 z-20 w-80 bg-slate-900/80 backdrop-blur-xl border border-slate-700/60 rounded-2xl p-4 shadow-2xl">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
          <Layers className="w-3.5 h-3.5 text-indigo-400" />
          <span>Blender Integration Readiness</span>
        </div>

        <ul className="space-y-2 text-xs text-slate-300">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
            <span>
              <strong className="text-white">{totalCampusNodes}</strong> graph nodes ready for{' '}
              <code className="text-indigo-300 bg-slate-800 px-1 rounded">node_*</code> anchors
            </span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
            <span>Three.js ACES Filmic lighting &amp; shadow map active</span>
          </li>
          <li className="flex items-center gap-2">
            <Navigation className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
            <span>
              {activeRoute
                ? `Active Street View route (${activeRoute.path.length} stops) ready to project`
                : 'Calculate a route in Street View to bind 3D pathing'}
            </span>
          </li>
        </ul>
      </div>

      {/* Bottom-Left Controls Hint */}
      <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 z-20 text-[11px] text-slate-400 bg-slate-900/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-800">
        Drag to orbit · Scroll to zoom · Right-drag to pan
      </div>
    </div>
  );
};
