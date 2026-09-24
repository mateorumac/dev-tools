import { useEffect, useRef } from "react";

// Soft rolling gradient waves fading into haze. Shader ported from React
// Bits' GradientWaves (MIT, https://reactbits.dev); the ogl wrapper is
// replaced with a few lines of raw WebGL2 so no dependency ships.
//
// The canvas fills its nearest positioned ancestor and fades in once the
// first frame is drawn, so whatever CSS background sits behind it acts as the
// no-JS / no-WebGL fallback.
//
// Colors accept any CSS color, or a custom property name ("--color-foo") that
// is resolved against the canvas — keeps callers on design tokens. Custom
// properties are re-resolved whenever <html>'s attributes change (e.g. a
// data-theme switch), so theme-dependent tokens just work. `opacity` accepts
// a custom property name the same way.

type Detail = "low" | "medium" | "high";

type GradientWavesProps = {
  horizonColor?: string;
  waveColor?: string;
  crestColor?: string;
  speed?: number;
  amplitude?: number;
  waveScale?: number;
  waveRatio?: number;
  swell?: number;
  turbulence?: number;
  tilt?: number;
  zoom?: number;
  height?: number;
  fogDepth?: number;
  detail?: Detail;
  brightness?: number;
  /** A number, or a "--custom-prop" holding one (values above 1 push the
   *  hazy far field more opaque — useful on light backgrounds). */
  opacity?: number | string;
  mouseInteraction?: boolean;
  parallaxStrength?: number;
  grain?: boolean;
  grainIntensity?: number;
  className?: string;
};

type Rgb = [number, number, number];

const DETAIL_STEPS: Record<Detail, number> = { low: 40, medium: 70, high: 110 };

const VERTEX = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 iResolution;
uniform float iTime;
uniform float uSpeed;
uniform float uAmplitude;
uniform float uWaveScale;
uniform float uWaveRatio;
uniform float uSwell;
uniform float uTurbulence;
uniform float uTilt;
uniform float uZoom;
uniform float uHeight;
uniform float uFogDepth;
uniform float uSteps;
uniform float uBrightness;
uniform float uOpacity;
uniform float uGrain;
uniform float uGrainIntensity;
uniform vec2 uMouse;
uniform float uParallax;
uniform bool uEnableMouse;
uniform vec3 uHorizonColor;
uniform vec3 uWaveColor;
uniform vec3 uCrestColor;
out vec4 fragColor;

const float MAX_DIST = 20000.0;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float plasma(vec3 r, vec2 freq, vec4 tc) {
  float mx = r.x + tc.x;
  mx += uSwell * sin((r.y + mx) / 20.0 + tc.y);
  float my = r.y - tc.z;
  my += uTurbulence * cos(r.x / 23.0 + tc.w);
  return r.z - (sin(mx * freq.x) * uAmplitude + sin(my * freq.y) * uAmplitude + uHeight);
}

float raymarch(vec3 pos, vec3 dir, vec2 freq, vec4 tc) {
  float dist = 0.0;
  for (int i = 0; i < 128; i++) {
    if (float(i) >= uSteps) break;
    float dscene = plasma(pos + dist * dir, freq, tc);
    if (abs(dscene) < 0.1) break;
    dist += 0.9 * dscene;
    if (!(abs(dist) < MAX_DIST)) return MAX_DIST;
  }
  return dist;
}

void main() {
  float T = iTime * uSpeed;
  vec2 freq = vec2(uWaveScale / 7.0, (uWaveScale * uWaveRatio) / 3.0);
  vec4 tc = vec4(T / 0.130, T / 0.810, T / 0.200, T / 0.710);
  float c, s;
  float vfov = (3.14159 / 2.3) / max(uZoom, 0.05);
  vec3 cam = vec3(0.0, 0.0, 30.0);
  vec2 uv = (gl_FragCoord.xy / iResolution.xy) - 0.5;
  // Cap the horizontal field of view at 2:1 — on wider canvases the scene is
  // stretched instead, so the hills span the full width rather than the
  // outer edges receding into haze. (Deviation from the React Bits original.)
  uv.x *= min(iResolution.x / iResolution.y, 2.0);
  uv.y *= -1.0;

  vec3 dir = vec3(0.0, 0.0, -1.0);
  float ulen = length(uv);
  float xrot = vfov * ulen;
  c = cos(xrot); s = sin(xrot);
  dir = mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c) * dir;
  vec2 nuv = ulen > 1e-5 ? uv / ulen : vec2(1.0, 0.0);
  c = nuv.x; s = nuv.y;
  dir = mat3(c, -s, 0.0, s, c, 0.0, 0.0, 0.0, 1.0) * dir;
  c = cos(uTilt); s = sin(uTilt);
  dir = mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c) * dir;

  if (uEnableMouse) {
    float yaw = (uMouse.x - 0.5) * uParallax * 0.4;
    float pitch = (uMouse.y - 0.5) * uParallax * 0.4;
    c = cos(yaw); s = sin(yaw);
    dir = mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c) * dir;
    c = cos(pitch); s = sin(pitch);
    dir = mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c) * dir;
  }

  float dist = raymarch(cam, dir, freq, tc);
  vec3 pos = cam + dist * dir;

  float t = clamp(uFogDepth / max(dist, 0.001), 0.0, 1.0);
  vec3 body = mix(uWaveColor, uCrestColor, clamp(pos.z * 0.08 + 0.5, 0.0, 1.0));
  vec3 col = mix(uHorizonColor, body, t);
  col *= uBrightness;
  col = clamp(col, 0.0, 1.0);

  float alpha = clamp(t, 0.0, 1.0) * uOpacity;
  if (uGrain > 0.5) {
    float g = hash21(gl_FragCoord.xy + mod(iTime, 64.0) * 11.0);
    alpha += (g - 0.5) * uGrainIntensity;
  }
  alpha = clamp(alpha, 0.0, 1.0);
  fragColor = vec4(col * alpha, alpha);
}
`;

// Resolve a CSS color (or "--custom-prop" name) to 0..1 RGB by letting the
// 2D canvas parser normalise it to "#rrggbb" / "rgba(...)".
function resolveColor(el: HTMLElement, value: string): Rgb {
  const raw = value.startsWith("--")
    ? getComputedStyle(el).getPropertyValue(value).trim()
    : value;
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return [1, 1, 1];
  ctx.fillStyle = raw || "#ffffff";
  const out = String(ctx.fillStyle);
  if (out.startsWith("#")) {
    const n = parseInt(out.slice(1, 7), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const parts = out.match(/[\d.]+/g) ?? ["255", "255", "255"];
  return [Number(parts[0]) / 255, Number(parts[1]) / 255, Number(parts[2]) / 255];
}

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn("GradientWaves shader error:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function GradientWaves({
  horizonColor = "#5227FF",
  waveColor = "#FF9FFC",
  crestColor = "#FFFFFF",
  speed = 0.4,
  amplitude = 2.5,
  waveScale = 0.6,
  waveRatio = 0.9,
  swell = 35,
  turbulence = 20,
  tilt = 1.11,
  zoom = 1,
  height = 5.5,
  fogDepth = 15,
  detail = "medium",
  brightness = 1,
  opacity = 1,
  mouseInteraction = true,
  parallaxStrength = 0.5,
  grain = true,
  grainIntensity = 0.05,
  className,
}: GradientWavesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Numeric props are read every frame through a ref so changing them never
  // tears down the GL context.
  const params = {
    speed, amplitude, waveScale, waveRatio, swell, turbulence, tilt, zoom,
    height, fogDepth, brightness, opacity, mouseInteraction, parallaxStrength,
    grain, grainIntensity, steps: DETAIL_STEPS[detail],
  };
  const paramsRef = useRef(params);
  paramsRef.current = params;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl) return; // CSS fallback behind the canvas stays visible

    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vs || !fs || !program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.clearColor(0, 0, 0, 0);

    // One oversized triangle covering the viewport.
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const names = [
      "iResolution", "iTime", "uSpeed", "uAmplitude", "uWaveScale", "uWaveRatio",
      "uSwell", "uTurbulence", "uTilt", "uZoom", "uHeight", "uFogDepth", "uSteps",
      "uBrightness", "uOpacity", "uGrain", "uGrainIntensity", "uMouse", "uParallax",
      "uEnableMouse", "uHorizonColor", "uWaveColor", "uCrestColor",
    ] as const;
    const u = Object.fromEntries(
      names.map((n) => [n, gl.getUniformLocation(program, n)]),
    ) as Record<(typeof names)[number], WebGLUniformLocation | null>;

    function applyColors() {
      if (!canvas || !gl) return;
      gl.uniform3fv(u.uHorizonColor, resolveColor(canvas, horizonColor));
      gl.uniform3fv(u.uWaveColor, resolveColor(canvas, waveColor));
      gl.uniform3fv(u.uCrestColor, resolveColor(canvas, crestColor));
    }
    applyColors();

    let resolvedOpacity = 1;
    function applyOpacity() {
      if (!canvas) return;
      const o = paramsRef.current.opacity;
      const n = typeof o === "string"
        ? parseFloat(o.startsWith("--") ? getComputedStyle(canvas).getPropertyValue(o) : o)
        : o;
      resolvedOpacity = Number.isFinite(n) ? n : 1;
    }
    applyOpacity();

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    function resize() {
      if (!canvas || !gl) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    }

    // Pointer position in 0..1 (y up), eased toward its target each frame.
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    // Track over the whole enclosing section, so content layered above the
    // canvas doesn't swallow the parallax.
    const host = canvas.closest<HTMLElement>("section") ?? canvas;
    function onMove(e: PointerEvent) {
      const r = host.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / r.width;
      mouse.ty = 1 - (e.clientY - r.top) / r.height;
    }
    function onLeave() {
      mouse.tx = 0.5;
      mouse.ty = 0.5;
    }
    const trackPointer = finePointer && !reducedMotion;
    if (trackPointer) {
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);
    }

    let raf = 0;
    let visible = true;
    const t0 = performance.now();

    function draw(now: number) {
      if (!gl) return;
      const p = paramsRef.current;
      const follow = p.mouseInteraction && trackPointer;
      mouse.x += ((follow ? mouse.tx : 0.5) - mouse.x) * 0.05;
      mouse.y += ((follow ? mouse.ty : 0.5) - mouse.y) * 0.05;

      resize();
      gl.uniform2f(u.iResolution, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform1f(u.iTime, (now - t0) * 0.001);
      gl.uniform1f(u.uSpeed, p.speed);
      gl.uniform1f(u.uAmplitude, p.amplitude);
      gl.uniform1f(u.uWaveScale, p.waveScale);
      gl.uniform1f(u.uWaveRatio, p.waveRatio);
      gl.uniform1f(u.uSwell, p.swell);
      gl.uniform1f(u.uTurbulence, p.turbulence);
      gl.uniform1f(u.uTilt, p.tilt);
      gl.uniform1f(u.uZoom, p.zoom);
      gl.uniform1f(u.uHeight, p.height);
      gl.uniform1f(u.uFogDepth, p.fogDepth);
      gl.uniform1f(u.uSteps, p.steps);
      gl.uniform1f(u.uBrightness, p.brightness);
      gl.uniform1f(u.uOpacity, resolvedOpacity);
      gl.uniform1f(u.uGrain, p.grain ? 1 : 0);
      gl.uniform1f(u.uGrainIntensity, p.grainIntensity);
      gl.uniform2f(u.uMouse, mouse.x, mouse.y);
      gl.uniform1f(u.uParallax, p.parallaxStrength);
      gl.uniform1i(u.uEnableMouse, p.mouseInteraction ? 1 : 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function loop(now: number) {
      draw(now);
      raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
    }

    function start() {
      if (!raf && visible && !document.hidden && !reducedMotion) raf = requestAnimationFrame(loop);
    }

    // Reduced motion: one still frame, re-drawn only on resize.
    const ro = new ResizeObserver(() => {
      if (reducedMotion) draw(t0 + 12000);
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      start();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", start);

    const themeObserver = new MutationObserver(() => {
      applyColors();
      applyOpacity();
      if (reducedMotion) draw(t0 + 12000);
    });
    themeObserver.observe(document.documentElement, { attributes: true });

    draw(reducedMotion ? t0 + 12000 : performance.now());
    canvas.classList.add("is-ready");
    start();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", start);
      if (trackPointer) {
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerleave", onLeave);
      }
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [horizonColor, waveColor, crestColor, opacity]);

  return (
    <canvas
      ref={canvasRef}
      className={className ? `gradient-waves ${className}` : "gradient-waves"}
      aria-hidden="true"
    />
  );
}
