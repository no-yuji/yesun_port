"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Flag, Pause, Play } from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { ActiveModal, InfoModal } from "@/components/InfoModal";
import {
  AntiGravityController,
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  FloatingBodyOptions,
  startAntiGravity,
} from "@/lib/antiGravity";

/** Little clouds & mist ribbons that get anti-gravity spring physics. */
const FLOATING_BODIES: Record<string, FloatingBodyOptions> = {
  mistDistant: { cx: 743, cy: 1338, halfW: 273, mass: 1.1, lift: 16, drift: 22, parallax: 0.6 },
  mistLeft: { cx: 350, cy: 1400, halfW: 225, mass: 0.8, lift: 12, drift: 26, parallax: 0.8 },
  mistMiddle: { cx: 643, cy: 1528, halfW: 170, mass: 0.7, lift: 14, drift: 20, parallax: 0.9 },
  cloudFoothills: { cx: 692, cy: 1465, halfW: 290, mass: 1.6, lift: 20, drift: 18, parallax: 0.5 },
  cloudValley: { cx: 1398, cy: 1856, halfW: 445, mass: 2.2, lift: 22, drift: 16, parallax: 0.4 },
};

const TWINKLE_STARS = [
  { x: 185, y: 84, size: 10, delay: "0s", duration: "4.2s" },
  { x: 462, y: 122, size: 13, delay: "1.1s", duration: "5.4s" },
  { x: 744, y: 98, size: 9, delay: "2.3s", duration: "4.8s" },
  { x: 612, y: 268, size: 12, delay: "0.7s", duration: "3.9s" },
  { x: 342, y: 318, size: 9, delay: "1.9s", duration: "5.1s" },
  { x: 248, y: 696, size: 11, delay: "0.4s", duration: "4.6s" },
  { x: 422, y: 554, size: 10, delay: "2.8s", duration: "5.0s" },
  { x: 106, y: 834, size: 12, delay: "1.5s", duration: "4.3s" },
  { x: 316, y: 952, size: 10, delay: "0.9s", duration: "5.6s" },
  { x: 544, y: 412, size: 8, delay: "2.1s", duration: "4.1s" },
];

export function PortfolioScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cloudCanvasRef = useRef<HTMLCanvasElement>(null);
  const cloudFallbackRef = useRef<HTMLDivElement>(null);
  const vaporCanvasRef = useRef<HTMLCanvasElement>(null);
  const moonRef = useRef<HTMLDivElement>(null);
  const bodyRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const scaleRef = useRef<number>(1);
  const [scale, setScale] = useState<number>(1);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const engineRef = useRef<AntiGravityController | null>(null);
  const checkpointRef = useRef<HTMLButtonElement>(null);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  scaleRef.current = scale;
  const bindBody = (key: keyof typeof FLOATING_BODIES) => (el: HTMLDivElement | null) => {
    bodyRefs.current[key] = el;
  };

  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      if (w > 0) setScale(w / DESIGN_WIDTH);
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener("resize", updateScale);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateScale);
    };
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  // Anti-gravity engine: WebGL cloud warp + floating ribbons + vapor particles
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || reducedMotion) return;
    const engine = startAntiGravity({
      stage,
      getScale: () => scaleRef.current,
      cloudCanvas: cloudCanvasRef.current,
      cloudFallback: cloudFallbackRef.current,
      vaporCanvas: vaporCanvasRef.current,
      moon: moonRef.current,
      bodies: Object.entries(FLOATING_BODIES).map(([key, opts]) => ({
        el: bodyRefs.current[key] ?? null,
        opts,
      })),
    });
    engineRef.current = engine;
    return () => {
      engine.stop();
      engineRef.current = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    engineRef.current?.setPaused(paused);
  }, [paused, reducedMotion]);

  const scrollToMountain = () => {
    const targetY = Math.round(920 * scale);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  return (
    <div
      className="scene-root relative min-h-screen w-full overflow-x-hidden bg-[#0a0b0d]"
      data-motion={paused || reducedMotion ? "paused" : "running"}
    >
      {/* Hero overlay: wordmark, headline, founder card and checkpoints.
          Floats over the top of the scene on tablet/desktop, stacks above it on phones. */}
      <section className="hero-overlay" aria-label="Yesun's portfolio">
        <div className="hero-shade" aria-hidden="true" />

        <header className="hero-header">
          <a className="hero-wordmark" href="/" aria-label="Yesun, home">
            Y<span>.</span>
          </a>
          <span className="hero-edition">A LITTLE CLOSER TO THE EXTRAORDINARY</span>
          <button
            type="button"
            className="hero-motion-toggle"
            aria-label={
              reducedMotion
                ? "Animation disabled by your reduced-motion preference"
                : paused
                  ? "Resume anti-gravity animation"
                  : "Pause anti-gravity animation"
            }
            aria-pressed={paused}
            disabled={reducedMotion}
            onClick={() => setPaused((value) => !value)}
          >
            {paused && !reducedMotion ? <Play size={13} /> : <Pause size={13} />}
            <span>{reducedMotion ? "Reduced motion" : paused ? "Resume motion" : "Pause motion"}</span>
          </button>
        </header>

        <div className="hero-content">
          <div className="hero-introduction">
            <p className="hero-eyebrow">
              <span /> DESIGNER · BUILDER · EXPLORER
            </p>
            <h1>
              {PORTFOLIO_DATA.hero.line1}
              <br />
              {PORTFOLIO_DATA.hero.line2}
            </h1>
            <button
              className="hero-read-more"
              type="button"
              onClick={() => setActiveModal({ type: "about" })}
            >
              {PORTFOLIO_DATA.hero.readMoreLabel} <ArrowUpRight size={16} />
            </button>
          </div>

          <button
            className="hero-founder"
            type="button"
            onClick={() => setActiveModal({ type: "lighten" })}
          >
            <img src="/assets/lighten-icon.svg" alt="" width={66} height={66} />
            <span>
              <span className="hero-founder-label">{PORTFOLIO_DATA.lightenCard.badge}</span>
              <span className="hero-founder-name">
                {PORTFOLIO_DATA.lightenCard.brand}
                {PORTFOLIO_DATA.lightenCard.suffix}
              </span>
              <span className="hero-founder-tagline">{PORTFOLIO_DATA.lightenCard.tagline}</span>
            </span>
            <ArrowUpRight className="hero-founder-arrow" size={19} />
          </button>
        </div>

        <footer className="hero-footer">
          <p>
            ROOTED IN CURIOSITY.
            <br />
            <span>ALWAYS LOOKING UP.</span>
          </p>
          <nav aria-label="Explore the portfolio" className="hero-checkpoints">
            {PORTFOLIO_DATA.flags.map((flag) => (
              <button
                ref={flag.id === "summit" ? checkpointRef : undefined}
                key={flag.id}
                type="button"
                onClick={() => setActiveModal({ type: "flag", flagId: flag.id })}
              >
                <Flag size={12} aria-hidden="true" />
                <span className="hero-checkpoint-number">{flag.number}</span>
                {flag.label}
              </button>
            ))}
          </nav>
        </footer>
      </section>

      {/* Main Proportional Figma Composition Stage (1440 x 2796) */}
      <div
        ref={containerRef}
        className="relative w-full overflow-hidden bg-[#0a0b0d]"
        style={{
          height: `${Math.round(DESIGN_HEIGHT * scale)}px`,
        }}
      >
        <div
          ref={stageRef}
          className="relative origin-top-left bg-[#0a0b0d]"
          style={{
            width: `${DESIGN_WIDTH}px`,
            height: `${DESIGN_HEIGHT}px`,
            transform: `scale(${scale})`,
          }}
        >
          {/* Starfield 1:2 (top) */}
          <div
            className="pointer-events-none absolute left-0 top-[12px] h-[1012px] w-[1440px]"
            aria-hidden="true"
          >
            <img
              src="/assets/starfield-top.svg"
              alt=""
              width={1440}
              height={1012}
              className="block h-full w-full"
            />
          </div>

          {/* Starfield 4:227 (mid) */}
          <div
            className="pointer-events-none absolute left-0 top-[907px] h-[1024px] w-[1440px]"
            aria-hidden="true"
          >
            <img
              src="/assets/starfield-mid.svg"
              alt=""
              width={1440}
              height={1024}
              className="block h-full w-full"
            />
          </div>

          {/* Subtle animated twinkling star accents */}
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
          >
            {TWINKLE_STARS.map((star, idx) => (
              <span
                key={idx}
                className="animate-twinkle absolute block rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.85)]"
                style={
                  {
                    left: `${star.x}px`,
                    top: `${star.y}px`,
                    width: `${Math.max(2, star.size / 4)}px`,
                    height: `${Math.max(2, star.size / 4)}px`,
                    "--twinkle-delay": star.delay,
                    "--twinkle-duration": star.duration,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          {/* Cloud Illustration (1:8 .. 4:3002) – static fallback, hidden once WebGL takes over */}
          <div
            ref={cloudFallbackRef}
            className="pointer-events-none absolute left-0 top-0 h-[2796px] w-[1440px]"
            aria-hidden="true"
          >
            <img
              src="/assets/clouds.svg"
              alt=""
              width={1440}
              height={2796}
              className="block h-full w-full"
            />
          </div>

          {/* Anti-gravity cloud bank (WebGL): the same illustration, warped live */}
          <canvas
            ref={cloudCanvasRef}
            className="pointer-events-none absolute left-0 top-0 block w-[1440px] opacity-0 transition-opacity duration-700 will-change-transform"
            aria-hidden="true"
          />

          {/* Mist • distant cream ribbon (24:47) */}
          <div
            ref={bindBody("mistDistant")}
            className="pointer-events-none absolute left-[470px] top-[1308px] h-[60px] w-[546px] will-change-transform"
            aria-hidden="true"
          >
            <img
              src="/assets/mist-distant.svg"
              alt=""
              width={546}
              height={60}
              className="block h-full w-full"
            />
          </div>

          {/* Full moon • Vector (18:2) – rising just behind the summit */}
          <div
            ref={moonRef}
            className="pointer-events-none absolute left-[839px] top-[995px] h-[300px] w-[300px] overflow-hidden rounded-[150px] opacity-85 will-change-transform"
            aria-hidden="true"
          >
            <img
              src="/assets/moon.png"
              alt=""
              width={300}
              height={300}
              className="block h-full w-full object-cover"
            />
          </div>

          {/* Breathing warm glow around the moon */}
          <div
            className="scene-sun-glow pointer-events-none absolute left-[989px] top-[1145px] h-[620px] w-[620px]"
            aria-hidden="true"
          />

          {/* Moonlight • cloud reflection (19:4) */}
          <div
            className="pointer-events-none absolute left-0 top-[265.84px] h-[2269.92px] w-[1440px] mix-blend-screen"
            style={{
              maskImage: "url('/assets/moonlight-mask.svg')",
              WebkitMaskImage: "url('/assets/moonlight-mask.svg')",
              maskRepeat: "no-repeat",
              WebkitMaskRepeat: "no-repeat",
              maskSize: "1440px 2269.92px",
              WebkitMaskSize: "1440px 2269.92px",
            }}
            aria-hidden="true"
          >
            <div
              className="absolute left-[704px] top-[589px] block h-[570px] w-[570px] rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, rgba(255,214,176,0.42) 0%, rgba(232,170,140,0.22) 28%, rgba(120,110,120,0.08) 55%, rgba(0,0,0,0) 72%)",
              }}
            />
          </div>

          {/* Everest (4:557) */}
          <div
            className="pointer-events-none absolute left-0 top-[360px] h-[2377px] w-[1440px]"
            aria-hidden="true"
          >
            <img
              src="/assets/everest.png"
              alt="Mount Everest illustration"
              width={1440}
              height={2377}
              className="block h-full w-full"
            />
          </div>

          {/* Anti-gravity vapor & ice motes (2D canvas) */}
          <canvas
            ref={vaporCanvasRef}
            className="pointer-events-none absolute left-0 top-0 block w-[1440px] will-change-transform"
            aria-hidden="true"
          />

          {/* Mist • left ridge ribbon (24:91) */}
          <div
            ref={bindBody("mistLeft")}
            className="will-change-transform pointer-events-none absolute left-[125px] top-[1388px] h-[25px] w-[450px]"
            aria-hidden="true"
          >
            <img
              src="/assets/mist-left.svg"
              alt=""
              width={450}
              height={25}
              className="block h-full w-full"
            />
          </div>

          {/* Mist • middle pale-gray ribbon (24:135) */}
          <div
            ref={bindBody("mistMiddle")}
            className="will-change-transform pointer-events-none absolute left-[473px] top-[1517px] h-[23px] w-[340px]"
            aria-hidden="true"
          >
            <img
              src="/assets/mist-middle.svg"
              alt=""
              width={340}
              height={23}
              className="block h-full w-full"
            />
          </div>

          {/* Drifting cloud · left foothills (17:4965) */}
          <div
            ref={bindBody("cloudFoothills")}
            className="will-change-transform pointer-events-none absolute left-[363.11px] top-[1357.22px] h-[215.22px] w-[657.63px] opacity-90"
            aria-hidden="true"
          >
            <div className="absolute inset-[35.19%_6%_31.36%_6.18%]">
              <img
                src="/assets/cloud-foothills.svg"
                alt=""
                width={577.52}
                height={72}
                className="block h-full w-full"
              />
            </div>
          </div>

          {/* Drifting cloud · sunlit valley (17:3) */}
          <div
            ref={bindBody("cloudValley")}
            className="will-change-transform pointer-events-none absolute left-[891.97px] top-[1690.63px] h-[331.11px] w-[1011.74px]"
            aria-hidden="true"
          >
            <div className="absolute inset-[35.19%_6%_31.36%_6.18%]">
              <img
                src="/assets/cloud-valley.svg"
                alt=""
                width={888.49}
                height={110.76}
                className="block h-full w-full"
              />
            </div>
          </div>

          {/* Three Interactive Info Flags on Mount Everest */}
          {PORTFOLIO_DATA.flags.map((flag) => {
            const isSelected =
              activeModal?.type === "flag" && activeModal.flagId === flag.id;
            return (
              <button
                key={flag.id}
                type="button"
                onClick={() =>
                  setActiveModal({ type: "flag", flagId: flag.id })
                }
                aria-label={`Open ${flag.label}: ${flag.title}`}
                style={{
                  left: `${flag.position.x}px`,
                  top: `${flag.position.y}px`,
                }}
                className="group absolute z-20 h-[118px] w-[86px] cursor-pointer text-left focus:outline-none"
              >
                {/* Soft beacon pulse at pole tip */}
                <span className="animate-flag-pulse pointer-events-none absolute bottom-[-4px] left-[-6px] h-4 w-4 rounded-full bg-[#e03824]/60" />
                <img
                  src="/assets/info-flag.svg"
                  alt=""
                  width={86}
                  height={118}
                  className={`animate-flag-sway block h-full w-full transition-transform duration-300 group-hover:scale-110 group-focus-visible:scale-110 ${
                    isSelected
                      ? "scale-110 drop-shadow-[0_0_16px_rgba(224,56,36,0.9)]"
                      : "drop-shadow-[0_6px_12px_rgba(0,0,0,0.5)] group-hover:drop-shadow-[0_0_14px_rgba(224,56,36,0.85)]"
                  }`}
                />
                {/* Tooltip label */}
                <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/15 bg-[#15171c]/90 px-3 py-1 text-[13px] font-medium text-white opacity-0 shadow-lg backdrop-blur-md transition-all duration-200 group-hover:-translate-y-1 group-hover:opacity-100 group-focus-visible:opacity-100">
                  {flag.label}
                </span>
              </button>
            );
          })}

        </div>
      </div>

      <InfoModal
        modal={activeModal}
        onClose={() => setActiveModal(null)}
        onSelectModal={setActiveModal}
        onScrollToMountain={scrollToMountain}
      />
    </div>
  );
}
