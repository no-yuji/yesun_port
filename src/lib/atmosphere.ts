/** Normalized poster coordinates; adjust these when replacing hero-poster.jpg. */
export const HERO_ARTWORK = {
  sun: { x: 0.687, y: 0.409 },
  peak: { x: 0.738, y: 0.396 },
  objectPositionY: 0.30,
  // Conservative dark-sky boundary. Canvas never paints onto the mountain/clouds.
  skyLine: [[0, 0.37], [0.10, 0.36], [0.20, 0.35], [0.26, 0.31], [0.32, 0.24], [0.40, 0.23], [0.48, 0.24], [0.50, 0.18], [0.58, 0.15], [0.62, 0.10], [0.67, 0.065], [0.74, 0.04], [0.80, 0.035], [0.86, 0.06], [0.94, 0.11], [1, 0.18]],
};

type AtmosphereOptions = {
  hero: HTMLElement;
  world: HTMLElement;
  poster: HTMLImageElement;
  canvas: HTMLCanvasElement;
  paused: boolean;
};

type Star = { x: number; y: number; radius: number; phase: number; period: number; warm: boolean; hero: boolean };
const TAU = Math.PI * 2;

/** A single, fully disposable animation clock; no WebGL, image slicing or per-frame blur. */
export function startAtmosphere({ hero, world, poster, canvas, paused }: AtmosphereOptions) {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const sprites = ["#dce7ed", "#f2e6cf"].map((color) => {
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 32;
    const brush = sprite.getContext("2d")!;
    const glow = brush.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, color);
    glow.addColorStop(0.18, color + "e0");
    glow.addColorStop(0.45, color + "40");
    glow.addColorStop(1, color + "00");
    brush.fillStyle = glow;
    brush.fillRect(0, 0, 32, 32);
    return sprite;
  });

  let width = 0;
  let height = 0;
  let stars: Star[] = [];
  let visible = false;
  let frame = 0;
  let previousTime = 0;
  let elapsed = 0;
  let pointerX = 0;
  let pointerY = 0;
  let offsetX = 0;
  let offsetY = 0;
  let artworkWidth = 0;
  let artworkHeight = 0;
  let imageLeft = 0;
  let imageTop = 0;
  let manuallyPaused = paused;

  const draw = (now: number, still = false) => {
    ctx.clearRect(0, 0, width, height);
    if (!artworkWidth) return;
    ctx.save();
    // Clip to BOTH the upper viewport and the dark-sky portion of the source poster.
    ctx.beginPath();
    ctx.rect(0, 0, width, height * 0.7);
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(imageLeft, imageTop);
    ctx.lineTo(imageLeft + artworkWidth, imageTop);
    for (let index = HERO_ARTWORK.skyLine.length - 1; index >= 0; index--) {
      const [x, y] = HERO_ARTWORK.skyLine[index];
      ctx.lineTo(imageLeft + x * artworkWidth, imageTop + y * artworkHeight);
    }
    ctx.closePath();
    ctx.clip();

    for (const star of stars) {
      const wave = still ? 0.55 : (Math.sin(now * TAU / star.period + star.phase) + 1) / 2;
      const x = star.x * width;
      const y = star.y * height;
      const fade = Math.min(1, Math.max(0, (0.7 - star.y) / 0.16));
      ctx.globalAlpha = (0.18 + wave * 0.59) * fade;
      const radius = star.radius * 2;
      ctx.drawImage(sprites[star.warm ? 1 : 0], x - radius, y - radius, radius * 2, radius * 2);
      if (star.hero && wave > 0.88) {
        ctx.globalAlpha = (wave - 0.88) / 0.12 * 0.14 * fade;
        ctx.strokeStyle = star.warm ? "#f2e6cf" : "#dce7ed";
        ctx.lineWidth = 0.55;
        const length = star.radius * 3;
        ctx.beginPath();
        ctx.moveTo(x - length, y); ctx.lineTo(x + length, y);
        ctx.moveTo(x, y - length); ctx.lineTo(x, y + length);
        ctx.stroke();
      }
    }

    for (let index = 0; index < 14; index++) {
      const progress = ((index / 14 + elapsed / (70000 + index * 2600)) % 1);
      const x = ((index * 0.61803398875) % 1) * width + Math.sin(progress * TAU + index) * 7;
      const y = (0.69 - progress * 0.66) * height;
      ctx.globalAlpha = Math.sin(progress * Math.PI) * 0.16;
      ctx.fillStyle = "#e5d8be";
      ctx.beginPath();
      ctx.arc(x, y, 0.55 + (index % 3) * 0.2, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  };

  const animate = (now: number) => {
    const delta = previousTime ? Math.min(now - previousTime, 64) : 0;
    previousTime = now;
    elapsed += delta;
    // Exponential damping is time-based, independent of 60/120/144 Hz displays.
    const damping = 1 - Math.exp(-delta / 220);
    offsetX += (pointerX - offsetX) * damping;
    offsetY += (pointerY - offsetY) * damping;
    world.style.transform = `translate3d(${offsetX.toFixed(3)}px, ${offsetY.toFixed(3)}px, 0)`;
    draw(now);
    frame = requestAnimationFrame(animate);
  };

  const syncPlayback = () => {
    const running = visible && !document.hidden && !reducedMotion.matches && !manuallyPaused;
    hero.dataset.motion = running ? "running" : "paused";
    if (running && !frame) {
      previousTime = 0;
      frame = requestAnimationFrame(animate);
    } else if (!running) {
      cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
      if (reducedMotion.matches) {
        pointerX = pointerY = offsetX = offsetY = 0;
        world.style.transform = "translate3d(0, 0, 0)";
      }
      if (visible && !document.hidden && reducedMotion.matches) draw(performance.now(), true);
    }
  };

  const resize = () => {
    width = hero.clientWidth;
    height = hero.clientHeight;
    // A full-height artboard can exceed canvas area limits even with DPR <= 2.
    // Keep CSS geometry unchanged and bound backing-store allocation to 8 MP.
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(8_000_000 / Math.max(1, width * height)));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const imageWidth = poster.naturalWidth;
    const imageHeight = poster.naturalHeight;
    if (imageWidth && imageHeight) {
      const cover = Math.max(width / imageWidth, height / imageHeight) * 1.06;
      artworkWidth = imageWidth * cover;
      artworkHeight = imageHeight * cover;
      imageLeft = (width - artworkWidth) / 2;
      // object-position is applied before the image's centered 1.06 transform.
      const coverHeight = artworkHeight / 1.06;
      imageTop = ((height - coverHeight) * HERO_ARTWORK.objectPositionY - height / 2) * 1.06 + height / 2;
      for (const [name, point] of [["sun", HERO_ARTWORK.sun], ["peak", HERO_ARTWORK.peak]] as const) {
        world.style.setProperty(`--${name}-x`, `${imageLeft + point.x * artworkWidth}px`);
        world.style.setProperty(`--${name}-y`, `${imageTop + point.y * artworkHeight}px`);
      }
    }
    // A deterministic field avoids a distracting reshuffle on pause/resume.
    let seed = 1989;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const count = Math.max(50, Math.min(130, Math.round(width * height / 12000)));
    stars = [];
    for (let attempts = 0; stars.length < count && attempts < count * 100; attempts++) {
      const x = random();
      const y = random() ** 1.15 * 0.69;
      const sourceX = (x * width - imageLeft) / artworkWidth;
      const sourceY = (y * height - imageTop) / artworkHeight;
      const boundaryIndex = HERO_ARTWORK.skyLine.findIndex(([pointX]) => pointX >= sourceX);
      if (boundaryIndex < 1) continue;
      const [leftX, leftY] = HERO_ARTWORK.skyLine[boundaryIndex - 1];
      const [rightX, rightY] = HERO_ARTWORK.skyLine[boundaryIndex];
      const boundary = leftY + (rightY - leftY) * (sourceX - leftX) / (rightX - leftX);
      if (sourceY < 0 || sourceY >= boundary - 0.01) continue;
      const heroStar = stars.length % 10 === 0;
      stars.push({
        x, y, radius: heroStar ? 1.3 + random() * 0.6 : 0.45 + random() ** 2 * 0.85,
        phase: random() * TAU, period: 5000 + random() * 9000,
        warm: random() < 0.24, hero: heroStar,
      });
    }
    draw(performance.now(), reducedMotion.matches || manuallyPaused);
  };

  const movePointer = (event: PointerEvent) => {
    if (!finePointer.matches || reducedMotion.matches || manuallyPaused || document.hidden || !visible) return;
    const bounds = hero.getBoundingClientRect();
    // Keep within the 3% per-edge overscan even in a narrow fine-pointer window.
    const limitX = Math.min(10, width * 0.024);
    const limitY = Math.min(10, height * 0.024);
    pointerX = Math.max(-limitX, Math.min(limitX, ((event.clientX - bounds.left) / width - 0.5) * -2 * limitX));
    pointerY = Math.max(-limitY, Math.min(limitY, ((event.clientY - bounds.top) / height - 0.5) * -2 * limitY));
  };
  const resetPointer = () => { pointerX = pointerY = 0; };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) resetPointer();
    syncPlayback();
  });
  const resizeObserver = new ResizeObserver(resize);
  observer.observe(hero);
  resizeObserver.observe(hero);
  poster.addEventListener("load", resize);
  hero.addEventListener("pointermove", movePointer, { passive: true });
  hero.addEventListener("pointerleave", resetPointer);
  document.addEventListener("visibilitychange", syncPlayback);
  reducedMotion.addEventListener("change", syncPlayback);
  window.addEventListener("resize", resize, { passive: true });
  resize();
  syncPlayback();

  const stop = () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    resizeObserver.disconnect();
    poster.removeEventListener("load", resize);
    hero.removeEventListener("pointermove", movePointer);
    hero.removeEventListener("pointerleave", resetPointer);
    document.removeEventListener("visibilitychange", syncPlayback);
    reducedMotion.removeEventListener("change", syncPlayback);
    window.removeEventListener("resize", resize);
    hero.dataset.motion = "paused";
    world.style.transform = "translate3d(0, 0, 0)";
  };
  stop.setPaused = (value: boolean) => {
    manuallyPaused = value;
    syncPlayback();
  };
  return stop;
}
