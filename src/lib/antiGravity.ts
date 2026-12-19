/**
 * Anti-gravity engine
 * ───────────────────
 * One requestAnimationFrame loop drives three effects that share the same
 * physical "field" (pointer swirl, click shockwaves, scroll inertia):
 *
 *  1. CloudShader   – WebGL warp of the big cumulus illustration: boiling
 *                     convection, independently levitating cloud masses,
 *                     a vortex around the pointer and shockwave rings.
 *  2. FloatingBody  – spring/buoyancy physics for the little cloud & mist
 *                     ribbons (DOM transforms, GPU composited).
 *  3. VaporField    – 2D canvas particles: vapor puffs and ice motes that
 *                     fall *upwards*.
 *
 * All coordinates are in Figma design units (1440 × 2796 artboard).
 */

export const DESIGN_WIDTH = 1440;
export const DESIGN_HEIGHT = 2796;

const MAX_WAVES = 4;

export interface Shockwave {
  x: number;
  y: number;
  t0: number;
  amp: number;
}

export interface Field {
  time: number;
  /** pointer in design units (smoothed) */
  mx: number;
  my: number;
  /** pointer velocity (design units / s) */
  mvx: number;
  mvy: number;
  /** 0..1 – how agitated the pointer is; decays over time */
  energy: number;
  /** -1 or 1, chosen from the direction the pointer stirs */
  swirl: number;
  pointerActive: boolean;
  /** scroll velocity in design units / s (smoothed) */
  scrollVel: number;
  /** clamped parallax offset applied to the cloud bank */
  parallax: number;
  waves: Shockwave[];
}

/* ───────────────────────── noise helpers ───────────────────────── */

function hash(n: number) {
  const s = Math.sin(n * 127.1) * 43758.5453123;
  return s - Math.floor(s);
}

/** cheap smooth 1D noise in [-1, 1] */
export function noise1(x: number) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return (hash(i) * (1 - u) + hash(i + 1) * u) * 2 - 1;
}

/** pseudo curl-ish flow field, returns [vx, vy] in roughly [-1, 1] */
function flow(x: number, y: number, t: number): [number, number] {
  const vx =
    Math.sin(y * 0.0062 + t * 0.31) * 0.6 +
    Math.sin(y * 0.013 - x * 0.004 + t * 0.53) * 0.4;
  const vy =
    Math.cos(x * 0.0055 - t * 0.27) * 0.6 +
    Math.cos(x * 0.011 + y * 0.003 + t * 0.41) * 0.4;
  return [vx, vy];
}

/* ───────────────────────── floating bodies ───────────────────────── */

export interface FloatingBodyOptions {
  /** centre of the element in design units */
  cx: number;
  cy: number;
  /** half width of the element – repulsion uses distance to the ribbon */
  halfW: number;
  mass?: number;
  /** how high (px) it levitates above its rest position */
  lift?: number;
  /** horizontal drift amplitude (px) */
  drift?: number;
  /** extra uniform scroll parallax factor */
  parallax?: number;
}

export class FloatingBody {
  el: HTMLElement;
  o: Required<FloatingBodyOptions>;
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  rot = 0;
  vrot = 0;
  phase = Math.random() * Math.PI * 2;
  seed = Math.random() * 100;

  constructor(el: HTMLElement, o: FloatingBodyOptions) {
    this.el = el;
    this.o = {
      mass: 1,
      lift: 14,
      drift: 18,
      parallax: 0,
      ...o,
    };
  }

  impulse(f: Field, w: Shockwave) {
    const dx = this.o.cx - w.x;
    const dy = this.o.cy - w.y;
    const r = Math.hypot(dx, dy) + 1;
    const k = (w.amp * 900) / (1 + r / 260) / this.o.mass;
    this.vx += (dx / r) * k * 0.7;
    // anti-gravity: everything is kicked *up*, whichever side it is on
    this.vy += (dy / r) * k * 0.35 - k * 0.75;
    this.vrot += ((dx > 0 ? 1 : -1) * k) / 260;
  }

  step(f: Field, dt: number) {
    const { o } = this;
    const t = f.time;

    // buoyant rest target – the body hovers and breathes upward
    const hover =
      -o.lift * (0.55 + 0.45 * Math.sin(t * 0.55 + this.phase)) +
      noise1(t * 0.21 + this.seed) * o.lift * 0.35;
    const sway =
      Math.sin(t * 0.23 + this.phase * 1.7) * o.drift +
      noise1(t * 0.13 + this.seed * 3) * o.drift * 0.6;

    let fx = (sway - this.x) * 3.2;
    let fy = (hover - this.y) * 3.2;

    // pointer repulsion, measured to the nearest point of the ribbon
    if (f.pointerActive) {
      const px = this.o.cx + this.x;
      const py = this.o.cy + this.y;
      const ddx = f.mx - px;
      const nearestX = Math.abs(ddx) > o.halfW ? ddx - Math.sign(ddx) * o.halfW : 0;
      const ddy = f.my - py;
      const r = Math.hypot(nearestX, ddy);
      const R = 240;
      if (r < R) {
        const s = Math.pow(1 - r / R, 2) * (1400 + f.energy * 2600);
        const inv = r > 0.001 ? 1 / r : 0;
        fx -= nearestX * inv * s;
        fy -= ddy * inv * s + s * 0.25; // pushed away and slightly upward
        // pointer drags the cloud along a little (air entrainment)
        fx += f.mvx * 0.9 * (1 - r / R);
        fy += f.mvy * 0.5 * (1 - r / R);
      }
    }

    // scrolling lifts clouds the "wrong" way: they lag upward
    fy -= f.scrollVel * 0.9;

    const m = o.mass;
    this.vx += (fx / m) * dt;
    this.vy += (fy / m) * dt;
    const damp = Math.exp(-2.4 * dt);
    this.vx *= damp;
    this.vy *= damp;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // tilt follows horizontal velocity, with its own spring
    const rotTarget = Math.max(-6, Math.min(6, this.vx * 0.035));
    this.vrot += ((rotTarget - this.rot) * 10 - this.vrot * 4) * dt;
    this.rot += this.vrot * dt;

    const breathe = 1 + Math.sin(t * 0.8 + this.phase) * 0.018;
    const stretch = 1 + Math.min(0.12, Math.abs(this.vy) * 0.0006);
    const py = this.y + f.parallax * o.parallax;

    this.el.style.transform =
      `translate3d(${this.x.toFixed(2)}px, ${py.toFixed(2)}px, 0) ` +
      `rotate(${this.rot.toFixed(3)}deg) ` +
      `scale(${(breathe / Math.sqrt(stretch)).toFixed(4)}, ${(breathe * stretch).toFixed(4)})`;
  }
}

/* ───────────────────────── visible window helper ───────────────────────── */

export interface ViewWindow {
  top: number;
  height: number;
}

const WINDOW_MARGIN = 60;

export function visibleWindow(stage: HTMLElement, scale: number): ViewWindow | null {
  const rect = stage.getBoundingClientRect();
  const vh = window.innerHeight;
  if (rect.bottom < 0 || rect.top > vh) return null;
  const height = Math.min(DESIGN_HEIGHT, Math.ceil(vh / scale) + WINDOW_MARGIN * 2);
  let top = Math.floor(-rect.top / scale) - WINDOW_MARGIN;
  top = Math.max(0, Math.min(DESIGN_HEIGHT - height, top));
  return { top, height };
}

/* ───────────────────────── WebGL cloud shader ───────────────────────── */

const VERT = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform sampler2D u_tex;
uniform vec2  u_res;      // canvas size in device px
uniform vec2  u_win;      // (top, height) of the visible window, design px
uniform vec2  u_design;   // (1440, 2796)
uniform float u_time;
uniform vec2  u_mouse;
uniform vec2  u_mouseVel;
uniform float u_energy;
uniform float u_swirl;
uniform float u_pointer;
uniform float u_scrollVel;
uniform float u_parallax;
uniform vec4  u_waves[${MAX_WAVES}];

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = r * p * 2.03 + 11.7;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 frag = gl_FragCoord.xy / u_res;
  vec2 p = vec2(frag.x * u_design.x, u_win.x + (1.0 - frag.y) * u_win.y);
  float t = u_time;

  // undo the scroll parallax so the bank still drifts with scrolling
  vec2 q = p - vec2(0.0, u_parallax);

  // ── 1. levitating cloud masses: very low-frequency warp so separate
  //       towers rise and sink at their own pace (no seams).
  float lift = 0.5 + 0.5 * sin(t * 0.42 + q.x * 0.0047 + sin(q.y * 0.0021 + t * 0.17) * 1.8);
  vec2 d = vec2(
    sin(t * 0.27 + q.y * 0.0041) * 7.0 + sin(t * 0.19 - q.x * 0.0063) * 4.0,
    lift * 16.0 + sin(t * 0.31 + q.x * 0.0072) * 5.0
  );

  // ── 2. convective boiling: turbulence that streams *upward*
  vec2 np = q * 0.011 + vec2(0.0, t * 0.22);
  float n1 = fbm(np);
  float n2 = fbm(np + vec2(5.2, 1.3) + n1 * 1.4);
  vec2 boil = (vec2(n1, n2) - 0.5) * 15.0;
  d += boil;

  // ── 3. pointer vortex + outward push
  vec2 v = q + d - u_mouse;
  float r = length(v);
  float R = 230.0 + u_energy * 120.0;
  float fall = exp(-(r * r) / (R * R)) * u_pointer;
  float ang = fall * (0.28 + u_energy * 1.1) * u_swirl;
  float ca = cos(ang), sa = sin(ang);
  v = mat2(ca, sa, -sa, ca) * v;
  v *= 1.0 - fall * (0.10 + u_energy * 0.22);
  v -= u_mouseVel * fall * 0.035;
  q = u_mouse + v;

  // ── 4. shockwaves: an expanding ring that throws the cloud outward and up
  float glow = 0.0;
  for (int i = 0; i < ${MAX_WAVES}; i++) {
    vec4 w = u_waves[i];
    if (w.w <= 0.0) continue;
    float age = t - w.z;
    if (age < 0.0 || age > 3.5) continue;
    vec2 wv = q - w.xy;
    float wr = length(wv) + 0.001;
    float radius = age * 620.0;
    float band = exp(-pow((wr - radius) / 70.0, 2.0));
    float decay = exp(-age * 1.25) * w.w;
    q -= (wv / wr) * band * decay * 46.0;
    q.y += band * decay * 30.0;           // anti-gravity: ring lifts
    // a soft, slow after-lift inside the ring
    q.y += smoothstep(radius, 0.0, wr) * decay * 18.0;
    glow += band * decay;
  }

  // ── 5. scroll inertia: clouds stretch and lag the wrong way
  q.y += u_scrollVel * 0.06 * (0.6 + 0.4 * n1);

  vec2 uv = q / u_design;
  // the bank bleeds off both sides of the artboard: clamp instead of tearing
  uv.x = clamp(uv.x, 0.0005, 0.9995);
  if (uv.y < 0.0 || uv.y > 1.0) {
    gl_FragColor = vec4(0.0);
    return;
  }
  vec4 col = texture2D(u_tex, uv); // premultiplied

  // subtle self-shadowing from the turbulence keeps it feeling volumetric
  float shade = 1.0 + (n2 - 0.5) * 0.16;
  col.rgb *= shade;
  // moonlit rim where shockwaves pass
  col.rgb += col.a * vec3(0.95, 0.72, 0.55) * glow * 0.22;
  // pointer warmth: clouds near the cursor catch a little light
  col.rgb += col.a * vec3(0.55, 0.6, 0.68) * fall * 0.06;

  gl_FragColor = col;
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) throw new Error("shader alloc failed");
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(log || "shader compile failed");
  }
  return sh;
}

export class CloudShader {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  prog: WebGLProgram;
  tex: WebGLTexture | null = null;
  ready = false;
  lost = false;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private waveBuf = new Float32Array(MAX_WAVES * 4);

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      powerPreference: "high-performance",
    });
    if (!gl) throw new Error("WebGL unavailable");
    this.gl = gl;

    const prog = gl.createProgram();
    if (!prog) throw new Error("program alloc failed");
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) || "link failed");
    }
    this.prog = prog;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    for (const name of [
      "u_tex",
      "u_res",
      "u_win",
      "u_design",
      "u_time",
      "u_mouse",
      "u_mouseVel",
      "u_energy",
      "u_swirl",
      "u_pointer",
      "u_scrollVel",
      "u_parallax",
      "u_waves",
    ]) {
      this.u[name] = gl.getUniformLocation(prog, name);
    }
    gl.uniform2f(this.u.u_design, DESIGN_WIDTH, DESIGN_HEIGHT);

    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.lost = true;
    });
  }

  /** Rasterise the SVG illustration once and upload it as a texture. */
  async load(src: string) {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    await img.decode();

    const gl = this.gl;
    const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const ts = Math.min(dpr * 0.9, (maxTex - 2) / DESIGN_HEIGHT, 1.45);
    const off = document.createElement("canvas");
    off.width = Math.round(DESIGN_WIDTH * ts);
    off.height = Math.round(DESIGN_HEIGHT * ts);
    const ctx = off.getContext("2d");
    if (!ctx) throw new Error("2d canvas unavailable");
    ctx.drawImage(img, 0, 0, off.width, off.height);

    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, off);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(this.u.u_tex, 0);
    this.tex = tex;
    this.ready = true;
  }

  render(f: Field, win: ViewWindow, scale: number) {
    if (!this.ready || this.lost) return;
    const { gl, canvas } = this;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(DESIGN_WIDTH * scale * dpr));
    const h = Math.max(1, Math.round(win.height * scale * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    canvas.style.height = `${win.height}px`;
    canvas.style.transform = `translate3d(0, ${win.top}px, 0)`;

    gl.viewport(0, 0, w, h);
    gl.uniform2f(this.u.u_res, w, h);
    gl.uniform2f(this.u.u_win, win.top, win.height);
    gl.uniform1f(this.u.u_time, f.time);
    gl.uniform2f(this.u.u_mouse, f.mx, f.my);
    gl.uniform2f(this.u.u_mouseVel, f.mvx, f.mvy);
    gl.uniform1f(this.u.u_energy, f.energy);
    gl.uniform1f(this.u.u_swirl, f.swirl);
    gl.uniform1f(this.u.u_pointer, f.pointerActive ? 1 : 0);
    gl.uniform1f(this.u.u_scrollVel, f.scrollVel);
    gl.uniform1f(this.u.u_parallax, f.parallax);

    this.waveBuf.fill(0);
    f.waves.slice(-MAX_WAVES).forEach((wv, i) => {
      this.waveBuf.set([wv.x, wv.y, wv.t0, wv.amp], i * 4);
    });
    gl.uniform4fv(this.u.u_waves, this.waveBuf);

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
}

/* ───────────────────────── vapor & ice motes ───────────────────────── */

interface Particle {
  kind: "puff" | "mote";
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  spin: number;
  tint: number;
}

function makeSprite(rgb: string, size = 128) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  if (!g) return c;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `rgba(${rgb},1)`);
  grad.addColorStop(0.35, `rgba(${rgb},0.55)`);
  grad.addColorStop(0.7, `rgba(${rgb},0.15)`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

export class VaporField {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  particles: Particle[] = [];
  sprites: HTMLCanvasElement[];
  motes: HTMLCanvasElement;
  maxPuffs: number;
  maxMotes: number;

  constructor(canvas: HTMLCanvasElement, lowPower: boolean) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2d canvas unavailable");
    this.ctx = ctx;
    this.sprites = [
      makeSprite("214,222,226"), // cool mist
      makeSprite("236,224,190"), // moonlit cream
      makeSprite("120,136,148"), // shadow vapor
    ];
    this.motes = makeSprite("255,246,228", 32);
    this.maxPuffs = lowPower ? 18 : 38;
    this.maxMotes = lowPower ? 40 : 90;
  }

  private spawn(kind: Particle["kind"], win: ViewWindow, anywhere: boolean) {
    const bottom = win.top + win.height;
    const y = anywhere
      ? win.top + Math.random() * win.height
      : bottom - Math.random() * win.height * 0.25;
    this.particles.push({
      kind,
      x: Math.random() * DESIGN_WIDTH,
      y,
      vx: (Math.random() - 0.5) * 10,
      vy: kind === "puff" ? -8 - Math.random() * 14 : -20 - Math.random() * 40,
      age: anywhere ? Math.random() * 6 : 0,
      life: kind === "puff" ? 9 + Math.random() * 8 : 6 + Math.random() * 7,
      size: kind === "puff" ? 70 + Math.random() * 120 : 2 + Math.random() * 4.5,
      spin: Math.random() * Math.PI * 2,
      tint: Math.floor(Math.random() * 3),
    });
  }

  shock(w: Shockwave) {
    for (const p of this.particles) {
      const dx = p.x - w.x;
      const dy = p.y - w.y;
      const r = Math.hypot(dx, dy) + 1;
      const k = (w.amp * (p.kind === "mote" ? 1400 : 520)) / (1 + r / 220);
      p.vx += (dx / r) * k;
      p.vy += (dy / r) * k * 0.4 - k * 0.6;
    }
    // a burst of glittering ice thrown upward from the impact point
    for (let i = 0; i < 26; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      const s = 160 + Math.random() * 420;
      this.particles.push({
        kind: "mote",
        x: w.x,
        y: w.y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        age: 0,
        life: 2.5 + Math.random() * 3,
        size: 1.5 + Math.random() * 4,
        spin: Math.random() * 6,
        tint: 0,
      });
    }
  }

  step(f: Field, dt: number, win: ViewWindow, scale: number) {
    const { canvas, ctx } = this;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(DESIGN_WIDTH * scale * dpr));
    const h = Math.max(1, Math.round(win.height * scale * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    canvas.style.height = `${win.height}px`;
    canvas.style.transform = `translate3d(0, ${win.top}px, 0)`;

    const first = this.particles.length === 0;
    let puffs = 0;
    let motes = 0;
    for (const p of this.particles) p.kind === "puff" ? puffs++ : motes++;
    while (puffs < this.maxPuffs) {
      this.spawn("puff", win, first);
      puffs++;
    }
    while (motes < this.maxMotes) {
      this.spawn("mote", win, first);
      motes++;
    }

    const t = f.time;
    const k = scale * dpr;
    ctx.setTransform(k, 0, 0, k, 0, -win.top * k);
    ctx.clearRect(0, win.top, DESIGN_WIDTH, win.height);

    const alive: Particle[] = [];
    for (const p of this.particles) {
      p.age += dt;
      const isMote = p.kind === "mote";
      const [fx, fy] = flow(p.x, p.y, t);

      // buoyancy – the defining "anti-gravity": acceleration points UP
      const buoy = isMote ? -26 : -9;
      let ax = fx * (isMote ? 40 : 14);
      let ay = fy * (isMote ? 22 : 8) + buoy;

      if (f.pointerActive) {
        const dx = p.x - f.mx;
        const dy = p.y - f.my;
        const r2 = dx * dx + dy * dy;
        const R = 260;
        if (r2 < R * R) {
          const r = Math.sqrt(r2) + 0.001;
          const s = (1 - r / R) * (1 - r / R);
          const swirl = (isMote ? 900 : 260) * (0.4 + f.energy) * f.swirl;
          ax += (-dy / r) * swirl * s + (dx / r) * 520 * s * (0.3 + f.energy);
          ay += (dx / r) * swirl * s + (dy / r) * 520 * s * (0.3 + f.energy);
          ax += f.mvx * 1.2 * s;
          ay += f.mvy * 1.2 * s;
        }
      }
      ay -= f.scrollVel * (isMote ? 0.8 : 0.3);

      p.vx += ax * dt;
      p.vy += ay * dt;
      const damp = Math.exp(-(isMote ? 1.6 : 0.9) * dt);
      p.vx *= damp;
      p.vy *= damp;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.spin += dt * (isMote ? 4 : 0.3);

      const out =
        p.age > p.life ||
        p.y < win.top - 300 ||
        p.y > win.top + win.height + 300 ||
        p.x < -300 ||
        p.x > DESIGN_WIDTH + 300;
      if (out) continue;
      alive.push(p);

      const lifeT = p.age / p.life;
      const fade = Math.sin(Math.min(1, lifeT) * Math.PI);
      if (isMote) {
        const tw = 0.55 + 0.45 * Math.sin(p.spin * 2.3);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = fade * tw * 0.9;
        const s = p.size * (2.4 + tw);
        ctx.drawImage(this.motes, p.x - s / 2, p.y - s / 2, s, s);
      } else {
        ctx.globalCompositeOperation = "source-over";
        // puffs thin out in the empty upper sky so they never smear the stars
        const skyFade = Math.min(1, Math.max(0, (p.y - 250) / 450));
        ctx.globalAlpha = fade * 0.085 * skyFade;
        const s = p.size * (0.7 + lifeT * 0.9);
        const sx = s * (1.35 + 0.15 * Math.sin(p.spin));
        ctx.drawImage(this.sprites[p.tint], p.x - sx / 2, p.y - s / 2, sx, s);
      }
    }
    this.particles = alive;
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }
}

/* ───────────────────────── the engine ───────────────────────── */

export interface EngineParts {
  stage: HTMLElement;
  getScale: () => number;
  cloudCanvas: HTMLCanvasElement | null;
  cloudFallback: HTMLElement | null;
  vaporCanvas: HTMLCanvasElement | null;
  bodies: { el: HTMLElement | null; opts: FloatingBodyOptions }[];
  moon: HTMLElement | null;
}

export interface AntiGravityController {
  stop: () => void;
  /** Freeze every effect in place (the last frame stays on screen). */
  setPaused: (paused: boolean) => void;
}

export function startAntiGravity(parts: EngineParts): AntiGravityController {
  const { stage, getScale } = parts;
  const lowPower =
    window.matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency || 8) <= 4;

  const field: Field = {
    time: 0,
    mx: DESIGN_WIDTH / 2,
    my: 1200,
    mvx: 0,
    mvy: 0,
    energy: 0,
    swirl: 1,
    pointerActive: false,
    scrollVel: 0,
    parallax: 0,
    waves: [],
  };

  // raw pointer target; the field position chases it with a spring
  let paused = false;
  let tx = field.mx;
  let ty = field.my;
  let lastPointer = 0;

  const bodies = parts.bodies
    .filter((b): b is { el: HTMLElement; opts: FloatingBodyOptions } => !!b.el)
    .map((b) => new FloatingBody(b.el, b.opts));

  let shader: CloudShader | null = null;
  if (parts.cloudCanvas) {
    try {
      shader = new CloudShader(parts.cloudCanvas);
      shader
        .load("/assets/clouds.svg")
        .then(() => {
          if (parts.cloudCanvas) parts.cloudCanvas.style.opacity = "1";
          if (parts.cloudFallback) parts.cloudFallback.style.visibility = "hidden";
        })
        .catch(() => {
          shader = null;
        });
    } catch {
      shader = null;
    }
  }

  let vapor: VaporField | null = null;
  if (parts.vaporCanvas) {
    try {
      vapor = new VaporField(parts.vaporCanvas, lowPower);
    } catch {
      vapor = null;
    }
  }

  const toDesign = (clientX: number, clientY: number) => {
    const rect = stage.getBoundingClientRect();
    const s = getScale();
    return { x: (clientX - rect.left) / s, y: (clientY - rect.top) / s };
  };

  const onMove = (e: PointerEvent) => {
    const p = toDesign(e.clientX, e.clientY);
    tx = p.x;
    ty = p.y;
    field.pointerActive = true;
    lastPointer = performance.now();
  };
  const onLeave = () => {
    field.pointerActive = false;
  };
  const onDown = (e: PointerEvent) => {
    if (paused) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("button, a, [role='dialog']")) return;
    const p = toDesign(e.clientX, e.clientY);
    const w: Shockwave = { x: p.x, y: p.y, t0: field.time, amp: 1 };
    field.waves.push(w);
    if (field.waves.length > 4) field.waves.shift();
    field.energy = Math.min(1, field.energy + 0.6);
    bodies.forEach((b) => b.impulse(field, w));
    vapor?.shock(w);
  };

  let lastScrollY = window.scrollY;
  let rawScrollVel = 0;
  const onScroll = () => {
    const y = window.scrollY;
    rawScrollVel += (y - lastScrollY) / getScale();
    lastScrollY = y;
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  stage.addEventListener("pointerdown", onDown);
  window.addEventListener("scroll", onScroll, { passive: true });

  let raf = 0;
  let last = performance.now();
  let running = true;

  const frame = (now: number) => {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    if (document.hidden || paused) {
      last = now;
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    field.time += dt;

    // pointer spring + velocity/energy bookkeeping
    const px = field.mx;
    const py = field.my;
    const follow = 1 - Math.exp(-14 * dt);
    field.mx += (tx - field.mx) * follow;
    field.my += (ty - field.my) * follow;
    const ivx = (field.mx - px) / Math.max(dt, 1e-3);
    const ivy = (field.my - py) / Math.max(dt, 1e-3);
    const vs = 1 - Math.exp(-8 * dt);
    field.mvx += (ivx - field.mvx) * vs;
    field.mvy += (ivy - field.mvy) * vs;
    const speed = Math.hypot(field.mvx, field.mvy);
    field.energy = Math.min(1, field.energy * Math.exp(-0.9 * dt) + speed * 0.00006);
    // swirl direction follows the sense in which the pointer circles
    const cross = field.mvx * (field.my - ty) - field.mvy * (field.mx - tx);
    if (Math.abs(cross) > 50) field.swirl += (Math.sign(cross) - field.swirl) * (1 - Math.exp(-2 * dt));
    if (now - lastPointer > 4000) field.pointerActive = false;

    // scroll inertia (design px / s, smoothed and decaying)
    const instScroll = rawScrollVel / Math.max(dt, 1e-3);
    rawScrollVel = 0;
    field.scrollVel += (Math.max(-2500, Math.min(2500, instScroll)) - field.scrollVel) * (1 - Math.exp(-6 * dt));
    field.scrollVel *= Math.exp(-3 * dt);
    field.parallax = Math.min(window.scrollY * 0.045, 70);

    field.waves = field.waves.filter((w) => field.time - w.t0 < 3.5);

    for (const b of bodies) b.step(field, dt);

    if (parts.moon) {
      const bob = Math.sin(field.time * 0.5) * 5 - 4;
      const moonY = Math.min(window.scrollY * 0.03, 40) + bob - field.scrollVel * 0.01;
      parts.moon.style.transform = `translate3d(0, ${moonY.toFixed(2)}px, 0)`;
    }

    const scale = getScale();
    const win = visibleWindow(stage, scale);
    if (!win) return;
    shader?.render(field, win, scale);
    vapor?.step(field, dt, win, scale);
  };
  raf = requestAnimationFrame(frame);

  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
    window.removeEventListener("pointermove", onMove);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    stage.removeEventListener("pointerdown", onDown);
    window.removeEventListener("scroll", onScroll);
    if (parts.cloudFallback) parts.cloudFallback.style.visibility = "";
    if (parts.cloudCanvas) parts.cloudCanvas.style.opacity = "0";
  };

  return {
    stop,
    setPaused: (value: boolean) => {
      paused = value;
    },
  };
}
