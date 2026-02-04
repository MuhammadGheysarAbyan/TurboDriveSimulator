import React from 'react';
import { motion } from 'framer-motion';
import Speedometer from './Speedometer';
import LapTimer from './LapTimer';
import Minimap from './Minimap';
import GearIndicator from './GearIndicator';
import { useGameStore } from '../../../stores/gameStore';

export default function HUD() {
    const setGameState = useGameStore(state => state.setGameState);
    const playerMode = useGameStore(state => state.playerMode);
    const speed = useGameStore(state => state.speed);
    const driftScore = useGameStore(state => state.driftScore);
    const nitro = useGameStore(state => state.nitro);

    React.useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setGameState('paused');
            if (e.key.toLowerCase() === 'n') useGameStore.getState().toggleDayNight();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [setGameState]);

    return (
        <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 50 }}>
            {/* Top Bar */}
            <motion.div style={{ position: 'absolute', top: 0, left: 0, right: 0 }}
                initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                <LapTimer />
            </motion.div>

            {/* Mode Indicator */}
            <div style={{ position: 'absolute', top: 80, left: '50%', transform: 'translateX(-50%)' }}>
                <div style={{
                    background: playerMode === 'onFoot' ? 'rgba(231,76,60,0.9)' : 'rgba(39,174,96,0.9)',
                    padding: '8px 20px', borderRadius: 20, color: '#fff', fontSize: 14, fontWeight: 'bold',
                    display: 'flex', alignItems: 'center', gap: 8
                }}>
                    <span>{playerMode === 'onFoot' ? '🚶' : '🚗'}</span>
                    <span>{playerMode === 'onFoot' ? 'JALAN KAKI' : 'BERKENDARA'}</span>
                </div>
            </div>

            {/* E Key hint */}
            <div style={{ position: 'absolute', top: 120, left: '50%', transform: 'translateX(-50%)' }}>
                <div style={{ background: 'rgba(0,0,0,0.7)', padding: '6px 16px', borderRadius: 8, color: '#aaa', fontSize: 12 }}>
                    {playerMode === 'onFoot' ? '💡 Tekan E dekat kendaraan untuk masuk' : speed < 5 ? '💡 Tekan E untuk keluar' : '⚠️ Berhenti dulu'}
                </div>
            </div>

            {/* Drift Score Display */}
            {driftScore > 0 && (
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    style={{ position: 'absolute', top: 160, left: '50%', transform: 'translateX(-50%)', textAlign: 'center' }}
                >
                    <div style={{ color: '#ff9800', fontSize: 28, fontWeight: '900', textShadow: '0 2px 10px rgba(0,0,0,0.5)', fontStyle: 'italic' }}>
                        DRIFT KING
                    </div>
                    <div style={{ color: '#fff', fontSize: 36, fontWeight: 'bold' }}>
                        {driftScore.toLocaleString()}
                    </div>
                </motion.div>
            )}

            {/* Bottom - Driving HUD */}
            {playerMode === 'driving' && (
                <div style={{
                    position: 'absolute', bottom: 0, left: 0, right: 0, padding: 24,
                    display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', maxWidth: 1200, margin: '0 auto'
                }}>
                    <Speedometer />
                    <div style={{ flex: 1, margin: '0 24px' }}>
                        {/* Nitro Bar */}
                        <div style={{ background: '#333', height: 10, borderRadius: 5, overflow: 'hidden', border: '1px solid #555' }}>
                            <div style={{
                                width: `${nitro}%`,
                                height: '100%',
                                background: 'linear-gradient(90deg, #ff9800, #ff5722)',
                                transition: 'width 0.1s'
                            }} />
                        </div>
                        <div style={{ textAlign: 'right', color: '#ff5722', fontSize: 12, marginTop: 4, fontWeight: 'bold' }}>NITRO</div>
                    </div>
                    <GearIndicator />
                    <Minimap />
                </div>
            )}

            {/* Bottom - On Foot controls */}
            {playerMode === 'onFoot' && (
                <div style={{ position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)' }}>
                    <div style={{
                        background: 'rgba(0,0,0,0.85)', padding: '16px 24px', borderRadius: 12,
                        color: '#fff', display: 'flex', gap: 24, fontSize: 13
                    }}>
                        <span><b>WASD</b> Jalan</span>
                        <span><b>E</b> Masuk Mobil</span>
                        <span><b>E</b> Masuk Mobil</span>
                        <span><b>N</b> Siang/Malam</span>
                        <span><b>SHIFT</b> Nitro</span>
                        <span><b>ESC</b> Pause</span>
                    </div>
                </div>
            )}
        </div>
    );
}
