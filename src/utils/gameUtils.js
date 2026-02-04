// Utility functions for the simulator

export const calculateDistance = (p1, p2) => {
  return Math.sqrt(
    Math.pow(p2.x - p1.x, 2) + 
    Math.pow(p2.y - p1.y, 2) + 
    Math.pow(p2.z - p1.z, 2)
  );
};

export const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 100);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
};

export const clamp = (value, min, max) => {
  return Math.max(min, Math.min(max, value));
};

export const lerp = (a, b, t) => {
  return a + (b - a) * t;
};

export const easeInOutQuad = (t) => {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
};

export const calculateRPM = (speed, gear) => {
  const baseRPM = Math.abs(speed) * 30;
  return Math.min(baseRPM, 8000);
};

export const getGear = (speed) => {
  if (speed > 0) return 'D';
  if (speed < 0) return 'R';
  return 'P';
};
