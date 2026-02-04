import * as THREE from 'three';
import { useGameStore } from '../../../stores/gameStore';

export default function Lighting() {
  const isNight = useGameStore(state => state.isNight);

  return (
    <>
      {/* Main Sun Light - Bright daylight vs Moon */}
      <directionalLight
        position={[150, 120, 100]}
        intensity={isNight ? 0.5 : 3}
        color={isNight ? "#b0c4de" : "#fffaf0"}
        castShadow
        shadow-mapSize-width={4096}
        shadow-mapSize-height={4096}
        shadow-camera-left={-200}
        shadow-camera-right={200}
        shadow-camera-top={200}
        shadow-camera-bottom={-200}
        shadow-camera-near={0.1}
        shadow-camera-far={600}
        shadow-bias={-0.0001}
      />

      {/* Secondary Fill Light - Cool blue from sky */}
      <directionalLight
        position={[-80, 60, -50]}
        intensity={isNight ? 0.3 : 1}
        color="#b4d7ff"
      />

      {/* Back Light for rim lighting effect */}
      <directionalLight
        position={[0, 30, -100]}
        intensity={isNight ? 0.2 : 0.5}
        color={isNight ? "#483cf2" : "#ffeedd"}
      />

      {/* Ambient Light - Natural */}
      <ambientLight intensity={isNight ? 0.4 : 0.5} color={isNight ? "#1a237e" : "#c4e0ff"} />

      {/* Hemisphere Light - Sky/Ground realistic */}
      <hemisphereLight
        args={[isNight ? '#0d47a1' : '#87ceeb', isNight ? '#1b5e20' : '#3d6b35', isNight ? 0.3 : 0.7]}
      />

      {/* Atmospheric fog - further for bigger city */}
      <fog attach="fog" args={[isNight ? '#050a14' : '#b8d4e8', 150, 600]} />
    </>
  );
}
