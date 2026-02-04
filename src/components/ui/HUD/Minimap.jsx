import React from 'react';
import { motion } from 'framer-motion';
import { carPositionRef } from '../../3d/Camera/ThirdPerson';

export default function Minimap() {
  // Scale: 400m city -> 120px map (3.33 pixels per meter)
  const scale = 120 / 400;

  return (
    <motion.div
      style={{ pointerEvents: 'auto' }}
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div style={{
        width: '130px',
        height: '130px',
        background: 'rgba(0,0,0,0.85)',
        backdropFilter: 'blur(12px)',
        borderRadius: '8px',
        border: '2px solid rgba(16,185,129,0.5)',
        overflow: 'hidden',
        boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
        position: 'relative',
      }}>
        {/* City map representation */}
        <div style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          background: '#1a2e1a',
        }}>
          {/* Grid pattern */}
          <svg width="130" height="130" style={{ position: 'absolute', top: 0, left: 0 }}>
            {/* Main roads */}
            <line x1="65" y1="0" x2="65" y2="130" stroke="#444" strokeWidth="5" />
            <line x1="0" y1="65" x2="130" y2="130" stroke="#444" strokeWidth="5" />

            {/* Ring roads */}
            <line x1="30" y1="15" x2="30" y2="115" stroke="#333" strokeWidth="3" />
            <line x1="100" y1="15" x2="100" y2="115" stroke="#333" strokeWidth="3" />
            <line x1="15" y1="30" x2="115" y2="30" stroke="#333" strokeWidth="3" />
            <line x1="15" y1="100" x2="115" y2="100" stroke="#333" strokeWidth="3" />

            {/* River */}
            <line x1="85" y1="0" x2="85" y2="130" stroke="#1976d2" strokeWidth="4" opacity="0.6" />

            {/* Landmarks */}
            <rect x="8" y="8" width="12" height="12" fill="#1565c0" opacity="0.8" /> {/* Police */}
            <rect x="110" y="8" width="12" height="12" fill="#c62828" opacity="0.8" /> {/* Fire */}
            <rect x="55" y="3" width="20" height="15" fill="#1b5e20" opacity="0.8" /> {/* Mosque */}
            <rect x="8" y="110" width="15" height="12" fill="#f44336" opacity="0.8" /> {/* Hospital */}
            <rect x="107" y="110" width="15" height="12" fill="#ff8f00" opacity="0.8" /> {/* School */}
            <rect x="55" y="113" width="20" height="12" fill="#607d8b" opacity="0.8" /> {/* City Hall */}
            <rect x="55" y="55" width="20" height="20" fill="#66bb6a" opacity="0.8" /> {/* Park */}
            <rect x="105" y="55" width="18" height="20" fill="#ec407a" opacity="0.8" /> {/* Mall */}
          </svg>

          {/* Compass */}
          <div style={{
            position: 'absolute',
            top: '4px',
            right: '4px',
            color: '#10b981',
            fontSize: '10px',
            fontWeight: 'bold',
          }}>N</div>

          {/* Player car dot */}
          <CarDot />
        </div>
      </div>
    </motion.div>
  );
}

function CarDot() {
  const [pos, setPos] = React.useState({ x: 65, z: 65, rotation: 0 });

  React.useEffect(() => {
    const interval = setInterval(() => {
      // Scale from world coords (-200 to 200) to map coords (0 to 130)
      const mapX = ((carPositionRef.x + 200) / 400) * 130;
      const mapZ = ((carPositionRef.z + 200) / 400) * 130;
      setPos({ x: mapX, z: mapZ, rotation: carPositionRef.rotation });
    }, 100);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      style={{
        position: 'absolute',
        left: `${pos.x}px`,
        top: `${pos.z}px`,
        transform: `translate(-50%, -50%) rotate(${pos.rotation}rad)`,
        width: '8px',
        height: '12px',
        background: '#ef4444',
        borderRadius: '2px 2px 4px 4px',
        boxShadow: '0 0 8px #ef4444, 0 0 15px #ef4444',
        border: '1px solid #fff',
      }}
      animate={{
        boxShadow: ['0 0 8px #ef4444', '0 0 15px #ff6b6b', '0 0 8px #ef4444'],
      }}
      transition={{ duration: 1, repeat: Infinity }}
    />
  );
}
