import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../../../stores/gameStore';

export default function PauseMenu() {
  const setGameState = useGameStore(state => state.setGameState);
  const resetGame = useGameStore(state => state.resetGame);

  // Handle ESC to resume
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setGameState('playing');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setGameState]);

  const handleResume = () => {
    setGameState('playing');
  };

  const handleMainMenu = () => {
    resetGame();
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
    }}>
      {/* Backdrop */}
      <motion.div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(8px)',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      />

      {/* Menu Card */}
      <motion.div
        style={{
          position: 'relative',
          zIndex: 10,
          background: 'linear-gradient(135deg, rgba(30,30,50,0.95) 0%, rgba(20,20,35,0.95) 100%)',
          borderRadius: '24px',
          padding: '40px',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 30px 60px rgba(0,0,0,0.5)',
          minWidth: '340px',
          textAlign: 'center',
        }}
        initial={{ scale: 0.8, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', damping: 20 }}
      >
        {/* Pause Icon */}
        <motion.div
          style={{
            width: '70px',
            height: '70px',
            margin: '0 auto 24px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 10px 30px rgba(245, 158, 11, 0.3)',
          }}
          initial={{ rotate: -180, scale: 0 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
        >
          <div style={{ display: 'flex', gap: '8px' }}>
            <div style={{ width: '8px', height: '28px', background: 'white', borderRadius: '4px' }} />
            <div style={{ width: '8px', height: '28px', background: 'white', borderRadius: '4px' }} />
          </div>
        </motion.div>

        {/* Title */}
        <motion.h2
          style={{
            fontSize: '32px',
            fontWeight: 'bold',
            color: 'white',
            marginBottom: '8px',
          }}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          Game Paused
        </motion.h2>

        <motion.p
          style={{ color: '#888', marginBottom: '32px' }}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Take a break, champion!
        </motion.p>

        {/* Buttons */}
        <motion.div
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <PauseButton onClick={handleResume} primary>
            ▶️ Resume
          </PauseButton>

          <PauseButton onClick={handleMainMenu}>
            🏠 Main Menu
          </PauseButton>
        </motion.div>

        {/* Hint */}
        <motion.p
          style={{ color: '#666', fontSize: '12px', marginTop: '24px' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          Press ESC to resume
        </motion.p>
      </motion.div>
    </div>
  );
}

function PauseButton({ onClick, children, primary }) {
  const [hover, setHover] = React.useState(false);

  return (
    <motion.button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        width: '100%',
        padding: '16px 24px',
        borderRadius: '12px',
        fontWeight: 'bold',
        fontSize: '16px',
        border: 'none',
        cursor: 'pointer',
        transition: 'all 0.2s',
        ...(primary ? {
          background: hover
            ? 'linear-gradient(90deg, #059669, #10b981)'
            : 'linear-gradient(90deg, #10b981, #059669)',
          color: 'white',
          boxShadow: hover ? '0 10px 30px rgba(16, 185, 129, 0.4)' : '0 5px 20px rgba(16, 185, 129, 0.3)',
        } : {
          background: hover ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.1)',
          color: 'white',
          border: '1px solid rgba(255,255,255,0.1)',
        }),
      }}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
    >
      {children}
    </motion.button>
  );
}
