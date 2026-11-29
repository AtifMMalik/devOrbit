import React, { useRef, useMemo, useState, Component } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Error Boundary for WebGL canvas
class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.warn('WebGL initialization failed, falling back to 2D solar system:', error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// 2D SVG/CSS fallback for environments without WebGL: Adapts to both Light and Dark mode
const VisualFallback = ({ isDark = true }) => (
  <div
    style={{
      width: '100%',
      height: '100%',
      position: 'absolute',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      pointerEvents: 'none',
      backgroundColor: isDark ? '#020409' : '#f0f6fc',
      backgroundImage: isDark
        ? `
          radial-gradient(1.5px 1.5px at 20px 30px, #ffffff, rgba(0,0,0,0)),
          radial-gradient(1px 1px at 40px 70px, #93c5fd, rgba(0,0,0,0)),
          radial-gradient(2px 2px at 90px 40px, #fef08a, rgba(0,0,0,0)),
          radial-gradient(1.5px 1.5px at 160px 120px, #ffffff, rgba(0,0,0,0)),
          radial-gradient(1px 1px at 220px 80px, #fca5a5, rgba(0,0,0,0)),
          radial-gradient(circle at 50% 50%, rgba(255, 170, 0, 0.08) 0%, transparent 60%)
        `
        : `
          radial-gradient(1.5px 1.5px at 20px 30px, #0284c7, rgba(0,0,0,0)),
          radial-gradient(1px 1px at 40px 70px, #6366f1, rgba(0,0,0,0)),
          radial-gradient(2px 2px at 90px 40px, #0ea5e9, rgba(0,0,0,0)),
          radial-gradient(1.5px 1.5px at 160px 120px, #3b82f6, rgba(0,0,0,0)),
          radial-gradient(circle at 50% 50%, rgba(0, 132, 255, 0.06) 0%, transparent 60%)
        `,
      backgroundRepeat: 'repeat',
      backgroundSize: '280px 280px, 320px 320px, 240px 240px, 360px 360px, 200px 200px, 100% 100%',
    }}
  >
    <div
      style={{
        position: 'relative',
        width: '520px',
        height: '520px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Sun glow */}
      <div
        style={{
          width: '54px',
          height: '54px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, #fff7d6 0%, #ffaa00 55%, #ff4500 100%)',
          boxShadow: isDark
            ? '0 0 45px rgba(255, 170, 0, 0.75), 0 0 90px rgba(255, 100, 0, 0.4)'
            : '0 0 35px rgba(255, 170, 0, 0.5), 0 0 60px rgba(0, 132, 255, 0.2)',
        }}
      />
      {/* Concentric planetary orbit lines */}
      {[130, 200, 280, 360, 440].map((dim, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            width: `${dim}px`,
            height: `${dim}px`,
            borderRadius: '50%',
            border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 132, 255, 0.15)'}`,
          }}
        />
      ))}
    </div>
  </div>
);

// Procedural Canvas Texture Generation (Zero network assets, 100% offline, zero CORS, instant load)
function createProceduralTexture(drawFn, width = 512, height = 256) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  drawFn(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

// 1. Sun Texture: Fiery convective granulation, solar plasma filaments, and sunspots
function createSunTexture() {
  return createProceduralTexture((ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#ff4500');
    grad.addColorStop(0.3, '#ff8c00');
    grad.addColorStop(0.5, '#ffaa00');
    grad.addColorStop(0.7, '#ffcc00');
    grad.addColorStop(1, '#ff5500');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Turbulent solar plasma granulation
    for (let i = 0; i < 900; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 2 + Math.random() * 8;
      ctx.fillStyle = Math.random() > 0.4 ? 'rgba(255, 245, 180, 0.25)' : 'rgba(230, 60, 0, 0.28)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Solar flare filaments
    ctx.lineWidth = 2.5;
    for (let j = 0; j < 8; j++) {
      ctx.strokeStyle = 'rgba(255, 255, 220, 0.35)';
      ctx.beginPath();
      const startX = Math.random() * w;
      const startY = Math.random() * h;
      ctx.moveTo(startX, startY);
      ctx.bezierCurveTo(startX + 40, startY - 20, startX + 80, startY + 30, startX + 120, startY);
      ctx.stroke();
    }

    // Sunspot clusters
    const spots = [
      { x: w * 0.3, y: h * 0.45, r: 6 },
      { x: w * 0.65, y: h * 0.58, r: 8 },
      { x: w * 0.72, y: h * 0.42, r: 5 },
    ];
    spots.forEach(sp => {
      ctx.fillStyle = 'rgba(180, 50, 0, 0.6)';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r * 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4a0e00';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }, 512, 256);
}

// 2. Mercury Texture: Gray basaltic rock, impact craters with bright rims and ejecta rays
function createMercuryTexture() {
  return createProceduralTexture((ctx, w, h) => {
    ctx.fillStyle = '#6e6963';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 600; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 4 + Math.random() * 18;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(65, 62, 58, 0.35)' : 'rgba(145, 138, 130, 0.25)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let c = 0; c < 55; c++) {
      const cx = Math.random() * w;
      const cy = Math.random() * h;
      const cr = 3 + Math.random() * 12;

      ctx.fillStyle = '#48443f';
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(215, 208, 198, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, Math.PI * 0.7, Math.PI * 1.8);
      ctx.stroke();

      if (cr > 7) {
        ctx.fillStyle = '#cbc4b8';
        ctx.beginPath();
        ctx.arc(cx, cy, cr * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, 512, 256);
}

// 3. Venus Texture: Dense super-rotating atmosphere in pale cream, butterscotch, and sulfuric cloud ribbons
function createVenusTexture() {
  return createProceduralTexture((ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#ebd8b0');
    grad.addColorStop(0.3, '#f5e8cc');
    grad.addColorStop(0.5, '#edd4a4');
    grad.addColorStop(0.8, '#e2c591');
    grad.addColorStop(1, '#ebd4aa');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.lineWidth = 14;
    for (let y = 15; y < h; y += 22) {
      ctx.strokeStyle = y % 44 === 0 ? 'rgba(210, 168, 105, 0.3)' : 'rgba(255, 248, 225, 0.35)';
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= w; x += 35) {
        const offset = Math.sin((x / w) * Math.PI * 4 + y * 0.05) * 8;
        ctx.lineTo(x, y + offset);
      }
      ctx.stroke();
    }
  }, 512, 256);
}

// 4. Earth Texture: Deep blue oceans, green/brown continental landmasses, deserts, and polar ice caps
function createEarthTexture() {
  return createProceduralTexture((ctx, w, h) => {
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
    oceanGrad.addColorStop(0, '#0a2342');
    oceanGrad.addColorStop(0.5, '#0d3868');
    oceanGrad.addColorStop(1, '#0a2342');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, w, h);

    const drawLandmass = (cx, cy, rx, ry, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, Math.random() * 0.4 - 0.2, 0, Math.PI * 2);
      ctx.fill();
    };

    drawLandmass(w * 0.22, h * 0.35, 48, 38, '#2d6a4f');
    drawLandmass(w * 0.27, h * 0.65, 34, 46, '#1b4332');
    drawLandmass(w * 0.2, h * 0.42, 28, 18, '#a37038');

    drawLandmass(w * 0.52, h * 0.58, 42, 54, '#2d6a4f');
    drawLandmass(w * 0.53, h * 0.46, 38, 22, '#b08968');
    drawLandmass(w * 0.62, h * 0.32, 70, 36, '#40916c');
    drawLandmass(w * 0.78, h * 0.40, 48, 30, '#52b788');
    drawLandmass(w * 0.82, h * 0.72, 32, 24, '#b08968');

    for (let i = 0; i < 40; i++) {
      const ix = (w * 0.15 + Math.random() * w * 0.75) % w;
      const iy = h * 0.25 + Math.random() * h * 0.55;
      const ir = 5 + Math.random() * 14;
      ctx.fillStyle = Math.random() > 0.4 ? '#2d6a4f' : '#38b000';
      ctx.beginPath();
      ctx.arc(ix, iy, ir, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, h * 0.11);
    for (let x = w; x >= 0; x -= 20) {
      ctx.lineTo(x, h * 0.09 + Math.sin(x * 0.08) * 6);
    }
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(w, h);
    ctx.lineTo(w, h * 0.88);
    for (let x = w; x >= 0; x -= 20) {
      ctx.lineTo(x, h * 0.90 + Math.cos(x * 0.09) * 7);
    }
    ctx.closePath();
    ctx.fill();
  }, 512, 256);
}

// 5. Earth Atmospheric Clouds Texture: Translucent swirling weather systems & cyclones
function createEarthCloudsTexture() {
  return createProceduralTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    for (let b = 0; b < 18; b++) {
      const y = (h / 18) * b + 6;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= w; x += 25) {
        const offset = Math.sin(x * 0.03 + b) * 8 + Math.cos(x * 0.06) * 4;
        ctx.lineTo(x, y + offset);
      }
      ctx.lineWidth = 6 + Math.random() * 12;
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.3 + Math.random() * 0.4})`;
      ctx.stroke();
    }

    const cyclones = [
      { x: w * 0.32, y: h * 0.36, r: 24 },
      { x: w * 0.74, y: h * 0.62, r: 28 },
    ];
    cyclones.forEach(cyc => {
      ctx.lineWidth = 2.5;
      for (let a = 0; a < Math.PI * 4; a += 0.25) {
        const radius = (a / (Math.PI * 4)) * cyc.r;
        const cx = cyc.x + Math.cos(a) * radius;
        const cy = cyc.y + Math.sin(a) * radius * 0.6;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.beginPath();
        ctx.arc(cx, cy, 3, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
  }, 512, 256);
}

// 6. Moon Texture: Basaltic lunar maria (dark seas) and bright cratered highlands
function createMoonTexture() {
  return createProceduralTexture((ctx, w, h) => {
    ctx.fillStyle = '#8f8e8a';
    ctx.fillRect(0, 0, w, h);

    const maria = [
      { x: w * 0.35, y: h * 0.42, rx: 42, ry: 26 },
      { x: w * 0.48, y: h * 0.36, rx: 36, ry: 22 },
      { x: w * 0.62, y: h * 0.52, rx: 48, ry: 32 },
    ];
    maria.forEach(m => {
      ctx.fillStyle = '#42413e';
      ctx.beginPath();
      ctx.ellipse(m.x, m.y, m.rx, m.ry, 0.2, 0, Math.PI * 2);
      ctx.fill();
    });

    for (let i = 0; i < 45; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 2 + Math.random() * 8;
      ctx.fillStyle = '#302f2d';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#dedad4';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI);
      ctx.stroke();
    }
  }, 256, 128);
}

// 7. Mars Texture: Oxidized rust-red deserts, dark volcanic plains, and polar ice caps
function createMarsTexture() {
  return createProceduralTexture((ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#bd4628');
    grad.addColorStop(0.5, '#cf5634');
    grad.addColorStop(1, '#a83c20');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#4e2319';
    ctx.beginPath();
    ctx.ellipse(w * 0.45, h * 0.55, 48, 30, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(w * 0.75, h * 0.42, 54, 25, 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#38160f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.18, h * 0.52);
    ctx.lineTo(w * 0.38, h * 0.55);
    ctx.stroke();

    ctx.fillStyle = '#fdfefe';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.05, 38, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.95, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }, 512, 256);
}

// 8. Jupiter Texture: Zonal gas belts in rust, mahogany, and cream, plus Great Red Spot
function createJupiterTexture() {
  return createProceduralTexture((ctx, w, h) => {
    const bands = [
      { y: 0, h: h * 0.12, color: '#6e513f' },
      { y: h * 0.12, h: h * 0.10, color: '#a04d26' },
      { y: h * 0.22, h: h * 0.14, color: '#f3e4cc' },
      { y: h * 0.36, h: h * 0.12, color: '#8c3618' },
      { y: h * 0.48, h: h * 0.10, color: '#faeedb' },
      { y: h * 0.58, h: h * 0.14, color: '#812f13' },
      { y: h * 0.72, h: h * 0.12, color: '#eddcc4' },
      { y: h * 0.84, h: h * 0.16, color: '#634735' },
    ];

    bands.forEach(b => {
      ctx.fillStyle = b.color;
      ctx.fillRect(0, b.y, w, b.h);
    });

    ctx.lineWidth = 4;
    bands.forEach(b => {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.beginPath();
      ctx.moveTo(0, b.y);
      for (let x = 0; x <= w; x += 20) {
        ctx.lineTo(x, b.y + Math.sin(x * 0.08) * 3);
      }
      ctx.stroke();
    });

    const grsX = w * 0.62;
    const grsY = h * 0.66;
    ctx.fillStyle = '#661c0a';
    ctx.beginPath();
    ctx.ellipse(grsX, grsY, 36, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ad2c11';
    ctx.beginPath();
    ctx.ellipse(grsX, grsY, 28, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 235, 215, 0.7)';
    ctx.beginPath();
    ctx.ellipse(grsX - 3, grsY, 14, 5, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }, 512, 256);
}

// 9. Saturn Texture: Golden-tan and butter-cream horizontal gas bands
function createSaturnTexture() {
  return createProceduralTexture((ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#8f7e5b');
    grad.addColorStop(0.2, '#d6b77c');
    grad.addColorStop(0.4, '#edd9ad');
    grad.addColorStop(0.5, '#f5e8c9');
    grad.addColorStop(0.7, '#d3b273');
    grad.addColorStop(0.85, '#b89456');
    grad.addColorStop(1, '#786847');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.lineWidth = 3;
    for (let y = 10; y < h; y += 14) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }, 512, 256);
}

// 10. Saturn Rings Texture: Concentric rings featuring dense B Ring, Cassini Division (dark gap), and outer A Ring
function createSaturnRingTexture() {
  return createProceduralTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    const maxR = w / 2;

    for (let r = Math.floor(maxR * 0.48); r <= Math.floor(maxR * 0.98); r++) {
      const norm = r / maxR;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);

      if (norm < 0.58) {
        ctx.strokeStyle = 'rgba(180, 155, 115, 0.35)';
      } else if (norm >= 0.58 && norm < 0.77) {
        const bright = 0.75 + Math.sin(r * 0.7) * 0.15;
        ctx.strokeStyle = `rgba(235, 212, 168, ${bright})`;
      } else if (norm >= 0.77 && norm < 0.83) {
        ctx.strokeStyle = 'rgba(0, 0, 0, 0)';
      } else if (norm >= 0.83 && norm < 0.96) {
        const aBright = (norm > 0.91 && norm < 0.925) ? 0.05 : 0.65;
        ctx.strokeStyle = `rgba(218, 195, 155, ${aBright})`;
      } else {
        ctx.strokeStyle = 'rgba(180, 155, 115, 0.2)';
      }
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }, 512, 512);
}

// 11. Uranus Texture: Aquamarine / cyan ice giant with gentle equatorial brightening
function createUranusTexture() {
  return createProceduralTexture((ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#53bcd6');
    grad.addColorStop(0.5, '#7ee2f7');
    grad.addColorStop(1, '#44a9c2');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }, 512, 256);
}

// 12. Neptune Texture: Vivid royal azure blue with high-altitude white methane storm streaks
function createNeptuneTexture() {
  return createProceduralTexture((ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#1c429c');
    grad.addColorStop(0.5, '#2657c7');
    grad.addColorStop(1, '#153175');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#0f2459';
    ctx.beginPath();
    ctx.ellipse(w * 0.4, h * 0.58, 32, 18, 0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 3;
    for (let c = 0; c < 5; c++) {
      const y = h * 0.35 + c * 24;
      ctx.beginPath();
      ctx.moveTo(w * 0.1 + c * 35, y);
      ctx.lineTo(w * 0.35 + c * 35, y - 4);
      ctx.stroke();
    }
  }, 512, 256);
}

// Central Radiant Sun with solar point light and pulsing corona
function Sun({ texture, isDark }) {
  const meshRef = useRef();
  const coronaRef = useRef();

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.08;
    }
    if (coronaRef.current) {
      coronaRef.current.rotation.z += delta * 0.04;
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.0) * 0.04;
      coronaRef.current.scale.set(pulse, pulse, pulse);
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Central Star Surface */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.95, 48, 48]} />
        {texture ? (
          <meshBasicMaterial map={texture} />
        ) : (
          <meshBasicMaterial color="#ffaa00" />
        )}
      </mesh>

      {/* Atmospheric Solar Corona Halo */}
      <mesh ref={coronaRef}>
        <sphereGeometry args={[1.22, 32, 32]} />
        <meshBasicMaterial
          color={isDark ? '#ff8800' : '#f59e0b'}
          transparent
          opacity={isDark ? 0.25 : 0.18}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Secondary outer atmospheric glow */}
      <mesh>
        <sphereGeometry args={[1.5, 24, 24]} />
        <meshBasicMaterial
          color={isDark ? '#ff5500' : '#fbbf24'}
          transparent
          opacity={isDark ? 0.09 : 0.06}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}

// Orbital Track Ring helper (delicate celestial path lines)
function OrbitalTracks({ orbits, isDark }) {
  return (
    <group>
      {orbits.map((radius, idx) => (
        <group key={idx} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <ringGeometry args={[radius - 0.015, radius + 0.015, 128]} />
            <meshBasicMaterial
              color={isDark ? '#ffffff' : '#0284c7'}
              transparent
              opacity={isDark ? 0.12 : 0.15}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Earth with atmospheric cloud sphere, Moon, and interactive hover feedback
function EarthWithMoon({ earthTexture, cloudsTexture, moonTexture }) {
  const orbitGroup = useRef();
  const earthMesh = useRef();
  const cloudsMesh = useRef();
  const moonOrbit = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    if (orbitGroup.current) {
      const angle = time * 0.34 + 1.2;
      orbitGroup.current.position.x = Math.cos(angle) * 4.3;
      orbitGroup.current.position.z = Math.sin(angle) * 4.3;
    }
    if (earthMesh.current) {
      earthMesh.current.rotation.y += delta * 0.45;
      const targetScale = hovered ? 1.15 : 1.0;
      earthMesh.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
    if (cloudsMesh.current) {
      cloudsMesh.current.rotation.y += delta * 0.58;
      const targetScale = hovered ? 1.15 : 1.0;
      cloudsMesh.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
    if (moonOrbit.current) {
      const mAngle = time * 2.2;
      moonOrbit.current.position.x = Math.cos(mAngle) * 0.52;
      moonOrbit.current.position.z = Math.sin(mAngle) * 0.52;
      moonOrbit.current.position.y = Math.sin(mAngle * 0.5) * 0.08;
      moonOrbit.current.rotation.y += delta * 0.6;
    }
  });

  return (
    <group ref={orbitGroup}>
      <group
        rotation={[0, 0, 0.41]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <mesh ref={earthMesh}>
          <sphereGeometry args={[0.23, 36, 36]} />
          {earthTexture ? (
            <meshStandardMaterial map={earthTexture} roughness={0.65} metalness={0.1} />
          ) : (
            <meshStandardMaterial color="#2563eb" roughness={0.6} />
          )}
        </mesh>

        <mesh ref={cloudsMesh}>
          <sphereGeometry args={[0.238, 36, 36]} />
          {cloudsTexture ? (
            <meshStandardMaterial
              map={cloudsTexture}
              transparent
              opacity={0.85}
              blending={THREE.NormalBlending}
            />
          ) : null}
        </mesh>
      </group>

      <mesh ref={moonOrbit}>
        <sphereGeometry args={[0.065, 24, 24]} />
        {moonTexture ? (
          <meshStandardMaterial map={moonTexture} roughness={0.8} />
        ) : (
          <meshStandardMaterial color="#94a3b8" roughness={0.8} />
        )}
      </mesh>
    </group>
  );
}

// Jupiter with Great Red Spot, gas bands, and orbiting Galilean moons
function JupiterWithMoons({ texture }) {
  const orbitGroup = useRef();
  const jupiterMesh = useRef();
  const europaMesh = useRef();
  const ioMesh = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    if (orbitGroup.current) {
      const angle = time * 0.20 + 2.8;
      orbitGroup.current.position.x = Math.cos(angle) * 7.1;
      orbitGroup.current.position.z = Math.sin(angle) * 7.1;
    }
    if (jupiterMesh.current) {
      jupiterMesh.current.rotation.y += delta * 0.65;
      const targetScale = hovered ? 1.12 : 1.0;
      jupiterMesh.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
    if (europaMesh.current) {
      const ea = time * 1.9;
      europaMesh.current.position.x = Math.cos(ea) * 0.85;
      europaMesh.current.position.z = Math.sin(ea) * 0.85;
      europaMesh.current.position.y = Math.sin(ea) * 0.05;
    }
    if (ioMesh.current) {
      const ia = time * 1.4 + 1.2;
      ioMesh.current.position.x = Math.cos(ia) * 1.15;
      ioMesh.current.position.z = Math.sin(ia) * 1.15;
      ioMesh.current.position.y = Math.cos(ia) * 0.06;
    }
  });

  return (
    <group ref={orbitGroup}>
      <mesh
        ref={jupiterMesh}
        rotation={[0, 0, 0.05]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[0.48, 40, 40]} />
        {texture ? (
          <meshStandardMaterial map={texture} roughness={0.7} metalness={0.05} />
        ) : (
          <meshStandardMaterial color="#d97706" roughness={0.7} />
        )}
      </mesh>

      <mesh ref={europaMesh}>
        <sphereGeometry args={[0.052, 20, 20]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
      </mesh>

      <mesh ref={ioMesh}>
        <sphereGeometry args={[0.048, 20, 20]} />
        <meshStandardMaterial color="#eab308" roughness={0.8} />
      </mesh>
    </group>
  );
}

// Saturn with tilted concentric rings (Cassini Division) and orbiting moon Titan
function SaturnWithRingsAndMoons({ saturnTexture, ringTexture }) {
  const orbitGroup = useRef();
  const saturnMesh = useRef();
  const titanMesh = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    if (orbitGroup.current) {
      const angle = time * 0.15 + 4.1;
      orbitGroup.current.position.x = Math.cos(angle) * 8.9;
      orbitGroup.current.position.z = Math.sin(angle) * 8.9;
    }
    if (saturnMesh.current) {
      saturnMesh.current.rotation.y += delta * 0.55;
      const targetScale = hovered ? 1.12 : 1.0;
      saturnMesh.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
    if (titanMesh.current) {
      const ta = time * 1.1 + 0.8;
      titanMesh.current.position.x = Math.cos(ta) * 1.42;
      titanMesh.current.position.z = Math.sin(ta) * 1.42;
    }
  });

  return (
    <group ref={orbitGroup}>
      <group
        rotation={[0.46, 0, 0.2]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <mesh ref={saturnMesh}>
          <sphereGeometry args={[0.40, 36, 36]} />
          {saturnTexture ? (
            <meshStandardMaterial map={saturnTexture} roughness={0.7} metalness={0.05} />
          ) : (
            <meshStandardMaterial color="#eab308" roughness={0.7} />
          )}
        </mesh>

        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.52, 1.05, 96]} />
          {ringTexture ? (
            <meshStandardMaterial
              map={ringTexture}
              side={THREE.DoubleSide}
              transparent
              opacity={0.92}
              roughness={0.6}
            />
          ) : (
            <meshStandardMaterial
              color="#e2bf7d"
              side={THREE.DoubleSide}
              transparent
              opacity={0.7}
            />
          )}
        </mesh>
      </group>

      <mesh ref={titanMesh}>
        <sphereGeometry args={[0.065, 20, 20]} />
        <meshStandardMaterial color="#f97316" roughness={0.65} />
      </mesh>
    </group>
  );
}

// Standard Planet Component (Mercury, Venus, Mars, Uranus, Neptune)
function StandardPlanet({
  orbitRadius,
  size,
  orbitSpeed,
  initialAngle,
  axialTilt = 0,
  rotationSpeed = 0.4,
  texture,
  fallbackColor,
}) {
  const orbitGroup = useRef();
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    if (orbitGroup.current) {
      const angle = time * orbitSpeed + initialAngle;
      orbitGroup.current.position.x = Math.cos(angle) * orbitRadius;
      orbitGroup.current.position.z = Math.sin(angle) * orbitRadius;
    }
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * rotationSpeed;
      const targetScale = hovered ? 1.18 : 1.0;
      meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
  });

  return (
    <group ref={orbitGroup}>
      <mesh
        ref={meshRef}
        rotation={[0, 0, axialTilt]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[size, 32, 32]} />
        {texture ? (
          <meshStandardMaterial map={texture} roughness={0.7} metalness={0.08} />
        ) : (
          <meshStandardMaterial color={fallbackColor} roughness={0.7} />
        )}
      </mesh>
    </group>
  );
}

// Celestial Starfield: Multi-spectral twinkling stars in Dark Mode, celestial micro-particles in Light Mode
function Starfield({ isDark }) {
  const pointsRef = useRef();
  const starCount = 2000;

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(starCount * 3);
    const col = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 22 + Math.random() * 32;

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      if (isDark) {
        const starType = Math.random();
        if (starType < 0.28) {
          col[i * 3] = 0.72 + Math.random() * 0.15;
          col[i * 3 + 1] = 0.84 + Math.random() * 0.12;
          col[i * 3 + 2] = 1.0;
        } else if (starType < 0.68) {
          col[i * 3] = 0.96;
          col[i * 3 + 1] = 0.96;
          col[i * 3 + 2] = 0.98;
        } else if (starType < 0.88) {
          col[i * 3] = 1.0;
          col[i * 3 + 1] = 0.88 + Math.random() * 0.08;
          col[i * 3 + 2] = 0.65;
        } else {
          col[i * 3] = 1.0;
          col[i * 3 + 1] = 0.60;
          col[i * 3 + 2] = 0.40;
        }
      } else {
        // Light Mode: Ethereal celestial observatory particles (cobalt, indigo, cyan)
        const type = Math.random();
        if (type < 0.5) {
          col[i * 3] = 0.01;
          col[i * 3 + 1] = 0.52;
          col[i * 3 + 2] = 0.78;
        } else if (type < 0.8) {
          col[i * 3] = 0.39;
          col[i * 3 + 1] = 0.40;
          col[i * 3 + 2] = 0.95;
        } else {
          col[i * 3] = 0.23;
          col[i * 3 + 1] = 0.74;
          col[i * 3 + 2] = 0.97;
        }
      }
    }
    return [pos, col];
  }, [starCount, isDark]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y += delta * 0.008;
    const material = pointsRef.current.material;
    if (material) {
      const baseOpacity = isDark ? 0.85 : 0.35;
      material.opacity = baseOpacity + Math.sin(state.clock.elapsedTime * 2.5) * (isDark ? 0.12 : 0.08);
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={isDark ? 0.065 : 0.055}
        vertexColors
        transparent
        opacity={isDark ? 0.88 : 0.35}
        blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
      />
    </points>
  );
}

// Distant Interstellar Nebula Dust
function CosmicNebulaDust({ isDark }) {
  const pointsRef = useRef();
  const count = 160;

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 6.0 + Math.random() * 16.0;
      const angle = Math.random() * Math.PI * 2;
      const y = -4.0 + Math.random() * 8.0;

      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return pos;
  }, [count]);

  useFrame((_state, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.02;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.045}
        color={isDark ? '#38bdf8' : '#0284c7'}
        transparent
        opacity={isDark ? 0.32 : 0.22}
        blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
      />
    </points>
  );
}

// Subtle Celestial Cursor Beacon Light that smoothly tracks mouse cursor
function CelestialCursorLight({ isDark }) {
  const lightRef = useRef();

  useFrame((state, delta) => {
    if (lightRef.current) {
      const targetX = state.pointer.x * 6.5;
      const targetY = state.pointer.y * 3.5 - 0.4;
      const targetZ = 3.2;

      lightRef.current.position.x = THREE.MathUtils.damp(lightRef.current.position.x, targetX, 2.2, delta);
      lightRef.current.position.y = THREE.MathUtils.damp(lightRef.current.position.y, targetY, 2.2, delta);
      lightRef.current.position.z = THREE.MathUtils.damp(lightRef.current.position.z, targetZ, 2.2, delta);
    }
  });

  return (
    <pointLight
      ref={lightRef}
      color={isDark ? '#38bdf8' : '#0077f5'}
      intensity={isDark ? 0.85 : 0.65}
      distance={11}
      decay={1.2}
    />
  );
}

// Interactive Parallax Camera Rig: Look target aligned with lowered Sun
function CameraRig() {
  useFrame((state, delta) => {
    const targetX = state.pointer.x * 1.8;
    const targetY = 5.2 + state.pointer.y * 1.2;
    const targetZ = 14.6 - state.pointer.y * 0.8;

    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetX, 1.8, delta);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetY, 1.8, delta);
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, targetZ, 1.8, delta);
    // Align look target with the lowered solar system center
    state.camera.lookAt(0, -0.4, 0);
  });
  return null;
}

/**
 * 100% Full-Width Realistic Solar System 3D Hero Background Visualizer
 * Supports both Dark and Light themes with authentic physical illumination,
 * subtle orrery mouse tilt, planet hover reaction, and cursor beacon light.
 */
export const ProjectOrbitHero3D = ({ isDark = true }) => {
  const solarGroupRef = useRef();

  // Memoize all procedural textures so they generate once with 0 runtime overhead
  const textures = useMemo(() => {
    return {
      sun: createSunTexture(),
      mercury: createMercuryTexture(),
      venus: createVenusTexture(),
      earth: createEarthTexture(),
      earthClouds: createEarthCloudsTexture(),
      moon: createMoonTexture(),
      mars: createMarsTexture(),
      jupiter: createJupiterTexture(),
      saturn: createSaturnTexture(),
      saturnRings: createSaturnRingTexture(),
      uranus: createUranusTexture(),
      neptune: createNeptuneTexture(),
    };
  }, []);

  const orbitRadii = [2.1, 3.1, 4.3, 5.5, 7.1, 8.9, 10.7, 12.3];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        pointerEvents: 'auto',
        zIndex: 0,
        backgroundColor: isDark ? '#020409' : '#f0f6fc',
      }}
    >
      <WebGLErrorBoundary fallback={<VisualFallback isDark={isDark} />}>
        <Canvas
          camera={{ position: [0, 5.2, 14.6], fov: 46 }}
          style={{ width: '100%', height: '100%', pointerEvents: 'auto' }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          {/* Cosmic Scene Background (Adapts seamlessly to theme) */}
          <color attach="background" args={[isDark ? '#020409' : '#f0f6fc']} />

          {/* Astronomical Lighting */}
          <ambientLight
            intensity={isDark ? 0.22 : 0.78}
            color={isDark ? '#94a3b8' : '#cbd5e1'}
          />

          {/* Subtle directional fill light in light mode for crisp daytime planetary contrast */}
          {!isDark && (
            <directionalLight
              position={[10, 16, 12]}
              intensity={0.5}
              color="#ffffff"
            />
          )}

          {/* The Sun: Central primary point light source */}
          <pointLight
            position={[0, -0.65, -0.8]}
            intensity={isDark ? 3.6 : 2.8}
            color="#fff6e5"
            distance={42}
            decay={0.7}
          />

          {/* Subtle interactive cursor light tracking pointer */}
          <CelestialCursorLight isDark={isDark} />

          {/* Planetary Solar System Group (Shifted lower and deeper to clear text; tilted subtly by mouse) */}
          <group ref={solarGroupRef} position={[0, -0.65, -0.8]}>
            <Sun texture={textures.sun} isDark={isDark} />

            <OrbitalTracks orbits={orbitRadii} isDark={isDark} />

            {/* 1. Mercury */}
            <StandardPlanet
              orbitRadius={2.1}
              size={0.11}
              orbitSpeed={0.65}
              initialAngle={0.4}
              axialTilt={0.03}
              texture={textures.mercury}
              fallbackColor="#94a3b8"
            />

            {/* 2. Venus */}
            <StandardPlanet
              orbitRadius={3.1}
              size={0.19}
              orbitSpeed={0.48}
              initialAngle={1.8}
              axialTilt={3.1}
              texture={textures.venus}
              fallbackColor="#fef08a"
            />

            {/* 3. Earth with Atmosphere, Clouds, and Moon */}
            <EarthWithMoon
              earthTexture={textures.earth}
              cloudsTexture={textures.earthClouds}
              moonTexture={textures.moon}
            />

            {/* 4. Mars */}
            <StandardPlanet
              orbitRadius={5.5}
              size={0.15}
              orbitSpeed={0.30}
              initialAngle={3.6}
              axialTilt={0.44}
              texture={textures.mars}
              fallbackColor="#ef4444"
            />

            {/* 5. Jupiter with Great Red Spot, Bands, and Moons */}
            <JupiterWithMoons texture={textures.jupiter} />

            {/* 6. Saturn with Tilted Concentric Rings & Moon Titan */}
            <SaturnWithRingsAndMoons
              saturnTexture={textures.saturn}
              ringTexture={textures.saturnRings}
            />

            {/* 7. Uranus */}
            <StandardPlanet
              orbitRadius={10.7}
              size={0.28}
              orbitSpeed={0.11}
              initialAngle={4.9}
              axialTilt={1.7}
              texture={textures.uranus}
              fallbackColor="#38bdf8"
            />

            {/* 8. Neptune */}
            <StandardPlanet
              orbitRadius={12.3}
              size={0.27}
              orbitSpeed={0.08}
              initialAngle={0.9}
              axialTilt={0.49}
              texture={textures.neptune}
              fallbackColor="#2563eb"
            />
          </group>

          {/* Starfield & Interstellar Dust */}
          <Starfield isDark={isDark} />
          <CosmicNebulaDust isDark={isDark} />

          {/* Parallax Camera Interaction */}
          <CameraRig />
        </Canvas>
      </WebGLErrorBoundary>

      {/* Atmospheric radial vignette & bottom gradient fade into page content */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: isDark
            ? 'radial-gradient(ellipse at 50% 45%, transparent 35%, rgba(2, 4, 9, 0.7) 80%, #020409 100%), linear-gradient(to bottom, transparent 65%, var(--bg-app) 100%)'
            : 'radial-gradient(ellipse at 50% 45%, transparent 35%, rgba(240, 246, 252, 0.6) 80%, #f0f6fc 100%), linear-gradient(to bottom, transparent 65%, var(--bg-app) 100%)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};
