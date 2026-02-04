# 3D Car Driving Simulator

Professional WebGL-based driving simulator built with React Three Fiber, physics simulation, and real-time rendering.

## Features

- **Advanced Physics Engine**: Realistic car dynamics with Cannon-ES
- **High-Quality Graphics**: PBR materials, advanced lighting, post-processing
- **Multiple Camera Modes**: Third-person, cockpit, and cinematic views
- **Game Modes**: Free Drive, Time Trial, Training
- **Responsive HUD**: Real-time speedometer, lap timer, gear indicator
- **Performance Optimized**: 60 FPS target on modern devices

## Project Setup

### Prerequisites
- Node.js 16+
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── 3d/
│   │   ├── Vehicle/        # Car model and physics
│   │   ├── Track/          # Track and environment
│   │   ├── Camera/         # Camera controllers
│   │   └── Effects/        # Lighting and post-processing
│   └── ui/
│       ├── HUD/            # In-game HUD elements
│       ├── Menu/           # Main and pause menus
│       └── Overlays/       # Loading screens
├── stores/
│   └── gameStore.js        # Zustand game state
├── hooks/
│   └── useGameHooks.js     # Custom React hooks
├── utils/
│   └── gameUtils.js        # Utility functions
└── styles/
    └── globals.css         # Global styles
```

## Controls

- **W** - Accelerate
- **S** - Brake/Reverse
- **A** - Turn Left
- **D** - Turn Right
- **Space** - Nitro Boost
- **ESC** - Pause/Resume
- **C** - Change Camera View

## Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 15+

## Performance

Target performance metrics:
- 60 FPS on GTX 1060+
- 30-45 FPS on mid-range laptops
- 30 FPS on high-end tablets

## License

MIT
