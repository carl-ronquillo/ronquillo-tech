"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";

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
    // Zoomed-out coordinate space so multiple sweeping liquid wave folds fill the viewport
    vec2 uv = ((gl_FragCoord.xy - 0.5 * uResolution.xy) / max(uResolution.y, 1.0)) * 2.15;
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    // Smooth, visibly flowing motion even while stationary (0 when reduced-motion is set)
    float time = uTime * 0.34;
    float scroll = uScroll;

    // --- 1. Constant wave parameters ---
    float angle1 = 0.58;
    float angle2 = -0.68;
    float angle3 = 1.18;

    float freq1 = 2.6;
    float freq2 = 3.5;
    float freq3 = 4.4;

    // --- 2. Liquid coordinate distortion: continuous flowing arcs + scroll deformation ---
    vec2 warpedUv = uv;
    float scrollDeform = scroll * 4.6;

    warpedUv.x += sin(uv.y * 1.9 + time * 0.72 + scrollDeform) * 0.44;
    warpedUv.y += cos(uv.x * 1.9 - time * 0.58 - scrollDeform * 0.8) * 0.44;

    // secondary topographical intersections
    warpedUv.x += sin(uv.y * 1.15 - time * 0.48 - scrollDeform * 1.35) * 0.30;
    warpedUv.y += cos(uv.x * 1.15 + time * 0.64 + scrollDeform * 1.1) * 0.30;

    // gentle scroll parallax + mouse lean
    vec2 scrollDrift = vec2(scroll * 0.08, -scroll * 0.05);
    vec2 mouseShift  = vec2(uMouse.x * aspect * 0.08, uMouse.y * 0.08);
    warpedUv += scrollDrift + mouseShift;

    // --- 3. Layered wave computations ---
    vec2 dir1 = vec2(cos(angle1), sin(angle1));
    vec2 dir2 = vec2(cos(angle2), sin(angle2));
    vec2 dir3 = vec2(cos(angle3), sin(angle3));

    float w1 = sin(dot(warpedUv, dir1) * freq1 - time * 1.15);
    float w2 = cos(dot(warpedUv, dir2) * freq2 + time * 1.45 + w1 * 0.5);
    float w3 = sin(dot(warpedUv, dir3) * freq3 - time * 1.75 + w2 * 0.55);

    float waveField = w1 * 0.50 + w2 * 0.35 + w3 * 0.15;

    // --- 4. Crisp liquid metallic sheen ---
    float wideSheen     = pow(max(0.0, 1.0 - abs(waveField - 0.08)), 2.8);
    float crispSpecular = pow(max(0.0, 1.0 - abs(waveField - 0.14)), 9.0);
    float ridgeSecondary = pow(max(0.0, 1.0 - abs(waveField + 0.52)), 6.0) * 0.45;
    float crest = wideSheen * 0.45 + crispSpecular * 0.85 + ridgeSecondary;

    // --- 5. Site-matched palette: #050805 ink + #2f6b12 forest + #c6ff3d neon lime ---
    vec3 colShadow = vec3(0.014, 0.022, 0.012);     // #040603 near-black
    vec3 colWave2  = vec3(0.042, 0.074, 0.016);     // deep olive-green body
    vec3 colWave1  = vec3(0.115, 0.188, 0.028);     // rich chartreuse fold
    vec3 colCrest  = vec3(0.776, 1.000, 0.239);     // exact #c6ff3d neon lime

    // --- 6. Final composition ---
    vec3 color = colShadow;
    color = mix(color, colWave2, smoothstep(-0.65, 0.18, waveField));
    color = mix(color, colWave1, smoothstep(-0.05, 0.78, waveField));
    color += colCrest * crest * 0.68;

    // Soft vignette toward edges so foreground text remains sharp
    vec2 screenUv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / max(uResolution.y, 1.0);
    float vignette = 1.0 - dot(screenUv, screenUv) * 0.24;
    color *= clamp(vignette, 0.45, 1.0);

    gl_FragColor = vec4(color, 1.0);
}
`;

interface MotionLayerProps {
  showExperience: boolean;
  showCertificates: boolean;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
}

export function MotionLayer({
  showExperience,
  showCertificates,
  email,
  githubUrl,
  linkedinUrl,
}: MotionLayerProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [menuOpen, setMenuOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cursorInnerRef = useRef<HTMLDivElement>(null);
  const cursorOuterRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { label: "Work", href: isHome ? "#work" : "/#work" },
    { label: "About", href: isHome ? "#about" : "/#about" },
    { label: "Stack", href: isHome ? "#stack" : "/#stack" },
    ...(showExperience
      ? [{ label: "Experience", href: isHome ? "#experience" : "/#experience" }]
      : []),
    ...(showCertificates
      ? [
          {
            label: "Certificates",
            href: isHome ? "#certificates" : "/#certificates",
          },
        ]
      : []),
    { label: "Contact", href: isHome ? "#contact" : "/#contact" },
  ];

  // Lock body scroll & close mobile drawer on Escape
  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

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
      const isMobile = window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(shaderUniforms.resolution, canvas.width, canvas.height);
    };

    onWindowResize();
    window.addEventListener("resize", onWindowResize);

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

      const outer = cursorOuterRef.current;
      if (outer) {
        const target = event.target as HTMLElement | null;
        const interactive = Boolean(target?.closest("a, button, input, textarea, select"));
        outer.dataset.hover = interactive ? "true" : "false";
      }
    };
    window.addEventListener("mousemove", onMouseMove);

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

    const updateDashes = (scroll: number) => {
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
    };

    let rafId = 0;
    let tabVisible = !document.hidden;

    const animate = (now: number) => {
      if (!tabVisible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(animate);

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const scrollTop =
        window.scrollY !== undefined
          ? window.scrollY
          : document.documentElement.scrollTop;
      const targetScroll = maxScroll > 0 ? scrollTop / maxScroll : 0;

      currentScroll += (targetScroll - currentScroll) * 0.04;
      mouseX += (targetMouseX - mouseX) * 0.06;
      mouseY += (targetMouseY - mouseY) * 0.06;

      outerCursorX += (cursorX - outerCursorX) * 0.2;
      outerCursorY += (cursorY - outerCursorY) * 0.2;
      const outer = cursorOuterRef.current;
      if (outer) {
        outer.style.left = `${outerCursorX}px`;
        outer.style.top = `${outerCursorY}px`;
      }

      if (gl && program) {
        const t = reducedMotion ? 0 : (now - startTime) / 1000;
        gl.uniform1f(shaderUniforms.time, t);
        gl.uniform2f(shaderUniforms.mouse, mouseX, -mouseY);
        gl.uniform1f(shaderUniforms.scroll, currentScroll);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      updateDashes(currentScroll);
      updateGridDots(currentScroll);
    };

    const onVisibility = () => {
      tabVisible = !document.hidden;
      if (tabVisible && !rafId) {
        rafId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onWindowResize);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("visibilitychange", onVisibility);
      if (gl) {
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
      }
    };
  }, []);

  return (
    <>
      {/* Custom Double-Ring Cursor */}
      <div ref={cursorInnerRef} className="cursor-inner" aria-hidden="true" />
      <div ref={cursorOuterRef} className="cursor-outer" aria-hidden="true" />

      {/* Fixed Header Bar (clean frosted bar aligned to 70px grid divider, zero content overlap) */}
      <header className="main-header">
        <div className="brand">
          <Link
            href={isHome ? "#top" : "/"}
            aria-label="Carl Ronquillo, home"
            className="inline-grid h-12 w-12 place-items-center rounded-full border border-fg/15 bg-black/50 transition-colors hover:border-lime/60 sm:h-[52px] sm:w-[52px]"
          >
            <Logo size={38} className="h-9 w-9 sm:h-[38px] sm:w-[38px]" />
          </Link>
        </div>

        <nav
          className="header-nav hidden gap-3 md:flex lg:gap-5 xl:gap-6"
          aria-label="Primary navigation"
        >
          {navItems.map((item, idx) => (
            <span
              key={item.label}
              className="inline-flex items-center gap-3 lg:gap-5 xl:gap-6"
            >
              {idx > 0 && <span className="nav-dot" aria-hidden="true" />}
              <Link href={item.href} className="nav-link">
                {item.label}
              </Link>
            </span>
          ))}
        </nav>

        <div className="header-actions flex items-center gap-2 sm:gap-3">
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link hidden lg:inline-flex"
          >
            Resume ↗
          </a>
          <Link
            href={isHome ? "#contact" : "/#contact"}
            className="nav-link inline-flex min-h-11 items-center px-2 md:hidden"
          >
            Contact
          </Link>
          <Link
            href={isHome ? "#contact" : "/#contact"}
            className="contact-btn hidden md:inline-flex"
          >
            <span>Contact</span>
            <span className="btn-circle" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-label="Open menu"
            className="contact-btn md:hidden"
          >
            <span>Menu</span>
            <span className="btn-circle" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile Full-Screen Navigation Drawer */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-ink-950/95 px-6 pt-5 pb-8 backdrop-blur-xl md:hidden"
        >
          <div className="flex items-center justify-between">
            <span className="inline-grid h-12 w-12 place-items-center rounded-full border border-fg/15 bg-black/50">
              <Logo size={36} />
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="contact-btn"
            >
              <span>Close</span>
              <span className="btn-circle" aria-hidden="true" />
            </button>
          </div>

          <ul className="my-auto flex flex-col">
            {navItems.map((item, idx) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-16 items-center justify-between border-b border-fg/10 py-3 font-display text-4xl text-fg transition-colors hover:text-lime"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-xs text-mute">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-4 border-t border-fg/10 pt-5">
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="btn-lime"
            >
              <span>Download resume</span>
              <span aria-hidden="true">↗</span>
            </a>
            <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-mute">
              <a
                href={`mailto:${email}`}
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-11 items-center hover:text-fg"
              >
                {email}
              </a>
              <div className="flex items-center gap-4">
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center hover:text-fg"
                >
                  GitHub ↗
                </a>
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center hover:text-fg"
                >
                  LinkedIn ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtle 5-Line Grid Overlay (sits behind page cards at z-index: 1 so it never overlaps text) */}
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

      {/* Liquid-Wave Neon-Lime WebGL Background Canvas */}
      <canvas ref={canvasRef} id="bg-waves" aria-hidden="true" />
    </>
  );
}
