// ============================================
// MAIN APPLICATION - App.jsx
// ============================================

import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/cannon';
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
    <div className="w-screen h-screen bg-black overflow-hidden">
      {/* 3D Canvas with Physics */}
      <Canvas
        shadows
        camera={{ 
          position: [0, 2, -8],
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
          <Physics 
            gravity={[0, -9.81, 0]}
            defaultContactMaterial={{
              friction: 0.4,
              restitution: 0.3
            }}
          >
            <Scene />
          </Physics>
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


// ============================================
// SCENE - Scene.jsx
// ============================================

import React from 'react';
import { Environment, Sky } from '@react-three/drei';
import Vehicle from './Vehicle/Car';
import Track from './Track/Road';
import Lighting from './Effects/Lighting';
import PostProcessing from './Effects/PostProcessing';
import CameraController from './Camera/ThirdPerson';
import EnvironmentProps from './Track/EnvironmentProps';

export default function Scene() {
  return (
    <>
      {/* Sky & Environment */}
      <Sky 
        sunPosition={[100, 50, -100]}
        turbidity={8}
        rayleigh={2}
        mieCoefficient={0.005}
        mieDirectionalG={0.8}
      />
      
      <Environment 
        preset="sunset"
        background={false}
        blur={0.1}
      />
      
      {/* Lighting System */}
      <Lighting />
      
      {/* Game Objects */}
      <Vehicle position={[0, 1, 0]} />
      <Track />
      <EnvironmentProps />
      
      {/* Camera System */}
      <CameraController />
      
      {/* Post-processing */}
      <PostProcessing />
      
      {/* Ground Plane for Physics */}
      <mesh 
        receiveShadow 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, -0.01, 0]}
      >
        <planeGeometry args={[1000, 1000]} />
        <meshStandardMaterial 
          color="#1a1a1a" 
          roughness={0.9}
          metalness={0}
        />
      </mesh>
    </>
  );
}


// ============================================
// LIGHTING - Lighting.jsx
// ============================================

import React from 'react';

export default function Lighting() {
  return (
    <>
      {/* Main directional light (Sun) */}
      <directionalLight 
        position={[100, 50, -100]} 
        intensity={2.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={200}
        shadow-camera-near={0.1}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
        shadow-bias={-0.0001}
      />
      
      {/* Ambient light for base illumination */}
      <ambientLight intensity={0.4} />
      
      {/* Hemisphere light for natural sky/ground lighting */}
      <hemisphereLight 
        skyColor="#87CEEB" 
        groundColor="#362312" 
        intensity={0.6} 
      />
      
      {/* Rim light for vehicle highlights */}
      <spotLight
        position={[-50, 30, 50]}
        angle={0.5}
        intensity={1.2}
        penumbra={0.5}
        castShadow
      />
      
      {/* Fill light */}
      <pointLight
        position={[0, 10, 0]}
        intensity={0.3}
        distance={100}
      />
    </>
  );
}


// ============================================
// POST-PROCESSING - PostProcessing.jsx
// ============================================

import React from 'react';
import { EffectComposer, Bloom, ToneMapping, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { useSettingsStore } from '../../../stores/settingsStore';

export default function PostProcessing() {
  const postProcessingEnabled = useSettingsStore(state => state.graphics.postProcessing);
  
  if (!postProcessingEnabled) return null;
  
  return (
    <EffectComposer multisampling={8}>
      {/* Tone mapping for HDR */}
      <ToneMapping 
        mode={ToneMappingMode.ACES_FILMIC}
        exposure={1.0}
        whitePoint={4.0}
        middleGrey={0.6}
      />
      
      {/* Subtle bloom for lights */}
      <Bloom 
        intensity={0.3}
        luminanceThreshold={0.9}
        luminanceSmoothing={0.9}
        radius={0.4}
      />
      
      {/* Vignette for cinematic feel */}
      <Vignette 
        offset={0.3}
        darkness={0.5}
      />
      
      {/* Very subtle chromatic aberration */}
      <ChromaticAberration 
        offset={[0.0005, 0.0005]}
      />
    </EffectComposer>
  );
}


// ============================================
// VEHICLE - Car.jsx
// ============================================

import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useBox, useRaycastVehicle } from '@react-three/cannon';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { vehicleConfig } from '../../../config/vehicle';
import { useInput } from '../../../hooks/useInput';
import { useGameStore } from '../../../stores/gameStore';
import Wheels from './Wheels';

export default function Vehicle({ position }) {
  const { forward, backward, left, right, brake } = useInput();
  const chassisRef = useRef();
  const wheelsRef = useRef([]);
  
  // Chassis physics body
  const [chassis, chassisApi] = useBox(() => ({
    mass: vehicleConfig.mass,
    position,
    args: vehicleConfig.chassisSize,
    allowSleep: false
  }));
  
  // Wheel configuration
  const wheelInfos = [
    // Front left
    {
      radius: vehicleConfig.wheelRadius,
      directionLocal: [0, -1, 0],
      suspensionStiffness: vehicleConfig.suspensionStiffness,
      suspensionRestLength: vehicleConfig.suspensionRestLength,
      maxSuspensionForce: 100000,
      maxSuspensionTravel: vehicleConfig.maxSuspensionTravel,
      dampingRelaxation: vehicleConfig.suspensionDamping,
      dampingCompression: vehicleConfig.suspensionCompression,
      frictionSlip: vehicleConfig.frictionSlip,
      rollInfluence: vehicleConfig.rollInfluence,
      axleLocal: [-1, 0, 0],
      chassisConnectionPointLocal: [-1, 0, 1.8],
      isFrontWheel: true,
      useCustomSlidingRotationalSpeed: true,
      customSlidingRotationalSpeed: -30
    },
    // Front right
    {
      radius: vehicleConfig.wheelRadius,
      directionLocal: [0, -1, 0],
      suspensionStiffness: vehicleConfig.suspensionStiffness,
      suspensionRestLength: vehicleConfig.suspensionRestLength,
      maxSuspensionForce: 100000,
      maxSuspensionTravel: vehicleConfig.maxSuspensionTravel,
      dampingRelaxation: vehicleConfig.suspensionDamping,
      dampingCompression: vehicleConfig.suspensionCompression,
      frictionSlip: vehicleConfig.frictionSlip,
      rollInfluence: vehicleConfig.rollInfluence,
      axleLocal: [-1, 0, 0],
      chassisConnectionPointLocal: [1, 0, 1.8],
      isFrontWheel: true,
      useCustomSlidingRotationalSpeed: true,
      customSlidingRotationalSpeed: -30
    },
    // Rear left
    {
      radius: vehicleConfig.wheelRadius,
      directionLocal: [0, -1, 0],
      suspensionStiffness: vehicleConfig.suspensionStiffness,
      suspensionRestLength: vehicleConfig.suspensionRestLength,
      maxSuspensionForce: 100000,
      maxSuspensionTravel: vehicleConfig.maxSuspensionTravel,
      dampingRelaxation: vehicleConfig.suspensionDamping,
      dampingCompression: vehicleConfig.suspensionCompression,
      frictionSlip: vehicleConfig.frictionSlip,
      rollInfluence: vehicleConfig.rollInfluence,
      axleLocal: [-1, 0, 0],
      chassisConnectionPointLocal: [-1, 0, -1.8],
      isFrontWheel: false,
      useCustomSlidingRotationalSpeed: true,
      customSlidingRotationalSpeed: -30
    },
    // Rear right
    {
      radius: vehicleConfig.wheelRadius,
      directionLocal: [0, -1, 0],
      suspensionStiffness: vehicleConfig.suspensionStiffness,
      suspensionRestLength: vehicleConfig.suspensionRestLength,
      maxSuspensionForce: 100000,
      maxSuspensionTravel: vehicleConfig.maxSuspensionTravel,
      dampingRelaxation: vehicleConfig.suspensionDamping,
      dampingCompression: vehicleConfig.suspensionCompression,
      frictionSlip: vehicleConfig.frictionSlip,
      rollInfluence: vehicleConfig.rollInfluence,
      axleLocal: [-1, 0, 0],
      chassisConnectionPointLocal: [1, 0, -1.8],
      isFrontWheel: false,
      useCustomSlidingRotationalSpeed: true,
      customSlidingRotationalSpeed: -30
    }
  ];
  
  // Setup vehicle with wheels
  const [vehicle, vehicleApi] = useRaycastVehicle(() => ({
    chassisBody: chassis,
    wheels: wheelsRef.current,
    wheelInfos,
    indexForwardAxis: 2,
    indexRightAxis: 0,
    indexUpAxis: 1
  }));
  
  // Vehicle state
  const speedRef = useRef(0);
  const rpmRef = useRef(1000);
  const gearRef = useRef(1);
  const steerValueRef = useRef(0);
  
  // Update vehicle controls
  useFrame(() => {
    if (!vehicleApi) return;
    
    // Calculate speed
    const velocity = new THREE.Vector3();
    chassisApi.velocity.subscribe(v => {
      velocity.set(v[0], v[1], v[2]);
    });
    const speed = velocity.length() * 3.6; // Convert m/s to km/h
    speedRef.current = speed;
    
    // Engine force
    let engineForce = 0;
    if (forward) {
      engineForce = vehicleConfig.maxForce;
    } else if (backward) {
      engineForce = -vehicleConfig.maxForce / 2;
    }
    
    // Brake force
    const brakeForce = brake ? vehicleConfig.maxBrakeForce : 0;
    
    // Speed-sensitive steering
    const steerInput = left ? -1 : right ? 1 : 0;
    const speedFactor = Math.max(0.3, 1 - (speed / 150));
    const targetSteerValue = steerInput * vehicleConfig.maxSteerAngle * speedFactor;
    
    // Smooth steering
    steerValueRef.current = THREE.MathUtils.lerp(
      steerValueRef.current,
      targetSteerValue,
      0.1
    );
    
    // Apply to wheels
    vehicleApi.applyEngineForce(engineForce, 2);
    vehicleApi.applyEngineForce(engineForce, 3);
    
    vehicleApi.setBrake(brakeForce, 0);
    vehicleApi.setBrake(brakeForce, 1);
    vehicleApi.setBrake(brakeForce, 2);
    vehicleApi.setBrake(brakeForce, 3);
    
    vehicleApi.setSteeringValue(steerValueRef.current, 0);
    vehicleApi.setSteeringValue(steerValueRef.current, 1);
    
    // Calculate RPM & Gear
    const baseRPM = 1000;
    const maxRPM = 7000;
    const rpmPerSpeed = (maxRPM - baseRPM) / 250;
    rpmRef.current = baseRPM + (speed * rpmPerSpeed);
    
    // Auto gear shifting
    if (speed < 25) gearRef.current = 1;
    else if (speed < 50) gearRef.current = 2;
    else if (speed < 80) gearRef.current = 3;
    else if (speed < 120) gearRef.current = 4;
    else if (speed < 180) gearRef.current = 5;
    else gearRef.current = 6;
    
    // Update game store
    useGameStore.setState({
      speed: Math.round(speed),
      rpm: Math.round(rpmRef.current),
      gear: gearRef.current
    });
  });
  
  return (
    <group ref={vehicle}>
      {/* Chassis - Car Body */}
      <mesh ref={chassis} castShadow>
        <boxGeometry args={vehicleConfig.chassisSize} />
        <meshStandardMaterial 
          color="#FF0000"
          metalness={0.9}
          roughness={0.1}
          envMapIntensity={1.5}
        />
      </mesh>
      
      {/* Wheels */}
      <Wheels wheelsRef={wheelsRef} />
    </group>
  );
}


// ============================================
// WHEELS - Wheels.jsx
// ============================================

import React from 'react';
import { Cylinder } from '@react-three/drei';
import { vehicleConfig } from '../../../config/vehicle';

export default function Wheels({ wheelsRef }) {
  const wheelPositions = [
    [-1, 0, 1.8],   // Front left
    [1, 0, 1.8],    // Front right
    [-1, 0, -1.8],  // Rear left
    [1, 0, -1.8]    // Rear right
  ];
  
  return (
    <>
      {wheelPositions.map((pos, index) => (
        <group key={index} position={pos} ref={el => wheelsRef.current[index] = el}>
          <Cylinder
            args={[
              vehicleConfig.wheelRadius,
              vehicleConfig.wheelRadius,
              vehicleConfig.wheelWidth,
              16
            ]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <meshStandardMaterial 
              color="#1a1a1a"
              metalness={0.1}
              roughness={0.9}
            />
          </Cylinder>
        </group>
      ))}
    </>
  );
}


// ============================================
// CAMERA - ThirdPerson.jsx
// ============================================

import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../../stores/gameStore';

export default function ThirdPersonCamera() {
  const { camera } = useThree();
  const vehicleRef = useRef();
  
  // Camera offset configuration
  const cameraOffset = new THREE.Vector3(0, 2.5, -8);
  const lookAtOffset = new THREE.Vector3(0, 0, 5);
  
  // Smooth interpolation values
  const currentPosition = useRef(new THREE.Vector3());
  const currentLookAt = useRef(new THREE.Vector3());
  
  useFrame(() => {
    const gameState = useGameStore.getState().gameState;
    if (gameState !== 'playing') return;
    
    // Default camera position for demo
    const vehiclePosition = new THREE.Vector3(0, 0, 0);
    const vehicleQuaternion = new THREE.Quaternion();
    
    // Calculate ideal camera position
    const offset = cameraOffset.clone().applyQuaternion(vehicleQuaternion);
    const idealPosition = vehiclePosition.clone().add(offset);
    
    // Smooth camera movement
    currentPosition.current.lerp(idealPosition, 0.1);
    camera.position.copy(currentPosition.current);
    
    // Calculate look-at point
    const lookAt = lookAtOffset.clone().applyQuaternion(vehicleQuaternion);
    const idealLookAt = vehiclePosition.clone().add(lookAt);
    
    currentLookAt.current.lerp(idealLookAt, 0.1);
    camera.lookAt(currentLookAt.current);
  });
  
  return null;
}


// ============================================
// TRACK - Road.jsx
// ============================================

import React from 'react';
import * as THREE from 'three';

export default function Track() {
  // Simple oval track
  const trackWidth = 10;
  const trackLength = 200;
  
  return (
    <group>
      {/* Main straight road */}
      <mesh receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[trackWidth, 0.1, trackLength]} />
        <meshStandardMaterial 
          color="#2a2a2a"
          roughness={0.8}
          metalness={0}
        />
      </mesh>
      
      {/* Road markings - Center line */}
      {Array.from({ length: 20 }).map((_, i) => (
        <mesh 
          key={i} 
          position={[0, 0.11, -trackLength/2 + (i * trackLength/20)]}
          receiveShadow
        >
          <boxGeometry args={[0.2, 0.01, 4]} />
          <meshStandardMaterial color="#FFFF00" />
        </mesh>
      ))}
      
      {/* Side barriers */}
      <mesh position={[-trackWidth/2 - 1, 0.5, 0]} castShadow>
        <boxGeometry args={[0.5, 1, trackLength]} />
        <meshStandardMaterial color="#FF0000" />
      </mesh>
      
      <mesh position={[trackWidth/2 + 1, 0.5, 0]} castShadow>
        <boxGeometry args={[0.5, 1, trackLength]} />
        <meshStandardMaterial color="#FF0000" />
      </mesh>
    </group>
  );
}


// ============================================
// ENVIRONMENT PROPS - EnvironmentProps.jsx
// ============================================

import React from 'react';
import { Instances, Instance } from '@react-three/drei';

export default function EnvironmentProps() {
  // Generate random tree positions
  const treePositions = Array.from({ length: 50 }, () => ({
    x: (Math.random() - 0.5) * 200,
    z: (Math.random() - 0.5) * 200
  })).filter(pos => Math.abs(pos.x) > 15); // Keep away from track
  
  return (
    <group>
      {/* Trees using instancing */}
      <Instances limit={50}>
        <cylinderGeometry args={[0.5, 0.5, 4]} />
        <meshStandardMaterial color="#8B4513" />
        
        {treePositions.map((pos, i) => (
          <Instance 
            key={i} 
            position={[pos.x, 2, pos.z]} 
            castShadow
          />
        ))}
      </Instances>
      
      {/* Tree tops */}
      <Instances limit={50}>
        <coneGeometry args={[2, 4, 8]} />
        <meshStandardMaterial color="#228B22" />
        
        {treePositions.map((pos, i) => (
          <Instance 
            key={i} 
            position={[pos.x, 5, pos.z]} 
            castShadow
          />
        ))}
      </Instances>
    </group>
  );
}


// ============================================
// CONFIGURATION - vehicle.js
// ============================================

export const vehicleConfig = {
  // Chassis
  mass: 1200,
  chassisSize: [2, 0.8, 4.5],
  centerOfMass: [0, -0.3, 0],
  
  // Wheels
  wheelRadius: 0.35,
  wheelWidth: 0.25,
  wheelMass: 20,
  
  // Suspension
  suspensionStiffness: 30,
  suspensionDamping: 2.3,
  suspensionCompression: 4.4,
  suspensionRestLength: 0.4,
  maxSuspensionTravel: 0.3,
  
  // Friction
  frictionSlip: 2.5,
  rollInfluence: 0.01,
  
  // Engine
  maxForce: 1500,
  maxBrakeForce: 100,
  maxSteerAngle: 0.5,
  
  // Aerodynamics
  dragCoefficient: 0.28,
  downforceCoefficient: 0.5
};


// ============================================
// STORES - gameStore.js
// ============================================

import { create } from 'zustand';

export const useGameStore = create((set, get) => ({
  // Game state
  gameState: 'menu',
  gameMode: null,
  
  // Vehicle state
  speed: 0,
  rpm: 0,
  gear: 1,
  position: [0, 0, 0],
  rotation: [0, 0, 0],
  
  // Race state
  lapTime: 0,
  bestLapTime: null,
  currentLap: 0,
  totalLaps: 3,
  
  // Actions
  setGameState: (state) => set({ gameState: state }),
  setGameMode: (mode) => set({ gameMode: mode }),
  
  startRace: () => set({ 
    gameState: 'playing',
    lapTime: 0,
    currentLap: 1
  }),
  
  pauseGame: () => set({ gameState: 'paused' }),
  
  resumeGame: () => set({ gameState: 'playing' }),
  
  resetRace: () => set({
    lapTime: 0,
    currentLap: 0,
    speed: 0,
    rpm: 0,
    gear: 1
  })
}));


// ============================================
// STORES - settingsStore.js
// ============================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useSettingsStore = create(
  persist(
    (set) => ({
      graphics: {
        quality: 'high',
        shadows: true,
        postProcessing: true,
        antialiasing: true
      },
      
      audio: {
        masterVolume: 80,
        engineVolume: 100,
        musicVolume: 50
      },
      
      controls: {
        sensitivity: 75,
        invertY: false,
        vibration: true
      },
      
      updateGraphics: (settings) => 
        set(state => ({ 
          graphics: { ...state.graphics, ...settings } 
        })),
      
      updateAudio: (settings) =>
        set(state => ({ 
          audio: { ...state.audio, ...settings } 
        })),
      
      updateControls: (settings) =>
        set(state => ({ 
          controls: { ...state.controls, ...settings } 
        }))
    }),
    {
      name: 'simulator-settings'
    }
  )
);


// ============================================
// HOOKS - useInput.js
// ============================================

import { useState, useEffect } from 'react';

export function useInput() {
  const [keys, setKeys] = useState({
    forward: false,
    backward: false,
    left: false,
    right: false,
    brake: false,
    boost: false,
    cameraToggle: false
  });
  
  useEffect(() => {
    const handleKeyDown = (e) => {
      switch(e.code) {
        case 'KeyW':
        case 'ArrowUp':
          setKeys(k => ({ ...k, forward: true }));
          break;
        case 'KeyS':
        case 'ArrowDown':
          setKeys(k => ({ ...k, backward: true }));
          break;
        case 'KeyA':
        case 'ArrowLeft':
          setKeys(k => ({ ...k, left: true }));
          break;
        case 'KeyD':
        case 'ArrowRight':
          setKeys(k => ({ ...k, right: true }));
          break;
        case 'Space':
          e.preventDefault();
          setKeys(k => ({ ...k, brake: true }));
          break;
        case 'ShiftLeft':
          setKeys(k => ({ ...k, boost: true }));
          break;
        case 'KeyC':
          setKeys(k => ({ ...k, cameraToggle: !k.cameraToggle }));
          break;
      }
    };
    
    const handleKeyUp = (e) => {
      switch(e.code) {
        case 'KeyW':
        case 'ArrowUp':
          setKeys(k => ({ ...k, forward: false }));
          break;
        case 'KeyS':
        case 'ArrowDown':
          setKeys(k => ({ ...k, backward: false }));
          break;
        case 'KeyA':
        case 'ArrowLeft':
          setKeys(k => ({ ...k, left: false }));
          break;
        case 'KeyD':
        case 'ArrowRight':
          setKeys(k => ({ ...k, right: false }));
          break;
        case 'Space':
          setKeys(k => ({ ...k, brake: false }));
          break;
        case 'ShiftLeft':
          setKeys(k => ({ ...k, boost: false }));
          break;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);
  
  return keys;
}
