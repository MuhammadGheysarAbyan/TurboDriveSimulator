import React, { useRef, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore, checkCollision } from '../../../stores/gameStore';
import { carPositionRef } from '../Camera/ThirdPerson';
import * as THREE from 'three';

export default function Vehicle() {
  const { playerMode, vehicleType, vehicleParkedPosition } = useGameStore();

  if (playerMode === 'onFoot') {
    return (
      <>
        <ParkedVehicle type={vehicleType} position={vehicleParkedPosition} />
        <PlayerCharacter />
      </>
    );
  }

  return <DrivingVehicle />;
}

// Animated Player Character when on foot
function PlayerCharacter() {
  const playerRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();

  const { gameState, setPlayerPosition, enterVehicle, vehicleParkedPosition } = useGameStore();
  const keysPressed = useRef({});
  const playerState = useRef({ x: 0, z: 0, rotation: 0, walkPhase: 0, isWalking: false });

  useEffect(() => {
    playerState.current.x = vehicleParkedPosition.x + 3;
    playerState.current.z = vehicleParkedPosition.z;
    playerState.current.rotation = vehicleParkedPosition.rotation;
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      keysPressed.current[e.key.toLowerCase()] = true;
      if (e.key.toLowerCase() === 'e') {
        const dx = playerState.current.x - vehicleParkedPosition.x;
        const dz = playerState.current.z - vehicleParkedPosition.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < 5) enterVehicle();
      }
    };
    const handleKeyUp = (e) => {
      keysPressed.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [vehicleParkedPosition, enterVehicle]);

  useFrame((state, delta) => {
    if (!playerRef.current || gameState !== 'playing') return;

    const forward = keysPressed.current['w'] || keysPressed.current['arrowup'];
    const backward = keysPressed.current['s'] || keysPressed.current['arrowdown'];
    const left = keysPressed.current['a'] || keysPressed.current['arrowleft'];
    const right = keysPressed.current['d'] || keysPressed.current['arrowright'];

    // Reduced speed for better control
    const walkSpeed = 4;
    const rotSpeed = 2;

    if (left) playerState.current.rotation += rotSpeed * delta;
    if (right) playerState.current.rotation -= rotSpeed * delta;

    let newX = playerState.current.x;
    let newZ = playerState.current.z;
    playerState.current.isWalking = false;

    if (forward) {
      newX += Math.sin(playerState.current.rotation) * walkSpeed * delta;
      newZ += Math.cos(playerState.current.rotation) * walkSpeed * delta;
      playerState.current.isWalking = true;
    }
    if (backward) {
      newX -= Math.sin(playerState.current.rotation) * walkSpeed * delta * 0.5;
      newZ -= Math.cos(playerState.current.rotation) * walkSpeed * delta * 0.5;
      playerState.current.isWalking = true;
    }

    if (!checkCollision(newX, newZ, 0.5)) {
      playerState.current.x = newX;
      playerState.current.z = newZ;
    }

    playerRef.current.position.x = playerState.current.x;
    playerRef.current.position.z = playerState.current.z;
    playerRef.current.rotation.y = playerState.current.rotation;

    // Walking animation
    if (playerState.current.isWalking) {
      playerState.current.walkPhase += delta * 12;
      const swing = Math.sin(playerState.current.walkPhase) * 0.6;

      if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.7;
      if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.7;
    } else {
      // Reset to idle
      if (leftLegRef.current) leftLegRef.current.rotation.x *= 0.9;
      if (rightLegRef.current) rightLegRef.current.rotation.x *= 0.9;
      if (leftArmRef.current) leftArmRef.current.rotation.x *= 0.9;
      if (rightArmRef.current) rightArmRef.current.rotation.x *= 0.9;
    }

    carPositionRef.x = playerState.current.x;
    carPositionRef.z = playerState.current.z;
    carPositionRef.rotation = playerState.current.rotation;

    setPlayerPosition({
      x: playerState.current.x,
      z: playerState.current.z,
      rotation: playerState.current.rotation
    });
  });

  return (
    <group ref={playerRef}>
      {/* Legs with animation pivot at hip */}
      <group position={[-0.15, 0.7, 0]} ref={leftLegRef}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.5, 4, 8]} />
          <meshStandardMaterial color="#2c3e50" />
        </mesh>
        {/* Shoe */}
        <mesh position={[0, -0.6, 0.05]} castShadow>
          <boxGeometry args={[0.15, 0.1, 0.25]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
      </group>
      <group position={[0.15, 0.7, 0]} ref={rightLegRef}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.5, 4, 8]} />
          <meshStandardMaterial color="#2c3e50" />
        </mesh>
        <mesh position={[0, -0.6, 0.05]} castShadow>
          <boxGeometry args={[0.15, 0.1, 0.25]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
      </group>

      {/* Body/Torso */}
      <mesh position={[0, 1.1, 0]} castShadow>
        <capsuleGeometry args={[0.28, 0.5, 4, 8]} />
        <meshStandardMaterial color="#e74c3c" />
      </mesh>

      {/* Arms with animation pivot at shoulder */}
      <group position={[-0.38, 1.25, 0]} ref={leftArmRef}>
        <mesh position={[0, -0.25, 0]} castShadow>
          <capsuleGeometry args={[0.08, 0.4, 4, 8]} />
          <meshStandardMaterial color="#FDBF6F" />
        </mesh>
      </group>
      <group position={[0.38, 1.25, 0]} ref={rightArmRef}>
        <mesh position={[0, -0.25, 0]} castShadow>
          <capsuleGeometry args={[0.08, 0.4, 4, 8]} />
          <meshStandardMaterial color="#FDBF6F" />
        </mesh>
      </group>

      {/* Head */}
      <mesh position={[0, 1.7, 0]} castShadow>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshStandardMaterial color="#FDBF6F" />
      </mesh>

      {/* Hair */}
      <mesh position={[0, 1.85, -0.02]} castShadow>
        <sphereGeometry args={[0.19, 8, 8, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>

      {/* Eyes */}
      <mesh position={[-0.08, 1.72, 0.18]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
      <mesh position={[0.08, 1.72, 0.18]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
    </group>
  );
}

// Parked Vehicle
function ParkedVehicle({ type, position }) {
  const vehicleRef = useRef();

  useEffect(() => {
    if (vehicleRef.current) {
      vehicleRef.current.position.x = position.x;
      vehicleRef.current.position.z = position.z;
      vehicleRef.current.rotation.y = position.rotation;
    }
  }, [position]);

  if (type === 'truck') return <StaticTruck ref={vehicleRef} />;
  return <StaticCar ref={vehicleRef} />;
}

// Driving Vehicle
function DrivingVehicle() {
  const carGroupRef = useRef();
  const wheelsRef = useRef([]);

  // Separate selectors to ensure proper subscriptions
  const gameState = useGameStore(state => state.gameState);
  const vehicleType = useGameStore(state => state.vehicleType);
  const { setVehicleStats, setPlayerPosition, exitVehicle, addDriftScore, consumeNitro, regenNitro, setBoosting } = useGameStore(state => ({
    setVehicleStats: state.setVehicleStats,
    setPlayerPosition: state.setPlayerPosition,
    exitVehicle: state.exitVehicle,
    addDriftScore: state.addDriftScore,
    consumeNitro: state.consumeNitro,
    regenNitro: state.regenNitro,
    setBoosting: state.setBoosting
  }));

  const keysPressed = useRef({});
  const carState = useRef({ speed: 0, angle: 0, x: 0, z: 0, wheelRotation: 0 });

  const vehicleProps = useMemo(() => {
    if (vehicleType === 'truck') {
      return { acceleration: 25, maxSpeed: 90, rotationSpeed: 1.5, friction: 0.96, collisionRadius: 3 };
    }
    return { acceleration: 40, maxSpeed: 120, rotationSpeed: 2.2, friction: 0.97, collisionRadius: 2 };
  }, [vehicleType]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      keysPressed.current[e.key.toLowerCase()] = true;
      if (e.key.toLowerCase() === 'e' && Math.abs(carState.current.speed) < 5) {
        setPlayerPosition({
          x: carState.current.x,
          z: carState.current.z,
          rotation: carState.current.angle
        });
        exitVehicle();
      }
    };
    const handleKeyUp = (e) => {
      keysPressed.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [exitVehicle, setPlayerPosition]);

  useFrame((state, delta) => {
    if (!carGroupRef.current || gameState !== 'playing') return;

    const forward = keysPressed.current['w'] || keysPressed.current['arrowup'];
    const backward = keysPressed.current['s'] || keysPressed.current['arrowdown'];
    const left = keysPressed.current['a'] || keysPressed.current['arrowleft'];
    const right = keysPressed.current['d'] || keysPressed.current['arrowright'];
    const shift = keysPressed.current['shift'];

    // Nitro Logic
    let currentAccel = vehicleProps.acceleration;
    let currentMaxSpeed = vehicleProps.maxSpeed;

    // Access volatile state directly via getState() to avoid re-renders
    const currentNitro = useGameStore.getState().nitro;
    const isBoosting = useGameStore.getState().isBoosting;

    if (shift && currentNitro > 0 && forward) {
      currentAccel *= 2.5;
      currentMaxSpeed *= 1.5;
      consumeNitro(delta * 20);
      if (!isBoosting) {
        setBoosting(true);
        if (carGroupRef.current) carGroupRef.current.userData.boosting = true;
      }

      // Camera Shake
      state.camera.position.x += (Math.random() - 0.5) * 0.2;
      state.camera.position.y += (Math.random() - 0.5) * 0.2;
      state.camera.fov = THREE.MathUtils.lerp(state.camera.fov, 85, delta * 2);
    } else {
      // Only regen if not full
      if (currentNitro < 100) regenNitro(delta * 5);

      if (isBoosting) {
        setBoosting(false);
        if (carGroupRef.current) carGroupRef.current.userData.boosting = false;
      }
      state.camera.fov = THREE.MathUtils.lerp(state.camera.fov, 60, delta * 2);
    }
    state.camera.updateProjectionMatrix();

    // Drift Logic
    if (Math.abs(carState.current.speed) > 30 && (left || right)) {
      addDriftScore(10);
    }

    const { friction, rotationSpeed, collisionRadius } = vehicleProps;

    if (forward) {
      carState.current.speed = Math.min(carState.current.speed + currentAccel * delta, currentMaxSpeed);
    } else if (backward) {
      carState.current.speed = Math.max(carState.current.speed - currentAccel * 0.5 * delta, -currentMaxSpeed * 0.4);
    } else {
      carState.current.speed *= friction;
    }

    const steerFactor = Math.min(Math.abs(carState.current.speed) / 50, 1);
    if (left && Math.abs(carState.current.speed) > 2) {
      carState.current.angle += rotationSpeed * delta * steerFactor * Math.sign(carState.current.speed);
    }
    if (right && Math.abs(carState.current.speed) > 2) {
      carState.current.angle -= rotationSpeed * delta * steerFactor * Math.sign(carState.current.speed);
    }

    // Update carState for external refs (Smoke)
    if (carGroupRef.current) {
      carGroupRef.current.userData.speed = carState.current.speed;
      carGroupRef.current.userData.drifting = (Math.abs(carState.current.speed) > 25 && (left || right));
    }

    carGroupRef.current.rotation.y = carState.current.angle;

    const dx = Math.sin(carState.current.angle) * carState.current.speed * delta;
    const dz = Math.cos(carState.current.angle) * carState.current.speed * delta;

    const newX = carState.current.x + dx;
    const newZ = carState.current.z + dz;

    if (!checkCollision(newX, newZ, collisionRadius)) {
      carState.current.x = newX;
      carState.current.z = newZ;
    } else {
      carState.current.speed *= 0.3;
    }

    carGroupRef.current.position.x = carState.current.x;
    carGroupRef.current.position.z = carState.current.z;

    carPositionRef.x = carState.current.x;
    carPositionRef.z = carState.current.z;
    carPositionRef.rotation = carState.current.angle;
    carPositionRef.speed = carState.current.speed;

    carState.current.wheelRotation += carState.current.speed * delta * 0.1;
    wheelsRef.current.forEach(wheel => {
      if (wheel) wheel.rotation.x = carState.current.wheelRotation;
    });

    const currentRPM = Math.abs(carState.current.speed) * 32;
    setVehicleStats({
      speed: Math.abs(Math.round(carState.current.speed)),
      rpm: Math.min(currentRPM, 8000),
      gear: carState.current.speed > 5 ? 'D' : carState.current.speed < -2 ? 'R' : 'P'
    });
  });

  return (
    <>
      {vehicleType === 'truck' ? <Truck ref={carGroupRef} wheelsRef={wheelsRef} /> : <SportsCar ref={carGroupRef} wheelsRef={wheelsRef} />}
      <SmokeParticles carRef={carGroupRef} />
      <NitroFlames carRef={carGroupRef} />
    </>
  );
}

// Enhanced Sports Car with better graphics
const SportsCar = React.forwardRef(({ wheelsRef }, ref) => {
  const bodyMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#c0392b', metalness: 0.95, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.5
  }), []);
  const glassMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#0a0a1a', transmission: 0.95, transparent: true, thickness: 0.5, roughness: 0, metalness: 0
  }), []);
  const chromeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e0e0e0', metalness: 1, roughness: 0.1 }), []);
  const tireMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.95 }), []);
  const rimMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#444', metalness: 0.95, roughness: 0.1 }), []);
  const lightMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff', emissiveIntensity: 1 }), []);
  const tailMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ff0000', emissive: '#ff0000', emissiveIntensity: 0.8 }), []);

  return (
    <group ref={ref}>
      {/* Headlights */}
      <spotLight position={[0.8, 0.8, 1.8]} angle={0.5} penumbra={0.5} intensity={2} castShadow distance={50} color="#ffffff">
        <object3D position={[0, -0.5, 5]} attach="target" />
      </spotLight>
      <spotLight position={[-0.8, 0.8, 1.8]} angle={0.5} penumbra={0.5} intensity={2} castShadow distance={50} color="#ffffff">
        <object3D position={[0, -0.5, 5]} attach="target" />
      </spotLight>

      {/* Main body */}
      <mesh position={[0, 0.4, 0]} castShadow material={bodyMat}><boxGeometry args={[2, 0.55, 4.5]} /></mesh>
      {/* Cabin */}
      <mesh position={[0, 0.85, -0.2]} castShadow material={bodyMat}><boxGeometry args={[1.8, 0.55, 2.3]} /></mesh>
      {/* Hood */}
      <mesh position={[0, 0.55, 1.6]} castShadow material={bodyMat}><boxGeometry args={[1.95, 0.18, 1.3]} /></mesh>
      {/* Trunk */}
      <mesh position={[0, 0.55, -1.85]} castShadow material={bodyMat}><boxGeometry args={[1.95, 0.15, 0.8]} /></mesh>

      {/* Front windshield */}
      <mesh position={[0, 0.95, 0.65]} rotation={[0.45, 0, 0]} material={glassMat}><boxGeometry args={[1.65, 0.05, 0.85]} /></mesh>
      {/* Rear windshield */}
      <mesh position={[0, 0.95, -1.15]} rotation={[-0.45, 0, 0]} material={glassMat}><boxGeometry args={[1.65, 0.05, 0.75]} /></mesh>
      {/* Side windows */}
      <mesh position={[0.92, 0.85, -0.2]} material={glassMat}><boxGeometry args={[0.05, 0.4, 1.9]} /></mesh>
      <mesh position={[-0.92, 0.85, -0.2]} material={glassMat}><boxGeometry args={[0.05, 0.4, 1.9]} /></mesh>

      {/* Headlights */}
      <mesh position={[0.65, 0.42, 2.26]} material={lightMat}><boxGeometry args={[0.45, 0.18, 0.05]} /></mesh>
      <mesh position={[-0.65, 0.42, 2.26]} material={lightMat}><boxGeometry args={[0.45, 0.18, 0.05]} /></mesh>
      {/* Taillights */}
      <mesh position={[0.72, 0.48, -2.26]} material={tailMat}><boxGeometry args={[0.35, 0.12, 0.05]} /></mesh>
      <mesh position={[-0.72, 0.48, -2.26]} material={tailMat}><boxGeometry args={[0.35, 0.12, 0.05]} /></mesh>

      {/* Grille */}
      <mesh position={[0, 0.32, 2.27]} material={chromeMat}><boxGeometry args={[1.3, 0.25, 0.03]} /></mesh>

      {/* Side mirrors */}
      <mesh position={[1.12, 0.82, 0.5]} castShadow material={bodyMat}><boxGeometry args={[0.22, 0.1, 0.15]} /></mesh>
      <mesh position={[-1.12, 0.82, 0.5]} castShadow material={bodyMat}><boxGeometry args={[0.22, 0.1, 0.15]} /></mesh>

      {/* Spoiler */}
      <mesh position={[0, 1.05, -2]} castShadow material={bodyMat}><boxGeometry args={[1.85, 0.06, 0.28]} /></mesh>
      <mesh position={[0.72, 0.92, -1.92]} castShadow material={bodyMat}><boxGeometry args={[0.08, 0.26, 0.12]} /></mesh>
      <mesh position={[-0.72, 0.92, -1.92]} castShadow material={bodyMat}><boxGeometry args={[0.08, 0.26, 0.12]} /></mesh>

      {/* Wheels */}
      <Wheel position={[-0.98, 0.35, 1.35]} ref={el => wheelsRef.current[0] = el} tireMat={tireMat} rimMat={rimMat} />
      <Wheel position={[0.98, 0.35, 1.35]} ref={el => wheelsRef.current[1] = el} tireMat={tireMat} rimMat={rimMat} />
      <Wheel position={[-0.98, 0.35, -1.35]} ref={el => wheelsRef.current[2] = el} tireMat={tireMat} rimMat={rimMat} />
      <Wheel position={[0.98, 0.35, -1.35]} ref={el => wheelsRef.current[3] = el} tireMat={tireMat} rimMat={rimMat} />
    </group>
  );
});

const StaticCar = React.forwardRef((props, ref) => {
  const bodyMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#c0392b', metalness: 0.9, roughness: 0.1, clearcoat: 1 }), []);
  const tireMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.95 }), []);
  const rimMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#444', metalness: 0.95, roughness: 0.1 }), []);

  return (
    <group ref={ref}>
      <mesh position={[0, 0.4, 0]} castShadow material={bodyMat}><boxGeometry args={[2, 0.55, 4.5]} /></mesh>
      <mesh position={[0, 0.85, -0.2]} castShadow material={bodyMat}><boxGeometry args={[1.8, 0.55, 2.3]} /></mesh>
      <mesh position={[0, 0.55, 1.6]} castShadow material={bodyMat}><boxGeometry args={[1.95, 0.18, 1.3]} /></mesh>

      {/* Wheels */}
      <Wheel position={[-0.98, 0.35, 1.35]} tireMat={tireMat} rimMat={rimMat} />
      <Wheel position={[0.98, 0.35, 1.35]} tireMat={tireMat} rimMat={rimMat} />
      <Wheel position={[-0.98, 0.35, -1.35]} tireMat={tireMat} rimMat={rimMat} />
      <Wheel position={[0.98, 0.35, -1.35]} tireMat={tireMat} rimMat={rimMat} />
    </group>
  );
});

// Enhanced Truck
const Truck = React.forwardRef(({ wheelsRef }, ref) => {
  const cabMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#1e40af', metalness: 0.85, roughness: 0.15, clearcoat: 0.9 }), []);
  const trailerMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f8f8f8', roughness: 0.5, metalness: 0.1 }), []);
  const glassMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#1a1a2e', transmission: 0.9, transparent: true }), []);
  const tireMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.95 }), []);
  const rimMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#555', metalness: 0.9 }), []);

  return (
    <group ref={ref}>
      <mesh position={[0, 1.2, 2.5]} castShadow material={cabMat}><boxGeometry args={[2.8, 2, 3]} /></mesh>
      <mesh position={[0, 2.5, 2.5]} castShadow material={cabMat}><boxGeometry args={[2.6, 0.5, 2.8]} /></mesh>
      <mesh position={[0, 1.5, 4.05]} rotation={[0.1, 0, 0]} material={glassMat}><boxGeometry args={[2.4, 1.2, 0.1]} /></mesh>
      <mesh position={[0, 1.8, -3]} castShadow material={trailerMat}><boxGeometry args={[2.6, 3, 8]} /></mesh>
      <mesh position={[0, 1.8, -7.05]} castShadow><boxGeometry args={[2.4, 2.8, 0.1]} /><meshStandardMaterial color="#ddd" /></mesh>

      <TruckWheel position={[-1.35, 0.5, 3]} ref={el => wheelsRef.current[0] = el} tireMat={tireMat} rimMat={rimMat} />
      <TruckWheel position={[1.35, 0.5, 3]} ref={el => wheelsRef.current[1] = el} tireMat={tireMat} rimMat={rimMat} />
      <TruckWheel position={[-1.35, 0.5, -1]} ref={el => wheelsRef.current[2] = el} tireMat={tireMat} rimMat={rimMat} />
      <TruckWheel position={[1.35, 0.5, -1]} ref={el => wheelsRef.current[3] = el} tireMat={tireMat} rimMat={rimMat} />
      <TruckWheel position={[-1.35, 0.5, -5]} tireMat={tireMat} rimMat={rimMat} />
      <TruckWheel position={[1.35, 0.5, -5]} tireMat={tireMat} rimMat={rimMat} />
    </group>
  );
});

const StaticTruck = React.forwardRef((props, ref) => {
  const cabMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#1e40af', metalness: 0.85 }), []);
  const trailerMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f8f8f8' }), []);
  const tireMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.95 }), []);
  const rimMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#555', metalness: 0.9 }), []);

  return (
    <group ref={ref}>
      <mesh position={[0, 1.2, 2.5]} castShadow material={cabMat}><boxGeometry args={[2.8, 2, 3]} /></mesh>
      <mesh position={[0, 1.8, -3]} castShadow material={trailerMat}><boxGeometry args={[2.6, 3, 8]} /></mesh>

      {/* Wheels */}
      <TruckWheel position={[-1.35, 0.5, 3]} tireMat={tireMat} rimMat={rimMat} />
      <TruckWheel position={[1.35, 0.5, 3]} tireMat={tireMat} rimMat={rimMat} />
      <TruckWheel position={[-1.35, 0.5, -1]} tireMat={tireMat} rimMat={rimMat} />
      <TruckWheel position={[1.35, 0.5, -1]} tireMat={tireMat} rimMat={rimMat} />
      <TruckWheel position={[-1.35, 0.5, -5]} tireMat={tireMat} rimMat={rimMat} />
      <TruckWheel position={[1.35, 0.5, -5]} tireMat={tireMat} rimMat={rimMat} />
    </group>
  );
});

const Wheel = React.forwardRef(({ position, tireMat, rimMat }, ref) => (
  <group position={position} ref={ref}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow material={tireMat}><cylinderGeometry args={[0.36, 0.36, 0.28, 24]} /></mesh>
    <mesh rotation={[0, 0, Math.PI / 2]} material={rimMat}><cylinderGeometry args={[0.24, 0.24, 0.29, 16]} /></mesh>
    <mesh rotation={[0, 0, Math.PI / 2]} material={rimMat}><cylinderGeometry args={[0.08, 0.08, 0.30, 8]} /></mesh>
  </group>
));

const TruckWheel = React.forwardRef(({ position, tireMat, rimMat }, ref) => (
  <group position={position} ref={ref}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow material={tireMat}><cylinderGeometry args={[0.52, 0.52, 0.42, 24]} /></mesh>
    <mesh rotation={[0, 0, Math.PI / 2]} material={rimMat}><cylinderGeometry args={[0.32, 0.32, 0.44, 16]} /></mesh>
  </group>
));


function SmokeParticles({ carRef }) {
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < 30; i++) temp.push({
      ref: React.createRef(),
      life: 0,
      offset: Math.random() * 10
    });
    return temp;
  }, []);

  useFrame((state, delta) => {
    if (!carRef.current) return;
    const speed = carRef.current.userData?.speed || 0;
    const drifting = carRef.current.userData?.drifting || false;

    particles.forEach((p, i) => {
      if (!p.ref.current) return;

      if (p.life <= 0 && drifting) {
        p.life = 1.0;
        p.ref.current.position.copy(carRef.current.position);
        const angle = carRef.current.rotation.y;
        p.ref.current.position.x -= Math.sin(angle) * 1.5;
        p.ref.current.position.z -= Math.cos(angle) * 1.5;
        p.ref.current.position.x += (Math.random() - 0.5) * 0.8;
        p.ref.current.position.z += (Math.random() - 0.5) * 0.8;
        p.ref.current.scale.setScalar(0.5);
        p.ref.current.material.opacity = 0.5;
      }

      if (p.life > 0) {
        p.life -= delta * 1.5;
        p.ref.current.position.y += delta * 1;
        p.ref.current.scale.multiplyScalar(1.0 + delta);
        p.ref.current.material.opacity = p.life * 0.4;
      } else {
        p.ref.current.position.y = -1000;
      }
    });
  });

  return (
    <group>
      {particles.map((p, i) => (
        <mesh key={i} ref={p.ref} position={[0, -1000, 0]}>
          <sphereGeometry args={[0.3, 6, 6]} />
          <meshStandardMaterial color="#888" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function NitroFlames({ carRef }) {
  const flames = useMemo(() => {
    return [0, 1].map(() => ({ ref: React.createRef(), offset: Math.random() * 10 }));
  }, []);

  useFrame((state) => {
    if (!carRef.current) return;
    const boosting = carRef.current.userData?.boosting || false;

    flames.forEach((f, i) => {
      if (!f.ref.current) return;
      f.ref.current.visible = boosting;
      if (boosting) {
        // Stick to exhaust: assume rear roughly
        const angle = carRef.current.rotation.y;
        const xOffset = i === 0 ? 0.5 : -0.5;

        // Position relative to car center
        // Back: -2.2, Side: +/- 0.5
        const carPos = carRef.current.position;

        // Calc world pos of exhaust
        const localX = xOffset;
        const localZ = -2.3;

        // Rotate local pos by car angle
        const worldX = localX * Math.cos(angle) + localZ * Math.sin(angle);
        const worldZ = -localX * Math.sin(angle) + localZ * Math.cos(angle);

        f.ref.current.position.set(
          carPos.x + worldX,
          carPos.y + 0.5,
          carPos.z + worldZ
        );

        // Flicker
        const s = 0.5 + Math.random() * 0.5;
        f.ref.current.scale.set(s, s, s);
        f.ref.current.rotation.y = angle + Math.PI; // Point back
      }
    });
  });

  return (
    <group>
      {flames.map((f, i) => (
        <mesh key={i} ref={f.ref} visible={false}>
          <coneGeometry args={[0.2, 0.8, 8]} />
          <meshBasicMaterial color="#00ffff" transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
}
