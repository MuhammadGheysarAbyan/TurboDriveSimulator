import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '../../../stores/gameStore';
import * as THREE from 'three';

export default function EnvironmentProps() {
  return (
    <group>
      {/* Mountains panoramic view */}
      <MountainRange />

      {/* Clouds */}
      <Clouds />

      {/* Birds flying */}
      <Birds />

      {/* Sun flare effect */}
      <SunDisc />

      {/* Street Lamps along main roads */}
      <StreetLamps />
    </group>
  );
}

function StreetLamps() {
  // Generate lamp positions
  // Road East-West (Z ~ 0, +/- from center)
  // Road width 20 (limits +/- 10). Sidewalks around +/- 13.
  // Lamps every 40 units
  const lamps = [];
  for (let x = -180; x <= 180; x += 40) {
    if (Math.abs(x) < 20) continue; // Skip intersection center
    lamps.push({ pos: [x, 0, 14], rot: [0, Math.PI, 0] }); // South side sidewalk
    lamps.push({ pos: [x, 0, -14], rot: [0, 0, 0] });      // North side sidewalk
  }
  for (let z = -180; z <= 180; z += 40) {
    if (Math.abs(z) < 20) continue;
    lamps.push({ pos: [14, 0, z], rot: [0, Math.PI / 2, 0] }); // East side sidewalk
    lamps.push({ pos: [-14, 0, z], rot: [0, -Math.PI / 2, 0] }); // West side sidewalk
  }

  return (
    <group>
      {lamps.map((l, i) => <StreetLamp key={i} position={l.pos} rotation={l.rot} />)}
    </group>
  )
}

function StreetLamp({ position, rotation }) {
  const isNight = useGameStore(state => state.isNight);
  return (
    <group position={position} rotation={rotation}>
      {/* Pole */}
      <mesh position={[0, 4, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.25, 8]} />
        <meshStandardMaterial color="#2c3e50" />
      </mesh>
      {/* Arm */}
      <mesh position={[0, 7.5, 1.5]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[0.2, 0.2, 3]} />
        <meshStandardMaterial color="#2c3e50" />
      </mesh>
      {/* Bulb Housing */}
      <mesh position={[0, 7.8, 2.7]}>
        <boxGeometry args={[0.4, 0.2, 0.8]} />
        <meshStandardMaterial color="#34495e" />
      </mesh>
      {/* Bulb/Light */}
      <mesh position={[0, 7.6, 2.7]}>
        <boxGeometry args={[0.3, 0.1, 0.6]} />
        <meshStandardMaterial color="#ffeeb3" emissive="#ffeeb3" emissiveIntensity={isNight ? 5 : 0} toneMapped={false} />
      </mesh>
      {/* Light Source - Disabled to prevent black screen (Limit of WebGL lights)
      {isNight && (
          <spotLight
              position={[0, 7, 2.7]}
              angle={0.8}
              penumbra={0.5}
              intensity={8}
              distance={40}
              color="#ffeeb3"
              castShadow
          >
              <object3D position={[0, -10, 0]} attach="target" />
          </spotLight>
      )}
      */}
    </group>
  )
}

function MountainRange() {
  return (
    <group>
      {/* Front mountains - green hills */}
      <mesh position={[-300, 0, 350]} receiveShadow>
        <coneGeometry args={[120, 80, 6]} />
        <meshStandardMaterial color="#2d5a27" roughness={0.9} />
      </mesh>
      <mesh position={[-100, 0, 380]} receiveShadow>
        <coneGeometry args={[100, 60, 5]} />
        <meshStandardMaterial color="#3d6b35" roughness={0.9} />
      </mesh>
      <mesh position={[100, 0, 400]} receiveShadow>
        <coneGeometry args={[130, 90, 6]} />
        <meshStandardMaterial color="#2d5a27" roughness={0.9} />
      </mesh>
      <mesh position={[300, 0, 360]} receiveShadow>
        <coneGeometry args={[110, 70, 5]} />
        <meshStandardMaterial color="#3d6b35" roughness={0.9} />
      </mesh>

      {/* Back mountains - blue/grey distant */}
      <mesh position={[-250, 0, 500]} receiveShadow>
        <coneGeometry args={[150, 120, 6]} />
        <meshStandardMaterial color="#4a5568" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0, 550]} receiveShadow>
        <coneGeometry args={[180, 140, 6]} />
        <meshStandardMaterial color="#3d4852" roughness={0.8} />
      </mesh>
      <mesh position={[250, 0, 480]} receiveShadow>
        <coneGeometry args={[160, 110, 6]} />
        <meshStandardMaterial color="#4a5568" roughness={0.8} />
      </mesh>

      {/* Snow-capped peaks in far distance */}
      <mesh position={[-150, 0, 650]} receiveShadow>
        <coneGeometry args={[200, 180, 6]} />
        <meshStandardMaterial color="#4a5568" roughness={0.7} />
      </mesh>
      <mesh position={[-150, 150, 650]}>
        <coneGeometry args={[80, 40, 6]} />
        <meshStandardMaterial color="#f5f5f5" roughness={0.6} />
      </mesh>
      <mesh position={[200, 0, 700]} receiveShadow>
        <coneGeometry args={[220, 200, 6]} />
        <meshStandardMaterial color="#3d4852" roughness={0.7} />
      </mesh>
      <mesh position={[200, 170, 700]}>
        <coneGeometry args={[90, 45, 6]} />
        <meshStandardMaterial color="#e8e8e8" roughness={0.6} />
      </mesh>

      {/* Back side mountains */}
      <mesh position={[-200, 0, -400]} receiveShadow>
        <coneGeometry args={[120, 100, 6]} />
        <meshStandardMaterial color="#4a5568" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0, -450]} receiveShadow>
        <coneGeometry args={[140, 110, 6]} />
        <meshStandardMaterial color="#3d4852" roughness={0.9} />
      </mesh>
      <mesh position={[200, 0, -380]} receiveShadow>
        <coneGeometry args={[110, 90, 5]} />
        <meshStandardMaterial color="#4a5568" roughness={0.9} />
      </mesh>

      {/* Side mountains */}
      <mesh position={[-450, 0, 100]} receiveShadow>
        <coneGeometry args={[130, 100, 6]} />
        <meshStandardMaterial color="#3d6b35" roughness={0.9} />
      </mesh>
      <mesh position={[-420, 0, -100]} receiveShadow>
        <coneGeometry args={[100, 80, 5]} />
        <meshStandardMaterial color="#2d5a27" roughness={0.9} />
      </mesh>
      <mesh position={[450, 0, 80]} receiveShadow>
        <coneGeometry args={[120, 90, 6]} />
        <meshStandardMaterial color="#3d6b35" roughness={0.9} />
      </mesh>
      <mesh position={[430, 0, -120]} receiveShadow>
        <coneGeometry args={[110, 85, 5]} />
        <meshStandardMaterial color="#2d5a27" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Clouds() {
  const cloudsRef = useRef();

  useFrame((state) => {
    if (cloudsRef.current) {
      // Slow cloud movement
      cloudsRef.current.position.x = Math.sin(state.clock.elapsedTime * 0.01) * 50;
    }
  });

  return (
    <group ref={cloudsRef}>
      {/* Scattered clouds */}
      {[
        [-150, 120, 200], [100, 140, 250], [300, 110, 180],
        [-200, 130, 400], [50, 150, 350], [250, 125, 300],
        [-100, 145, 500], [180, 135, 450], [-250, 115, 150],
        [350, 140, 100], [-300, 130, 300], [0, 155, 150]
      ].map(([x, y, z], i) => (
        <Cloud key={i} position={[x, y, z]} scale={1 + (i % 3) * 0.3} />
      ))}
    </group>
  );
}

function Cloud({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh>
        <sphereGeometry args={[20, 12, 12]} />
        <meshStandardMaterial color="#fff" transparent opacity={0.9} roughness={1} />
      </mesh>
      <mesh position={[15, -3, 5]}>
        <sphereGeometry args={[15, 12, 12]} />
        <meshStandardMaterial color="#fff" transparent opacity={0.9} roughness={1} />
      </mesh>
      <mesh position={[-18, -2, -3]}>
        <sphereGeometry args={[18, 12, 12]} />
        <meshStandardMaterial color="#fff" transparent opacity={0.9} roughness={1} />
      </mesh>
      <mesh position={[5, 5, -8]}>
        <sphereGeometry args={[14, 12, 12]} />
        <meshStandardMaterial color="#fff" transparent opacity={0.9} roughness={1} />
      </mesh>
      <mesh position={[-10, 3, 10]}>
        <sphereGeometry args={[16, 12, 12]} />
        <meshStandardMaterial color="#fff" transparent opacity={0.9} roughness={1} />
      </mesh>
    </group>
  );
}

function Birds() {
  const birdsRef = useRef();

  useFrame((state) => {
    if (birdsRef.current) {
      // Circular flying pattern
      const t = state.clock.elapsedTime * 0.3;
      birdsRef.current.position.x = Math.sin(t) * 100;
      birdsRef.current.position.z = Math.cos(t) * 100 + 100;
      birdsRef.current.rotation.y = -t;
    }
  });

  return (
    <group ref={birdsRef} position={[0, 80, 100]}>
      {[[-5, 0, 0], [5, 2, 3], [0, -1, 6], [-8, 1, 8], [8, 0, 5]].map(([x, y, z], i) => (
        <Bird key={i} position={[x, y, z]} />
      ))}
    </group>
  );
}

function Bird({ position }) {
  const wingRef = useRef();

  useFrame((state) => {
    if (wingRef.current) {
      wingRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 8) * 0.5;
    }
  });

  return (
    <group position={position} ref={wingRef}>
      {/* Body */}
      <mesh>
        <sphereGeometry args={[0.3, 8, 8]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
      {/* Wings */}
      <mesh position={[0.5, 0, 0]} rotation={[0, 0, 0.3]}>
        <boxGeometry args={[1, 0.05, 0.4]} />
        <meshStandardMaterial color="#2d2d2d" />
      </mesh>
      <mesh position={[-0.5, 0, 0]} rotation={[0, 0, -0.3]}>
        <boxGeometry args={[1, 0.05, 0.4]} />
        <meshStandardMaterial color="#2d2d2d" />
      </mesh>
    </group>
  );
}

function SunDisc() {
  return (
    <group position={[200, 100, 300]}>
      {/* Sun glow */}
      <mesh>
        <sphereGeometry args={[30, 32, 32]} />
        <meshBasicMaterial color="#fff5cc" transparent opacity={0.3} />
      </mesh>
      <mesh>
        <sphereGeometry args={[20, 32, 32]} />
        <meshBasicMaterial color="#ffee88" transparent opacity={0.5} />
      </mesh>
      <mesh>
        <sphereGeometry args={[12, 32, 32]} />
        <meshBasicMaterial color="#ffdd44" />
      </mesh>
    </group>
  );
}
