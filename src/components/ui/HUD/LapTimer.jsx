import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../../../stores/gameStore';

export default function LapTimer() {
  const [lapTime, setLapTime] = useState(0);
  const gameState = useGameStore(state => state.gameState);

  useEffect(() => {
    if (gameState !== 'playing') return;

    const interval = setInterval(() => {
      setLapTime(prev => prev + 0.016);
    }, 16);

    return () => clearInterval(interval);
  }, [gameState]);

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    const ms = Math.floor((time % 1) * 100);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      style={{ textAlign: 'center', padding: '16px', pointerEvents: 'auto' }}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div style={{
        display: 'inline-block',
        background: 'rgba(0,0,0,0.75)',
        backdropFilter: 'blur(12px)',
        borderRadius: '12px',
        padding: '16px 32px',
        border: '1px solid rgba(255,255,255,0.1)',
      }}>
        <div style={{
          fontFamily: 'monospace',
          fontSize: '36px',
          fontWeight: 'bold',
          color: '#22d3ee',
          marginBottom: '4px',
        }}>
          {formatTime(lapTime)}
        </div>
        <div style={{ fontSize: '12px', color: '#888' }}>
          Time Elapsed
        </div>
      </div>
    </motion.div>
  );
}
