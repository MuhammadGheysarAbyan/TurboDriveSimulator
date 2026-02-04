// Custom hooks for the simulator

import { useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';

export const usePhysicsDebug = (object) => {
  useFrame(() => {
    if (process.env.NODE_ENV === 'development' && object) {
      console.debug('Physics Object:', {
        position: object.position,
        velocity: object.velocity,
        rotation: object.rotation
      });
    }
  });
};

export const useGamePause = () => {
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsPaused(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return { isPaused, setIsPaused };
};

export const useWindowResize = () => {
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight
  });

  useEffect(() => {
    const handleResize = () => {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return size;
};

export const useAnimationFrame = (callback) => {
  useEffect(() => {
    let rafId;
    const animate = () => {
      callback();
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [callback]);
};
