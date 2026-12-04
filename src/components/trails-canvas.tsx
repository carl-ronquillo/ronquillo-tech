"use client";

import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 p;
void main() {
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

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
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

// One silky ribbon: domain-warped centerline, pinching width, fibrous strands.
vec3 ribbon(vec2 p, float k, float t) {
  float seed = k * 7.31;
  float freq = 0.9 + 0.22 * k;

  float cy = (k - 1.5) * 0.30
           + 0.28 * sin(p.x * freq + t * (0.09 + 0.02 * k) + seed)
           + 0.12 * sin(p.x * freq * 2.3 - t * 0.07 + seed * 1.7)
           + 0.30 * (fbm(vec2(p.x * 0.55 + seed, t * 0.035 + k)) - 0.5);

  // width swells and pinches along the length, like folded silk
  float w = 0.035 + 0.075 * (0.5 + 0.5 * sin(p.x * 0.8 + seed * 2.0 + t * 0.08));
  float d = (p.y - cy) / w;
  float ad = abs(d);

  float core = exp(-d * d * 0.9);
  float halo = exp(-ad * 0.22) * 0.10;

  // fine fiber-like streaks stretched along the ribbon
  float fib = 0.0;
  if (u_detail > 0.01) {
    float n1 = noise(vec2(p.x * 1.6 + seed, d * 18.0 + t * 0.05));
    float n2 = noise(vec2(p.x * 3.1 - seed, d * 46.0));
    fib = (smoothstep(0.38, 0.9, n1) * 0.75 + smoothstep(0.55, 0.95, n2) * 0.55) * u_detail;
  }

  float body = core * (0.50 + 1.05 * fib) + halo;

  vec3 lime  = vec3(0.776, 1.000, 0.239);
  vec3 soft  = vec3(0.851, 1.000, 0.420);
  vec3 green = vec3(0.184, 0.420, 0.070);
  vec3 teal  = vec3(0.165, 0.560, 0.612);

  float s = clamp(d * 0.28 + 0.5, 0.0, 1.0);
  vec3 c = mix(teal, green, smoothstep(0.0, 0.35, s));
  c = mix(c, lime, smoothstep(0.30, 0.62, s));
  c = mix(c, soft, smoothstep(0.62, 0.95, s) * 0.6);

  // brighter and dimmer stretches along the ribbon
  float hot = 0.55 + 0.75 * smoothstep(0.35, 0.95, noise(vec2(p.x * 0.7 + seed * 3.0, t * 0.05)));

  return c * body * hot;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;

  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 1.9;
  float ca = cos(u_angle);
  float sa = sin(u_angle);
  p = mat2(ca, -sa, sa, ca) * p;
  p.y += u_shift;

  float t = u_time;
  vec3 col = vec3(0.0);

  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    if (fi >= u_count) break;
    col += ribbon(p + vec2(fi * 0.37, 0.0), fi, t) * (1.0 - 0.1 * fi);
  }
  col *= u_intensity;

  // tiny particles drifting along the ribbons
  if (u_detail > 0.5) {
    vec2 g = p * vec2(14.0, 10.0) + vec2(t * 0.25, 0.0);
    vec2 gi = floor(g);
    vec2 gf = fract(g) - 0.5;
    float h = hash(gi);
    vec2 off = (vec2(hash(gi + 7.1), hash(gi + 3.3)) - 0.5) * 0.6;
    float dd = length(gf - off);
    float tw = 0.5 + 0.5 * sin(t * 1.7 + h * 40.0);
    float spark = (1.0 - smoothstep(0.0, 0.07, dd)) * step(0.82, h) * tw;
    float lum = dot(col, vec3(0.33));
    col += vec3(0.85, 1.0, 0.5) * spark * smoothstep(0.08, 0.5, lum) * 1.4 * u_intensity;
  }

  // lime wash rising from the bottom (contact section)
  float washAmt = u_wash * smoothstep(0.0, 1.0, 1.0 - uv.y);
  col += vec3(0.776, 1.0, 0.239) * 0.16 * washAmt * (0.6 + 0.4 * fbm(p * 1.2 + t * 0.04));

  // soft additive glow, then vignette toward black so text stays readable
  col = 1.0 - exp(-col * 1.25);
  float vig = 1.0 - smoothstep(0.35, 1.25, length((uv - 0.5) * vec2(aspect * 0.8, 1.0)));
  col *= 0.35 + 0.65 * vig;

  vec3 base = vec3(0.0196, 0.0314, 0.0196);
  vec3 outc = base + col;
  outc += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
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
  hero: { intensity: 1.0, angle: -0.38, shift: 0.0, wash: 0 },
  work: { intensity: 0.5, angle: -0.15, shift: 0.15, wash: 0 },
  calm: { intensity: 0.34, angle: 0.25, shift: -0.1, wash: 0 },
  contact: { intensity: 1.35, angle: -0.55, shift: 0.05, wash: 1 },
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

export function TrailsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean };
      deviceMemory?: number;
    };
    // Static CSS/SVG ribbons are used instead of WebGL in these cases.
    if (reduceQuery.matches || nav.connection?.saveData) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (!gl) return;

    const isMobile =
      window.matchMedia("(max-width: 767px)").matches ||
      window.matchMedia("(pointer: coarse)").matches;
    const lowPower =
      isMobile ||
      (navigator.hardwareConcurrency || 8) <= 4 ||
      (nav.deviceMemory ?? 8) <= 4;
    const targetFps = lowPower ? 30 : 60;
    const dprCap = isMobile ? 1 : 1.5;
    const ribbonCount = isMobile ? 3 : 5;
    const detail = isMobile ? 0.45 : 1.0;
    let scale = isMobile ? 0.5 : 0.75;

    let state: GlState | null = null;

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
      // One oversized triangle covers the whole viewport.
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW
      );

      const loc = {} as Record<UniformName, WebGLUniformLocation | null>;
      for (const name of UNIFORMS) loc[name] = gl.getUniformLocation(program, name);

      return { program, buffer, posLoc: gl.getAttribLocation(program, "p"), loc };
    };

    state = build();
    if (!state) return;

    // ---- sizing -----------------------------------------------------------
    let cssW = 0;
    let cssH = 0;
    const resize = (force = false) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Ignore small height changes (mobile browser bars) to avoid thrash.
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

    // ---- scroll choreography ---------------------------------------------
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
        (window.scrollY / Math.max(1, window.innerHeight)) * 0.22;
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

    // ---- render loop -------------------------------------------------------
    let raf = 0;
    let lastDraw = 0;
    let timeAcc = 0;
    let sampleMs = 0;
    let samples = 0;
    let shown = false;
    let tabVisible = !document.hidden;
    let onScreen = true;
    let reduced = false;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const st = state;
      if (!st) return;

      const minGap = 1000 / targetFps - 3;
      if (now - lastDraw < minGap) return;
      const frameMs = Math.min(now - lastDraw, 100);
      lastDraw = now;

      // Adaptive quality: if frames run slow, quietly lower the resolution.
      sampleMs += frameMs;
      samples += 1;
      if (samples >= 40) {
        const avg = sampleMs / samples;
        sampleMs = 0;
        samples = 0;
        if (avg > (1000 / targetFps) * 1.45 && scale > 0.45) {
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
      if (tabVisible && onScreen && !reduced && state) start();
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

    const io = new IntersectionObserver(([entry]) => {
      onScreen = Boolean(entry?.isIntersecting);
      sync();
    });
    io.observe(canvas);

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    reduceQuery.addEventListener("change", onReduceChange);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    sync();

    return () => {
      stop();
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      io.disconnect();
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
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-[1400ms]"
    />
  );
}
