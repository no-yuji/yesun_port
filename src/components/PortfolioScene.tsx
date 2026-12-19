"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Flag, Pause, Play } from "lucide-react";
import { ActiveModal, InfoModal } from "@/components/InfoModal";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { startAtmosphere } from "@/lib/atmosphere";

// TYPOGRAPHY TOGGLE: set to false if the poster already includes the headline/card.
const SHOW_LIVE_TYPOGRAPHY = true;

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

  return (
    <>
      <section ref={heroRef} className="poster-hero" aria-label="Yesun's portfolio" tabIndex={-1}>
        <div ref={worldRef} className="hero-world" aria-hidden="true">
          <div className="hero-drift">
            <img
              ref={posterRef}
              className="hero-poster"
              src="/hero-poster.jpg"
              alt=""
              fetchPriority="high"
              decoding="async"
            />
            <div className="hero-sun-glow" />
            <div className="hero-peak-glow" />
            <canvas ref={canvasRef} className="hero-stars" />
            <div className="hero-mist hero-mist--near" />
            <div className="hero-mist hero-mist--middle" />
            <div className="hero-mist hero-mist--far" />
          </div>
        </div>
        <div className="hero-shade" aria-hidden="true" />

        <header className="hero-header">
          <a className="hero-wordmark" href="/" aria-label="Yesun, home">Y<span>.</span></a>
          <span className="hero-edition">A LITTLE CLOSER TO THE EXTRAORDINARY</span>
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
        </header>

        <div className={`hero-content${SHOW_LIVE_TYPOGRAPHY ? "" : " hero-content--hidden"}`}>
          <div className="hero-introduction">
            <p className="hero-eyebrow"><span /> DESIGNER · BUILDER · EXPLORER</p>
            <h1>{PORTFOLIO_DATA.hero.line1}<br />{PORTFOLIO_DATA.hero.line2}</h1>
            <button className="hero-read-more" type="button" onClick={() => setActiveModal({ type: "about" })}>
              {PORTFOLIO_DATA.hero.readMoreLabel} <ArrowUpRight size={16} />
            </button>
          </div>

          <button className="hero-founder" type="button" onClick={() => setActiveModal({ type: "lighten" })}>
            <img src="/assets/lighten-icon.svg" alt="" width={66} height={66} />
            <span>
              <span className="hero-founder-label">{PORTFOLIO_DATA.lightenCard.badge}</span>
              <span className="hero-founder-name">{PORTFOLIO_DATA.lightenCard.brand}{PORTFOLIO_DATA.lightenCard.suffix}</span>
              <span className="hero-founder-tagline">{PORTFOLIO_DATA.lightenCard.tagline}</span>
            </span>
            <ArrowUpRight className="hero-founder-arrow" size={19} />
          </button>
        </div>

        <footer className="hero-footer">
          <p>ROOTED IN CURIOSITY.<br /><span>ALWAYS LOOKING UP.</span></p>
          <nav aria-label="Explore the portfolio" className="hero-checkpoints">
            {PORTFOLIO_DATA.flags.map((flag) => (
              <button ref={flag.id === "summit" ? checkpointRef : undefined} key={flag.id} type="button" onClick={() => setActiveModal({ type: "flag", flagId: flag.id })}>
                <Flag size={12} aria-hidden="true" />
                <span className="hero-checkpoint-number">{flag.number}</span>
                {flag.label}
              </button>
            ))}
          </nav>
        </footer>
      </section>
      <InfoModal
        modal={activeModal}
        onClose={() => setActiveModal(null)}
        onSelectModal={setActiveModal}
        onScrollToMountain={() => checkpointRef.current?.focus()}
      />
    </>
  );
}
