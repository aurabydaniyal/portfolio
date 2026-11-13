"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { useIsDark } from "@/lib/use-theme";

const VERTEX_SHADER = `#version 300 es
precision highp float;
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uOrbit;
uniform vec3 uRipple;     // xy: normalized local center, z: amplitude (0..1)
uniform float uShape;     // 0.0 = circular lens orb, 1.0 = capsule pill, 2.0 = free water/glass orb stage
uniform float uAspect;    // width / height
uniform float uDark;      // 1.0 dark mode, 0.0 light mode
uniform float uIor;
uniform float uDispersion;
uniform float uViscosity;

float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a;
  vec3 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

float sdGlass(vec3 p) {
  float damp = 1.0 / (0.65 + uViscosity);
  float t = uTime * (1.1 + 0.35 * damp);

  // Subtle organic liquid meniscus oscillation
  float wave = (
    sin(p.x * 4.6 + t) * cos(p.y * 4.2 - t * 0.82) +
    0.55 * sin((p.x - p.y) * 6.4 - t * 1.15)
  ) * 0.014 * damp;

  // Interactive pointer-triggered concentric ripple across the XY surface
  float rippleDist = length(p.xy - uRipple.xy);
  float rippleWave = sin(rippleDist * 16.0 - uTime * 9.0)
    * exp(-rippleDist * 3.8)
    * uRipple.z
    * 0.042
    * damp;

  if (uShape > 0.5 && uShape < 1.5) {
    // Capsule pill stretched dynamically to match container aspect ratio
    float halfExt = clamp(uAspect * 0.42 - 0.36, 0.25, 2.8);
    return sdCapsule(p, vec3(-halfExt, 0.0, 0.0), vec3(halfExt, 0.0, 0.0), 0.72) + wave + rippleWave;
  }

  // Circular liquid-crystal orb
  return length(p) - 0.80 + wave + rippleWave;
}

vec3 calcNormal(vec3 p) {
  const float h = 0.0028;
  const vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * sdGlass(p + k.xyy * h) +
    k.yyx * sdGlass(p + k.yyx * h) +
    k.yxy * sdGlass(p + k.yxy * h) +
    k.xxx * sdGlass(p + k.xxx * h)
  );
}

mat2 rot2(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

// Studio monochrome optical environment dome for crisp speculars & caustics
vec3 sampleEnv(vec3 dir, float darkMode) {
  float horizon = smoothstep(-0.35, 0.55, dir.y);
  vec3 base = mix(
    mix(vec3(0.84, 0.85, 0.88), vec3(0.98, 0.99, 1.0), horizon),
    mix(vec3(0.03, 0.035, 0.045), vec3(0.14, 0.15, 0.18), horizon),
    darkMode
  );

  // Primary softbox key light (top-left)
  vec3 keyDir = normalize(vec3(-0.55, 0.72, 0.62));
  float keyLight = pow(max(dot(dir, keyDir), 0.0), 22.0);
  // Secondary rim strip light (bottom-right)
  vec3 rimDir = normalize(vec3(0.68, -0.48, 0.54));
  float rimLight = pow(max(dot(dir, rimDir), 0.0), 14.0);
  // Fine liquid caustic sweep
  float band = smoothstep(0.68, 0.99, sin(dir.x * 3.8 + dir.y * 2.4 + uTime * 0.45) * 0.5 + 0.5);

  float keyWeight = mix(0.65, 1.15, darkMode);
  float rimWeight = mix(0.32, 0.58, darkMode);
  return base + vec3(keyLight * keyWeight + rimLight * rimWeight + band * 0.09);
}

void main() {
  vec2 uv = vUv * 2.0 - 1.0;
  float aspect = max(uResolution.x / max(uResolution.y, 1.0), 0.1);
  vec2 p = vec2(uv.x * aspect, uv.y);

  // Camera orbit rotation controlled cleanly by pointer movement/drag
  float camScale = (uShape > 0.5 && uShape < 1.5) ? 1.05 : 1.18;
  vec3 ro = vec3(0.0, 0.0, 2.35);
  vec3 rd = normalize(vec3(p * camScale, -2.0));

  mat2 rx = rot2(uOrbit.y * 0.45);
  mat2 ry = rot2(uOrbit.x * 0.55);
  ro.yz *= rx; rd.yz *= rx;
  ro.xz *= ry; rd.xz *= ry;

  float t = 0.0;
  float hit = -1.0;
  for (int i = 0; i < 24; i++) {
    vec3 pos = ro + rd * t;
    float d = sdGlass(pos);
    if (d < 0.0025) {
      hit = t;
      break;
    }
    t += d * 0.88;
    if (t > 4.5) break;
  }

  if (hit < 0.0) {
    // Standalone visualizer draws subtle studio backdrop; pill/circle surfaces remain cleanly transparent outside rim
    if (uShape > 1.5) {
      vec3 bg = sampleEnv(rd, uDark) * mix(0.95, 0.35, uDark);
      fragColor = vec4(bg, 1.0);
    } else {
      fragColor = vec4(0.0);
    }
    return;
  }

  vec3 pos = ro + rd * hit;
  vec3 n = calcNormal(pos);
  vec3 viewDir = -rd;
  float ndotv = clamp(dot(n, viewDir), 0.0, 1.0);

  // Schlick Fresnel specular reflection
  float f0 = pow((1.0 - uIor) / (1.0 + uIor), 2.0);
  float fresnel = f0 + (1.0 - f0) * pow(1.0 - ndotv, 3.8);

  // Chromatic dispersion across RGB refraction rays
  float disp = uDispersion * (1.0 - ndotv * 0.55);
  vec3 refrR = refract(rd, n, 1.0 / max(1.02, uIor - disp));
  vec3 refrG = refract(rd, n, 1.0 / max(1.02, uIor));
  vec3 refrB = refract(rd, n, 1.0 / max(1.02, uIor + disp));

  float rChan = sampleEnv(length(refrR) > 0.01 ? refrR : reflect(rd, n), uDark).r;
  float gChan = sampleEnv(length(refrG) > 0.01 ? refrG : reflect(rd, n), uDark).g;
  float bChan = sampleEnv(length(refrB) > 0.01 ? refrB : reflect(rd, n), uDark).b;
  vec3 refracted = vec3(rChan, gChan, bChan);

  // Beer-Lambert volumetric light absorption through estimated SDF liquid thickness
  float innerStep = clamp(abs(sdGlass(pos + refrG * 0.42)), 0.0, 1.2);
  vec3 sigma = mix(vec3(0.28, 0.26, 0.24), vec3(1.55, 1.48, 1.38), uDark);
  vec3 absorption = exp(-sigma * (innerStep * 2.2 + 0.16));
  refracted *= absorption;

  // Reflection & liquid rim specular sheen
  vec3 reflDir = reflect(rd, n);
  vec3 reflected = sampleEnv(reflDir, uDark);
  float rim = pow(1.0 - ndotv, 2.8);

  vec3 glassColor = mix(refracted, reflected, clamp(fresnel * 1.15 + 0.08, 0.0, 0.92));
  glassColor += vec3(rim * mix(0.24, 0.34, uDark));

  // Soft antialiased silhouette alpha for circle/pill surfaces so inner CSS borders melt smoothly
  float alpha = (uShape > 1.5) ? 1.0 : clamp(smoothstep(0.0, 0.18, ndotv) * 0.92 + rim * 0.45, 0.0, 1.0);
  fragColor = vec4(glassColor, alpha);
}`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function createGlassProgram(gl: WebGL2RenderingContext) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!vs || !fs || !program) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    if (program) gl.deleteProgram(program);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const vao = gl.createVertexArray();
  const vbo = gl.createBuffer();
  if (!vao || !vbo) {
    if (vao) gl.deleteVertexArray(vao);
    if (vbo) gl.deleteBuffer(vbo);
    gl.deleteProgram(program);
    return null;
  }

  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  const posLoc = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  return {
    program,
    vao,
    vbo,
    uniforms: {
      resolution: gl.getUniformLocation(program, "uResolution"),
      time: gl.getUniformLocation(program, "uTime"),
      orbit: gl.getUniformLocation(program, "uOrbit"),
      ripple: gl.getUniformLocation(program, "uRipple"),
      shape: gl.getUniformLocation(program, "uShape"),
      aspect: gl.getUniformLocation(program, "uAspect"),
      dark: gl.getUniformLocation(program, "uDark"),
      ior: gl.getUniformLocation(program, "uIor"),
      dispersion: gl.getUniformLocation(program, "uDispersion"),
      viscosity: gl.getUniformLocation(program, "uViscosity"),
    },
  };
}

// ============================================================================
// Shared context-safe WebGL2 SDF engine for pill & circular UI surfaces
// Uses ONE WebGL2 context across all skill pills & bot circles to guarantee
// zero browser WebGL context-limit eviction and locked 60fps mobile scrolling.
// ============================================================================

interface GlassSubscriber {
  canvas: HTMLCanvasElement;
  shape: "circle" | "pill";
  width: number;
  height: number;
  visible: boolean;
  dark: boolean;
  orbitX: number;
  orbitY: number;
  rippleX: number;
  rippleY: number;
  rippleStrength: number;
}

class SharedLiquidGlassEngine {
  private subscribers = new Set<GlassSubscriber>();
  private offscreen: HTMLCanvasElement | null = null;
  private gl: WebGL2RenderingContext | null = null;
  private gpu: ReturnType<typeof createGlassProgram> = null;
  private raf = 0;
  private active = false;
  private startTs = 0;
  private lastTick = 0;
  private unmounted = false;

  private ensureContext(): boolean {
    if (this.gl && this.gpu) return true;
    if (typeof document === "undefined" || this.unmounted) return false;
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 128;
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });
    if (!gl) return false;
    const gpu = createGlassProgram(gl);
    if (!gpu) return false;
    this.offscreen = canvas;
    this.gl = gl;
    this.gpu = gpu;
    this.startTs = performance.now();
    this.lastTick = this.startTs;
    return true;
  }

  subscribe(sub: GlassSubscriber) {
    this.unmounted = false;
    this.subscribers.add(sub);
    this.syncLoop();
    return () => {
      this.subscribers.delete(sub);
      if (this.subscribers.size === 0) {
        this.destroy();
      } else {
        this.syncLoop();
      }
    };
  }

  notifyVisibility() {
    this.syncLoop();
  }

  private syncLoop() {
    if (typeof document === "undefined") return;
    const anyVisible = Array.from(this.subscribers).some((s) => s.visible);
    if (anyVisible && !document.hidden && this.ensureContext()) {
      if (!this.active) {
        this.active = true;
        this.lastTick = performance.now();
        this.raf = window.requestAnimationFrame(this.frame);
      }
    } else if (this.active) {
      this.active = false;
      if (this.raf) {
        window.cancelAnimationFrame(this.raf);
        this.raf = 0;
      }
    }
  }

  private renderTarget(
    sub: GlassSubscriber,
    w: number,
    h: number,
    timeSec: number,
  ) {
    const gl = this.gl;
    const gpu = this.gpu;
    const off = this.offscreen;
    if (!gl || !gpu || !off) return;

    if (off.width !== w || off.height !== h) {
      off.width = w;
      off.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(gpu.program);
    gl.bindVertexArray(gpu.vao);

    gl.uniform2f(gpu.uniforms.resolution, w, h);
    gl.uniform1f(gpu.uniforms.time, timeSec);
    gl.uniform2f(gpu.uniforms.orbit, sub.orbitX, sub.orbitY);
    gl.uniform3f(gpu.uniforms.ripple, sub.rippleX, sub.rippleY, sub.rippleStrength);
    gl.uniform1f(gpu.uniforms.shape, sub.shape === "pill" ? 1.0 : 0.0);
    gl.uniform1f(gpu.uniforms.aspect, w / Math.max(h, 1));
    gl.uniform1f(gpu.uniforms.dark, sub.dark ? 1.0 : 0.0);
    gl.uniform1f(gpu.uniforms.ior, 1.46);
    gl.uniform1f(gpu.uniforms.dispersion, 0.045);
    gl.uniform1f(gpu.uniforms.viscosity, 0.42);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  private frame = (now: number) => {
    this.raf = 0;
    if (!this.active || document.hidden) {
      this.active = false;
      return;
    }
    const dt = Math.min((now - this.lastTick) / 1000, 0.1);
    this.lastTick = now;
    const elapsed = (now - this.startTs) / 1000;

    // Frame cache per non-interactive bucket (shape + dark) so 12 calm pills cost just 1 GPU draw
    const calmRendered = new Set<string>();
    const cachedOffscreen = new Map<string, HTMLCanvasElement>();

    this.subscribers.forEach((sub) => {
      if (!sub.visible || sub.width < 4 || sub.height < 4) return;

      // Exponentially damp interactive pointer ripples and gentle orbit return
      sub.rippleStrength = Math.max(0, sub.rippleStrength * Math.exp(-dt * 2.8));
      sub.orbitX *= Math.exp(-dt * 2.2);
      sub.orbitY *= Math.exp(-dt * 2.2);

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const targetW = Math.max(32, Math.round(sub.width * dpr));
      const targetH = Math.max(32, Math.round(sub.height * dpr));

      if (sub.canvas.width !== targetW || sub.canvas.height !== targetH) {
        sub.canvas.width = targetW;
        sub.canvas.height = targetH;
      }

      const ctx2d = sub.canvas.getContext("2d");
      if (!ctx2d || !this.offscreen) return;

      const isInteractive =
        sub.rippleStrength > 0.02 || Math.abs(sub.orbitX) > 0.015 || Math.abs(sub.orbitY) > 0.015;
      const bucketKey = `${sub.shape}-${sub.dark ? 1 : 0}-${Math.round(targetW / 24)}`;

      if (isInteractive) {
        this.renderTarget(sub, targetW, targetH, elapsed);
        ctx2d.clearRect(0, 0, targetW, targetH);
        ctx2d.drawImage(this.offscreen, 0, 0, targetW, targetH);
      } else {
        if (!calmRendered.has(bucketKey)) {
          calmRendered.add(bucketKey);
          const cw = sub.shape === "pill" ? Math.min(240, targetW) : Math.min(112, targetW);
          const ch = sub.shape === "pill" ? Math.min(84, targetH) : Math.min(112, targetH);
          this.renderTarget(sub, cw, ch, elapsed);

          let cacheCanvas = cachedOffscreen.get(bucketKey);
          if (!cacheCanvas) {
            cacheCanvas = document.createElement("canvas");
            cachedOffscreen.set(bucketKey, cacheCanvas);
          }
          cacheCanvas.width = cw;
          cacheCanvas.height = ch;
          const cacheCtx = cacheCanvas.getContext("2d");
          cacheCtx?.clearRect(0, 0, cw, ch);
          cacheCtx?.drawImage(this.offscreen, 0, 0, cw, ch);
        }
        const cached = cachedOffscreen.get(bucketKey);
        if (cached) {
          ctx2d.clearRect(0, 0, targetW, targetH);
          ctx2d.drawImage(cached, 0, 0, targetW, targetH);
        }
      }
    });

    this.raf = window.requestAnimationFrame(this.frame);
  };

  private destroy() {
    this.active = false;
    if (this.raf) {
      window.cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    if (this.gl && this.gpu) {
      this.gl.deleteVertexArray(this.gpu.vao);
      this.gl.deleteBuffer(this.gpu.vbo);
      this.gl.deleteProgram(this.gpu.program);
    }
    this.gpu = null;
    this.gl = null;
    this.offscreen = null;
  }
}

let sharedEngine: SharedLiquidGlassEngine | null = null;
function getSharedEngine(): SharedLiquidGlassEngine {
  if (!sharedEngine) {
    sharedEngine = new SharedLiquidGlassEngine();
  }
  return sharedEngine;
}

/**
 * Classy WebGL2 SDF liquid-glass pill or circular container used by orbiting skill pills
 * and DETA AI avatar spheres.
 */
export function LiquidGlassSurface({
  children,
  shape = "pill",
  className = "",
  style,
}: {
  children: ReactNode;
  shape?: "circle" | "pill";
  className?: string;
  style?: CSSProperties;
}) {
  const isDark = useIsDark();
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const subRef = useRef<GlassSubscriber | null>(null);
  const pointerDownRef = useRef(false);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const sub: GlassSubscriber = {
      canvas,
      shape,
      width: host.clientWidth || (shape === "circle" ? 40 : 120),
      height: host.clientHeight || (shape === "circle" ? 40 : 38),
      visible: true,
      dark: isDark,
      orbitX: 0,
      orbitY: 0,
      rippleX: 0,
      rippleY: 0,
      rippleStrength: 0,
    };
    subRef.current = sub;

    const engine = getSharedEngine();
    const unsubscribe = engine.subscribe(sub);

    const ro = new ResizeObserver(() => {
      if (!hostRef.current || !subRef.current) return;
      subRef.current.width = Math.max(24, hostRef.current.clientWidth);
      subRef.current.height = Math.max(24, hostRef.current.clientHeight);
    });
    ro.observe(host);

    const io = new IntersectionObserver(
      (entries) => {
        if (!subRef.current) return;
        subRef.current.visible = entries.some((e) => e.isIntersecting);
        engine.notifyVisibility();
      },
      { threshold: 0 },
    );
    io.observe(host);

    const onVisibility = () => engine.notifyVisibility();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      io.disconnect();
      ro.disconnect();
      unsubscribe();
      subRef.current = null;
    };
  }, [shape, isDark]);

  useEffect(() => {
    if (subRef.current) {
      subRef.current.dark = isDark;
    }
  }, [isDark]);

  const updatePointer = (e: ReactPointerEvent<HTMLDivElement>, rippleBoost: number) => {
    const host = hostRef.current;
    const sub = subRef.current;
    if (!host || !sub) return;
    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    sub.orbitX = nx * 0.75;
    sub.orbitY = ny * 0.55;
    sub.rippleX = nx * 0.6;
    sub.rippleY = ny * 0.6;
    sub.rippleStrength = Math.max(sub.rippleStrength, rippleBoost);
  };

  return (
    <div
      ref={hostRef}
      className={`liquid-glass-ui liquid-glass-ui--${shape} ${className}`.trim()}
      style={style}
      onPointerDown={(e) => {
        pointerDownRef.current = true;
        updatePointer(e, 1.0);
      }}
      onPointerMove={(e) => {
        updatePointer(e, pointerDownRef.current ? 0.95 : 0.48);
      }}
      onPointerUp={() => {
        pointerDownRef.current = false;
      }}
      onPointerLeave={() => {
        pointerDownRef.current = false;
      }}
    >
      <canvas ref={canvasRef} className="liquid-glass-ui__canvas" aria-hidden="true" />
      <span className="liquid-glass-ui__sheen" aria-hidden="true" />
      <div className="liquid-glass-ui__content">{children}</div>
    </div>
  );
}

/**
 * Standalone interactive 3D WebGL2 SDF Water & Glass Visualizer component with optional
 * Refractive Index (IOR), Chromatic Dispersion, and Liquid Viscosity floating sliders.
 */
export function LiquidGlassVisualizer({
  className = "",
  showControls = false,
  initialIor = 1.45,
  initialDispersion = 0.04,
  initialViscosity = 0.4,
}: {
  className?: string;
  showControls?: boolean;
  initialIor?: number;
  initialDispersion?: number;
  initialViscosity?: number;
}) {
  const isDark = useIsDark();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ior, setIor] = useState(initialIor);
  const [dispersion, setDispersion] = useState(initialDispersion);
  const [viscosity, setViscosity] = useState(initialViscosity);

  const paramsRef = useRef({ ior, dispersion, viscosity, dark: isDark });
  const interactionRef = useRef({
    dragging: false,
    orbitX: 0.12,
    orbitY: -0.08,
    lastX: 0,
    lastY: 0,
    rippleX: 0,
    rippleY: 0,
    rippleAmp: 0,
  });

  useEffect(() => {
    paramsRef.current = { ior, dispersion, viscosity, dark: isDark };
  }, [ior, dispersion, viscosity, isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    if (!gl) return;
    const gpu = createGlassProgram(gl);
    if (!gpu) return;

    const resize = () => {
      const parent = canvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(64, Math.round((parent?.clientWidth || canvas.clientWidth || 320) * dpr));
      const height = Math.max(64, Math.round((parent?.clientHeight || canvas.clientHeight || 240) * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement || canvas);

    let raf = 0;
    const startTime = performance.now();
    let prev = startTime;

    const renderLoop = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.1);
      prev = now;
      if (!document.hidden) {
        const inter = interactionRef.current;
        inter.rippleAmp = Math.max(0, inter.rippleAmp * Math.exp(-dt * 2.2));
        const { ior: curIor, dispersion: curDisp, viscosity: curVisc, dark } = paramsRef.current;

        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(gpu.program);
        gl.bindVertexArray(gpu.vao);
        gl.uniform2f(gpu.uniforms.resolution, canvas.width, canvas.height);
        gl.uniform1f(gpu.uniforms.time, (now - startTime) / 1000);
        gl.uniform2f(gpu.uniforms.orbit, inter.orbitX, inter.orbitY);
        gl.uniform3f(gpu.uniforms.ripple, inter.rippleX, inter.rippleY, inter.rippleAmp);
        gl.uniform1f(gpu.uniforms.shape, 2.0);
        gl.uniform1f(gpu.uniforms.aspect, canvas.width / Math.max(canvas.height, 1));
        gl.uniform1f(gpu.uniforms.dark, dark ? 1.0 : 0.0);
        gl.uniform1f(gpu.uniforms.ior, curIor);
        gl.uniform1f(gpu.uniforms.dispersion, curDisp);
        gl.uniform1f(gpu.uniforms.viscosity, curVisc);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      raf = window.requestAnimationFrame(renderLoop);
    };
    raf = window.requestAnimationFrame(renderLoop);

    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
      gl.deleteVertexArray(gpu.vao);
      gl.deleteBuffer(gpu.vbo);
      gl.deleteProgram(gpu.program);
    };
  }, []);

  const toNormalizedCoords = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
    return { nx, ny };
  };

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`.trim()}>
      <canvas
        ref={canvasRef}
        className="w-full h-full block touch-none cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => {
          const { nx, ny } = toNormalizedCoords(e);
          const inter = interactionRef.current;
          inter.dragging = true;
          inter.lastX = e.clientX;
          inter.lastY = e.clientY;
          inter.rippleX = nx * 0.7;
          inter.rippleY = ny * 0.7;
          inter.rippleAmp = 1.0;
        }}
        onPointerMove={(e) => {
          const { nx, ny } = toNormalizedCoords(e);
          const inter = interactionRef.current;
          if (inter.dragging) {
            inter.orbitX += (e.clientX - inter.lastX) * 0.01;
            inter.orbitY += (e.clientY - inter.lastY) * 0.01;
            inter.lastX = e.clientX;
            inter.lastY = e.clientY;
            inter.rippleAmp = Math.max(inter.rippleAmp, 0.8);
          } else {
            inter.rippleAmp = Math.max(inter.rippleAmp, 0.35);
          }
          inter.rippleX = nx * 0.7;
          inter.rippleY = ny * 0.7;
        }}
        onPointerUp={() => {
          interactionRef.current.dragging = false;
        }}
      />
      {showControls && (
        <div className="liquid-glass-controls">
          <label>
            <span>IOR {ior.toFixed(2)}</span>
            <input type="range" min={1.1} max={2.0} step={0.01} value={ior} onChange={(e) => setIor(Number(e.target.value))} />
          </label>
          <label>
            <span>Dispersion {dispersion.toFixed(3)}</span>
            <input type="range" min={0} max={0.12} step={0.002} value={dispersion} onChange={(e) => setDispersion(Number(e.target.value))} />
          </label>
          <label>
            <span>Viscosity {viscosity.toFixed(2)}</span>
            <input type="range" min={0.05} max={1.5} step={0.02} value={viscosity} onChange={(e) => setViscosity(Number(e.target.value))} />
          </label>
        </div>
      )}
    </div>
  );
}

