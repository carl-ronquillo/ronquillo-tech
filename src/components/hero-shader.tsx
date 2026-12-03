"use client";

import { useEffect, useRef } from "react";

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 v_uv;
  uniform float u_time;
  uniform vec2 u_resolution;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = v_uv;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);

    // Crisp vertical fluted-glass reeding (architectural reeded glass)
    float flutes = u_resolution.x < 700.0 ? 48.0 : 96.0;
    float reedPhase = uv.x * flutes * 6.2831853;
    float reedWave = sin(reedPhase);
    float reedSlope = cos(reedPhase);
    float reedSpec = pow(max(0.0, reedWave * 0.5 + 0.5), 2.4);

    // Cylindrical glass refraction offset per reed
    vec2 refractedUv = uv;
    refractedUv.x += reedSlope * 0.011;

    vec2 p = vec2(refractedUv.x * aspect, refractedUv.y) * 1.35;
    float t = u_time * 0.048;

    // Domain-warped slow cloud field
    vec2 q = vec2(
      fbm(p + vec2(t * 0.55, -t * 0.2)),
      fbm(p + vec2(5.2 - t * 0.35, 1.3 + t * 0.25))
    );
    float cloud = fbm(p + 2.35 * q + vec2(t * 0.18, t * 0.1));

    // Palette tokens: navy-950, navy-800, navy-700, haze, subtle cream bloom
    vec3 navy950 = vec3(0.027, 0.055, 0.141);
    vec3 navy800 = vec3(0.071, 0.133, 0.302);
    vec3 navy700 = vec3(0.110, 0.200, 0.420);
    vec3 haze    = vec3(0.549, 0.608, 0.753);
    vec3 cream   = vec3(0.957, 0.929, 0.863);

    vec3 col = mix(navy950, navy800, smoothstep(0.15, 0.56, cloud));
    col = mix(col, navy700, smoothstep(0.38, 0.76, cloud));
    col = mix(col, haze, smoothstep(0.56, 0.92, cloud) * 0.52);
    col = mix(col, cream, smoothstep(0.76, 1.0, cloud) * 0.18);

    // Vertical fluted-glass specular highlight & shadow rib
    col += (reedSpec - 0.32) * 0.085;
    col *= 0.93 + 0.12 * (reedWave * 0.5 + 0.5);

    // Soft vignette toward corners so typography stays high-contrast
    float vig = smoothstep(1.22, 0.24, length(uv - vec2(0.46, 0.48)));
    col = mix(navy950, col, 0.65 + 0.35 * vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function HeroShader() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    const saveData = Boolean(nav.connection?.saveData);

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    if (reducedMotion || saveData) {
      canvas.style.display = "none";
      return;
    }

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });

    if (!gl) {
      canvas.style.display = "none";
      return;
    }

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      canvas.style.display = "none";
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      canvas.style.display = "none";
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      canvas.style.display = "none";
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    const timeLoc = gl.getUniformLocation(program, "u_time");
    const resLoc = gl.getUniformLocation(program, "u_resolution");

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const isMobile = window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const scale = isMobile ? 0.65 : 1.0;
      const width = Math.max(1, Math.floor(rect.width * dpr * scale));
      const height = Math.max(1, Math.floor(rect.height * dpr * scale));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
    };

    resize();

    let rafId = 0;
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let startTime = performance.now();
    let elapsedOffset = 0;

    const renderFrame = (now: number) => {
      if (!isVisible || !isTabVisible) {
        rafId = 0;
        return;
      }

      const elapsed = (now - startTime + elapsedOffset) / 1000;
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(timeLoc, elapsed);
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      rafId = requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (!rafId && isVisible && isTabVisible) {
        startTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        elapsedOffset += performance.now() - startTime;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("resize", resize);

    startLoop();

    return () => {
      stopLoop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", resize);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="hero-fluted-fallback pointer-events-none absolute inset-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="h-full w-full object-cover" />
    </div>
  );
}
