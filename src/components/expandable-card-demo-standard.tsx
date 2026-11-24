"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Info, X } from "lucide-react";
import { useOutsideClick } from "@/hooks/use-outside-click";
import { CERTIFICATIONS, type CertificationItem } from "@/data/certifications";

/**
 * Expandable Certifications showcase powered by the Aceternity Expandable Card pattern.
 * Vertical numbered cards open into a responsive modal previewing the exact certificate and details.
 */
export default function CertificationsExpandable() {
  const [active, setActive] = useState<CertificationItem | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const wasActiveRef = useRef(false);
  const id = useId();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActive(null);
      }
    }

    if (active) {
      wasActiveRef.current = true;
      document.body.style.overflow = "hidden";
      window.dispatchEvent(new CustomEvent("portfolio-chat-toggle", { detail: { open: true } }));
      window.addEventListener("keydown", onKeyDown);
      return () => {
        window.removeEventListener("keydown", onKeyDown);
      };
    }

    if (wasActiveRef.current) {
      wasActiveRef.current = false;
      document.body.style.overflow = "";
      window.dispatchEvent(new CustomEvent("portfolio-chat-toggle", { detail: { open: false } }));
    }

    return undefined;
  }, [active]);

  useEffect(() => {
    return () => {
      if (wasActiveRef.current) {
        document.body.style.overflow = "";
        window.dispatchEvent(new CustomEvent("portfolio-chat-toggle", { detail: { open: false } }));
      }
    };
  }, []);

  useOutsideClick(modalRef, () => setActive(null));

  const modalLayer =
    typeof document !== "undefined"
      ? createPortal(
          <>
            <AnimatePresence>
              {active && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className="cert-modal-backdrop"
                  aria-hidden="true"
                />
              )}
            </AnimatePresence>

            <AnimatePresence>
              {active && (
                <div className="cert-modal-wrap" role="dialog" aria-modal="true" aria-label={active.fullTitle}>
                  <motion.div
                    layoutId={`cert-card-${active.id}-${id}`}
                    ref={modalRef}
                    data-lenis-prevent=""
                    className="cert-modal"
                  >
                    <motion.div layoutId={`cert-media-${active.id}-${id}`} className="cert-modal__media">
                      <span className="cert-modal__num mono" aria-hidden="true">
                        {active.num}
                      </span>
                      <button
                        type="button"
                        className="cert-modal__close"
                        onClick={() => setActive(null)}
                        aria-label="Close certificate preview"
                      >
                        <X size={16} strokeWidth={2.2} aria-hidden="true" />
                      </button>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={active.src}
                        alt={`${active.fullTitle} ${active.issuer}`}
                        className="cert-modal__img"
                        decoding="async"
                      />
                    </motion.div>

                    <div className="cert-modal__body">
                      <div className="cert-modal__head">
                        <div className="cert-modal__head-text">
                          <motion.h3 layoutId={`cert-title-${active.id}-${id}`} className="cert-modal__title">
                            {active.fullTitle}
                          </motion.h3>
                          <motion.p layoutId={`cert-issuer-${active.id}-${id}`} className="cert-modal__issuer">
                            {active.issuer}
                          </motion.p>
                        </div>

                        <motion.button
                          type="button"
                          layoutId={`cert-btn-${active.id}-${id}`}
                          className="cert-see-btn cert-see-btn--active"
                          onClick={() => setActive(null)}
                        >
                          <Info size={14} strokeWidth={2.2} aria-hidden="true" />
                          <span>Close</span>
                        </motion.button>
                      </div>

                      <p className="cert-modal__meta mono">{active.meta}</p>

                      <motion.div
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="cert-modal__content"
                      >
                        <p>{active.summary}</p>
                        <ul className="cert-modal__highlights">
                          {active.highlights.map((point) => (
                            <li key={point}>{point}</li>
                          ))}
                        </ul>
                      </motion.div>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </>,
          document.body,
        )
      : null;

  return (
    <>
      {modalLayer}

      <ul className="cert-list">
        {CERTIFICATIONS.map((card) => (
          <motion.li
            layoutId={`cert-card-${card.id}-${id}`}
            key={card.id}
            className="cert-row"
            onClick={() => setActive(card)}
          >
            <div className="cert-row__left">
              <motion.div
                layoutId={`cert-media-${card.id}-${id}`}
                className="cert-row__num-tile"
                aria-hidden="true"
              >
                <span className="cert-row__num mono">{card.num}</span>
              </motion.div>

              <div className="cert-row__text">
                <motion.h3 layoutId={`cert-title-${card.id}-${id}`} className="cert-row__title">
                  {card.title}
                </motion.h3>
                <motion.p layoutId={`cert-issuer-${card.id}-${id}`} className="cert-row__issuer">
                  {card.issuer}
                </motion.p>
              </div>
            </div>

            <motion.button
              type="button"
              layoutId={`cert-btn-${card.id}-${id}`}
              className="cert-see-btn"
              onClick={(e) => {
                e.stopPropagation();
                setActive(card);
              }}
              aria-label={`See ${card.fullTitle} certificate`}
            >
              <Info size={14} strokeWidth={2.2} aria-hidden="true" />
              <span>See</span>
            </motion.button>
          </motion.li>
        ))}
      </ul>
    </>
  );
}
