import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../../../stores/gameStore';

export default function MainMenu() {
  const setGameState = useGameStore(state => state.setGameState);
  const setGameMode = useGameStore(state => state.setGameMode);
  const vehicleType = useGameStore(state => state.vehicleType);
  const setVehicleType = useGameStore(state => state.setVehicleType);

  const handleStartGame = (mode) => {
    setGameMode(mode);
    setGameState('playing');
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
      zIndex: 100,
    }}>
      {/* Animated stripes */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', opacity: 0.1 }}>
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            style={{
              position: 'absolute',
              height: '2px',
              width: '200px',
              background: 'white',
              top: `${15 + i * 12}%`,
              left: '-200px',
            }}
            animate={{ x: [0, window.innerWidth + 400] }}
            transition={{ duration: 2 + i * 0.4, repeat: Infinity, ease: 'linear', delay: i * 0.3 }}
          />
        ))}
      </div>

      {/* Main Content */}
      <motion.div
        style={{ position: 'relative', zIndex: 10, textAlign: 'center', padding: '32px' }}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
      >
        {/* Title */}
        <motion.div initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
          <div style={{ fontSize: '56px', marginBottom: '8px' }}>🏎️</div>
          <h1 style={{ fontSize: '48px', fontWeight: 'bold', marginBottom: '8px', fontFamily: 'system-ui' }}>
            <span style={{
              background: 'linear-gradient(90deg, #ff6b6b, #ffd93d, #6bcb77)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>TURBO</span>
            <span style={{ color: 'white' }}> DRIVE</span>
          </h1>
          <p style={{ color: '#888', fontSize: '13px', letterSpacing: '3px', textTransform: 'uppercase' }}>
            Unlimited Road Simulator
          </p>
        </motion.div>

        {/* Vehicle Selection */}
        <motion.div
          style={{ margin: '28px 0' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <p style={{ color: '#888', fontSize: '12px', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '2px' }}>
            Select Vehicle
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <VehicleButton
              selected={vehicleType === 'car'}
              onClick={() => setVehicleType('car')}
              icon="🏎️"
              label="Sports Car"
              desc="Fast & Agile"
            />
            <VehicleButton
              selected={vehicleType === 'truck'}
              onClick={() => setVehicleType('truck')}
              icon="🚛"
              label="Truck"
              desc="Heavy & Powerful"
            />
          </div>
        </motion.div>

        {/* Divider */}
        <motion.div
          style={{ width: '100px', height: '3px', margin: '0 auto 24px', borderRadius: '2px', background: 'linear-gradient(90deg, #ff6b6b, #ffd93d)' }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.5 }}
        />

        {/* Menu Buttons */}
        <motion.div
          style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <MenuButton onClick={() => handleStartGame('freeDrive')} icon="🌄" label="Free Drive" desc="Explore unlimited roads" color="#10b981" />
          <MenuButton onClick={() => handleStartGame('timeTrial')} icon="⏱️" label="Time Trial" desc="Race against time" color="#3b82f6" />
        </motion.div>

        {/* Controls */}
        <motion.div
          style={{ marginTop: '28px', padding: '14px 20px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', color: '#888', fontSize: '12px' }}>
            <span><kbd style={kbdStyle}>W A S D</kbd> Drive</span>
            <span><kbd style={kbdStyle}>ESC</kbd> Pause</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

const kbdStyle = {
  background: 'rgba(255,255,255,0.1)',
  padding: '3px 6px',
  borderRadius: '4px',
  marginRight: '4px',
  fontFamily: 'monospace',
  border: '1px solid rgba(255,255,255,0.2)',
};

function VehicleButton({ selected, onClick, icon, label, desc }) {
  return (
    <motion.button
      onClick={onClick}
      style={{
        padding: '16px 24px',
        background: selected ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'rgba(255,255,255,0.05)',
        border: selected ? '2px solid #10b981' : '2px solid rgba(255,255,255,0.1)',
        borderRadius: '12px',
        cursor: 'pointer',
        textAlign: 'center',
        minWidth: '140px',
        transition: 'all 0.2s',
      }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <div style={{ fontSize: '32px', marginBottom: '6px' }}>{icon}</div>
      <div style={{ color: 'white', fontWeight: 'bold', fontSize: '14px' }}>{label}</div>
      <div style={{ color: selected ? 'rgba(255,255,255,0.8)' : '#888', fontSize: '11px' }}>{desc}</div>
    </motion.button>
  );
}

function MenuButton({ onClick, icon, label, desc, color }) {
  return (
    <motion.button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        width: '300px',
        margin: '0 auto',
        padding: '14px 20px',
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '12px',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'all 0.2s',
      }}
      whileHover={{ scale: 1.02, background: `${color}22`, borderColor: color }}
      whileTap={{ scale: 0.98 }}
    >
      <span style={{ fontSize: '24px' }}>{icon}</span>
      <div>
        <div style={{ color: 'white', fontWeight: 'bold', fontSize: '15px' }}>{label}</div>
        <div style={{ color: '#888', fontSize: '12px' }}>{desc}</div>
      </div>
      <span style={{ marginLeft: 'auto', color: '#666', fontSize: '18px' }}>→</span>
    </motion.button>
  );
}
