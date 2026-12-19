import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = ts.transpileModule(readFileSync(new URL("../src/lib/atmosphere.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017 },
}).outputText;

function fixture({ reduced = false, dpr = 3, width = 1440, height = 900 } = {}) {
  const events = () => {
    const listeners = new Map();
    return {
      listeners,
      addEventListener(name, callback) { if (!listeners.has(name)) listeners.set(name, new Set()); listeners.get(name).add(callback); },
      removeEventListener(name, callback) { listeners.get(name)?.delete(callback); },
      emit(name, value) { for (const callback of listeners.get(name) ?? []) callback(value); },
    };
  };
  const frames = new Map();
  const transforms = [];
  let starDraws = [];
  let clears = 0;
  let id = 0;
  const ctx = {
    setTransform(...args) { transforms.push(args); },
    clearRect() { clears++; starDraws = []; },
    createRadialGradient: () => ({ addColorStop() {} }),
    fillRect() {}, save() {}, restore() {}, beginPath() {}, rect() {}, clip() {},
    moveTo() {}, lineTo() {}, closePath() {}, stroke() {}, arc() {}, fill() {},
    drawImage(...args) { starDraws.push([this.globalAlpha, ...args.slice(1)]); },
  };
  const media = { ...events(), matches: reduced };
  const document = { ...events(), hidden: false, createElement: () => ({ getContext: () => ctx }) };
  const window = { ...events(), devicePixelRatio: dpr, matchMedia: (query) => query.includes("reduced-motion") ? media : { matches: true } };
  const hero = {
    ...events(), clientWidth: width, clientHeight: height, dataset: {},
    getBoundingClientRect: () => ({ left: 0, top: 0 }),
  };
  const world = { style: { setProperty() {} } };
  const canvas = { getContext: () => ctx };
  const poster = { ...events(), naturalWidth: 1600, naturalHeight: 1000 };
  const observers = [];
  class Observer {
    constructor(callback) { this.callback = callback; observers.push(this); }
    observe() {} disconnect() { this.disconnected = true; }
  }
  const module = { exports: {} };
  vm.runInNewContext(source, {
    module, exports: module.exports, document, window, performance: { now: () => 500 },
    IntersectionObserver: Observer, ResizeObserver: Observer,
    requestAnimationFrame(callback) { frames.set(++id, callback); return id; },
    cancelAnimationFrame(frame) { frames.delete(frame); },
  });
  return {
    hero, world, canvas, poster, document, window, media, observers, frames, transforms,
    start(paused = false) { return module.exports.startAtmosphere({ hero, world, canvas, poster, paused }); },
    intersect(isIntersecting) { observers[0].callback([{ isIntersecting }]); },
    tick(now) { const callbacks = [...frames.values()]; frames.clear(); callbacks.forEach((callback) => callback(now)); },
    get starDraws() { return starDraws; }, get clears() { return clears; },
  };
}

test("caps DPR, sizes in CSS pixels, and confines star population to 50–130", () => {
  for (const [width, height, expected] of [[320, 568, 50], [1440, 900, 108], [1920, 900, 130]]) {
    const env = fixture({ width, height });
    const stop = env.start();
    assert.equal(env.canvas.width, width * 2);
    assert.equal(env.canvas.height, height * 2);
    assert.deepEqual(env.transforms.at(-1), [2, 0, 0, 2, 0, 0]);
    assert.equal(env.starDraws.length, expected);
    assert.ok(env.starDraws.every(([, , y]) => y < height * 0.7));
    stop();
  }
});

test("bounds canvas allocation on the full-height high-DPR mountain scene", () => {
  for (const width of [1920, 2560, 3840]) {
    const height = Math.round(width * 2796 / 1440);
    const env = fixture({ width, height, dpr: 3 });
    const stop = env.start();
    assert.ok(env.canvas.width * env.canvas.height <= 8_000_000);
    const density = env.transforms.at(-1)[0];
    assert.ok(density > 0 && density <= 2);
    assert.equal(env.canvas.width, Math.floor(width * density));
    assert.equal(env.canvas.height, Math.floor(height * density));
    assert.ok(env.starDraws.length >= 50 && env.starDraws.length <= 130);
    stop();
  }
});

test("keeps exactly one RAF, pauses off-screen/hidden, resumes, and removes all resources", () => {
  const env = fixture();
  const stop = env.start();
  assert.equal(env.frames.size, 0);
  env.intersect(true);
  env.intersect(true);
  assert.equal(env.frames.size, 1);
  env.tick(1000);
  assert.equal(env.frames.size, 1);
  env.document.hidden = true;
  env.document.emit("visibilitychange");
  assert.equal(env.frames.size, 0);
  assert.equal(env.hero.dataset.motion, "paused");
  env.document.hidden = false;
  env.document.emit("visibilitychange");
  assert.equal(env.frames.size, 1);
  env.intersect(false);
  assert.equal(env.frames.size, 0);
  env.intersect(true);
  stop();
  assert.equal(env.frames.size, 0);
  assert.ok(env.observers.every((observer) => observer.disconnected));
  for (const target of [env.hero, env.poster, env.window, env.document, env.media]) {
    assert.ok([...target.listeners.values()].every((listeners) => listeners.size === 0));
  }
});

test("draws static reduced-motion stars, reacts to preference changes, and honors manual pause", () => {
  const env = fixture({ reduced: true });
  const stop = env.start();
  env.intersect(true);
  assert.equal(env.frames.size, 0);
  assert.ok(env.starDraws.length >= 50);
  const previousClears = env.clears;
  env.media.matches = false;
  env.media.emit("change");
  assert.equal(env.frames.size, 1);
  env.media.matches = true;
  env.media.emit("change");
  assert.equal(env.frames.size, 0);
  assert.ok(env.clears > previousClears);
  stop();
  const pausedEnv = fixture();
  const stopPaused = pausedEnv.start(true);
  pausedEnv.intersect(true);
  assert.equal(pausedEnv.frames.size, 0);
  assert.ok(pausedEnv.starDraws.length >= 50);
  stopPaused();
});

test("manual pause preserves the current canvas and parallax without rebuilding the engine", () => {
  const env = fixture();
  const stop = env.start();
  env.intersect(true);
  env.hero.emit("pointermove", { clientX: 0, clientY: 0 });
  env.tick(1000);
  env.tick(1100);
  const frozenTransform = env.world.style.transform;
  const frozenDraws = env.starDraws;
  const clears = env.clears;
  stop.setPaused(true);
  assert.equal(env.frames.size, 0);
  assert.equal(env.world.style.transform, frozenTransform);
  assert.deepEqual(env.starDraws, frozenDraws);
  assert.equal(env.clears, clears);
  assert.equal(env.observers.length, 2);
  stop.setPaused(false);
  assert.equal(env.frames.size, 1);
  stop();
});

test("twinkle depends on timestamps, not refresh rate, and parallax stays within ±10px", () => {
  const sample = (hz) => {
    const env = fixture();
    const stop = env.start();
    env.intersect(true);
    env.hero.emit("pointermove", { clientX: 99999, clientY: -99999 });
    for (let step = 0; step <= hz; step++) env.tick(step * 1000 / hz);
    const draws = env.starDraws;
    const values = env.world.style.transform.match(/-?\d+\.\d+/g).map(Number);
    assert.ok(values.every((value) => Math.abs(value) <= 10));
    stop();
    return draws;
  };
  assert.deepEqual(sample(60), sample(144));
});

test("narrow fine-pointer windows reserve overscan for micro-drift as well as parallax", () => {
  const env = fixture({ width: 320, height: 568 });
  const stop = env.start();
  env.intersect(true);
  env.hero.emit("pointermove", { clientX: 99999, clientY: 99999 });
  for (let time = 1000; time <= 6000; time += 16) env.tick(time);
  const [x, y] = env.world.style.transform.match(/-?\d+\.\d+/g).map(Number);
  assert.ok(Math.abs(x) + 320 * 0.0025 < 320 * 0.03);
  assert.ok(Math.abs(y) + 568 * 0.002 < 568 * 0.03);
  stop();
});
