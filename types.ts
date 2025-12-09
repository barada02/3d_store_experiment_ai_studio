export interface Wall {
  id: string;
  position: [number, number, number];
  scale: [number, number, number]; // Width, Height, Depth
  color: string;
}

export interface WorldConfig {
  themeName: string;
  groundColor: string;
  skyColor: string;
  ambientLightIntensity: number;
  fogColor: string;
  fogDensity: number;
  walls: Wall[];
}

export interface PlayerState {
  position: [number, number, number];
}

export const INITIAL_WORLD_CONFIG: WorldConfig = {
  themeName: 'Neon Labyrinth',
  groundColor: '#050505',
  skyColor: '#000000',
  ambientLightIntensity: 0.8,
  fogColor: '#000000',
  fogDensity: 0.03,
  walls: [
    // Outer boundary walls
    { id: 'w1', position: [0, 1.5, -10], scale: [21, 3, 1], color: '#333333' },
    { id: 'w2', position: [0, 1.5, 10], scale: [21, 3, 1], color: '#333333' },
    { id: 'w3', position: [-10, 1.5, 0], scale: [1, 3, 21], color: '#333333' },
    { id: 'w4', position: [10, 1.5, 0], scale: [1, 3, 21], color: '#333333' },
    // Some internal obstacle walls
    { id: 'i1', position: [-4, 1.5, -4], scale: [1, 3, 6], color: '#ff0055' },
    { id: 'i2', position: [4, 1.5, 4], scale: [6, 3, 1], color: '#00ccff' },
    { id: 'i3', position: [2, 1.5, -3], scale: [4, 3, 1], color: '#ccff00' },
  ],
};
