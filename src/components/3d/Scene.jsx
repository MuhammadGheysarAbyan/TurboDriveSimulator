import React from 'react';
import { Environment, Sky, ContactShadows } from '@react-three/drei';
import Vehicle from './Vehicle/Car';
import Track from './Track/Road';
import Lighting from './Effects/Lighting';
import PostProcessing from './Effects/PostProcessing';
import CameraController from './Camera/ThirdPerson';
import EnvironmentProps from './Track/EnvironmentProps';
import { useGameStore } from '../../stores/gameStore';

export default function Scene() {
  const gameState = useGameStore(state => state.gameState);
  const isNight = useGameStore(state => state.isNight);

  return (
    <>
      {/* Beautiful Sky with sunset colors */}
      <Sky
        sunPosition={isNight ? [100, -10, 50] : [100, 30, 50]}
        turbidity={isNight ? 0.1 : 10}
        rayleigh={isNight ? 0.1 : 2}
        mieCoefficient={0.005}
        mieDirectionalG={0.8}
        inclination={isNight ? 0.6 : 0.5}
        azimuth={0.25}
      />

      {/* Environment Map for reflections */}
      <Environment
        preset={isNight ? "night" : "sunset"}
        background={false}
        blur={0.5}
      />

      {/* Atmospheric Fog */}
      <fog attach="fog" args={[isNight ? '#050a14' : '#ffeedd', 30, 250]} />

      {/* Lighting System */}
      <Lighting />

      {/* Main Track and Road */}
      <Track />

      {/* Vehicle - only render when playing */}
      {gameState === 'playing' && (
        <>
          <Vehicle />
          <ContactShadows resolution={1024} scale={8} blur={2} opacity={0.6} far={4} color="#000000" />
        </>
      )}

      {/* Environment Props - buildings, trees, etc */}
      <EnvironmentProps />

      {/* Camera Controller */}
      <CameraController />

      {/* Post Processing Effects */}
      <PostProcessing />
    </>
  );
}
