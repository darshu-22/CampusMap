export type ExperienceMode = 'landing' | 'street' | 'world3d' | 'drone';

export interface ModeDefinition {
  id: Exclude<ExperienceMode, 'landing'>;
  title: string;
  subtitle: string;
  badge: string;
  status: 'live' | 'ready';
  description: string;
  highlights: string[];
}

export const EXPERIENCE_MODES: ModeDefinition[] = [
  {
    id: 'street',
    title: 'Street View',
    subtitle: '360° Panorama Navigation',
    badge: 'Live Experience',
    status: 'live',
    description:
      'Step inside Atria Institute of Technology with 87 interactive 360° panoramas, Dijkstra shortest-path routing, and Lift vs. Stairs guidance.',
    highlights: [
      '87 real campus 360° nodes',
      'Lift & Stairs shortest-path routing',
      'Fuzzy room & alias search',
    ],
  },
  {
    id: 'world3d',
    title: '3D World',
    subtitle: 'Blender + Three.js Campus',
    badge: 'GLB Integration Ready',
    status: 'ready',
    description:
      'Explore a geometric 3D campus model built in Blender and rendered in Three.js, linked directly to the 87-node navigation graph.',
    highlights: [
      'Three.js GLTFLoader pipeline ready',
      'Local .glb preview supported',
      '87 node anchors ready to bind',
    ],
  },
  {
    id: 'drone',
    title: 'Drone View',
    subtitle: 'Cinematic Aerial Flyover',
    badge: 'Aerial Media Ready',
    status: 'ready',
    description:
      'Soar above the Atria campus with cinematic aerial flyovers, landmark waypoints, and seamless transitions down into Street View.',
    highlights: [
      'Genuine drone video slot ready',
      'Exterior landmark jump points',
      'Cinematic aerial HUD',
    ],
  },
];
