import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import FlowerBouquet from '../components/FlowerBouquet';
import FloatingPetals from '../components/FloatingPetals';
import HeartExplosion from '../components/HeartExplosion';
import { HeartShape } from '../components/PetalArt';
import { PLAYFUL_MESSAGES } from '../data/messages';

export default function BouquetPage({
  onNext,
  playEffect,
  isMobile = false,
  reducedMotion = false,
}) {
  const [bouquetDone, setBouquetDone] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [exploding, setExploding] = useState(false);
  const [noPos, setNoPos] = useState(null);
  const anchorRef = useRef(null);
  const noRef = useRef(null);
  const lastEscapeRef = useRef(0);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const measureAnchor = useCallback(() => {
    if (!anchorRef.current) return;
    const r = anchorRef.current.getBoundingClientRect();
    setNoPos({ left: r.left, top: r.top });
  }, []);

  useLayoutEffect(() => {
    if (!bouquetDone) return;
    measureAnchor();
    const onResize = () => {
      setNoPos((prev) => {
        if (!prev) return prev;
        const w = noRef.current?.offsetWidth || 116;
        const h = noRef.current?.offsetHeight || 48;
        return {
          left: Math.max(10, Math.min(prev.left, window.innerWidth - w - 10)),
          top: Math.max(10, Math.min(prev.top, window.innerHeight - h - 10)),
        };
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [bouquetDone, measureAnchor]);

  const escapeNo = useCallback(
    (e) => {
      e?.preventDefault?.();
      if (exploding) return;
      const now = Date.now();
      if (now - lastEscapeRef.current < 220) return;
      lastEscapeRef.current = now;
      const btn = noRef.current;
      const w = btn?.offsetWidth || 116;
      const h = btn?.offsetHeight || 48;
      const pad = 14;
      const maxX = Math.max(pad, window.innerWidth - w - pad);
      const maxY = Math.max(pad, window.innerHeight - h - pad);
      // Sometimes head for a corner, otherwise pick a free random spot.
      let left;
      let top;
      if (Math.random() < 0.4) {
        const corners = [
          [pad, pad],
          [maxX, pad],
          [pad, maxY * 0.6],
          [maxX, maxY * 0.6],
          [pad, maxY],
          [maxX, maxY],
        ];
        const pick = corners[Math.floor(Math.random() * corners.length)];
        left = pick[0];
        top = pick[1];
      } else {
        left = pad + Math.random() * Math.max(0, maxX - pad);
        top = pad + Math.random() * Math.max(0, maxY - pad);
      }
      // Never cover the YES button.
      const yesRect = document.querySelector('.btn-yes')?.getBoundingClientRect();
      if (yesRect) {
        const overlap =
          left < yesRect.right + 12 &&
          left + w + 12 > yesRect.left &&
          top < yesRect.bottom + 12 &&
          top + h + 12 > yesRect.top;
        if (overlap) {
          left = yesRect.top > window.innerHeight / 2 ? pad : maxX;
          top = pad;
        }
      }
      setNoPos({ left, top });
      setAttempts((a) => Math.min(a + 1, PLAYFUL_MESSAGES.length + 3));
    },
    [exploding],
  );

  const handleYes = () => {
    if (exploding) return;
    setExploding(true);
    playEffect?.('celebration');
    timers.current.push(setTimeout(() => onNext?.('birthday'), reducedMotion ? 700 : 1750));
  };

  const message =
    attempts === 0
      ? 'Ready to make this birthday a little more special, babe? ❤️'
      : PLAYFUL_MESSAGES[Math.min(attempts - 1, PLAYFUL_MESSAGES.length - 1)];

  const maxYesScale = isMobile ? (typeof window !== 'undefined' && window.innerWidth <= 360 ? 1.18 : 1.32) : 1.65;
  const yesScale = Math.min(maxYesScale, 1 + attempts * (isMobile ? 0.08 : 0.12));

  return (
    <section className="stage stage--bouquet" aria-labelledby="bouquet-title">
      {exploding && (
        <>
          <HeartExplosion count={70} isMobile={isMobile} />
          <FloatingPetals count={isMobile ? 26 : 48} seed={99} intensity="heavy" />
        </>
      )}

      <div className="stage-inner bouquet-inner">
        <span className="section-eyebrow">A bouquet, just for you</span>
        <h1 id="bouquet-title" className="display-title display-title--compact">
          Flowers For My Favourite Girl <span className="heart-ink">❤️</span>
        </h1>

        <FlowerBouquet
          onComplete={() => setBouquetDone(true)}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
        />

        <AnimatePresence>
          {bouquetDone && (
            <motion.div
              className="yes-no-area"
              initial={reducedMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <p className="playful-message" key={message}>
                {message}
              </p>

              <div className="yes-no-row">
                <motion.button
                  type="button"
                  className="btn btn-primary btn-large btn-yes"
                  onClick={handleYes}
                  animate={{ scale: yesScale }}
                  transition={{ type: 'spring', stiffness: 190, damping: 16 }}
                  whileHover={reducedMotion ? undefined : { scale: yesScale + 0.04 }}
                  whileTap={{ scale: yesScale * 0.96 }}
                >
                  <Heart size={18} fill="currentColor" aria-hidden="true" />
                  YES, LET&apos;S GO ❤️
                </motion.button>

                {/* Invisible anchor keeps the layout steady while NO is fixed & playful */}
                <span ref={anchorRef} className="no-anchor" aria-hidden="true" />
              </div>

              {noPos && !exploding && (
                <motion.button
                  ref={noRef}
                  type="button"
                  className="btn btn-soft btn-no"
                  style={{ position: 'fixed', left: noPos.left, top: noPos.top, zIndex: 45 }}
                  onMouseEnter={escapeNo}
                  onPointerDown={escapeNo}
                  onTouchStart={escapeNo}
                  onClick={escapeNo}
                  animate={{ left: noPos.left, top: noPos.top }}
                  transition={reducedMotion ? { duration: 0.05 } : { type: 'spring', stiffness: 280, damping: 22 }}
                  aria-label="No (it will run away)"
                >
                  NO 🙈
                </motion.button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {attempts > 0 && !exploding && (
          <div className="playful-hearts" aria-hidden="true" key={`hearts-${attempts}`}>
            {Array.from({ length: reducedMotion ? 2 : 6 }, (_, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 0, scale: 0.4 }}
                animate={{ opacity: [0, 1, 0], y: -70 - i * 12, x: (i - 2.5) * 22, scale: 1.1 }}
                transition={{ duration: 1.1, delay: i * 0.06 }}
              >
                <HeartShape color={i % 2 ? '#B83250' : '#EFA4BE'} />
              </motion.span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
