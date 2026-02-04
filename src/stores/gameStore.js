import { create } from 'zustand';

// Collision objects registry
export const collisionObjects = [];

export const useGameStore = create((set, get) => ({
  // Game State
  gameState: 'menu',
  setGameState: (state) => set({ gameState: state }),

  // Player Mode - driving or on foot
  playerMode: 'driving', // 'driving' | 'onFoot'
  setPlayerMode: (mode) => set({ playerMode: mode }),

  // Vehicle Type
  vehicleType: 'car',
  setVehicleType: (type) => set({ vehicleType: type }),

  // Vehicle Stats
  speed: 0,
  rpm: 0,
  gear: 'P',
  setVehicleStats: (stats) => set(stats),

  // Player position (for when on foot)
  playerPosition: { x: 0, z: 0, rotation: 0 },
  setPlayerPosition: (pos) => set({ playerPosition: pos }),

  // Vehicle parked position
  vehicleParkedPosition: { x: 0, z: 0, rotation: 0 },
  setVehicleParkedPosition: (pos) => set({ vehicleParkedPosition: pos }),

  // Day/Night Cycle
  isNight: false,
  toggleDayNight: () => set((state) => ({ isNight: !state.isNight })),

  // Game Stats
  currentLap: 1,
  lapTime: 0,
  bestLapTime: Infinity,
  totalDistance: 0,
  // Drift & Nitro
  driftScore: 0,
  nitro: 100,
  isBoosting: false,
  addDriftScore: (points) => set((state) => ({ driftScore: state.driftScore + points })),
  setBoosting: (boosting) => set({ isBoosting: boosting }),
  consumeNitro: (amount) => set((state) => ({ nitro: Math.max(0, state.nitro - amount) })),
  regenNitro: (amount) => set((state) => ({ nitro: Math.min(100, state.nitro + amount) })),
  setGameStats: (stats) => set(stats),

  // Camera Mode
  cameraMode: 'thirdPerson',
  setCameraMode: (mode) => set({ cameraMode: mode }),

  // Game Mode
  gameMode: 'freeDrive',
  setGameMode: (mode) => set({ gameMode: mode }),

  // Exit vehicle action
  exitVehicle: () => {
    const { playerPosition } = get();
    set({
      playerMode: 'onFoot',
      vehicleParkedPosition: { ...playerPosition }
    });
  },

  // Enter vehicle action
  enterVehicle: () => {
    set({ playerMode: 'driving' });
  },

  // Settings
  settings: {
    volume: 0.7,
    difficulty: 'medium',
    qualityLevel: 'high',
    controlsType: 'keyboard'
  },
  updateSettings: (newSettings) => set((state) => ({
    settings: { ...state.settings, ...newSettings }
  })),

  // Reset
  resetGame: () => set({
    gameState: 'menu',
    playerMode: 'driving',
    speed: 0,
    rpm: 0,
    gear: 'P',
    currentLap: 1,
    lapTime: 0,
    totalDistance: 0
  })
}));

// Helper function to check collision
export function checkCollision(x, z, radius = 1.5) {
  // City boundary check - Expanded for 800 size
  const BOUNDARY = 390;
  if (Math.abs(x) > BOUNDARY || Math.abs(z) > BOUNDARY) {
    return true;
  }

  // Object collision
  for (const obj of collisionObjects) {
    const dx = x - obj.x;
    const dz = z - obj.z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    if (dist < (radius + obj.radius)) {
      return true;
    }
  }
  return false;
}

// Helper to add collision object
export function addCollision(x, z, radius) {
  collisionObjects.push({ x, z, radius });
}

// Helper to clear collisions
export function clearCollisions() {
  collisionObjects.length = 0;
}
