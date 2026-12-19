"use client";

import { useEffect, useRef, useState } from "react";
import { Flag } from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { ActiveModal, InfoModal } from "@/components/InfoModal";
import {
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

  // Anti-gravity engine: WebGL cloud warp + floating ribbons + vapor particles
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    return startAntiGravity({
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
  }, []);

  const scrollToMountain = () => {
    const targetY = Math.round(920 * scale);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden bg-[#0a0b0d]"
      onClickCapture={(event) => {
        // Safari does not focus pointer-clicked buttons. Focus the opener before
        // its handler mounts the dialog so closing can restore the right button.
        if (!activeModal && event.target instanceof Element) {
          event.target.closest<HTMLButtonElement>("button")?.focus({ preventScroll: true });
        }
      }}
    >
      {/* Mobile-friendly hero header (< 640px) so typography & card stay crisp on phones */}
      <section className="relative z-20 px-5 pb-6 pt-12 sm:hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-75"
          style={{
            backgroundImage: "url('/assets/starfield-top.svg')",
            backgroundSize: "cover",
            backgroundPosition: "top center",
          }}
        />
        <div className="relative">
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-[52px] font-bold leading-[1.02] tracking-tight text-white">
            <span className="block">{PORTFOLIO_DATA.hero.line1}</span>
            <span className="block">{PORTFOLIO_DATA.hero.line2}</span>
          </h1>
          <button
            type="button"
            onClick={() => setActiveModal({ type: "about" })}
            className="mt-3 inline-block text-sm text-white underline underline-offset-4 transition hover:text-[#d4b62e]"
          >
            {PORTFOLIO_DATA.hero.readMoreLabel}
          </button>

          <button
            type="button"
            onClick={() => setActiveModal({ type: "lighten" })}
            className="mt-6 flex w-full items-center gap-4 rounded-[30px] border border-white/10 bg-[rgba(56,58,61,0.75)] p-3.5 text-left backdrop-blur-md transition hover:border-[#d4b62e]/40"
          >
            <img
              src="/assets/lighten-icon.svg"
              alt="Lighten app icon"
              className="h-24 w-24 shrink-0 rounded-[22px]"
            />
            <div>
              <p className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold leading-tight tracking-[-0.02em] text-[#d4b62e]">
                {PORTFOLIO_DATA.lightenCard.badge}{" "}
                <span className="underline decoration-[#ffbc02]/40 decoration-dotted">
                  {PORTFOLIO_DATA.lightenCard.brand}
                </span>
                {PORTFOLIO_DATA.lightenCard.suffix}
              </p>
              <p className="mt-1.5 text-xs font-light italic text-white">
                {PORTFOLIO_DATA.lightenCard.tagline}
              </p>
            </div>
          </button>
        </div>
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

          {/* Desktop/Tablet Hero Typography & Lighten Card (hidden on <640px where mobile header is shown) */}
          <div className="hidden sm:block">
            {/* YOU FOUND YESUN. (1:2969) */}
            <h1 className="absolute left-[26px] top-[194.17px] w-[668px] font-[family-name:var(--font-space-grotesk)] text-[109.511px] font-bold leading-[1.15] text-white">
              <span className="block">{PORTFOLIO_DATA.hero.line1}</span>
              <span className="block">{PORTFOLIO_DATA.hero.line2}</span>
            </h1>

            {/* read more.. (1:2976) */}
            <button
              type="button"
              onClick={() => setActiveModal({ type: "about" })}
              className="absolute left-[36px] top-[448.67px] cursor-pointer font-[family-name:var(--font-work-sans)] text-[13px] font-normal leading-normal tracking-[-0.26px] text-white underline [text-decoration-skip-ink:none] [text-underline-position:from-font] transition hover:text-[#d4b62e]"
            >
              {PORTFOLIO_DATA.hero.readMoreLabel}
            </button>

            {/* Curved arrow pointing down (1:2978) */}
            <button
              type="button"
              onClick={scrollToMountain}
              aria-label="Scroll down to mountain"
              className="absolute left-[12.35px] top-[466.49px] z-10 h-[466.09px] w-[183.54px] cursor-pointer opacity-90 transition hover:opacity-100"
            >
              <img
                src="/assets/arrow-down.svg"
                alt=""
                width={184.53}
                height={466.91}
                className="block h-full w-full"
              />
            </button>

            {/* Lighten Founder Card (44:3437 + 1:2970) */}
            <button
              type="button"
              onClick={() => setActiveModal({ type: "lighten" })}
              className="group absolute left-[31px] top-[497.73px] z-20 flex min-h-[184.97px] w-[355px] cursor-pointer flex-col items-end justify-center rounded-[39.237px] border border-white/5 bg-[rgba(56,58,61,0.75)] py-[24px] pl-[50px] pr-[6px] text-left backdrop-blur-md transition duration-300 hover:border-[#d4b62e]/40 hover:bg-[rgba(62,65,69,0.85)] hover:shadow-[0_18px_50px_rgba(0,0,0,0.45)]"
            >
              {/* App icon (1:2970) */}
              <img
                src="/assets/lighten-icon.svg"
                alt="Lighten app icon"
                width={190}
                height={190}
                className="pointer-events-none absolute left-[-4px] top-[-2.73px] h-[190px] w-[190px] transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="flex w-[156px] flex-col gap-[4px]">
                <p className="font-[family-name:var(--font-space-grotesk)] text-[26.246px] font-bold leading-normal tracking-[-0.5249px] text-[#d4b62e]">
                  <span>{PORTFOLIO_DATA.lightenCard.badge} </span>
                  <span className="underline decoration-[#ffbc02]/38 decoration-[3%] decoration-dotted [text-decoration-skip-ink:none]">
                    {PORTFOLIO_DATA.lightenCard.brand}
                  </span>
                  <span>{PORTFOLIO_DATA.lightenCard.suffix}</span>
                </p>
                <p className="h-[30px] font-[family-name:var(--font-work-sans)] text-[11.595px] font-light italic leading-normal tracking-[-0.2319px] text-white">
                  {PORTFOLIO_DATA.lightenCard.tagline}
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Subtle floating bottom expedition bar */}
      <nav
        aria-label="Mountain checkpoints"
        className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/12 bg-[#121419]/85 p-1.5 shadow-2xl backdrop-blur-xl"
      >
        {PORTFOLIO_DATA.flags.map((flag) => (
          <button
            key={flag.id}
            type="button"
            onClick={() => setActiveModal({ type: "flag", flagId: flag.id })}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <Flag className="h-3 w-3 text-[#e03824]" />
            <span className="hidden xs:inline sm:inline">{flag.label}</span>
            <span className="sm:hidden">{flag.number}</span>
          </button>
        ))}
      </nav>

      <InfoModal
        modal={activeModal}
        onClose={() => setActiveModal(null)}
        onSelectModal={setActiveModal}
      />
    </div>
  );
}
