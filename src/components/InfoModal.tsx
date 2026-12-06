"use client";

import { useEffect } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Flag, Sparkles, X } from "lucide-react";
import { FlagSection, PORTFOLIO_DATA } from "@/data/portfolio";

export type ActiveModal =
  | { type: "flag"; flagId: FlagSection["id"] }
  | { type: "about" }
  | { type: "lighten" }
  | null;

interface InfoModalProps {
  modal: ActiveModal;
  onClose: () => void;
  onSelectModal: (modal: ActiveModal) => void;
  onScrollToMountain: () => void;
}

export function InfoModal({
  modal,
  onClose,
  onSelectModal,
  onScrollToMountain,
}: InfoModalProps) {
  useEffect(() => {
    if (!modal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modal, onClose]);

  if (!modal) return null;

  const flags = PORTFOLIO_DATA.flags;
  const activeFlagIndex =
    modal.type === "flag"
      ? flags.findIndex((f) => f.id === modal.flagId)
      : -1;
  const activeFlag = activeFlagIndex >= 0 ? flags[activeFlagIndex] : null;

  const handleStepFlag = (dir: -1 | 1) => {
    if (activeFlagIndex < 0) return;
    const nextIdx = (activeFlagIndex + dir + flags.length) % flags.length;
    onSelectModal({ type: "flag", flagId: flags[nextIdx].id });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-xl overflow-hidden rounded-[28px] border border-white/15 bg-[#15171c]/95 p-6 text-white shadow-2xl backdrop-blur-xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/75 transition hover:border-white/25 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {activeFlag && (
          <div>
            <div className="mb-4 flex items-center gap-2.5 pr-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c92012]/20 px-3 py-1 text-xs font-medium text-[#ff6f5c] ring-1 ring-[#e03824]/40">
                <Flag className="h-3.5 w-3.5" />
                {activeFlag.number} · {activeFlag.elevation}
              </span>
            </div>

            <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {activeFlag.title}
            </h2>
            <p className="mt-1 text-sm italic text-[#d4b62e]">
              {activeFlag.subtitle}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">
              {activeFlag.description}
            </p>

            <div className="mt-6 space-y-3">
              {activeFlag.highlights.map((item) => {
                const cardBody = (
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
                          {item.title}
                        </h3>
                        {item.tag && (
                          <span className="rounded-full bg-white/8 px-2 py-0.5 text-[11px] font-medium text-white/70">
                            {item.tag}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-white/70">
                        {item.detail}
                      </p>
                    </div>
                    {item.href && (
                      <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-[#d4b62e] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    )}
                  </div>
                );

                return item.href ? (
                  <a
                    key={item.title}
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={item.href.startsWith("http") ? "noreferrer" : undefined}
                    className="group block rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition hover:border-[#d4b62e]/40 hover:bg-white/[0.07]"
                  >
                    {cardBody}
                  </a>
                ) : (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                  >
                    {cardBody}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => handleStepFlag(-1)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev flag
              </button>
              <div className="flex items-center gap-1.5">
                {flags.map((flag) => (
                  <button
                    key={flag.id}
                    type="button"
                    onClick={() =>
                      onSelectModal({ type: "flag", flagId: flag.id })
                    }
                    className={`h-2 rounded-full transition-all ${
                      flag.id === activeFlag.id
                        ? "w-6 bg-[#d4b62e]"
                        : "w-2 bg-white/25 hover:bg-white/50"
                    }`}
                    aria-label={`Jump to ${flag.label}`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => handleStepFlag(1)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                Next flag
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {modal.type === "about" && (
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium tracking-wider text-white/80">
              <Sparkles className="h-3.5 w-3.5 text-[#d4b62e]" />
              {PORTFOLIO_DATA.aboutModal.eyebrow}
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {PORTFOLIO_DATA.aboutModal.title}
            </h2>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-white/80 sm:text-base">
              {PORTFOLIO_DATA.aboutModal.bio.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {PORTFOLIO_DATA.aboutModal.quickStats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5"
                >
                  <p className="text-[11px] uppercase tracking-wider text-white/50">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-xs font-medium text-white sm:text-sm">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-5">
              {flags.map((flag) => (
                <button
                  key={flag.id}
                  type="button"
                  onClick={() =>
                    onSelectModal({ type: "flag", flagId: flag.id })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e03824]/40 bg-[#c92012]/15 px-3.5 py-1.5 text-xs font-medium text-[#ff8675] transition hover:bg-[#c92012]/30"
                >
                  <Flag className="h-3 w-3" />
                  {flag.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onScrollToMountain();
                }}
                className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#0a0b0d] transition hover:bg-[#d4b62e]"
              >
                Explore Mountain
              </button>
            </div>
          </div>
        )}

        {modal.type === "lighten" && (
          <div>
            <div className="flex items-center gap-4">
              <img
                src="/assets/lighten-icon.svg"
                alt="Lighten app icon"
                className="h-20 w-20 shrink-0 rounded-2xl"
              />
              <div>
                <p className="font-[family-name:var(--font-space-grotesk)] text-xs font-bold tracking-wider text-[#d4b62e]">
                  {PORTFOLIO_DATA.lightenCard.badge}{" "}
                  <span className="underline decoration-[#ffbc02]/50 decoration-dotted">
                    {PORTFOLIO_DATA.lightenCard.brand}
                  </span>
                  {PORTFOLIO_DATA.lightenCard.suffix}
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white sm:text-3xl">
                  Lighten
                </h2>
                <p className="mt-0.5 text-sm italic text-white/75">
                  {PORTFOLIO_DATA.lightenCard.tagline}
                </p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-white/80 sm:text-base">
              {PORTFOLIO_DATA.lightenCard.description}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={() => onSelectModal({ type: "flag", flagId: "ridge" })}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#d4b62e] px-4 py-2 text-xs font-semibold text-[#0a0b0d] transition hover:bg-[#e5c840]"
              >
                View Projects & Work
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onSelectModal({ type: "flag", flagId: "basecamp" })
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white transition hover:bg-white/10"
              >
                Get in Touch
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
