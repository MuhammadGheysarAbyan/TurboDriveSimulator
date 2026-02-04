import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import Scene from './components/3d/Scene';
import HUD from './components/ui/HUD/HUD';
import MainMenu from './components/ui/Menu/MainMenu';
import PauseMenu from './components/ui/Menu/PauseMenu';
import LoadingScreen from './components/ui/Overlays/LoadingScreen';
import { useGameStore } from './stores/gameStore';
import './styles/globals.css';

function App() {
  const gameState = useGameStore(state => state.gameState);

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: '#000',
      overflow: 'hidden',
      position: 'fixed',
      top: 0,
      left: 0,
    }}>
      {/* 3D Canvas - Full screen */}
      <Canvas
        shadows
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
        }}
        camera={{
          position: [0, 5, -15],
          fov: 60,
          near: 0.1,
          far: 1000
        }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          alpha: false,
          stencil: false,
          depth: true
        }}
        dpr={[1, 2]}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>

      {/* UI Layer */}
      {gameState === 'playing' && <HUD />}
      {gameState === 'menu' && <MainMenu />}
      {gameState === 'paused' && <PauseMenu />}

      {/* Loading Screen */}
      <Suspense fallback={<LoadingScreen />}>
        {null}
      </Suspense>
    </div>
  );
}

export default App;
