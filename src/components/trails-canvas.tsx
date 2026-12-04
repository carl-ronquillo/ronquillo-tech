"use client";

import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 a_pos;
attribute vec2 a_uv;
attribute float a_pinch;

varying vec2 v_uv;
varying float v_pinch;

void main() {
  v_uv = a_uv;
  v_pinch = a_pinch;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;

varying vec2 v_uv;
varying float v_pinch;

uniform float u_time;
uniform float u_intensity;
uniform float u_seed;
uniform float u_detail;

float hash(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  // v_uv.x: 0..1 along ribbon length; v_uv.y: -1..1 across ribbon width
  float u = v_uv.x;
  float v = v_uv.y;
  float av = abs(v);

  // Smooth fade at ribbon start/end so tips never clip harshly
  float endFade = smoothstep(0.0, 0.09, u) * smoothstep(1.0, 0.91, u);

  // Soft volumetric glow + sharp central silk core
  float aura = exp(-av * av * 2.8) * 0.24;
  float core = exp(-av * av * 11.5) * (0.48 + 0.55 * v_pinch);

  // Fine silky fiber-optic strands running along the flowing ribbon
  float flow = u * 9.0 - u_time * 1.15 + u_seed;
  float waveOffset = 0.65 * sin(flow * 1.3 + v * 3.0);
  float strandCoord = v * 20.0 + waveOffset;
  float s1 = pow(0.5 + 0.5 * sin(strandCoord * 3.14159), 4.0);
  float s2 = pow(0.5 + 0.5 * sin(v * 44.0 - u_time * 0.8 + u * 6.0 + u_seed * 2.0), 5.0);
  float streakNoise = smoothstep(0.32, 0.94, noise(vec2(u * 5.5 - u_time * 0.65 + u_seed, v * 14.0)));

  float envelope = exp(-av * av * 3.6);
  float fibers = (s1 * 0.65 + s2 * 0.55 + streakNoise * 0.55) * envelope * u_detail;

  // Tiny shimmering light sparks drifting along the fibers
  float spark = 0.0;
  if (u_detail > 0.5) {
    vec2 sg = vec2(u * 48.0 - u_time * 2.2 + u_seed * 7.0, v * 10.0);
    vec2 si = floor(sg);
    vec2 sf = fract(sg) - 0.5;
    float h = hash(si);
    float d = length(sf);
    float tw = 0.4 + 0.6 * sin(u_time * 3.2 + h * 30.0);
    spark = (1.0 - smoothstep(0.0, 0.14, d)) * step(0.86, h) * tw * envelope * 1.1;
  }

  // Relay palette: subtle teal edge -> forest green -> neon lime -> luminous yellow-lime core
  vec3 teal  = vec3(0.165, 0.560, 0.612);
  vec3 green = vec3(0.184, 0.420, 0.070);
  vec3 lime  = vec3(0.776, 1.000, 0.239);
  vec3 hot   = vec3(0.920, 1.000, 0.620);

  // Asymmetric color transition across ribbon width (like light catching folded silk)
  float tint = clamp(v * 0.48 + 0.5, 0.0, 1.0);
  vec3 col = mix(teal, green, smoothstep(0.0, 0.34, tint));
  col = mix(col, lime, smoothstep(0.28, 0.68, tint));
  col = mix(col, hot, smoothstep(0.58, 0.95, core + fibers * 0.45) * (0.45 + 0.4 * v_pinch));

  // Gentle traveling luminance wave along the spine
  float flowLight = 0.68 + 0.42 * (0.5 + 0.5 * sin(u * 7.5 - u_time * 1.45 + u_seed * 3.0));

  float alpha = (aura + core + fibers * 0.85 + spark) * endFade * flowLight * u_intensity;
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

interface Preset {
  intensity: number;
  spread: number;
  yShift: number;
}

const PRESETS: Record<string, Preset> = {
  hero: { intensity: 0.9, spread: 1.0, yShift: 0.0 },
  work: { intensity: 0.48, spread: 0.95, yShift: -0.08 },
  calm: { intensity: 0.38, spread: 0.9, yShift: 0.06 },
  contact: { intensity: 1.15, spread: 1.08, yShift: -0.04 },
};

interface RibbonSpec {
  seed: number;
  baseWidth: number;
  speed: number;
  phase: number;
  /** Parametric spine point (x, y) in NDC [-1.35..1.35] so ribbons coil & slither across screen */
  spine: (u: number, t: number, scroll: number, yShift: number) => [number, number];
}

// 3 distinct sweeping, coiling snake-like silk ribbons extending past viewport edges
const RIBBONS: RibbonSpec[] = [
  {
    // Main hero diagonal S-coil ribbon (top-left -> sweeping S-loop -> bottom-right)
    seed: 1.3,
    baseWidth: 0.34,
    speed: 0.85,
    phase: 0.0,
    spine: (u, t, scroll, yShift) => {
      const s = u * 2.0 - 1.0; // -1..1
      const travel = u * 5.2 - t * 0.95;
      const x =
        s * 1.28 +
        0.26 * Math.sin(u * 4.4 - t * 0.68) +
        0.11 * Math.cos(travel * 1.45 + 0.8);
      const y =
        -s * 0.58 +
        yShift +
        0.34 * Math.sin(travel) +
        0.15 * Math.sin(u * 8.2 - t * 1.35 + 1.2) +
        Math.sin(scroll * 0.8 + u * 2.0) * 0.08;
      return [x, y];
    },
  },
  {
    // Secondary lower-to-upper counter-flowing ribbon creating dramatic overlapping coils
    seed: 4.7,
    baseWidth: 0.28,
    speed: 0.72,
    phase: 2.1,
    spine: (u, t, scroll, yShift) => {
      const s = u * 2.0 - 1.0;
      const travel = u * 4.8 - t * 0.78 + 2.1;
      const x =
        s * 1.32 +
        0.24 * Math.cos(u * 3.9 - t * 0.56 + 1.4) +
        0.10 * Math.sin(travel * 1.6);
      const y =
        0.46 * Math.sin(s * 2.1 - t * 0.42) +
        yShift -
        0.18 +
        0.26 * Math.sin(travel) +
        0.12 * Math.cos(u * 7.4 - t * 1.15) -
        Math.cos(scroll * 0.7 + u * 2.2) * 0.07;
      return [x, y];
    },
  },
  {
    // Accent upper-right sweeping tail ribbon
    seed: 8.9,
    baseWidth: 0.22,
    speed: 1.05,
    phase: 4.3,
    spine: (u, t, scroll, yShift) => {
      const s = u * 2.0 - 1.0;
      const travel = u * 5.8 - t * 1.08 + 4.3;
      const x =
        s * 1.25 +
        0.22 * Math.sin(u * 5.0 - t * 0.82 + 2.7);
      const y =
        0.28 -
        s * 0.34 +
        yShift +
        0.28 * Math.cos(travel) +
        0.13 * Math.sin(u * 9.0 - t * 1.55) +
        Math.sin(scroll * 0.9 - u * 1.8) * 0.06;
      return [x, y];
    },
  },
];

/**
 * Computes extruded triangle-strip vertices for a 3D-twisted parametric ribbon.
 * Each vertex has 5 floats: (x, y, u, v, pinch).
 */
function buildRibbonGeometry(
  spec: RibbonSpec,
  segments: number,
  t: number,
  scroll: number,
  yShift: number,
  aspect: number,
  out: Float32Array
) {
  const ptsX = new Float32Array(segments + 1);
  const ptsY = new Float32Array(segments + 1);

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const [x, y] = spec.spine(u, t, scroll, yShift);
    ptsX[i] = x;
    ptsY[i] = y;
  }

  let idx = 0;
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const iPrev = Math.max(0, i - 1);
    const iNext = Math.min(segments, i + 1);

    // Compute screen-aspect-corrected tangent & perpendicular normal
    const dx = (ptsX[iNext]! - ptsX[iPrev]!) * aspect;
    const dy = ptsY[iNext]! - ptsY[iPrev]!;
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) / aspect;
    const ny = dx / len;

    // 3D twist factor: ribbon pinches narrow (bright) and fans wide (silky strands) as wave travels
    const twistWave = Math.sin(u * 5.6 - t * 1.05 + spec.phase);
    const halfW = spec.baseWidth * (0.34 + 0.66 * (0.5 + 0.5 * twistWave));
    const pinch = 1.0 - (0.5 + 0.5 * twistWave);

    const cx = ptsX[i]!;
    const cy = ptsY[i]!;

    // Left edge (v = -1)
    out[idx++] = cx - nx * halfW;
    out[idx++] = cy - ny * halfW;
    out[idx++] = u;
    out[idx++] = -1;
    out[idx++] = pinch;

    // Right edge (v = +1)
    out[idx++] = cx + nx * halfW;
    out[idx++] = cy + ny * halfW;
    out[idx++] = u;
    out[idx++] = 1;
    out[idx++] = pinch;
  }
}

/**
 * Software 2D Canvas parametric multi-strand silk ribbon fallback
 * (runs only if WebGL is unavailable or blocklisted).
 */
function startCanvas2DFallback(
  canvas: HTMLCanvasElement,
  isMobile: boolean,
  getFrameState: () => { current: Preset; scrollOffset: number; time: number }
): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.25);
    const scale = isMobile ? 0.65 : 0.85;
    canvas.width = Math.max(2, Math.round(window.innerWidth * dpr * scale));
    canvas.height = Math.max(2, Math.round(window.innerHeight * dpr * scale));
  };
  resize();

  let raf = 0;
  let tabVisible = !document.hidden;
  let shown = false;

  const activeRibbons = isMobile ? RIBBONS.slice(0, 2) : RIBBONS;
  const steps = isMobile ? 42 : 64;
  const strands = isMobile ? 8 : 14;

  const draw = () => {
    if (!tabVisible) {
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(draw);

    const { current, scrollOffset, time } = getFrameState();
    const w = canvas.width;
    const h = canvas.height;
    const aspect = w / Math.max(1, h);

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#050805";
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "rgba(42, 143, 156, 0.9)");
    grad.addColorStop(0.32, "rgba(47, 107, 18, 0.95)");
    grad.addColorStop(0.65, "rgba(198, 255, 61, 1)");
    grad.addColorStop(1, "rgba(217, 255, 107, 0.9)");

    for (const spec of activeRibbons) {
      const spinePts: [number, number][] = [];
      for (let i = 0; i <= steps; i++) {
        spinePts.push(spec.spine(i / steps, time, scrollOffset, current.yShift));
      }

      for (let s = 0; s < strands; s++) {
        const v = strands > 1 ? (s / (strands - 1)) * 2 - 1 : 0;
        const isCore = Math.abs(v) < 0.22;

        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const [cx, cy] = spinePts[i]!;
          const [px, py] = spinePts[Math.max(0, i - 1)]!;
          const [nx2, ny2] = spinePts[Math.min(steps, i + 1)]!;
          const dx = (nx2 - px) * aspect;
          const dy = ny2 - py;
          const len = Math.hypot(dx, dy) || 1;
          const nx = (-dy / len) / aspect;
          const ny = dx / len;

          const twist = 0.34 + 0.66 * (0.5 + 0.5 * Math.sin(u * 5.6 - time * 1.05 + spec.phase));
          const offset = v * spec.baseWidth * twist;
          const sx = ((cx + nx * offset) * 0.5 + 0.5) * w;
          const sy = (0.5 - (cy + ny * offset) * 0.5) * h;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }

        ctx.strokeStyle = grad;
        if (isCore) {
          ctx.lineWidth = Math.max(2, h * 0.015);
          ctx.globalAlpha = Math.min(0.16, 0.12 * current.intensity);
          ctx.stroke();

          ctx.lineWidth = Math.max(1.1, h * 0.0026);
          ctx.globalAlpha = Math.min(0.6, 0.45 * current.intensity);
          ctx.stroke();
        } else {
          ctx.lineWidth = Math.max(0.75, h * 0.0014);
          ctx.globalAlpha = Math.min(0.32, 0.24 * current.intensity * (1 - Math.abs(v) * 0.65));
          ctx.stroke();
        }
      }
    }

    ctx.restore();

    if (!shown) {
      shown = true;
      canvas.style.opacity = "1";
    }
  };

  const onVisibility = () => {
    tabVisible = !document.hidden;
    if (tabVisible && !raf) raf = requestAnimationFrame(draw);
  };

  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("resize", resize);
  raf = requestAnimationFrame(draw);

  return () => {
    if (raf) cancelAnimationFrame(raf);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("resize", resize);
  };
}

export function TrailsCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean };
      deviceMemory?: number;
    };
    if (reduceQuery.matches || nav.connection?.saveData) return;

    const makeCanvas = () => {
      const c = document.createElement("canvas");
      c.className =
        "absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700";
      return c;
    };

    const canvas = makeCanvas();
    host.appendChild(canvas);

    const isMobile =
      window.matchMedia("(max-width: 767px)").matches ||
      window.matchMedia("(pointer: coarse)").matches;
    const lowPower =
      isMobile ||
      (navigator.hardwareConcurrency || 8) <= 4 ||
      (nav.deviceMemory ?? 8) <= 4;
    const targetFps = lowPower ? 30 : 60;
    const dprCap = isMobile ? 1 : 1.5;
    const detail = isMobile ? 0.65 : 1.0;
    const segments = isMobile ? 64 : 96;
    const activeRibbons = isMobile ? RIBBONS.slice(0, 2) : RIBBONS;

    const current: Preset = { ...PRESETS.hero! };
    let target: Preset = PRESETS.hero!;
    let scrollOffset = 0;
    let scrollTarget = 0;

    const pickPreset = () => {
      const midY = window.innerHeight * 0.5;
      const nodes = document.querySelectorAll<HTMLElement>("[data-trails]");
      for (const el of Array.from(nodes)) {
        const r = el.getBoundingClientRect();
        if (r.top <= midY && r.bottom > midY) {
          const preset = PRESETS[el.dataset.trails ?? ""];
          if (preset) target = preset;
          break;
        }
      }
      scrollTarget = window.scrollY / Math.max(1, window.innerHeight);
    };

    let scrollRaf = 0;
    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        pickPreset();
      });
    };
    pickPreset();
    window.addEventListener("scroll", onScroll, { passive: true });

    let timeAcc = 0;
    let lastTick = performance.now();
    const advanceShared = () => {
      const now = performance.now();
      const dt = Math.min((now - lastTick) / 1000, 0.1);
      lastTick = now;
      const k = 1 - Math.exp(-dt * 2.8);
      current.intensity += (target.intensity - current.intensity) * k;
      current.spread += (target.spread - current.spread) * k;
      current.yShift += (target.yShift - current.yShift) * k;
      scrollOffset += (scrollTarget - scrollOffset) * (1 - Math.exp(-dt * 3.5));
      timeAcc += dt;
      return { current, scrollOffset, time: timeAcc };
    };

    const launch2D = () => {
      canvas.remove();
      const canvas2d = makeCanvas();
      host.appendChild(canvas2d);
      const stop2d = startCanvas2DFallback(canvas2d, isMobile, advanceShared);
      return () => {
        stop2d();
        canvas2d.remove();
        if (scrollRaf) cancelAnimationFrame(scrollRaf);
        window.removeEventListener("scroll", onScroll);
      };
    };

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: true,
      depth: false,
      stencil: false,
    });
    if (!gl) return launch2D();

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const buildProgram = () => {
      const vs = compile(gl.VERTEX_SHADER, VERT);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG);
      if (!vs || !fs) return null;
      const prog = gl.createProgram();
      if (!prog) return null;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

      const buf = gl.createBuffer();
      if (!buf) return null;

      return {
        prog,
        buf,
        aPos: gl.getAttribLocation(prog, "a_pos"),
        aUv: gl.getAttribLocation(prog, "a_uv"),
        aPinch: gl.getAttribLocation(prog, "a_pinch"),
        uTime: gl.getUniformLocation(prog, "u_time"),
        uIntensity: gl.getUniformLocation(prog, "u_intensity"),
        uSeed: gl.getUniformLocation(prog, "u_seed"),
        uDetail: gl.getUniformLocation(prog, "u_detail"),
      };
    };

    let state = buildProgram();
    if (!state) return launch2D();

    const vertexCount = (segments + 1) * 2;
    const verts = new Float32Array(vertexCount * 5);
    const stride = 5 * 4;

    let cssW = 0;
    let cssH = 0;
    const resize = (force = false) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (!force && cssW && Math.abs(w - cssW) < 2 && Math.abs(h - cssH) < 150) {
        return;
      }
      cssW = w;
      cssH = h;
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      const scale = isMobile ? 0.75 : 1.0;
      canvas.width = Math.max(2, Math.round(w * dpr * scale));
      canvas.height = Math.max(2, Math.round(h * dpr * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize(true);

    let raf = 0;
    let lastDraw = 0;
    let shown = false;
    let tabVisible = !document.hidden;
    let reduced = false;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const st = state;
      if (!st) return;

      const minGap = 1000 / targetFps - 3;
      if (shown && now - lastDraw < minGap) return;
      const frameMs = shown ? Math.min(now - lastDraw, 100) : 16;
      lastDraw = now;

      const dt = frameMs / 1000;
      const k = 1 - Math.exp(-dt * 2.8);
      current.intensity += (target.intensity - current.intensity) * k;
      current.spread += (target.spread - current.spread) * k;
      current.yShift += (target.yShift - current.yShift) * k;
      scrollOffset += (scrollTarget - scrollOffset) * (1 - Math.exp(-dt * 3.5));
      timeAcc += dt;

      // Clear to near-black #050805 and enable additive luminous silk blending
      gl.clearColor(0.0196, 0.0314, 0.0196, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);

      gl.useProgram(st.prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, st.buf);
      gl.enableVertexAttribArray(st.aPos);
      gl.vertexAttribPointer(st.aPos, 2, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(st.aUv);
      gl.vertexAttribPointer(st.aUv, 2, gl.FLOAT, false, stride, 2 * 4);
      gl.enableVertexAttribArray(st.aPinch);
      gl.vertexAttribPointer(st.aPinch, 1, gl.FLOAT, false, stride, 4 * 4);

      gl.uniform1f(st.uTime, timeAcc);
      gl.uniform1f(st.uDetail, detail);

      const aspect = canvas.width / Math.max(1, canvas.height);

      for (let r = 0; r < activeRibbons.length; r++) {
        const spec = activeRibbons[r]!;
        buildRibbonGeometry(
          spec,
          segments,
          timeAcc,
          scrollOffset,
          current.yShift,
          aspect,
          verts
        );
        gl.bufferData(gl.ARRAY_BUFFER, verts, gl.DYNAMIC_DRAW);
        gl.uniform1f(st.uSeed, spec.seed);
        gl.uniform1f(st.uIntensity, current.intensity * (1 - r * 0.14));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, vertexCount);
      }

      if (!shown) {
        shown = true;
        canvas.style.opacity = "1";
      }
    };

    const start = () => {
      if (raf || !state) return;
      lastDraw = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
    const sync = () => {
      if (tabVisible && !reduced && state) start();
      else stop();
    };

    const onVisibility = () => {
      tabVisible = !document.hidden;
      sync();
    };
    const onResize = () => {
      resize();
      pickPreset();
    };
    const onReduceChange = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      if (reduced) canvas.style.opacity = "0";
      sync();
    };
    const onLost = (e: Event) => {
      e.preventDefault();
      stop();
      state = null;
      shown = false;
      canvas.style.opacity = "0";
    };
    const onRestored = () => {
      state = buildProgram();
      if (state) {
        resize(true);
        sync();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", onResize);
    reduceQuery.addEventListener("change", onReduceChange);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    sync();

    return () => {
      stop();
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      reduceQuery.removeEventListener("change", onReduceChange);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      if (state) {
        gl.deleteBuffer(state.buf);
        gl.deleteProgram(state.prog);
      }
      canvas.remove();
    };
  }, []);

  return <div ref={hostRef} className="absolute inset-0 h-full w-full" />;
}
