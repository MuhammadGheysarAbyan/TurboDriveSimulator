# 🚀 DEPLOYMENT & OPTIMIZATION GUIDE
## Complete Production Deployment Strategy

---

## 📋 TABLE OF CONTENTS

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Build Optimization](#build-optimization)
3. [Asset Optimization](#asset-optimization)
4. [Performance Tuning](#performance-tuning)
5. [Deployment Platforms](#deployment-platforms)
6. [CDN Configuration](#cdn-configuration)
7. [Monitoring & Analytics](#monitoring--analytics)
8. [Troubleshooting](#troubleshooting)

---

## 1. PRE-DEPLOYMENT CHECKLIST

### Code Quality Checks

```bash
# Run linter
npm run lint

# Check for unused dependencies
npx depcheck

# Analyze bundle size
npx vite-bundle-visualizer

# Run type checks (if using TypeScript)
npm run type-check
```

### Performance Audits

```bash
# Lighthouse CI
npm install -g @lhci/cli
lhci autorun

# Bundle analysis
npm run build -- --analyze
```

### Testing Checklist

- [ ] Test on Chrome, Firefox, Safari, Edge
- [ ] Test on mobile devices (iOS & Android)
- [ ] Test on different screen sizes
- [ ] Verify all game modes work
- [ ] Check physics simulation accuracy
- [ ] Test loading times
- [ ] Verify UI responsiveness
- [ ] Check memory leaks (Chrome DevTools)

---

## 2. BUILD OPTIMIZATION

### Production Build Configuration

**vite.config.js** (Enhanced):

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { compression } from 'vite-plugin-compression';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    react(),
    compression({
      algorithm: 'gzip',
      ext: '.gz'
    }),
    compression({
      algorithm: 'brotliCompress',
      ext: '.br'
    }),
    visualizer({
      open: true,
      gzipSize: true,
      brotliSize: true
    })
  ],
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info'],
        passes: 2
      },
      mangle: {
        safari10: true
      }
    },
    rollupOptions: {
      output: {
        manualChunks: {
          // Core React
          'react-vendor': ['react', 'react-dom'],
          
          // Three.js core
          'three-core': ['three'],
          
          // React Three ecosystem
          'react-three': [
            '@react-three/fiber', 
            '@react-three/drei'
          ],
          
          // Post-processing
          'postprocessing': [
            '@react-three/postprocessing',
            'postprocessing'
          ],
          
          // Physics
          'physics': ['cannon-es', '@react-three/cannon'],
          
          // UI libraries
          'ui-vendor': ['framer-motion', 'lucide-react'],
          
          // State management
          'state': ['zustand']
        },
        // Optimize chunk naming
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]'
      }
    },
    // Chunk size warning limit
    chunkSizeWarningLimit: 1000,
    // Target modern browsers
    target: 'es2020',
    // Enable CSS code splitting
    cssCodeSplit: true
  },
  optimizeDeps: {
    include: [
      'three',
      '@react-three/fiber',
      '@react-three/drei',
      'cannon-es'
    ],
    exclude: ['@react-three/postprocessing']
  }
});
```

### Build Scripts

Add to **package.json**:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "build:analyze": "vite build && vite-bundle-visualizer",
    "preview": "vite preview",
    "preview:prod": "vite preview --port 4173 --host",
    "lint": "eslint src --ext js,jsx",
    "lint:fix": "eslint src --ext js,jsx --fix",
    "clean": "rm -rf dist node_modules/.vite",
    "prebuild": "npm run clean && npm run lint"
  }
}
```

---

## 3. ASSET OPTIMIZATION

### 3D Model Optimization

**Model Compression Tools:**

```bash
# Install gltf-pipeline
npm install -g gltf-pipeline

# Compress GLB models
gltf-pipeline -i model.glb -o model-compressed.glb -d

# Convert to DRACO compression
gltf-pipeline -i model.glb -o model-draco.glb --draco.compressionLevel 10
```

**Model Optimization Checklist:**

```
✓ Remove unused vertices & faces
✓ Optimize UV maps
✓ Merge duplicate vertices
✓ Use DRACO compression
✓ Limit polygon count:
  - Car body: 15,000-30,000 tris
  - Wheels: 2,000 tris each
  - Props: 500-1,000 tris each
```

### Texture Optimization

**Texture Compression:**

```bash
# Install texture tools
npm install -g @squoosh/cli

# Compress textures
squoosh-cli --webp auto images/*.jpg
squoosh-cli --avif auto images/*.png

# Generate KTX2 (GPU-compressed)
npm install -g @gltf-transform/cli
gltf-transform etc1s input.glb output.glb
```

**Texture Guidelines:**

```
Car Textures:
- Diffuse: 2048x2048 → WebP (quality: 85)
- Normal: 2048x2048 → WebP (quality: 90)
- Metallic/Roughness: 1024x1024 → WebP (quality: 80)

Track Textures:
- Road: 2048x2048 tiling → WebP
- Environment: 1024x1024 → WebP

HDRI:
- 4K → 2K for mobile
- Use .hdr format, compress to ~5MB
```

### Audio Optimization

```bash
# Convert to optimal format
ffmpeg -i engine.wav -c:a libopus -b:a 128k engine.opus

# Compress existing files
ffmpeg -i sound.mp3 -b:a 96k -ar 44100 sound-compressed.mp3
```

**Audio Strategy:**

```javascript
// Lazy load audio
const audioLoader = new AudioLoader();

const loadAudio = (url) => {
  return new Promise((resolve, reject) => {
    audioLoader.load(url, resolve, undefined, reject);
  });
};

// Preload critical sounds only
const criticalSounds = [
  'engine-idle.opus',
  'engine-rev.opus'
];

// Defer non-critical sounds
const loadSoundsAsync = async () => {
  for (const sound of criticalSounds) {
    await loadAudio(`/audio/${sound}`);
  }
};
```

---

## 4. PERFORMANCE TUNING

### Frame Rate Optimization

**Adaptive Quality System:**

```javascript
// utils/adaptiveQuality.js
export class AdaptiveQualityManager {
  constructor() {
    this.targetFPS = 60;
    this.currentFPS = 60;
    this.qualityLevel = 'high';
    this.frameHistory = [];
  }
  
  update(deltaTime) {
    const fps = 1 / deltaTime;
    this.frameHistory.push(fps);
    
    // Keep last 60 frames
    if (this.frameHistory.length > 60) {
      this.frameHistory.shift();
    }
    
    // Calculate average FPS
    const avgFPS = this.frameHistory.reduce((a, b) => a + b, 0) / 
                   this.frameHistory.length;
    
    this.currentFPS = avgFPS;
    
    // Adjust quality
    if (avgFPS < 30 && this.qualityLevel === 'high') {
      this.qualityLevel = 'medium';
      this.applyQuality();
    } else if (avgFPS < 20 && this.qualityLevel === 'medium') {
      this.qualityLevel = 'low';
      this.applyQuality();
    } else if (avgFPS > 50 && this.qualityLevel === 'medium') {
      this.qualityLevel = 'high';
      this.applyQuality();
    }
  }
  
  applyQuality() {
    const settings = {
      high: {
        shadowMapSize: 2048,
        postProcessing: true,
        antialiasing: 4,
        maxLights: 5
      },
      medium: {
        shadowMapSize: 1024,
        postProcessing: true,
        antialiasing: 2,
        maxLights: 3
      },
      low: {
        shadowMapSize: 512,
        postProcessing: false,
        antialiasing: 0,
        maxLights: 2
      }
    };
    
    return settings[this.qualityLevel];
  }
}
```

### Memory Management

**Garbage Collection Strategy:**

```javascript
// utils/memoryManager.js
export class MemoryManager {
  constructor() {
    this.disposables = new Set();
  }
  
  track(object) {
    this.disposables.add(object);
  }
  
  dispose(object) {
    if (object.geometry) {
      object.geometry.dispose();
    }
    
    if (object.material) {
      if (Array.isArray(object.material)) {
        object.material.forEach(mat => this.disposeMaterial(mat));
      } else {
        this.disposeMaterial(object.material);
      }
    }
    
    this.disposables.delete(object);
  }
  
  disposeMaterial(material) {
    Object.keys(material).forEach(key => {
      const value = material[key];
      if (value && typeof value.dispose === 'function') {
        value.dispose();
      }
    });
    material.dispose();
  }
  
  disposeAll() {
    this.disposables.forEach(obj => this.dispose(obj));
    this.disposables.clear();
  }
}

// Usage
const memoryManager = new MemoryManager();

// Track objects
memoryManager.track(carMesh);

// Cleanup on unmount
useEffect(() => {
  return () => memoryManager.disposeAll();
}, []);
```

### Render Optimization

**Frustum Culling:**

```javascript
// Automatic culling
mesh.frustumCulled = true;

// Custom culling for large scenes
function updateVisibility(camera, objects) {
  const frustum = new THREE.Frustum();
  const projScreenMatrix = new THREE.Matrix4();
  
  camera.updateMatrixWorld();
  camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  projScreenMatrix.multiplyMatrices(
    camera.projectionMatrix, 
    camera.matrixWorldInverse
  );
  frustum.setFromProjectionMatrix(projScreenMatrix);
  
  objects.forEach(obj => {
    obj.visible = frustum.intersectsObject(obj);
  });
}
```

**Occlusion Culling:**

```javascript
// Simple distance-based culling
function updateLOD(camera, object, maxDistance = 200) {
  const distance = camera.position.distanceTo(object.position);
  
  if (distance > maxDistance) {
    object.visible = false;
  } else {
    object.visible = true;
    
    // LOD switching
    if (distance < 30) {
      object.children[0].visible = true;  // High detail
      object.children[1].visible = false; // Low detail
    } else {
      object.children[0].visible = false;
      object.children[1].visible = true;
    }
  }
}
```

---

## 5. DEPLOYMENT PLATFORMS

### Vercel Deployment

**vercel.json:**

```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "dist"
      }
    }
  ],
  "routes": [
    {
      "src": "/assets/(.*)",
      "headers": {
        "Cache-Control": "public, max-age=31536000, immutable"
      }
    },
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        }
      ]
    }
  ]
}
```

**Deploy Commands:**

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

### Netlify Deployment

**netlify.toml:**

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"

[[headers]]
  for = "/*.js"
  [headers.values]
    Content-Type = "application/javascript; charset=utf-8"

[[headers]]
  for = "/*.woff2"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

### GitHub Pages

**.github/workflows/deploy.yml:**

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Build
        run: npm run build
        
      - name: Deploy
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

### AWS S3 + CloudFront

**Deploy Script:**

```bash
#!/bin/bash

# Build
npm run build

# Sync to S3
aws s3 sync dist/ s3://your-bucket-name/ \
  --delete \
  --cache-control "public, max-age=31536000, immutable"

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id YOUR_DISTRIBUTION_ID \
  --paths "/*"
```

---

## 6. CDN CONFIGURATION

### CloudFlare Setup

**Page Rules:**

```
*.glb → Cache Everything, Edge TTL: 1 month
*.hdr → Cache Everything, Edge TTL: 1 month
*.jpg, *.png, *.webp → Cache Everything, Edge TTL: 1 month
*.woff2 → Cache Everything, Edge TTL: 1 year
```

**Optimization Settings:**

```
Auto Minify: ON (HTML, CSS, JS)
Brotli: ON
Rocket Loader: OFF (conflicts with Three.js)
HTTP/3: ON
```

### Custom CDN Integration

```javascript
// config/cdn.js
const CDN_URL = import.meta.env.VITE_CDN_URL || '';

export const getAssetURL = (path) => {
  if (import.meta.env.PROD && CDN_URL) {
    return `${CDN_URL}${path}`;
  }
  return path;
};

// Usage
const modelURL = getAssetURL('/models/car.glb');
```

---

## 7. MONITORING & ANALYTICS

### Performance Monitoring

**web-vitals Integration:**

```javascript
// utils/analytics.js
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

function sendToAnalytics(metric) {
  // Send to your analytics endpoint
  fetch('/api/analytics', {
    method: 'POST',
    body: JSON.stringify(metric),
    headers: { 'Content-Type': 'application/json' }
  });
}

getCLS(sendToAnalytics);
getFID(sendToAnalytics);
getFCP(sendToAnalytics);
getLCP(sendToAnalytics);
getTTFB(sendToAnalytics);
```

### Custom Metrics

```javascript
// Track game-specific metrics
class GameAnalytics {
  static trackGameStart(mode) {
    window.gtag?.('event', 'game_start', {
      game_mode: mode,
      timestamp: Date.now()
    });
  }
  
  static trackLapComplete(time, lap) {
    window.gtag?.('event', 'lap_complete', {
      lap_time: time,
      lap_number: lap
    });
  }
  
  static trackPerformance(fps, quality) {
    window.gtag?.('event', 'performance', {
      average_fps: fps,
      quality_level: quality
    });
  }
}
```

### Error Tracking

**Sentry Integration:**

```javascript
// main.jsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: import.meta.env.MODE,
  tracesSampleRate: 1.0,
  integrations: [
    new Sentry.BrowserTracing(),
    new Sentry.Replay()
  ]
});

// Error Boundary
<Sentry.ErrorBoundary fallback={<ErrorFallback />}>
  <App />
</Sentry.ErrorBoundary>
```

---

## 8. TROUBLESHOOTING

### Common Issues

**Issue 1: Low FPS**

```javascript
// Solution: Reduce shadow quality
renderer.shadowMap.enabled = false;

// OR reduce shadow map size
directionalLight.shadow.mapSize.set(512, 512);

// OR disable post-processing
<Canvas gl={{ antialias: false }} />
```

**Issue 2: High Memory Usage**

```javascript
// Solution: Implement texture streaming
const textureLoader = new THREE.TextureLoader();

function loadTextureAsync(url) {
  return new Promise((resolve) => {
    textureLoader.load(url, (texture) => {
      texture.minFilter = THREE.LinearFilter;
      texture.generateMipmaps = false;
      resolve(texture);
    });
  });
}
```

**Issue 3: Physics Jittering**

```javascript
// Solution: Increase physics steps
const FIXED_TIME_STEP = 1/60;
const MAX_SUB_STEPS = 3;

world.step(FIXED_TIME_STEP, delta, MAX_SUB_STEPS);
```

### Browser-Specific Fixes

**Safari:**

```javascript
// Fix for Safari WebGL issues
const canvas = document.querySelector('canvas');
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  console.log('WebGL context lost. Attempting recovery...');
});

canvas.addEventListener('webglcontextrestored', () => {
  console.log('WebGL context restored');
  // Reinitialize scene
});
```

**Mobile:**

```javascript
// Detect mobile and adjust settings
const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

const settings = {
  shadows: !isMobile,
  postProcessing: !isMobile,
  shadowMapSize: isMobile ? 512 : 2048,
  pixelRatio: Math.min(window.devicePixelRatio, isMobile ? 1 : 2)
};
```

---

## 📊 PERFORMANCE BENCHMARKS

### Target Metrics

```
Desktop (GTX 1060+):
- FPS: 60+
- Load Time: < 3s
- Memory: < 500MB

Laptop (Integrated GPU):
- FPS: 45+
- Load Time: < 5s
- Memory: < 400MB

Tablet:
- FPS: 30+
- Load Time: < 8s
- Memory: < 300MB
```

### Optimization Checklist

```
✓ Bundle size < 500KB (gzipped)
✓ First Contentful Paint < 1.5s
✓ Time to Interactive < 3s
✓ Total Blocking Time < 200ms
✓ Cumulative Layout Shift < 0.1
✓ Largest Contentful Paint < 2.5s
```

---

## 🎯 FINAL PRODUCTION CHECKLIST

```
Build & Optimization:
□ Run production build
□ Analyze bundle size
□ Compress all assets
□ Enable Brotli/Gzip
□ Minify all code

Testing:
□ Cross-browser testing
□ Mobile device testing
□ Performance profiling
□ Memory leak check
□ Load testing

Security:
□ HTTPS enabled
□ Security headers configured
□ No console logs in production
□ API keys in environment variables

Monitoring:
□ Analytics configured
□ Error tracking setup
□ Performance monitoring
□ User feedback system

Documentation:
□ README updated
□ API docs complete
□ Deployment guide written
□ Known issues documented
```

---

**Ready for production! 🚀**
