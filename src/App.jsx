import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  Zap,
  Sliders,
  Volume2,
  VolumeX,
  Magnet,
  Activity,
  Cpu,
  Radio,
  Sparkles,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  ArrowUpRight,
  ShieldCheck,
  Gauge
} from 'lucide-react';

/**
 * Curated Atmospheric Plasma Presets
 */
const PRESETS = [
  {
    id: 'tesla-cobalt',
    name: 'Tesla Cobalt',
    tag: 'NOMINAL',
    hue: 215,
    speed: 1.0,
    intensity: 1.35,
    size: 1.0,
    xOffset: 0.0,
    accent: '#38bdf8'
  },
  {
    id: 'hyperion-violet',
    name: 'Hyperion Violet',
    tag: 'QUANTUM',
    hue: 278,
    speed: 1.4,
    intensity: 1.5,
    size: 1.25,
    xOffset: 0.0,
    accent: '#c084fc'
  },
  {
    id: 'solaris-amber',
    name: 'Solaris Amber',
    tag: 'FUSION',
    hue: 32,
    speed: 1.15,
    intensity: 1.4,
    size: 0.9,
    xOffset: 0.0,
    accent: '#fbbf24'
  },
  {
    id: 'emerald-matrix',
    name: 'Emerald Matrix',
    tag: 'SYNTH',
    hue: 152,
    speed: 0.9,
    intensity: 1.3,
    size: 1.15,
    xOffset: 0.0,
    accent: '#34d399'
  },
  {
    id: 'crimson-overdrive',
    name: 'Crimson Overdrive',
    tag: 'OVERCLOCK',
    hue: 352,
    speed: 1.85,
    intensity: 1.75,
    size: 1.4,
    xOffset: 0.0,
    accent: '#fb7185'
  }
];

/**
 * Browser-Native Web Audio API Plasma Synthesizer
 * Generates subtle low-frequency transformer hum + dynamic electric arc discharge bursts.
 */
class PlasmaAudioEngine {
  constructor() {
    this.ctx = null;
    this.humGain = null;
    this.isEnabled = false;
  }

  init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    this.ctx = new AudioContextClass();

    // Base ambient transformer drone (60Hz + 120Hz harmonic)
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    this.humGain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.value = 55;
    osc2.type = 'sine';
    osc2.frequency.value = 110;

    filter.type = 'lowpass';
    filter.frequency.value = 160;

    this.humGain.gain.value = 0.0;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(this.humGain);
    this.humGain.connect(this.ctx.destination);

    osc1.start();
    osc2.start();
  }

  setEnabled(enabled) {
    this.isEnabled = enabled;
    if (enabled) {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      if (this.humGain && this.ctx) {
        this.humGain.gain.setTargetAtTime(0.035, this.ctx.currentTime, 0.25);
      }
    } else if (this.humGain && this.ctx) {
      this.humGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.15);
    }
  }

  triggerSurge(intensity = 1.0) {
    if (!this.isEnabled) return;
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const now = this.ctx.currentTime;

    // 1. Sub-bass electromagnetic thump
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(140, now);
    subOsc.frequency.exponentialRampToValueAtTime(34, now + 0.45);

    subGain.gain.setValueAtTime(Math.min(0.28, 0.16 * intensity), now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

    subOsc.connect(subGain);
    subGain.connect(this.ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 0.52);

    // 2. High-voltage filtered noise crackle
    const bufferSize = this.ctx.sampleRate * 0.35;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      // Sparse jagged spikes for authentic electric crackle
      const spike = Math.random() > 0.92 ? (Math.random() * 2 - 1) : (Math.random() * 0.2 - 0.1);
      output[i] = spike * Math.exp(-i / (this.ctx.sampleRate * 0.12));
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(2400, now);
    bandpass.frequency.exponentialRampToValueAtTime(850, now + 0.35);
    bandpass.Q.value = 2.5;

    const crackleGain = this.ctx.createGain();
    crackleGain.gain.setValueAtTime(0.22, now);
    crackleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    whiteNoise.connect(bandpass);
    bandpass.connect(crackleGain);
    crackleGain.connect(this.ctx.destination);

    whiteNoise.start(now);
  }
}

const audioEngine = new PlasmaAudioEngine();

/**
 * Upgraded High-DPI WebGL GLSL Lightning Engine
 * Uses ref-based uniform syncing so UI parameter changes run at zero shader recompile cost.
 */
const LightningCanvas = ({
  hue = 215,
  xOffset = 0,
  speed = 1.0,
  intensity = 1.35,
  size = 1.0,
  magnetEnabled = true,
  surgeTriggerRef,
  onMetricsUpdate,
  className = ''
}) => {
  const canvasRef = useRef(null);

  // Live parameter ref for 60/120fps shader loop without re-binding WebGL context
  const paramsRef = useRef({
    hue,
    xOffset,
    speed,
    intensity,
    size,
    magnetEnabled
  });

  useEffect(() => {
    paramsRef.current = {
      hue,
      xOffset,
      speed,
      intensity,
      size,
      magnetEnabled
    };
  }, [hue, xOffset, speed, intensity, size, magnetEnabled]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Try multiple WebGL context identifiers and permissive attributes for sandboxed/virtual GPUs
    const contextAttributes = {
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: false,
      failIfMajorPerformanceCaveat: false
    };

    const gl =
      canvas.getContext('webgl', contextAttributes) ||
      canvas.getContext('experimental-webgl', contextAttributes) ||
      canvas.getContext('webgl2', contextAttributes);

    // High-DPI Crisp Canvas Resizing
    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const displayWidth = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const displayHeight = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
        canvas.width = displayWidth;
        canvas.height = displayHeight;
        if (gl) {
          gl.viewport(0, 0, canvas.width, canvas.height);
        }
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Shared Interactive State (Smoothed Mouse, Magnet, Surge)
    const targetMouse = { x: 0, y: 0 };
    const currentMouse = { x: 0, y: 0 };
    let magnetBlend = 1.0;
    let surgeValue = 0.0;
    const surgeOrigin = { x: 0, y: 0 };

    const updatePointerPosition = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const aspect = rect.width / Math.max(rect.height, 1);
      const nx = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = -(((clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
      targetMouse.x = nx * aspect;
      targetMouse.y = ny;
    };

    const triggerSurgeAt = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const aspect = rect.width / Math.max(rect.height, 1);
      if (typeof clientX === 'number' && typeof clientY === 'number') {
        const nx = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
        const ny = -(((clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
        surgeOrigin.x = nx * aspect;
        surgeOrigin.y = ny;
      } else {
        surgeOrigin.x = currentMouse.x;
        surgeOrigin.y = currentMouse.y;
      }
      surgeValue = 1.0;
      audioEngine.triggerSurge(paramsRef.current.intensity);
    };

    if (surgeTriggerRef) {
      surgeTriggerRef.current = () => triggerSurgeAt();
    }

    const handlePointerMove = (e) => {
      updatePointerPosition(e.clientX, e.clientY);
    };

    const handleTouchMove = (e) => {
      if (e.touches && e.touches.length > 0) {
        updatePointerPosition(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleCanvasPointerDown = (e) => {
      updatePointerPosition(e.clientX, e.clientY);
      triggerSurgeAt(e.clientX, e.clientY);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    canvas.addEventListener('pointerdown', handleCanvasPointerDown);

    // High-Performance 2D Canvas Fallback Renderer (for environments with WebGL disabled)
    if (!gl) {
      const ctx2d = canvas.getContext('2d');
      const startTime = performance.now();
      let lastFrameTime = startTime;
      let frameCount = 0;
      let lastMetricsTime = startTime;
      let animationFrameId;

      const drawBolt2D = (ctx, w, h, p, time, seedOffset, alphaScale, widthScale) => {
        const aspect = w / Math.max(h, 1);
        const segments = 56;
        const baseX = w * 0.5 - (p.xOffset / Math.max(aspect, 0.5)) * (w * 0.35);

        ctx.beginPath();
        for (let i = 0; i <= segments; i++) {
          const t = i / segments;
          const y = t * h;
          const normY = 1 - t * 2;

          // Multi-frequency harmonic wave approximating FBM turbulence
          const wave1 = Math.sin(t * 11 * p.size + time * 4.5 + seedOffset) * 34;
          const wave2 = Math.cos(t * 23 * p.size - time * 7.2 + seedOffset * 1.7) * 16;
          const jitter = (Math.sin(t * 53 + time * 19 + seedOffset) * 0.5) * 12 * p.size;

          // Magnetic cursor pull
          const mouseScreenX = ((currentMouse.x / Math.max(aspect, 0.5)) * 0.5 + 0.5) * w;
          const dy = normY - currentMouse.y;
          const pull = magnetBlend * Math.exp(-dy * dy * 2.2) * 0.65;

          const x = baseX + (wave1 + wave2 + jitter) + (mouseScreenX - baseX) * pull;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        const glowColor = `hsla(${p.hue}, 88%, 60%, ${Math.min(0.85, 0.32 * p.intensity * alphaScale)})`;
        ctx.strokeStyle = glowColor;
        ctx.lineWidth = (18 + surgeValue * 22) * widthScale * p.intensity;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = `hsl(${p.hue}, 95%, 62%)`;
        ctx.shadowBlur = 28 * p.intensity;
        ctx.stroke();

        // White-hot ionized core
        ctx.strokeStyle = `rgba(246, 250, 255, ${Math.min(1, 0.85 * alphaScale)})`;
        ctx.lineWidth = (2.4 + surgeValue * 3.0) * widthScale;
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0;
      };

      const render2D = (now) => {
        resizeCanvas();
        const dt = Math.min((now - lastFrameTime) / 1000.0, 0.1);
        lastFrameTime = now;

        const lerpFactor = 1.0 - Math.exp(-10.0 * dt);
        currentMouse.x += (targetMouse.x - currentMouse.x) * lerpFactor;
        currentMouse.y += (targetMouse.y - currentMouse.y) * lerpFactor;

        const targetMagnet = paramsRef.current.magnetEnabled ? 1.0 : 0.0;
        magnetBlend += (targetMagnet - magnetBlend) * lerpFactor;

        if (surgeValue > 0.0005) {
          surgeValue *= Math.exp(-2.8 * dt);
        } else {
          surgeValue = 0.0;
        }

        const p = paramsRef.current;
        const w = canvas.width;
        const h = canvas.height;
        const time = ((now - startTime) / 1000.0) * p.speed;

        if (ctx2d) {
          // Deep obsidian background
          ctx2d.fillStyle = '#07070b';
          ctx2d.fillRect(0, 0, w, h);

          // Subtle ambient radial aura
          const grad = ctx2d.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.65);
          grad.addColorStop(0, `hsla(${p.hue}, 80%, 45%, ${0.14 * p.intensity})`);
          grad.addColorStop(1, 'rgba(7, 7, 11, 0)');
          ctx2d.fillStyle = grad;
          ctx2d.fillRect(0, 0, w, h);

          // Primary & Secondary Plasma Arcs
          drawBolt2D(ctx2d, w, h, p, time, 0.0, 1.0, 1.0);
          drawBolt2D(ctx2d, w, h, p, time * 1.18, 3.4, 0.55, 0.6);

          // Electromagnetic Surge Shockwave Ring
          if (surgeValue > 0.01) {
            const aspect = w / Math.max(h, 1);
            const sx = ((surgeOrigin.x / Math.max(aspect, 0.5)) * 0.5 + 0.5) * w;
            const sy = (-surgeOrigin.y * 0.5 + 0.5) * h;
            const radius = (1.0 - surgeValue) * Math.max(w, h) * 0.75;

            ctx2d.beginPath();
            ctx2d.arc(sx, sy, Math.max(1, radius), 0, Math.PI * 2);
            ctx2d.strokeStyle = `hsla(${p.hue}, 90%, 72%, ${surgeValue * 0.75})`;
            ctx2d.lineWidth = 3 + surgeValue * 6;
            ctx2d.stroke();
          }
        }

        frameCount++;
        if (now - lastMetricsTime >= 450) {
          const fps = Math.round((frameCount * 1000) / (now - lastMetricsTime));
          frameCount = 0;
          lastMetricsTime = now;
          if (onMetricsUpdate) {
            onMetricsUpdate({
              fps: Math.min(fps, 240),
              surge: surgeValue,
              fluxGw: (1.21 * p.intensity * (1 + surgeValue * 1.4)).toFixed(2)
            });
          }
        }

        animationFrameId = requestAnimationFrame(render2D);
      };

      animationFrameId = requestAnimationFrame(render2D);

      return () => {
        window.removeEventListener('resize', resizeCanvas);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('touchmove', handleTouchMove);
        canvas.removeEventListener('pointerdown', handleCanvasPointerDown);
        cancelAnimationFrame(animationFrameId);
      };
    }

    const vertexShaderSource = `
      attribute vec2 aPosition;
      void main() {
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `;

    const fragmentShaderSource = `
      precision highp float;

      uniform vec2 iResolution;
      uniform float iTime;
      uniform float uHue;
      uniform float uXOffset;
      uniform float uSpeed;
      uniform float uIntensity;
      uniform float uSize;
      uniform vec2 uMouse;       // Normalized screen space (-1 to 1, aspect corrected)
      uniform float uMagnet;     // 0.0 or 1.0
      uniform float uSurge;      // 0.0 -> 1.0 decaying shockwave impulse
      uniform vec2 uSurgeOrigin; // Click origin in aspect-corrected space

      #define OCTAVE_COUNT 10

      vec3 hsv2rgb(vec3 c) {
        vec3 rgb = clamp(abs(mod(c.x * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
        return c.z * mix(vec3(1.0), rgb, c.y);
      }

      float hash11(float p) {
        p = fract(p * 0.1031);
        p *= p + 33.33;
        p *= p + p;
        return fract(p);
      }

      float hash12(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      mat2 rotate2d(float theta) {
        float c = cos(theta);
        float s = sin(theta);
        return mat2(c, -s, s, c);
      }

      float noise(vec2 p) {
        vec2 ip = floor(p);
        vec2 fp = fract(p);
        float a = hash12(ip);
        float b = hash12(ip + vec2(1.0, 0.0));
        float c = hash12(ip + vec2(0.0, 1.0));
        float d = hash12(ip + vec2(1.0, 1.0));

        vec2 t = smoothstep(0.0, 1.0, fp);
        return mix(mix(a, b, t.x), mix(c, d, t.x), t.y);
      }

      float fbm(vec2 p) {
        float value = 0.0;
        float amplitude = 0.5;
        for (int i = 0; i < OCTAVE_COUNT; ++i) {
          value += amplitude * noise(p);
          p *= rotate2d(0.45);
          p *= 2.0;
          amplitude *= 0.5;
        }
        return value;
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / iResolution.xy;
        vec2 screenUV = uv;
        uv = 2.0 * uv - 1.0;
        float aspect = iResolution.x / max(iResolution.y, 1.0);
        uv.x *= aspect;

        // Electromagnetic Surge Radial Ripple Distortion
        if (uSurge > 0.001) {
          vec2 toOrigin = uv - uSurgeOrigin;
          float dOrigin = length(toOrigin);
          float ringRadius = (1.0 - uSurge) * 2.4;
          float ringWave = exp(-pow((dOrigin - ringRadius) * 6.5, 2.0)) * uSurge;
          uv -= normalize(toOrigin + vec2(0.0001)) * ringWave * 0.22;
        }

        // Cursor Magnetic Attraction & Field Warping
        vec2 magnetDelta = uMouse - uv;
        float magnetDist = length(magnetDelta);
        float verticalFocus = exp(-pow(uv.y - uMouse.y, 2.0) * 1.65);
        float pullStrength = uMagnet * verticalFocus * exp(-magnetDist * 0.75) * 0.68;

        vec2 baseUV = uv;
        baseUV.x += uXOffset;
        // Pull primary lightning channel toward cursor X position
        baseUV.x -= (uMouse.x - uv.x) * pullStrength;

        float time = iTime * uSpeed;

        // Primary High-Voltage Plasma Bolt (10-Octave FBM)
        vec2 warped1 = baseUV + 2.0 * fbm(baseUV * uSize + vec2(0.35 * time, -0.85 * time)) - 1.0;
        float dist1 = abs(warped1.x);

        // Secondary Harmonic Sub-Arc (phase-shifted octave braid)
        vec2 warped2 = baseUV * 1.12 + 1.85 * fbm(baseUV * (uSize * 1.35) - vec2(0.55 * time, 1.05 * time) + 4.2) - 0.92;
        float dist2 = abs(warped2.x);

        // Dynamic high-frequency plasma flicker + surge boost
        float flicker1 = mix(0.032, 0.078, hash11(floor(time * 24.0) * 0.13 + fract(time)));
        float flicker2 = mix(0.015, 0.045, hash11(floor(time * 31.0) * 0.27));
        float surgeBoost = 1.0 + uSurge * 2.4;

        // Spectral HSV Aura Colors
        vec3 primaryHue = hsv2rgb(vec3(uHue / 360.0, 0.78, 0.95));
        vec3 secondaryHue = hsv2rgb(vec3(fract(uHue / 360.0 + 0.08), 0.65, 1.0));
        vec3 coreWhite = vec3(0.96, 0.98, 1.0);

        // Primary Arc Glow + Crisp White-Hot Ionized Core
        float aura1 = (flicker1 / max(dist1, 0.0025)) * uIntensity * surgeBoost;
        float hotCore1 = smoothstep(0.045, 0.0, dist1) * (1.25 + uSurge * 1.8);

        // Secondary Harmonic Arc
        float aura2 = (flicker2 / max(dist2, 0.004)) * uIntensity * 0.65 * surgeBoost;
        float hotCore2 = smoothstep(0.025, 0.0, dist2) * 0.65;

        // Cursor Proximity Ionization Halo
        float cursorHalo = uMagnet * exp(-magnetDist * 3.8) * 0.22 * uIntensity;

        // Surge Shockwave Ring Luminescence
        float shockRing = 0.0;
        if (uSurge > 0.001) {
          float dOrigin = length(uv - uSurgeOrigin);
          float ringPos = (1.0 - uSurge) * 2.4;
          shockRing = exp(-abs(dOrigin - ringPos) * 18.0) * uSurge * 0.85;
        }

        // Deep Obsidian Atmospheric Background Gradient
        vec3 bgCol = vec3(0.024, 0.026, 0.036);
        bgCol += primaryHue * 0.045 * exp(-abs(baseUV.x) * 1.4);

        // Composite Spectral Luminance
        vec3 col = bgCol;
        col += primaryHue * aura1;
        col += secondaryHue * aura2;
        col += coreWhite * (hotCore1 + hotCore2);
        col += mix(primaryHue, coreWhite, 0.5) * (cursorHalo + shockRing);

        // Filmic ACES-inspired soft highlight roll-off & vignette
        col = pow(max(col, 0.0), vec3(1.06));
        float vignette = 1.0 - smoothstep(0.55, 1.48, length(screenUV - 0.5) * 1.45);
        col *= mix(0.72, 1.0, vignette);

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    const compileShader = (source, type) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('Shader compile error:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertexShader = compileShader(vertexShaderSource, gl.VERTEX_SHADER);
    const fragmentShader = compileShader(fragmentShaderSource, gl.FRAGMENT_SHADER);
    if (!vertexShader || !fragmentShader) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(program));
      return;
    }

    gl.useProgram(program);

    const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
    const vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    const aPosition = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      iResolution: gl.getUniformLocation(program, 'iResolution'),
      iTime: gl.getUniformLocation(program, 'iTime'),
      uHue: gl.getUniformLocation(program, 'uHue'),
      uXOffset: gl.getUniformLocation(program, 'uXOffset'),
      uSpeed: gl.getUniformLocation(program, 'uSpeed'),
      uIntensity: gl.getUniformLocation(program, 'uIntensity'),
      uSize: gl.getUniformLocation(program, 'uSize'),
      uMouse: gl.getUniformLocation(program, 'uMouse'),
      uMagnet: gl.getUniformLocation(program, 'uMagnet'),
      uSurge: gl.getUniformLocation(program, 'uSurge'),
      uSurgeOrigin: gl.getUniformLocation(program, 'uSurgeOrigin')
    };

    const startTime = performance.now();
    let lastFrameTime = startTime;
    let frameCount = 0;
    let lastMetricsTime = startTime;
    let animationFrameId;

    const render = (now) => {
      resizeCanvas();

      const dt = Math.min((now - lastFrameTime) / 1000.0, 0.1);
      lastFrameTime = now;

      // Exponential damping for silky magnetic cursor tracking
      const lerpFactor = 1.0 - Math.exp(-10.0 * dt);
      currentMouse.x += (targetMouse.x - currentMouse.x) * lerpFactor;
      currentMouse.y += (targetMouse.y - currentMouse.y) * lerpFactor;

      const targetMagnet = paramsRef.current.magnetEnabled ? 1.0 : 0.0;
      magnetBlend += (targetMagnet - magnetBlend) * lerpFactor;

      // Decay electromagnetic surge shockwave
      if (surgeValue > 0.0005) {
        surgeValue *= Math.exp(-2.8 * dt);
      } else {
        surgeValue = 0.0;
      }

      const p = paramsRef.current;

      gl.uniform2f(uniforms.iResolution, canvas.width, canvas.height);
      gl.uniform1f(uniforms.iTime, (now - startTime) / 1000.0);
      gl.uniform1f(uniforms.uHue, p.hue);
      gl.uniform1f(uniforms.uXOffset, p.xOffset);
      gl.uniform1f(uniforms.uSpeed, p.speed);
      gl.uniform1f(uniforms.uIntensity, p.intensity);
      gl.uniform1f(uniforms.uSize, p.size);
      gl.uniform2f(uniforms.uMouse, currentMouse.x, currentMouse.y);
      gl.uniform1f(uniforms.uMagnet, magnetBlend);
      gl.uniform1f(uniforms.uSurge, surgeValue);
      gl.uniform2f(uniforms.uSurgeOrigin, surgeOrigin.x, surgeOrigin.y);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // Telemetry FPS & Harmonic Output sampling every 450ms
      frameCount++;
      if (now - lastMetricsTime >= 450) {
        const fps = Math.round((frameCount * 1000) / (now - lastMetricsTime));
        frameCount = 0;
        lastMetricsTime = now;
        if (onMetricsUpdate) {
          onMetricsUpdate({
            fps: Math.min(fps, 240),
            surge: surgeValue,
            fluxGw: (1.21 * p.intensity * (1 + surgeValue * 1.4)).toFixed(2)
          });
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('pointerdown', handleCanvasPointerDown);
      cancelAnimationFrame(animationFrameId);

      // Proper WebGL Resource Cleanup
      gl.deleteBuffer(vertexBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    };
  }, [onMetricsUpdate, surgeTriggerRef]);

  return (
    <canvas
      ref={canvasRef}
      className={`w-full h-full block cursor-crosshair select-none touch-none ${className}`}
    />
  );
};

/**
 * Main Product Showcase Application — AETHER // VOLT
 */
export default function App() {
  const [activePresetId, setActivePresetId] = useState('tesla-cobalt');
  const [hue, setHue] = useState(215);
  const [speed, setSpeed] = useState(1.0);
  const [intensity, setIntensity] = useState(1.35);
  const [size, setSize] = useState(1.0);
  const [xOffset, setXOffset] = useState(0.0);

  const [magnetEnabled, setMagnetEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [studioOpen, setStudioOpen] = useState(true);
  const [coreInitialized, setCoreInitialized] = useState(false);

  const [metrics, setMetrics] = useState({
    fps: 60,
    surge: 0,
    fluxGw: '1.63'
  });

  const surgeTriggerRef = useRef(null);

  const handleMetricsUpdate = useCallback((nextMetrics) => {
    setMetrics(nextMetrics);
  }, []);

  const applyPreset = (preset) => {
    setActivePresetId(preset.id);
    setHue(preset.hue);
    setSpeed(preset.speed);
    setIntensity(preset.intensity);
    setSize(preset.size);
    setXOffset(preset.xOffset);
    if (surgeTriggerRef.current) {
      surgeTriggerRef.current();
    }
  };

  const handleToggleAudio = () => {
    const next = !audioEnabled;
    setAudioEnabled(next);
    audioEngine.setEnabled(next);
    if (next && surgeTriggerRef.current) {
      surgeTriggerRef.current();
    }
  };

  const handleTriggerSurge = () => {
    if (surgeTriggerRef.current) {
      surgeTriggerRef.current();
    }
  };

  const handleInitializeCore = () => {
    setCoreInitialized((prev) => !prev);
    handleTriggerSurge();
  };

  const handleResetParameters = () => {
    applyPreset(PRESETS[0]);
  };

  // Dynamic HSL glow accent derived from current hue slider
  const dynamicAccent = `hsl(${hue}, 88%, 62%)`;
  const dynamicAccentSoft = `hsla(${hue}, 88%, 62%, 0.16)`;

  return (
    <div className="relative w-full min-h-screen bg-[#070709] text-[#F9F9FB] overflow-hidden font-sans selection:bg-white/20">
      {/* Full-Viewport Interactive WebGL Plasma Shader Layer */}
      <div className="fixed inset-0 z-0">
        <LightningCanvas
          hue={hue}
          xOffset={xOffset}
          speed={speed}
          intensity={intensity}
          size={size}
          magnetEnabled={magnetEnabled}
          surgeTriggerRef={surgeTriggerRef}
          onMetricsUpdate={handleMetricsUpdate}
        />
      </div>

      {/* Subtle Architectural Hairline Grid Overlay */}
      <div
        className="fixed inset-0 z-[1] pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '64px 64px'
        }}
      />

      {/* Precision Outer Frame */}
      <div className="fixed inset-3 sm:inset-5 z-[2] pointer-events-none rounded-[28px] border border-white/[0.08]" />

      {/* Main Interactive UI Shell */}
      <div className="relative z-10 min-h-screen flex flex-col justify-between p-5 sm:p-8 lg:p-10 pointer-events-none">
        {/* TOP FLOATING TELEMETRY BAR */}
        <header className="w-full max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
          {/* Brand Identity */}
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#0B0C10]/70 backdrop-blur-xl border border-white/10 shadow-2xl">
            <div
              className="w-2.5 h-2.5 rounded-full animate-pulse"
              style={{
                backgroundColor: dynamicAccent,
                boxShadow: `0 0 14px ${dynamicAccent}`
              }}
            />
            <span className="text-xs sm:text-sm font-semibold tracking-[0.22em] uppercase text-white">
              AETHER <span className="text-white/40">//</span> VOLT
            </span>
            <span className="hidden md:inline-block text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/[0.06] text-white/60 border border-white/10">
              GEN-IV FBM CORE
            </span>
          </div>

          {/* Center Live System Telemetry */}
          <div className="hidden lg:flex items-center gap-6 px-5 py-2.5 rounded-2xl bg-[#0B0C10]/70 backdrop-blur-xl border border-white/10 text-[11px] font-mono tracking-wider text-white/70 shadow-2xl">
            <div className="flex items-center gap-2">
              <Radio className="w-3.5 h-3.5 text-emerald-400" />
              <span>GRID: 99.98% SYNC</span>
            </div>
            <div className="w-px h-3.5 bg-white/10" />
            <div className="flex items-center gap-2">
              <Activity className="w-3.5 h-3.5" style={{ color: dynamicAccent }} />
              <span>
                PLASMA CORE:{' '}
                <strong className="text-white font-semibold">
                  {coreInitialized ? 'OVERDRIVE' : 'ACTIVE'}
                </strong>
              </span>
            </div>
            <div className="w-px h-3.5 bg-white/10" />
            <div className="flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              <span>
                <strong className="text-white font-semibold">{metrics.fluxGw} GW</strong> OUTPUT
              </span>
            </div>
          </div>

          {/* Right Quick Hardware Toggles */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMagnetEnabled((prev) => !prev)}
              title="Toggle Cursor Magnetic Field"
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-2xl backdrop-blur-xl border text-xs font-medium transition-all duration-200 cursor-pointer ${
                magnetEnabled
                  ? 'bg-white/12 border-white/25 text-white shadow-lg'
                  : 'bg-[#0B0C10]/65 border-white/10 text-white/50 hover:text-white'
              }`}
            >
              <Magnet className="w-3.5 h-3.5" style={{ color: magnetEnabled ? dynamicAccent : undefined }} />
              <span className="hidden sm:inline">Magnet</span>
            </button>

            <button
              onClick={handleToggleAudio}
              title="Toggle Synthesized Plasma Audio"
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-2xl backdrop-blur-xl border text-xs font-medium transition-all duration-200 cursor-pointer ${
                audioEnabled
                  ? 'bg-white/12 border-white/25 text-white shadow-lg'
                  : 'bg-[#0B0C10]/65 border-white/10 text-white/50 hover:text-white'
              }`}
            >
              {audioEnabled ? (
                <Volume2 className="w-3.5 h-3.5" style={{ color: dynamicAccent }} />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">{audioEnabled ? 'Synth On' : 'Muted'}</span>
            </button>
          </div>
        </header>

        {/* CENTER HERO SHOWCASE */}
        <main className="w-full max-w-4xl mx-auto my-auto py-8 sm:py-12 text-center flex flex-col items-center pointer-events-none">
          {/* Top Eyebrow Pill */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0B0C10]/75 backdrop-blur-xl border border-white/15 mb-6 shadow-xl pointer-events-auto">
            <Sparkles className="w-3.5 h-3.5" style={{ color: dynamicAccent }} />
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-white/80">
              10-Octave Fractional Brownian Plasma Architecture
            </span>
          </div>

          {/* Monumental Kinetic Display Headline */}
          <h1
            className="group relative text-4xl sm:text-6xl md:text-7xl lg:text-[82px] font-semibold tracking-[-0.035em] leading-[0.98] text-white select-none transition-transform duration-300 pointer-events-auto"
            style={{
              textShadow: `0 0 48px ${dynamicAccentSoft}`
            }}
          >
            <span className="block bg-gradient-to-b from-white via-white to-white/65 bg-clip-text text-transparent">
              Harness Sovereign
            </span>
            <span className="block mt-1 bg-gradient-to-r from-white via-white/95 to-white/60 bg-clip-text text-transparent">
              Plasma Compute.
            </span>
          </h1>

          {/* Refined Product Subheadline */}
          <p className="mt-5 sm:mt-6 max-w-xl text-sm sm:text-base md:text-lg text-white/65 font-normal leading-relaxed px-4">
            Sub-millisecond electromagnetic field synthesis powered by real-time GLSL octave turbulence.
            Move your cursor to bend the arc or click anywhere to discharge a high-voltage surge.
          </p>

          {/* High-Craft Interactive CTAs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 sm:gap-4 pointer-events-auto">
            <button
              onClick={handleTriggerSurge}
              className="group relative inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-[#070709] font-semibold text-sm tracking-tight transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] shadow-[0_0_35px_rgba(255,255,255,0.28)] cursor-pointer"
            >
              <Zap className="w-4 h-4 fill-current transition-transform duration-200 group-hover:rotate-12" />
              <span>Trigger Arc Surge</span>
            </button>

            <button
              onClick={handleInitializeCore}
              className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#0D0E14]/80 hover:bg-white/12 text-white font-medium text-sm border border-white/15 hover:border-white/30 backdrop-blur-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-xl cursor-pointer"
            >
              <span>{coreInitialized ? 'Core Synchronized' : 'Initialize Core'}</span>
              <ArrowUpRight className="w-4 h-4 text-white/60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </main>

        {/* BOTTOM SECTION: BENTO TELEMETRY + COLLAPSIBLE SHADER STUDIO DOCK */}
        <footer className="w-full max-w-7xl mx-auto flex flex-col gap-3 pointer-events-auto">
          {/* Interactive Bento Telemetry Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            <div className="px-4 py-3 rounded-2xl bg-[#0B0C10]/70 backdrop-blur-xl border border-white/10 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-white/45">
                  Spectral Wavelength
                </div>
                <div className="mt-0.5 text-sm sm:text-base font-mono font-semibold text-white">
                  {Math.round(hue)}° <span className="text-xs text-white/50">HSV</span>
                </div>
              </div>
              <div
                className="w-7 h-7 rounded-xl border border-white/15 flex items-center justify-center"
                style={{ backgroundColor: dynamicAccentSoft }}
              >
                <Gauge className="w-3.5 h-3.5" style={{ color: dynamicAccent }} />
              </div>
            </div>

            <div className="px-4 py-3 rounded-2xl bg-[#0B0C10]/70 backdrop-blur-xl border border-white/10 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-white/45">
                  Octave Turbulence
                </div>
                <div className="mt-0.5 text-sm sm:text-base font-mono font-semibold text-white">
                  10-Layer <span className="text-xs text-white/50">FBM</span>
                </div>
              </div>
              <div className="w-7 h-7 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center">
                <Cpu className="w-3.5 h-3.5 text-white/75" />
              </div>
            </div>

            <div className="px-4 py-3 rounded-2xl bg-[#0B0C10]/70 backdrop-blur-xl border border-white/10 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-white/45">
                  Shader Frame Pacing
                </div>
                <div className="mt-0.5 text-sm sm:text-base font-mono font-semibold text-white">
                  {metrics.fps} <span className="text-xs text-emerald-400">FPS</span>
                </div>
              </div>
              <div className="w-7 h-7 rounded-xl bg-emerald-500/10 border border-emerald-400/20 flex items-center justify-center">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              </div>
            </div>

            <div className="px-4 py-3 rounded-2xl bg-[#0B0C10]/70 backdrop-blur-xl border border-white/10 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-white/45">
                  Magnetic Coupling
                </div>
                <div className="mt-0.5 text-sm sm:text-base font-mono font-semibold text-white">
                  {magnetEnabled ? 'LOCKED' : 'BYPASS'}{' '}
                  <span className="text-xs text-white/50">
                    {metrics.surge > 0.05 ? '• SURGE' : ''}
                  </span>
                </div>
              </div>
              <div className="w-7 h-7 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center">
                <Magnet className="w-3.5 h-3.5" style={{ color: dynamicAccent }} />
              </div>
            </div>
          </div>

          {/* REAL-TIME SHADER STUDIO DOCK */}
          <div className="rounded-3xl bg-[#0B0C10]/80 backdrop-blur-2xl border border-white/12 shadow-[0_20px_70px_rgba(0,0,0,0.75)] overflow-hidden transition-all duration-300">
            {/* Dock Header Bar */}
            <div className="px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07]">
              <div className="flex items-center gap-2.5">
                <Sliders className="w-4 h-4" style={{ color: dynamicAccent }} />
                <span className="text-xs font-mono uppercase tracking-[0.18em] text-white font-semibold">
                  Plasma Shader Studio
                </span>
              </div>

              {/* One-Click Curated Presets */}
              <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-0.5">
                {PRESETS.map((preset) => {
                  const isSelected = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => applyPreset(preset)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all duration-200 flex items-center gap-1.5 cursor-pointer border ${
                        isSelected
                          ? 'bg-white/14 text-white border-white/30 shadow-sm'
                          : 'bg-white/[0.03] text-white/60 border-white/[0.06] hover:text-white hover:bg-white/[0.08]'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: preset.accent }}
                      />
                      <span>{preset.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Collapse / Reset Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleResetParameters}
                  title="Reset Shader Defaults"
                  className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setStudioOpen((prev) => !prev)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/10 text-xs font-mono text-white/80 transition-colors cursor-pointer"
                >
                  <span>{studioOpen ? 'Hide' : 'Controls'}</span>
                  {studioOpen ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronUp className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Precision Parameter Sliders Grid */}
            {studioOpen && (
              <div className="p-4 sm:px-6 sm:py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
                {/* Hue Slider */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-white/60">HUE SPECTRUM</span>
                    <span className="text-white font-semibold">{hue}°</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    step="1"
                    value={hue}
                    onChange={(e) => {
                      setActivePresetId('custom');
                      setHue(Number(e.target.value));
                    }}
                    className="w-full h-1.5 rounded-lg appearance-none cursor-pointer bg-white/15 accent-white"
                  />
                </div>

                {/* Speed Slider */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-white/60">ARC VELOCITY</span>
                    <span className="text-white font-semibold">{speed.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="2.5"
                    step="0.05"
                    value={speed}
                    onChange={(e) => {
                      setActivePresetId('custom');
                      setSpeed(Number(e.target.value));
                    }}
                    className="w-full h-1.5 rounded-lg appearance-none cursor-pointer bg-white/15 accent-white"
                  />
                </div>

                {/* Intensity Slider */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-white/60">PLASMA LUMINANCE</span>
                    <span className="text-white font-semibold">{intensity.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.4"
                    max="2.4"
                    step="0.05"
                    value={intensity}
                    onChange={(e) => {
                      setActivePresetId('custom');
                      setIntensity(Number(e.target.value));
                    }}
                    className="w-full h-1.5 rounded-lg appearance-none cursor-pointer bg-white/15 accent-white"
                  />
                </div>

                {/* Fractal Scale (Size) Slider */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-white/60">FRACTAL SCALE</span>
                    <span className="text-white font-semibold">{size.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.4"
                    max="2.2"
                    step="0.05"
                    value={size}
                    onChange={(e) => {
                      setActivePresetId('custom');
                      setSize(Number(e.target.value));
                    }}
                    className="w-full h-1.5 rounded-lg appearance-none cursor-pointer bg-white/15 accent-white"
                  />
                </div>

                {/* Horizontal Offset Slider */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-white/60">AXIS OFFSET</span>
                    <span className="text-white font-semibold">{xOffset.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="-1.2"
                    max="1.2"
                    step="0.02"
                    value={xOffset}
                    onChange={(e) => {
                      setActivePresetId('custom');
                      setXOffset(Number(e.target.value));
                    }}
                    className="w-full h-1.5 rounded-lg appearance-none cursor-pointer bg-white/15 accent-white"
                  />
                </div>
              </div>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
