"use client";

import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 p;
void main() {
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;

uniform vec2 u_res;
uniform float u_time;
uniform float u_intensity;
uniform float u_angle;
uniform float u_shift;
uniform float u_wash;
uniform float u_detail;
uniform float u_count;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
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

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = p * 2.02 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

// Sinuous traveling wave / snake-like silk ribbon with fine luminous fibers.
vec3 ribbon(vec2 p, float k, float t) {
  float seed = k * 5.73;
  float speed = 0.62 + 0.16 * k;

  // Domain-warped slithering spine that continuously travels along p.x
  float xTravel = p.x * (0.95 + 0.18 * k) - t * speed + seed;
  float wave1 = 0.34 * sin(xTravel);
  float wave2 = 0.16 * sin(xTravel * 1.95 + t * 0.42 + seed * 1.3);
  float curl  = 0.28 * (fbm(vec2(p.x * 0.55 - t * 0.22 + seed, t * 0.16 + k * 1.4)) - 0.5);

  float cy = (k - 1.5) * 0.34 + wave1 + wave2 + curl;

  // Ribbon width breathes and pinches like folded silk as the wave moves
  float w = 0.042 + 0.072 * (0.5 + 0.5 * sin(p.x * 0.9 - t * 0.52 + seed * 1.8));
  float d = (p.y - cy) / w;
  float ad = abs(d);

  float core = exp(-d * d * 0.85);
  float halo = exp(-ad * 0.24) * 0.11;

  // Fine silky fiber streaks undulating along the moving ribbon
  float fib = 0.0;
  if (u_detail > 0.01) {
    float strandPhase = d * 16.0 + 1.8 * sin(p.x * 1.4 - t * 0.85 + seed);
    float f1 = pow(0.5 + 0.5 * sin(strandPhase), 3.0);
    float f2 = noise(vec2(p.x * 2.2 - t * 0.9 + seed, d * 28.0));
    fib = (f1 * 0.72 + smoothstep(0.42, 0.92, f2) * 0.68) * u_detail;
  }

  float body = core * (0.46 + 1.15 * fib) + halo;

  vec3 lime  = vec3(0.776, 1.000, 0.239);
  vec3 soft  = vec3(0.851, 1.000, 0.420);
  vec3 green = vec3(0.184, 0.420, 0.070);
  vec3 teal  = vec3(0.165, 0.560, 0.612);

  float s = clamp(d * 0.30 + 0.5, 0.0, 1.0);
  vec3 c = mix(teal, green, smoothstep(0.0, 0.34, s));
  c = mix(c, lime, smoothstep(0.28, 0.62, s));
  c = mix(c, soft, smoothstep(0.64, 0.95, s) * 0.65);

  // Traveling luminous pulses sliding continuously down the ribbon
  float pulse = 0.52 + 0.72 * (0.5 + 0.5 * sin(p.x * 1.15 - t * 1.05 + seed * 2.1));

  return c * body * pulse;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / max(u_res.y, 1.0);

  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 1.85;
  float ca = cos(u_angle);
  float sa = sin(u_angle);
  p = mat2(ca, -sa, sa, ca) * p;
  p.y += u_shift;

  float t = u_time;
  vec3 col = vec3(0.0);

  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float active = step(fi + 0.5, u_count);
    col += ribbon(p + vec2(fi * 0.42, 0.0), fi, t) * (1.0 - 0.12 * fi) * active;
  }
  col *= u_intensity;

  // Tiny drifting light particles riding along the ribbons
  if (u_detail > 0.5) {
    vec2 g = p * vec2(13.0, 9.0) - vec2(t * 0.55, sin(t * 0.3) * 0.25);
    vec2 gi = floor(g);
    vec2 gf = fract(g) - 0.5;
    float h = hash(gi);
    vec2 off = (vec2(hash(gi + 7.1), hash(gi + 3.3)) - 0.5) * 0.55;
    float dd = length(gf - off);
    float tw = 0.45 + 0.55 * sin(t * 2.4 + h * 40.0);
    float spark = (1.0 - smoothstep(0.0, 0.075, dd)) * step(0.80, h) * tw;
    float lum = dot(col, vec3(0.33));
    col += vec3(0.86, 1.0, 0.52) * spark * smoothstep(0.06, 0.42, lum) * 1.35 * u_intensity;
  }

  // Lime ambient wash rising from bottom on the contact section
  float washAmt = u_wash * smoothstep(0.0, 1.0, 1.0 - uv.y);
  col += vec3(0.776, 1.0, 0.239) * 0.16 * washAmt * (0.6 + 0.4 * fbm(p * 1.1 - t * 0.18));

  // Soft filmic tone-map + dark vignette so foreground content stays legible
  col = 1.0 - exp(-col * 1.2);
  float vig = 1.0 - smoothstep(0.32, 1.28, length((uv - 0.5) * vec2(aspect * 0.78, 1.0)));
  col *= 0.32 + 0.68 * vig;

  vec3 base = vec3(0.0196, 0.0314, 0.0196);
  vec3 outc = base + col;
  outc += (hash(gl_FragCoord.xy + fract(t) * 37.0) - 0.5) / 255.0;
  gl_FragColor = vec4(outc, 1.0);
}
`;

interface Preset {
  intensity: number;
  angle: number;
  shift: number;
  wash: number;
}

// Sections declare data-trails="<name>"; the shader eases toward that preset.
const PRESETS: Record<string, Preset> = {
  hero: { intensity: 0.92, angle: -0.34, shift: 0.0, wash: 0 },
  work: { intensity: 0.46, angle: -0.14, shift: 0.14, wash: 0 },
  calm: { intensity: 0.34, angle: 0.22, shift: -0.08, wash: 0 },
  contact: { intensity: 1.28, angle: -0.5, shift: 0.04, wash: 1 },
};

type UniformName =
  | "u_res"
  | "u_time"
  | "u_intensity"
  | "u_angle"
  | "u_shift"
  | "u_wash"
  | "u_detail"
  | "u_count";

const UNIFORMS: UniformName[] = [
  "u_res",
  "u_time",
  "u_intensity",
  "u_angle",
  "u_shift",
  "u_wash",
  "u_detail",
  "u_count",
];

interface GlState {
  program: WebGLProgram;
  buffer: WebGLBuffer;
  posLoc: number;
  loc: Record<UniformName, WebGLUniformLocation | null>;
}

/**
 * Software 2D Canvas snake-wave ribbon fallback if WebGL is unavailable or
 * blocklisted on the user's GPU. Keeps continuous sinuous motion alive.
 */
function startCanvas2DFallback(
  canvas: HTMLCanvasElement,
  isMobile: boolean,
  getPreset: () => { current: Preset; scrollOffset: number; dt: number; time: number }
): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.25);
    const scale = isMobile ? 0.6 : 0.85;
    canvas.width = Math.max(2, Math.round(window.innerWidth * dpr * scale));
    canvas.height = Math.max(2, Math.round(window.innerHeight * dpr * scale));
  };
  resize();

  let raf = 0;
  let tabVisible = !document.hidden;
  let shown = false;

  const ribbonConfigs = [
    { baseY: 0.34, amp1: 0.16, amp2: 0.07, freq: 2.8, speed: 0.78, phase: 0.2, strands: isMobile ? 6 : 11 },
    { baseY: 0.58, amp1: 0.18, amp2: 0.08, freq: 2.3, speed: 0.62, phase: 2.4, strands: isMobile ? 5 : 9 },
    { baseY: 0.74, amp1: 0.13, amp2: 0.06, freq: 3.1, speed: 0.92, phase: 4.5, strands: isMobile ? 4 : 7 },
  ];

  const draw = () => {
    if (!tabVisible) {
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(draw);

    const { current, scrollOffset, time } = getPreset();
    const w = canvas.width;
    const h = canvas.height;

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#050805";
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    const grad = ctx.createLinearGradient(0, 0, w, h * 0.7);
    grad.addColorStop(0, "rgba(42, 143, 156, 0.9)");
    grad.addColorStop(0.32, "rgba(47, 107, 18, 0.95)");
    grad.addColorStop(0.65, "rgba(198, 255, 61, 1)");
    grad.addColorStop(1, "rgba(217, 255, 107, 0.9)");

    const steps = isMobile ? 36 : 56;
    const intensity = current.intensity;

    for (const rc of ribbonConfigs) {
      for (let s = 0; s < rc.strands; s++) {
        const norm = rc.strands > 1 ? s / (rc.strands - 1) - 0.5 : 0;
        const isCenter = Math.abs(norm) < 0.16;

        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = (u - 0.05) * w * 1.1;
          const travel = u * rc.freq * Math.PI - time * rc.speed + rc.phase;
          const pinch = 0.55 + 0.45 * Math.sin(u * 4.0 - time * 0.55 + rc.phase);
          const spread = norm * h * 0.11 * pinch;
          const ripple = Math.sin(travel * 1.8 + norm * 5.0) * h * 0.012;
          const y =
            (rc.baseY + scrollOffset * 0.15) * h +
            Math.sin(travel) * h * rc.amp1 +
            Math.sin(travel * 1.85 + time * 0.45) * h * rc.amp2 +
            spread +
            ripple;

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = grad;
        if (isCenter) {
          ctx.lineWidth = Math.max(1.5, h * 0.014);
          ctx.globalAlpha = Math.min(0.18, 0.14 * intensity);
          ctx.stroke();

          ctx.lineWidth = Math.max(1.2, h * 0.003);
          ctx.globalAlpha = Math.min(0.62, 0.48 * intensity);
          ctx.stroke();
        } else {
          ctx.lineWidth = Math.max(0.8, h * 0.0014);
          ctx.globalAlpha = Math.min(0.35, 0.24 * intensity * (1 - Math.abs(norm)));
          ctx.stroke();
        }
      }
    }

    ctx.restore();

    // Soft dark vignette for contrast
    const vig = ctx.createRadialGradient(
      w * 0.5,
      h * 0.46,
      h * 0.18,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.72
    );
    vig.addColorStop(0, "rgba(5, 8, 5, 0)");
    vig.addColorStop(1, "rgba(5, 8, 5, 0.78)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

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
    const ribbonCount = isMobile ? 3 : 4;
    const detail = isMobile ? 0.55 : 1.0;
    let scale = isMobile ? 0.55 : 0.78;

    // Shared scroll choreography state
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
      scrollTarget =
        (window.scrollY / Math.max(1, window.innerHeight)) * 0.2;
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
      const k = 1 - Math.exp(-dt * 2.6);
      current.intensity += (target.intensity - current.intensity) * k;
      current.angle += (target.angle - current.angle) * k;
      current.shift += (target.shift - current.shift) * k;
      current.wash += (target.wash - current.wash) * k;
      scrollOffset += (scrollTarget - scrollOffset) * (1 - Math.exp(-dt * 3.5));
      timeAcc += dt;
      return { current, scrollOffset, dt, time: timeAcc };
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
      antialias: false,
      depth: false,
      stencil: false,
    });

    if (!gl) {
      return launch2D();
    }

    const build = (): GlState | null => {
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
      const vs = compile(gl.VERTEX_SHADER, VERT);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG);
      if (!vs || !fs) return null;

      const program = gl.createProgram();
      if (!program) return null;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

      const buffer = gl.createBuffer();
      if (!buffer) return null;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW
      );

      const loc = {} as Record<UniformName, WebGLUniformLocation | null>;
      for (const name of UNIFORMS) loc[name] = gl.getUniformLocation(program, name);

      return { program, buffer, posLoc: gl.getAttribLocation(program, "p"), loc };
    };

    let state: GlState | null = build();
    if (!state) {
      return launch2D();
    }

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
      const pw = Math.max(2, Math.round(w * dpr * scale));
      const ph = Math.max(2, Math.round(h * dpr * scale));
      canvas.width = pw;
      canvas.height = ph;
      gl.viewport(0, 0, pw, ph);
    };
    resize(true);

    let raf = 0;
    let lastDraw = 0;
    let sampleMs = 0;
    let samples = 0;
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

      sampleMs += frameMs;
      samples += 1;
      if (samples >= 45) {
        const avg = sampleMs / samples;
        sampleMs = 0;
        samples = 0;
        if (avg > (1000 / targetFps) * 1.5 && scale > 0.45) {
          scale = Math.max(0.45, scale * 0.82);
          resize(true);
        }
      }

      const dt = frameMs / 1000;
      const k = 1 - Math.exp(-dt * 2.6);
      current.intensity += (target.intensity - current.intensity) * k;
      current.angle += (target.angle - current.angle) * k;
      current.shift += (target.shift - current.shift) * k;
      current.wash += (target.wash - current.wash) * k;
      scrollOffset += (scrollTarget - scrollOffset) * (1 - Math.exp(-dt * 3.5));
      timeAcc += dt;

      gl.useProgram(st.program);
      gl.bindBuffer(gl.ARRAY_BUFFER, st.buffer);
      gl.enableVertexAttribArray(st.posLoc);
      gl.vertexAttribPointer(st.posLoc, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(st.loc.u_res, canvas.width, canvas.height);
      gl.uniform1f(st.loc.u_time, timeAcc);
      gl.uniform1f(st.loc.u_intensity, current.intensity);
      gl.uniform1f(st.loc.u_angle, current.angle);
      gl.uniform1f(st.loc.u_shift, current.shift + scrollOffset);
      gl.uniform1f(st.loc.u_wash, current.wash);
      gl.uniform1f(st.loc.u_detail, detail);
      gl.uniform1f(st.loc.u_count, ribbonCount);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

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
      state = build();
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
        gl.deleteBuffer(state.buffer);
        gl.deleteProgram(state.program);
      }
      canvas.remove();
    };
  }, []);

  return <div ref={hostRef} className="absolute inset-0 h-full w-full" />;
}
