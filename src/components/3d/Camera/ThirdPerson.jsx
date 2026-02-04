import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGameStore } from '../../../stores/gameStore';
import * as THREE from 'three';

const CAMERA_DISTANCE = 14;
const CAMERA_HEIGHT = 7;
const CAMERA_SMOOTHNESS = 0.06;

export const carPositionRef = { x: 0, z: 0, rotation: 0, speed: 0 };

export default function ThirdPerson() {
    const { camera } = useThree();
    const gameState = useGameStore(state => state.gameState);

    const targetPosition = useRef(new THREE.Vector3(0, CAMERA_HEIGHT, -CAMERA_DISTANCE));
    const currentLookAt = useRef(new THREE.Vector3(0, 1, 0));

    useFrame(() => {
        if (gameState !== 'playing') return;

        const carX = carPositionRef.x;
        const carZ = carPositionRef.z;
        const carRotation = carPositionRef.rotation;

        // Camera always stays BEHIND the car (normal driving camera)
        const offsetX = Math.sin(carRotation) * -CAMERA_DISTANCE;
        const offsetZ = Math.cos(carRotation) * -CAMERA_DISTANCE;

        targetPosition.current.set(carX + offsetX, CAMERA_HEIGHT, carZ + offsetZ);

        // Look at car position
        const targetLookAt = new THREE.Vector3(carX, 2, carZ);

        // Smooth camera movement
        camera.position.lerp(targetPosition.current, CAMERA_SMOOTHNESS);
        currentLookAt.current.lerp(targetLookAt, CAMERA_SMOOTHNESS);
        camera.lookAt(currentLookAt.current);
    });

    return null;
}
