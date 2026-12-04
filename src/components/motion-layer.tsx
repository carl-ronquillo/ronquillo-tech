"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const VERTEX_SRC = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

const FRAGMENT_SRC = `
precision highp float;
uniform float uTime;
uniform vec2  uResolution;
uniform vec2  uMouse;
uniform float uScroll;

void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / uResolution.y;
    float aspect = uResolution.x / uResolution.y;

    float time = uTime * 0.08;          // extremely slow, calm breathing speed
    float scroll = uScroll;             // 0..1: drives SHAPE only, never color

    // --- 1. Constant wave parameters (stable on scroll) ---
    float angle1 = 0.6;
    float angle2 = -0.7;
    float angle3 = 1.2;

    float freq1 = 2.4;
    float freq2 = 3.2;
    float freq3 = 4.0;

    // --- 2. Coordinate distortion: smooth rounded arcs, scroll-driven deformation ---
    vec2 warpedUv = uv;
    float scrollDeform = scroll * 5.0;  // 5 radians of sweeping deformation

    warpedUv.x += sin(uv.y * 2.5 + time * 0.2 + scrollDeform) * 0.35;
    warpedUv.y += cos(uv.x * 2.5 - time * 0.15 - scrollDeform * 0.8) * 0.35;

    // secondary curve: topographical intersections
    warpedUv.x += sin(uv.y * 1.2 - time * 0.1 - scrollDeform * 1.5) * 0.25;
    warpedUv.y += cos(uv.x * 1.2 + time * 0.18 + scrollDeform * 1.2) * 0.25;

    // tiny scroll parallax + mouse shift
    vec2 scrollDrift = vec2(scroll * 0.04, -scroll * 0.02);
    vec2 mouseShift  = vec2(uMouse.x * aspect * 0.05, uMouse.y * 0.05);
    warpedUv += scrollDrift + mouseShift;

    // --- 3. Layered wave computations ---
    vec2 dir1 = vec2(cos(angle1), sin(angle1));
    vec2 dir2 = vec2(cos(angle2), sin(angle2));
    vec2 dir3 = vec2(cos(angle3), sin(angle3));

    float w1 = sin(dot(warpedUv, dir1) * freq1 + time * 1.0);
    float w2 = cos(dot(warpedUv, dir2) * freq2 - time * 1.4 + w1 * 0.4);
    float w3 = sin(dot(warpedUv, dir3) * freq3 + time * 1.8 + w2 * 0.5);

    // seamless wave scalar field in [-1, 1]
    float waveField = w1 * 0.50 + w2 * 0.35 + w3 * 0.15;

    // --- 4. Crisp metallic lustre ---
    float wideSheen     = pow(max(0.0, 1.0 - abs(waveField - 0.1)), 2.5);
    float crispSpecular = pow(max(0.0, 1.0 - abs(waveField - 0.15)), 8.0);
    float crest = wideSheen * 0.5 + crispSpecular * 0.9;

    // --- 5. FIXED neon-green palette (no scroll-based color mixing) ---
    vec3 colShadow = vec3(0.0004, 0.0010, 0.0004);   // near-black green
    vec3 colWave2  = vec3(0.010, 0.045, 0.008);      // deep green body
    vec3 colWave1  = vec3(0.030, 0.100, 0.015);      // rich green fold
    vec3 colCrest  = vec3(0.30, 0.90, 0.10);         // neon green sheen

    // --- 6. Final composition ---
    vec3 color = colShadow;
    color = mix(color, colWave2, smoothstep(-0.6, 0.2, waveField));
    color = mix(color, colWave1, smoothstep(0.0, 0.8, waveField));
    color += colCrest * crest * 1.4;

    // gentle vignette
    float vignette = 1.0 - dot(uv, uv) * 0.12;
    color *= vignette;

    gl_FragColor = vec4(color, 1.0);
}
`;

function SplitTitle({ lines }: { lines: string[] }) {
  let delayCounter = 0;

  return (
    <h2 className="slide-title">
      {lines.map((line, lineIdx) => (
        <span key={lineIdx}>
          {Array.from(line).map((ch, charIdx) => {
            if (ch === " ") {
              return " ";
            }
            const delay = delayCounter * 0.035;
            delayCounter += 1;
            return (
              <span
                key={`${lineIdx}-${charIdx}`}
                className="char"
                style={{ transitionDelay: `${delay}s` }}
              >
                {ch}
              </span>
            );
          })}
          {lineIdx < lines.length - 1 ? <br /> : null}
        </span>
      ))}
    </h2>
  );
}

export function MotionLayer({ slideImageUrl }: { slideImageUrl: string | null }) {
  const pathname = usePathname();
  const showSlides = pathname === "/";

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cursorInnerRef = useRef<HTMLDivElement>(null);
  const cursorOuterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    const shaderUniforms: {
      time: WebGLUniformLocation | null;
      resolution: WebGLUniformLocation | null;
      mouse: WebGLUniformLocation | null;
      scroll: WebGLUniformLocation | null;
    } = { time: null, resolution: null, mouse: null, scroll: null };

    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;

    if (gl) {
      const compile = (type: number, src: string) => {
        const s = gl.createShader(type);
        if (!s) return null;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          console.error(gl.getShaderInfoLog(s));
          gl.deleteShader(s);
          return null;
        }
        return s;
      };

      const vs = compile(gl.VERTEX_SHADER, VERTEX_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SRC);
      program = gl.createProgram();

      if (program && vs && fs) {
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        gl.useProgram(program);

        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 3, -1, -1, 3]),
          gl.STATIC_DRAW
        );
        const posLoc = gl.getAttribLocation(program, "position");
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

        shaderUniforms.time = gl.getUniformLocation(program, "uTime");
        shaderUniforms.resolution = gl.getUniformLocation(program, "uResolution");
        shaderUniforms.mouse = gl.getUniformLocation(program, "uMouse");
        shaderUniforms.scroll = gl.getUniformLocation(program, "uScroll");
      }
    }

    const onWindowResize = () => {
      if (!gl || !program) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(shaderUniforms.resolution, canvas.width, canvas.height);
    };

    onWindowResize();
    window.addEventListener("resize", onWindowResize);

    // State
    let currentScroll = 0;
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;
    let cursorX = window.innerWidth / 2;
    let cursorY = window.innerHeight / 2;
    let outerCursorX = window.innerWidth / 2;
    let outerCursorY = window.innerHeight / 2;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const startTime = performance.now();

    const onMouseMove = (event: MouseEvent) => {
      cursorX = event.clientX;
      cursorY = event.clientY;
      const inner = cursorInnerRef.current;
      if (inner) {
        inner.style.left = `${cursorX}px`;
        inner.style.top = `${cursorY}px`;
      }
      targetMouseX = (event.clientX / window.innerWidth) * 2 - 1;
      targetMouseY = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("mousemove", onMouseMove);

    // Nav click -> smooth scroll-to (wires any .nav-link added by user)
    const targetScrolls = [0.0, 0.34, 0.62, 0.94];
    const navLinks = Array.from(
      document.querySelectorAll<HTMLAnchorElement>(".header-nav .nav-link")
    );
    const navHandlers: Array<{ el: HTMLAnchorElement; fn: (e: MouseEvent) => void }> = [];
    navLinks.forEach((link, index) => {
      const fn = (e: MouseEvent) => {
        const href = link.getAttribute("href");
        if (!href || href === "#") {
          e.preventDefault();
          const maxScroll =
            document.documentElement.scrollHeight - window.innerHeight;
          const frac = targetScrolls[index] ?? 0;
          window.scrollTo({ top: maxScroll * frac, behavior: "smooth" });
        }
      };
      link.addEventListener("click", fn);
      navHandlers.push({ el: link, fn });
    });

    const updateGridDots = (scroll: number) => {
      const dots = document.querySelectorAll<HTMLElement>(".grid-dot");
      dots.forEach((dot, i) => {
        const startY = ((i * 17) % 80) + 10;
        let speed = 90 + ((i * 55) % 180);
        if (i % 2 === 0) speed = -speed;
        let y = startY + scroll * speed;
        y = ((y % 100) + 100) % 100;
        dot.style.top = `${y}%`;
      });
    };

    const isActive = (val: number, start: number, end: number) =>
      val >= start && val <= end;

    const updateSlides = (scroll: number) => {
      for (let i = 1; i <= 4; i++) {
        const fill = document.getElementById(`dash-fill-${i}`);
        if (fill) {
          const start = (i - 1) * 0.25;
          const end = i * 0.25;
          let progress = (scroll - start) / (end - start);
          progress = Math.max(0, Math.min(1, progress));
          fill.style.height = `${progress * 100}%`;
        }
      }

      const slide1 = document.getElementById("slide-1");
      const slide2 = document.getElementById("slide-2");
      const slide3 = document.getElementById("slide-3");
      const slide4 = document.getElementById("slide-4");

      if (slide1) slide1.classList.toggle("active", isActive(scroll, -0.1, 0.12));
      if (slide2) {
        const active2 = isActive(scroll, 0.28, 0.4);
        slide2.classList.toggle("active", active2);
        const slide2Img = document.getElementById("slide-2-img");
        if (slide2Img) slide2Img.classList.toggle("active", active2);
      }
      if (slide3) slide3.classList.toggle("active", isActive(scroll, 0.56, 0.68));
      if (slide4) slide4.classList.toggle("active", isActive(scroll, 0.84, 1.05));
    };

    let rafId = 0;
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const scrollTop =
        window.scrollY !== undefined
          ? window.scrollY
          : document.documentElement.scrollTop;
      const targetScroll = maxScroll > 0 ? scrollTop / maxScroll : 0;

      // Smooth physical lerp (inertia)
      currentScroll += (targetScroll - currentScroll) * 0.025;

      // Smooth mouse lerp
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      // Outer cursor ring lerps toward inner
      outerCursorX += (cursorX - outerCursorX) * 0.2;
      outerCursorY += (cursorY - outerCursorY) * 0.2;
      const outer = cursorOuterRef.current;
      if (outer) {
        outer.style.left = `${outerCursorX}px`;
        outer.style.top = `${outerCursorY}px`;
      }

      // Background shader uniforms
      if (gl && program) {
        const t = reducedMotion ? 0 : (now - startTime) / 1000;
        gl.uniform1f(shaderUniforms.time, t);
        gl.uniform2f(shaderUniforms.mouse, mouseX, -mouseY);
        gl.uniform1f(shaderUniforms.scroll, currentScroll);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      updateSlides(currentScroll);
      updateGridDots(currentScroll);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onWindowResize);
      window.removeEventListener("mousemove", onMouseMove);
      for (const { el, fn } of navHandlers) {
        el.removeEventListener("click", fn);
      }
      if (gl) {
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
      }
    };
  }, [showSlides]);

  return (
    <>
      <div ref={cursorInnerRef} className="cursor-inner" aria-hidden="true" />
      <div ref={cursorOuterRef} className="cursor-outer" aria-hidden="true" />

      <div className="cinematic-container">
        {/* HEADER SHELL (empty styled shell with three zones for you to fill in) */}
        <div className="main-header">
          <div className="brand">{/* PLACEHOLDER: my name / logo */}</div>

          <nav className="header-nav" aria-label="Primary navigation">
            {/* PLACEHOLDER: nav links. Pattern to repeat, with a dot between each link:
            <a href="#" className="nav-link">Link</a>
            <span className="nav-dot"></span>
            <a href="#" className="nav-link">Link</a>
            */}
          </nav>

          <div className="header-actions">
            {/* PLACEHOLDER: one pill button. Pattern:
            <a href="#" className="contact-btn">Label <span className="btn-circle"></span></a>
            */}
          </div>
        </div>

        {/* SLIDES (rendered on the home route, activated at scroll milestones) */}
        {showSlides && (
          <>
            <div className="slide" id="slide-1">
              <SplitTitle lines={["Title One", "Second Line"]} />
              <div className="desc-row">
                <p className="slide-desc col-1">
                  {/* PLACEHOLDER description, column 1 */}
                </p>
                <p className="slide-desc col-2">
                  {/* PLACEHOLDER description, column 2 */}
                </p>
              </div>
            </div>

            <div className="slide" id="slide-2">
              <SplitTitle lines={["Title Two", "Second Line"]} />
              <p className="slide-desc">{/* PLACEHOLDER description */}</p>
            </div>

            <div className="slide" id="slide-3">
              <SplitTitle lines={["Title Three"]} />
              <p className="slide-desc">{/* PLACEHOLDER description */}</p>
            </div>

            <div className="slide" id="slide-4">
              <SplitTitle lines={["Title Four", "Second Line"]} />
              <p className="slide-desc">{/* PLACEHOLDER description */}</p>
            </div>
          </>
        )}
      </div>

      {/* IMAGE MASK (sibling placed right after .cinematic-container) */}
      {showSlides && (
        <div className="slide-image-mask" id="slide-2-img">
          {slideImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={slideImageUrl} alt="" />
          ) : null}
          {/* PLACEHOLDER: one of my own images */}
        </div>
      )}

      {/* GRID OVERLAY (horizontal divider + 5 vertical lines + drifting dots + 4-dash progress) */}
      <div className="grid-horizontal-line" aria-hidden="true" />
      <div className="grid-lines" aria-hidden="true">
        <div className="grid-line">
          <div className="grid-dot top" />
          <div className="grid-dot bottom" />
        </div>
        <div className="grid-line">
          <div className="grid-dot top" />
          <div className="grid-dot bottom" />
        </div>
        <div className="grid-line">
          <div className="grid-dot top" />
          <div className="grid-dot bottom" />
        </div>
        <div className="grid-line">
          <div className="grid-dot top" />
          <div className="grid-dot bottom" />
        </div>
        <div className="grid-line story-progress-container">
          <div className="grid-dot top" />
          <div className="grid-dot bottom" />
          <div className="story-dashes">
            <div className="story-dash">
              <div className="story-dash-fill" id="dash-fill-1" />
            </div>
            <div className="story-dash">
              <div className="story-dash-fill" id="dash-fill-2" />
            </div>
            <div className="story-dash">
              <div className="story-dash-fill" id="dash-fill-3" />
            </div>
            <div className="story-dash">
              <div className="story-dash-fill" id="dash-fill-4" />
            </div>
          </div>
        </div>
      </div>

      {/* LIQUID-WAVE BACKGROUND CANVAS */}
      <canvas ref={canvasRef} id="bg-waves" aria-hidden="true" />
    </>
  );
}
