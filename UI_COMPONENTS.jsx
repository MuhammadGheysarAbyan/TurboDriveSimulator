// ============================================
// HUD - Main HUD Component
// ============================================

import React from 'react';
import Speedometer from './Speedometer';
import LapTimer from './LapTimer';
import Minimap from './Minimap';
import GearIndicator from './GearIndicator';

export default function HUD() {
  return (
    <div className="fixed inset-0 pointer-events-none">
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 p-6">
        <LapTimer />
      </div>
      
      {/* Bottom Left - Speedometer */}
      <div className="absolute bottom-8 left-8">
        <Speedometer />
      </div>
      
      {/* Bottom Center - Gear */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
        <GearIndicator />
      </div>
      
      {/* Bottom Right - Minimap */}
      <div className="absolute bottom-8 right-8">
        <Minimap />
      </div>
    </div>
  );
}


// ============================================
// SPEEDOMETER Component
// ============================================

import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../../../stores/gameStore';

export default function Speedometer() {
  const speed = useGameStore(state => state.speed);
  const rpm = useGameStore(state => state.rpm);
  
  const speedPercentage = Math.min((speed / 250) * 100, 100);
  const rpmPercentage = Math.min((rpm / 8000) * 100, 100);
  
  // Determine color based on RPM
  const getRPMColor = () => {
    if (rpmPercentage > 90) return 'from-red-500 to-red-600';
    if (rpmPercentage > 70) return 'from-yellow-500 to-orange-500';
    return 'from-green-500 to-emerald-500';
  };
  
  return (
    <motion.div 
      className="w-72 pointer-events-auto"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="bg-black/90 backdrop-blur-xl rounded-3xl p-6 border border-white/10 shadow-2xl">
        {/* Digital Speed Display */}
        <div className="text-center mb-6">
          <motion.div 
            className="text-7xl font-bold font-mono text-white leading-none"
            key={Math.floor(speed)}
            initial={{ scale: 1.1, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.1 }}
          >
            {Math.floor(speed)}
          </motion.div>
          <div className="text-sm text-gray-400 tracking-[0.3em] mt-2 font-semibold">
            KM/H
          </div>
        </div>
        
        {/* Speed Progress Bar */}
        <div className="relative h-3 bg-gray-900 rounded-full overflow-hidden mb-6 shadow-inner">
          <motion.div 
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 via-cyan-500 to-purple-500 shadow-lg"
            style={{ width: `${speedPercentage}%` }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {/* Glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse" />
          </motion.div>
          
          {/* Speed markers */}
          <div className="absolute inset-0 flex justify-between items-center px-1">
            {[50, 100, 150, 200, 250].map((marker) => (
              <div 
                key={marker}
                className="w-0.5 h-2 bg-white/30"
                style={{ marginLeft: `${(marker / 250) * 100}%` }}
              />
            ))}
          </div>
        </div>
        
        {/* RPM & Stats */}
        <div className="space-y-3">
          {/* RPM Display */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-xs text-gray-400 font-semibold tracking-wider">
                RPM
              </div>
              <div className="text-2xl font-mono font-bold text-white">
                {Math.floor(rpm).toLocaleString()}
              </div>
            </div>
            
            {/* RPM Warning Light */}
            {rpmPercentage > 90 && (
              <motion.div
                className="w-3 h-3 bg-red-500 rounded-full"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              />
            )}
          </div>
          
          {/* RPM Bar */}
          <div className="h-2 bg-gray-900 rounded-full overflow-hidden shadow-inner">
            <motion.div 
              className={`h-full bg-gradient-to-r ${getRPMColor()} shadow-lg`}
              style={{ width: `${rpmPercentage}%` }}
              transition={{ duration: 0.1 }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
            </motion.div>
          </div>
        </div>
        
        {/* Additional Info */}
        <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-xs">
          <div className="text-gray-400">
            Engine: <span className="text-white font-semibold">Active</span>
          </div>
          <div className="text-gray-400">
            ABS: <span className="text-green-400 font-semibold">ON</span>
          </div>
          <div className="text-gray-400">
            TCS: <span className="text-green-400 font-semibold">ON</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}


// ============================================
// GEAR INDICATOR Component
// ============================================

import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../../../stores/gameStore';

export default function GearIndicator() {
  const gear = useGameStore(state => state.gear);
  
  return (
    <motion.div
      className="pointer-events-auto"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="bg-black/90 backdrop-blur-xl rounded-3xl px-8 py-6 border border-white/10 shadow-2xl">
        <div className="text-center">
          <div className="text-sm text-gray-400 tracking-widest mb-2 font-semibold">
            GEAR
          </div>
          <motion.div 
            className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-br from-blue-400 to-purple-600"
            key={gear}
            initial={{ scale: 1.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ 
              type: 'spring',
              stiffness: 300,
              damping: 20
            }}
          >
            {gear}
          </motion.div>
          <div className="mt-2 text-xs text-gray-500 tracking-widest">
            AUTO MODE
          </div>
        </div>
      </div>
    </motion.div>
  );
}


// ============================================
// LAP TIMER Component
// ============================================

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../../../stores/gameStore';
import { Timer, Award } from 'lucide-react';

export default function LapTimer() {
  const currentLap = useGameStore(state => state.currentLap);
  const totalLaps = useGameStore(state => state.totalLaps);
  const bestLapTime = useGameStore(state => state.bestLapTime);
  const gameState = useGameStore(state => state.gameState);
  
  const [currentTime, setCurrentTime] = useState(0);
  
  useEffect(() => {
    if (gameState !== 'playing') return;
    
    const interval = setInterval(() => {
      setCurrentTime(prev => prev + 10);
    }, 10);
    
    return () => clearInterval(interval);
  }, [gameState]);
  
  const formatTime = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const milliseconds = Math.floor((ms % 1000) / 10);
    
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
  };
  
  return (
    <motion.div
      className="flex items-center justify-between"
      initial={{ opacity: 0, y: -50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Current Time */}
      <div className="bg-black/90 backdrop-blur-xl rounded-2xl px-6 py-4 border border-white/10 shadow-2xl">
        <div className="flex items-center gap-3">
          <Timer className="w-5 h-5 text-blue-400" />
          <div>
            <div className="text-xs text-gray-400 font-semibold tracking-wider mb-1">
              CURRENT LAP
            </div>
            <div className="text-3xl font-mono font-bold text-white tabular-nums">
              {formatTime(currentTime)}
            </div>
          </div>
        </div>
      </div>
      
      {/* Lap Counter */}
      <div className="bg-black/90 backdrop-blur-xl rounded-2xl px-6 py-4 border border-white/10 shadow-2xl">
        <div className="text-center">
          <div className="text-xs text-gray-400 font-semibold tracking-wider mb-1">
            LAP
          </div>
          <div className="text-3xl font-bold text-white">
            <span className="text-blue-400">{currentLap}</span>
            <span className="text-gray-500 mx-2">/</span>
            <span className="text-gray-300">{totalLaps}</span>
          </div>
        </div>
      </div>
      
      {/* Best Lap Time */}
      {bestLapTime && (
        <div className="bg-black/90 backdrop-blur-xl rounded-2xl px-6 py-4 border border-yellow-500/30 shadow-2xl">
          <div className="flex items-center gap-3">
            <Award className="w-5 h-5 text-yellow-400" />
            <div>
              <div className="text-xs text-gray-400 font-semibold tracking-wider mb-1">
                BEST LAP
              </div>
              <div className="text-3xl font-mono font-bold text-yellow-400 tabular-nums">
                {formatTime(bestLapTime)}
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}


// ============================================
// MINIMAP Component
// ============================================

import React from 'react';
import { motion } from 'framer-motion';
import { Navigation } from 'lucide-react';

export default function Minimap() {
  return (
    <motion.div
      className="w-48 h-48 pointer-events-auto"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="bg-black/90 backdrop-blur-xl rounded-2xl p-4 border border-white/10 shadow-2xl h-full">
        {/* Minimap Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="text-xs text-gray-400 font-semibold tracking-wider">
            MAP
          </div>
          <Navigation className="w-4 h-4 text-blue-400" />
        </div>
        
        {/* Map Display */}
        <div className="relative w-full h-32 bg-gray-900 rounded-lg overflow-hidden border border-white/5">
          {/* Track representation */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-32 border-4 border-gray-700 rounded-lg" />
          </div>
          
          {/* Player position */}
          <motion.div
            className="absolute w-3 h-3 bg-blue-500 rounded-full shadow-lg"
            style={{ top: '50%', left: '50%' }}
            animate={{
              boxShadow: [
                '0 0 10px rgba(59, 130, 246, 0.5)',
                '0 0 20px rgba(59, 130, 246, 0.8)',
                '0 0 10px rgba(59, 130, 246, 0.5)'
              ]
            }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          
          {/* Direction indicator */}
          <motion.div
            className="absolute w-1 h-4 bg-blue-400 rounded-full"
            style={{ 
              top: 'calc(50% - 8px)', 
              left: 'calc(50% - 0.5px)',
              transformOrigin: 'center bottom'
            }}
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          />
        </div>
        
        {/* Compass */}
        <div className="mt-3 flex items-center justify-center gap-4 text-xs">
          <span className="text-red-400 font-bold">N</span>
          <span className="text-gray-500">E</span>
          <span className="text-gray-500">S</span>
          <span className="text-gray-500">W</span>
        </div>
      </div>
    </motion.div>
  );
}


// ============================================
// MAIN MENU Component
// ============================================

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../../../stores/gameStore';
import { 
  Play, 
  Timer, 
  GraduationCap, 
  Settings, 
  Trophy,
  Car,
  ChevronRight
} from 'lucide-react';

export default function MainMenu() {
  const setGameState = useGameStore(state => state.setGameState);
  const setGameMode = useGameStore(state => state.setGameMode);
  const [selectedMode, setSelectedMode] = useState(null);
  
  const menuItems = [
    {
      id: 'free-drive',
      title: 'Free Drive',
      description: 'Explore the track at your own pace',
      icon: Car,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 'time-trial',
      title: 'Time Trial',
      description: 'Race against the clock and beat your best time',
      icon: Timer,
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 'training',
      title: 'Training Mode',
      description: 'Learn advanced driving techniques',
      icon: GraduationCap,
      color: 'from-green-500 to-emerald-500'
    },
    {
      id: 'leaderboard',
      title: 'Leaderboard',
      description: 'View global rankings and your stats',
      icon: Trophy,
      color: 'from-yellow-500 to-orange-500'
    }
  ];
  
  const handleStart = (mode) => {
    setGameMode(mode);
    setGameState('playing');
  };
  
  return (
    <div className="fixed inset-0 bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">
      {/* Background Effect */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-48 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      </div>
      
      <motion.div 
        className="relative z-10 w-full max-w-4xl px-8"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Logo/Title */}
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h1 className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 mb-4">
            VELOCITY
          </h1>
          <p className="text-gray-400 text-lg tracking-wider">
            Professional Driving Simulator
          </p>
        </motion.div>
        
        {/* Menu Grid */}
        <div className="grid grid-cols-2 gap-6">
          {menuItems.map((item, index) => (
            <motion.button
              key={item.id}
              className="group relative bg-black/50 backdrop-blur-xl rounded-2xl p-8 border border-white/10 hover:border-white/30 transition-all duration-300 overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
              whileHover={{ scale: 1.02, y: -5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleStart(item.id)}
            >
              {/* Gradient Background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
              
              <div className="relative z-10">
                {/* Icon */}
                <div className={`inline-flex p-4 bg-gradient-to-br ${item.color} rounded-xl mb-4 shadow-lg`}>
                  <item.icon className="w-8 h-8 text-white" />
                </div>
                
                {/* Content */}
                <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-300 transition-all">
                  {item.title}
                </h3>
                <p className="text-gray-400 text-sm mb-4">
                  {item.description}
                </p>
                
                {/* Arrow */}
                <div className="flex items-center gap-2 text-gray-500 group-hover:text-white transition-colors">
                  <span className="text-sm font-semibold">Start</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </motion.button>
          ))}
        </div>
        
        {/* Settings Button */}
        <motion.button
          className="mt-8 mx-auto flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 backdrop-blur-xl rounded-full border border-white/10 hover:border-white/30 transition-all"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Settings className="w-5 h-5 text-gray-400" />
          <span className="text-gray-400 font-semibold">Settings</span>
        </motion.button>
      </motion.div>
    </div>
  );
}


// ============================================
// PAUSE MENU Component
// ============================================

import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../../../stores/gameStore';
import { Play, RotateCcw, Home, Settings } from 'lucide-react';

export default function PauseMenu() {
  const resumeGame = useGameStore(state => state.resumeGame);
  const setGameState = useGameStore(state => state.setGameState);
  const resetRace = useGameStore(state => state.resetRace);
  
  const handleResume = () => resumeGame();
  const handleRestart = () => {
    resetRace();
    resumeGame();
  };
  const handleMainMenu = () => setGameState('menu');
  
  return (
    <motion.div 
      className="fixed inset-0 bg-black/80 backdrop-blur-lg flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-black/90 backdrop-blur-xl rounded-3xl p-12 border border-white/10 shadow-2xl max-w-md w-full"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <h2 className="text-4xl font-bold text-white text-center mb-8">
          Paused
        </h2>
        
        <div className="space-y-4">
          <MenuButton
            icon={Play}
            label="Resume"
            onClick={handleResume}
            color="from-green-500 to-emerald-500"
          />
          
          <MenuButton
            icon={RotateCcw}
            label="Restart"
            onClick={handleRestart}
            color="from-yellow-500 to-orange-500"
          />
          
          <MenuButton
            icon={Settings}
            label="Settings"
            onClick={() => {}}
            color="from-gray-500 to-gray-600"
          />
          
          <MenuButton
            icon={Home}
            label="Main Menu"
            onClick={handleMainMenu}
            color="from-red-500 to-pink-500"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}

function MenuButton({ icon: Icon, label, onClick, color }) {
  return (
    <motion.button
      className="w-full group relative bg-white/5 hover:bg-white/10 backdrop-blur-xl rounded-xl p-4 border border-white/10 hover:border-white/30 transition-all duration-300 overflow-hidden"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
    >
      <div className={`absolute inset-0 bg-gradient-to-r ${color} opacity-0 group-hover:opacity-20 transition-opacity duration-300`} />
      
      <div className="relative flex items-center gap-4">
        <div className={`p-3 bg-gradient-to-br ${color} rounded-lg shadow-lg`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <span className="text-xl font-semibold text-white">
          {label}
        </span>
      </div>
    </motion.button>
  );
}


// ============================================
// LOADING SCREEN Component
// ============================================

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function LoadingScreen() {
  const [progress, setProgress] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 2;
      });
    }, 50);
    
    return () => clearInterval(interval);
  }, []);
  
  return (
    <div className="fixed inset-0 bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center z-50">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-1/3 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{ duration: 4, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.5, 0.3, 0.5]
          }}
          transition={{ duration: 4, repeat: Infinity, delay: 2 }}
        />
      </div>
      
      <div className="relative z-10 text-center">
        {/* Logo */}
        <motion.h1 
          className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 mb-12"
          animate={{
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
          }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          VELOCITY
        </motion.h1>
        
        {/* Loading Bar */}
        <div className="w-96 h-2 bg-gray-800 rounded-full overflow-hidden mb-6">
          <motion.div
            className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"
            style={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          >
            <div className="w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse" />
          </motion.div>
        </div>
        
        {/* Progress Text */}
        <motion.p 
          className="text-gray-400 text-lg font-mono"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          Loading... {progress}%
        </motion.p>
        
        {/* Loading Messages */}
        <p className="mt-6 text-gray-500 text-sm">
          {progress < 30 && 'Initializing engine...'}
          {progress >= 30 && progress < 60 && 'Loading track assets...'}
          {progress >= 60 && progress < 90 && 'Preparing vehicle...'}
          {progress >= 90 && 'Ready to drive!'}
        </p>
      </div>
    </div>
  );
}
