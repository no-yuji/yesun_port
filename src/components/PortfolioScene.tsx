"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Flag, Pause, Play } from "lucide-react";
import { ActiveModal, InfoModal } from "@/components/InfoModal";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { startAtmosphere } from "@/lib/atmosphere";

// TYPOGRAPHY TOGGLE: set to false if the poster already includes the headline/card.
const SHOW_LIVE_TYPOGRAPHY = true;
const DESIGN_WIDTH = 1440;
const DESIGN_HEIGHT = 2796;

function Introduction({ onAbout }: { onAbout: () => void }) {
  return (
    <div className="hero-introduction">
      <p className="hero-eyebrow"><span /> DESIGNER · BUILDER · EXPLORER</p>
      <h1>{PORTFOLIO_DATA.hero.line1}<br />{PORTFOLIO_DATA.hero.line2}</h1>
      <button className="hero-read-more" type="button" onClick={onAbout}>
        {PORTFOLIO_DATA.hero.readMoreLabel} <ArrowUpRight size={16} />
      </button>
    </div>
  );
}

function FounderCard({ onOpen }: { onOpen: () => void }) {
  return (
    <button className="hero-founder" type="button" onClick={onOpen}>
      <img src="/assets/lighten-icon.svg" alt="" width={66} height={66} />
      <span>
        <span className="hero-founder-label">{PORTFOLIO_DATA.lightenCard.badge}</span>
        <span className="hero-founder-name">{PORTFOLIO_DATA.lightenCard.brand}{PORTFOLIO_DATA.lightenCard.suffix}</span>
        <span className="hero-founder-tagline">{PORTFOLIO_DATA.lightenCard.tagline}</span>
      </span>
      <ArrowUpRight className="hero-founder-arrow" size={19} />
    </button>
  );
}

export function PortfolioScene() {
  const heroRef = useRef<HTMLElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const checkpointRef = useRef<HTMLButtonElement>(null);
  const atmosphereRef = useRef<ReturnType<typeof startAtmosphere>>(undefined);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    const world = worldRef.current;
    const poster = posterRef.current;
    const canvas = canvasRef.current;
    if (!hero || !world || !poster || !canvas) return;
    const stop = startAtmosphere({ hero, world, poster, canvas, paused: false });
    atmosphereRef.current = stop;
    return () => { stop?.(); atmosphereRef.current = undefined; };
  }, []);

  useEffect(() => {
    atmosphereRef.current?.setPaused(paused);
  }, [paused]);

  const scrollToMountain = () => {
    const hero = heroRef.current;
    if (!hero) return;
    // Keep the original 920-design-pixel destination, including the mobile intro.
    const top = window.scrollY + hero.getBoundingClientRect().top + 920 * hero.clientWidth / DESIGN_WIDTH;
    checkpointRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
  };

  const openAbout = () => setActiveModal({ type: "about" });
  const openLighten = () => setActiveModal({ type: "lighten" });

  return (
    <div className={`portfolio-page${SHOW_LIVE_TYPOGRAPHY ? "" : " scene-typography-off"}`}>
      {/* Original mobile flow: readable intro/card above the full mountain scene. */}
      <section className="hero-mobile-intro" aria-label="Introduction">
        <Introduction onAbout={openAbout} />
        <FounderCard onOpen={openLighten} />
      </section>

      {/* Original 1440 × 2796 document proportions: scroll through all the artwork. */}
      <section ref={heroRef} className="poster-hero" aria-label="Yesun's mountain portfolio">
        <div ref={worldRef} className="hero-world" aria-hidden="true">
          <div className="hero-drift">
            <img ref={posterRef} className="hero-poster" src="/hero-poster.jpg" alt="" fetchPriority="high" decoding="async" />
            <div className="hero-sun-glow" />
            <div className="hero-peak-glow" />
            <canvas ref={canvasRef} className="hero-stars" />
            <div className="hero-mist hero-mist--near" />
            <div className="hero-mist hero-mist--middle" />
            <div className="hero-mist hero-mist--far" />
          </div>
        </div>
        <div className="hero-shade" aria-hidden="true" />

        <div className="hero-desktop-intro">
          <Introduction onAbout={openAbout} />
          <button className="hero-scroll-arrow" type="button" onClick={scrollToMountain} aria-label="Scroll down to mountain">
            <img src="/assets/arrow-down.svg" alt="" width={184} height={467} />
          </button>
          <FounderCard onOpen={openLighten} />
        </div>

        {/* Restore the original data-driven flag locations and modal actions. */}
        {PORTFOLIO_DATA.flags.map((flag) => (
          <button
            ref={flag.id === "summit" ? checkpointRef : undefined}
            key={flag.id}
            type="button"
            className="mountain-flag"
            aria-label={`Open ${flag.label}: ${flag.title}`}
            aria-pressed={activeModal?.type === "flag" && activeModal.flagId === flag.id}
            style={{ left: `${flag.position.x / DESIGN_WIDTH * 100}%`, top: `${flag.position.y / DESIGN_HEIGHT * 100}%` }}
            onClick={() => setActiveModal({ type: "flag", flagId: flag.id })}
          >
            <span className="mountain-flag-beacon" />
            <img src="/assets/info-flag.svg" alt="" width={86} height={118} />
            <span className="mountain-flag-label">{flag.label}</span>
          </button>
        ))}
      </section>

      {/* Keep the original fixed expedition bar reachable throughout the scroll. */}
      <nav aria-label="Mountain checkpoints" className="hero-checkpoints">
        {PORTFOLIO_DATA.flags.map((flag) => (
          <button key={flag.id} type="button" onClick={() => setActiveModal({ type: "flag", flagId: flag.id })}>
            <Flag size={12} aria-hidden="true" />
            <span className="hero-checkpoint-label">{flag.label}</span>
            <span className="hero-checkpoint-number">{flag.number}</span>
          </button>
        ))}
      </nav>

      <button
        type="button"
        className="hero-motion-toggle"
        aria-label={reducedMotion ? "Animation disabled by your reduced-motion preference" : paused ? "Resume atmospheric animation" : "Pause atmospheric animation"}
        aria-pressed={paused}
        disabled={reducedMotion}
        onClick={() => setPaused((value) => !value)}
      >
        {paused && !reducedMotion ? <Play size={13} /> : <Pause size={13} />}
        <span>{reducedMotion ? "Reduced motion" : paused ? "Resume motion" : "Pause motion"}</span>
      </button>

      <InfoModal
        modal={activeModal}
        onClose={() => setActiveModal(null)}
        onSelectModal={setActiveModal}
        onScrollToMountain={scrollToMountain}
      />
    </div>
  );
}
