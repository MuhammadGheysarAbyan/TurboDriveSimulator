import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../../../stores/gameStore';

export default function Speedometer() {
  const speed = useGameStore(state => state.speed);
  const rpm = useGameStore(state => state.rpm);

  const speedPercentage = Math.min((speed / 250) * 100, 100);
  const rpmPercentage = Math.min((rpm / 8000) * 100, 100);

  const getRPMColor = () => {
    if (rpmPercentage > 90) return '#ef4444';
    if (rpmPercentage > 70) return '#f59e0b';
    return '#10b981';
  };

  return (
    <motion.div
      style={{ width: '280px', pointerEvents: 'auto' }}
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div style={{
        background: 'rgba(0,0,0,0.85)',
        backdropFilter: 'blur(12px)',
        borderRadius: '20px',
        padding: '24px',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
      }}>
        {/* Digital Speed Display */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <motion.div
            style={{
              fontSize: '64px',
              fontWeight: 'bold',
              fontFamily: 'monospace',
              color: 'white',
              lineHeight: 1,
            }}
            key={Math.floor(speed)}
            initial={{ scale: 1.1, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.1 }}
          >
            {Math.floor(speed)}
          </motion.div>
          <div style={{
            fontSize: '12px',
            color: '#888',
            letterSpacing: '4px',
            marginTop: '8px',
            fontWeight: 600,
          }}>
            KM/H
          </div>
        </div>

        {/* Speed Progress Bar */}
        <div style={{
          position: 'relative',
          height: '10px',
          background: '#1a1a1a',
          borderRadius: '5px',
          overflow: 'hidden',
          marginBottom: '20px',
        }}>
          <motion.div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              bottom: 0,
              width: `${speedPercentage}%`,
              background: 'linear-gradient(90deg, #3b82f6, #06b6d4, #8b5cf6)',
              borderRadius: '5px',
            }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          />
        </div>

        {/* RPM Display */}
        <div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '11px',
            fontWeight: 600,
            color: '#aaa',
            marginBottom: '8px',
            textTransform: 'uppercase',
          }}>
            <span>RPM</span>
            <span>{Math.floor(rpm)}</span>
          </div>
          <div style={{
            position: 'relative',
            height: '6px',
            background: '#1a1a1a',
            borderRadius: '3px',
            overflow: 'hidden',
          }}>
            <motion.div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                bottom: 0,
                width: `${rpmPercentage}%`,
                background: getRPMColor(),
                borderRadius: '3px',
              }}
              transition={{ duration: 0.1, ease: 'easeOut' }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
