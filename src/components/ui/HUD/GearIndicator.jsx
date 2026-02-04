import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../../../stores/gameStore';

export default function GearIndicator() {
  const gear = useGameStore(state => state.gear);

  const getGearColor = () => {
    switch (gear) {
      case 'R': return '#ef4444';
      case 'D': return '#10b981';
      default: return '#888';
    }
  };

  return (
    <motion.div
      style={{ pointerEvents: 'auto' }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div style={{
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #1a1a1a 0%, #000 100%)',
        border: '2px solid rgba(255,255,255,0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
      }}>
        <motion.div
          style={{
            fontSize: '40px',
            fontWeight: 'bold',
            fontFamily: 'monospace',
            color: getGearColor(),
          }}
          key={gear}
          initial={{ scale: 1.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          {gear}
        </motion.div>
      </div>
    </motion.div>
  );
}
