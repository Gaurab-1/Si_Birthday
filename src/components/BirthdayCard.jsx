import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Flame, Sparkles } from 'lucide-react';
import { BIRTHDAY_HIGHLIGHTS, BIRTHDAY_MESSAGE } from '../data/messages';

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const HIGHLIGHT_RE = new RegExp(`(${BIRTHDAY_HIGHLIGHTS.map(escapeRegex).join('|')})`, 'g');

function HighlightedText({ text }) {
  return text.split(HIGHLIGHT_RE).map((part, idx) =>
    BIRTHDAY_HIGHLIGHTS.includes(part) ? (
      <span key={idx} className="rose-highlight">
        {part}
      </span>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    ),
  );
}

function CakeIllustration({ blown, onCandleBlow }) {
  const [animatingGirl, setAnimatingGirl] = useState(false);

  const handleBlow = () => {
    if (blown) return;
    onCandleBlow?.();
    setAnimatingGirl(true);
    setTimeout(() => setAnimatingGirl(false), 1200);
  };

  useEffect(() => {
    if (blown && !animatingGirl) {
      setAnimatingGirl(true);
      setTimeout(() => setAnimatingGirl(false), 1200);
    }
  }, [blown, animatingGirl]);

  return (
    <svg className="cake-svg" viewBox="0 0 240 200" role="img" aria-label="Birthday cake with a glowing candle">
      <defs>
        <linearGradient id="cake-tier" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF9F5" />
          <stop offset="100%" stopColor="#F8D7E8" />
        </linearGradient>
        <linearGradient id="frosting" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F8D7E8" />
        </linearGradient>
        <radialGradient id="flame-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF3C4" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#FFC978" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFC978" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft glow behind candle */}
      {!blown && <circle cx="120" cy="54" r="48" fill="url(#flame-glow)" className="candle-aura" />}

      {/* Plate */}
      <ellipse cx="120" cy="176" rx="92" ry="11" fill="#E9DDF5" opacity="0.55" />
      <ellipse cx="120" cy="172" rx="84" ry="9" fill="#FFF9F5" stroke="#D6B47A" strokeWidth="1.2" />

      {/* Lower tier */}
      <rect x="52" y="126" width="136" height="46" rx="9" fill="url(#cake-tier)" stroke="#EFA4BE" strokeWidth="1.2" />
      <path
        d="M52 134 C62 146 72 138 82 148 C92 158 102 140 112 150 C122 160 132 140 142 150 C152 158 162 140 172 148 C180 154 186 140 188 134 L188 126 L52 126 Z"
        fill="url(#frosting)"
      />
      <line x1="52" y1="157" x2="188" y2="157" stroke="#EFA4BE" strokeOpacity="0.45" strokeWidth="1" />

      {/* Upper tier */}
      <rect x="76" y="92" width="88" height="36" rx="8" fill="#FFF9F5" stroke="#EFA4BE" strokeWidth="1.2" />
      <path
        d="M76 100 C86 112 96 102 106 112 C116 120 124 102 134 112 C144 120 154 102 164 100 L164 92 L76 92 Z"
        fill="url(#frosting)"
      />

      {/* Candle */}
      <rect x="115" y="59" width="10" height="34" rx="3" fill="#EFA4BE" stroke="#B83250" strokeOpacity="0.4" />
      <path d="M115 66 L125 72 M115 78 L125 84" stroke="#FFF9F5" strokeWidth="2" opacity="0.85" />
      <line x1="120" y1="54" x2="120" y2="60" stroke="#6B4A3A" strokeWidth="1.6" strokeLinecap="round" />

      {/* Flame / smoke */}
      {!blown ? (
        <g className="candle-flame" style={{ transformOrigin: '120px 54px' }}>
          <path
            d="M120 30 C127 39 129 48 120 55 C111 48 113 39 120 30 Z"
            fill="#FFB454"
          />
          <path d="M120 39 C123 44 124 49 120 53 C116 49 117 44 120 39 Z" fill="#FFF4C2" />
        </g>
      ) : (
        <g className="candle-smoke" aria-hidden="true">
          <path
            d="M120 52 C114 42 126 36 120 25 C116 18 124 12 120 4"
            fill="none"
            stroke="#D8C8D0"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.7"
          />
          <circle cx="122" cy="18" r="3" fill="#E9DDF5" opacity="0.55" />
        </g>
      )}

      {/* Girl celebration element - appears when candle is blown */}
      {animatingGirl && (
        <g className="animating-girl" aria-label="blown candle celebration">
          {/* Head */}
          <circle cx="120" cy="35" r="16" fill="#F3C6AA" />
          {/* Cheeks */}
          <circle cx="108" cy="38" r="4" fill="#FDC9A5" opacity="0.7" />
          <circle cx="132" cy="38" r="4" fill="#FDC9A5" opacity="0.7" />
          {/* Eyes */}
          <circle cx="115" cy="34" r="2.5" fill="#2D2D2D" />
          <circle cx="127" cy="34" r="2.5" fill="#2D2D2D" />
          {/* Smile */}
          <path d="M112 42 Q120 46 128 42" stroke="#D6A78C" strokeWidth="1.5" fill="none" />
          {/* Dress */}
          <path d="M100 75 Q80 100 60 120 Q40 140 50 160 Q60 180 80 180 Q100 180 100 160 Q100 140 80 120 Z" fill="#FFB6C1" />
          {/* Hands */}
          <circle cx="82" cy="95" r="3.5" fill="#F3C6AA" />
          <circle cx="138" cy="95" r="3.5" fill="#F3C6AA" />
        </g>
      )}
    </svg>
  );
}

function CardCornerFlowers({ position }) {
  return (
    <svg
      className={`card-corner card-corner--${position}`}
      viewBox="0 0 90 90"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M4 4 C30 8 52 22 64 44" fill="none" stroke="#D6B47A" strokeOpacity="0.55" strokeWidth="1.2" />
      <path d="M4 4 C8 30 22 52 44 64" fill="none" stroke="#D6B47A" strokeOpacity="0.55" strokeWidth="1.2" />
      <g transform="translate(22 22)">
        {[0, 72, 144, 216, 288].map((a) => (
          <path
            key={a}
            d="M0 0 C-7 -5 -8 -16 0 -20 C8 -16 7 -5 0 0 Z"
            transform={`rotate(${a})`}
            fill="url(#petal-blush)"
            stroke="#B83250"
            strokeOpacity="0.18"
            strokeWidth="0.6"
          />
        ))}
        <circle r="4" fill="#D6B47A" />
      </g>
      <g transform="translate(50 15) scale(0.55)">
        <path d="M0 0 C-7 -12 -4 -26 0 -32 C4 -26 7 -12 0 0 Z" fill="url(#leaf-grad)" />
      </g>
      <g transform="translate(15 50) scale(0.55) rotate(-70)">
        <path d="M0 0 C-7 -12 -4 -26 0 -32 C4 -26 7 -12 0 0 Z" fill="url(#leaf-grad)" />
      </g>
    </svg>
  );
}

export default function BirthdayCard({ onCandleBlow, onContinue, reducedMotion = false }) {
  const [blown, setBlown] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const timerRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleBlow = () => {
    if (blown) return;
    setBlown(true);
    onCandleBlow?.();
    timerRef.current = setTimeout(() => setFlipped(true), reducedMotion ? 500 : 1750);
  };

  const paragraphs = useMemo(() => BIRTHDAY_MESSAGE, []);

  return (
    <div className={`birthday-card-wrap ${flipped ? 'is-flipped' : ''}`}>
      <div className="card-3d">
        {/* FRONT */}
        <div className="card-face card-face--front" aria-hidden={flipped}>
          <CardCornerFlowers position="tl" />
          <CardCornerFlowers position="tr" />
          <CardCornerFlowers position="bl" />
          <CardCornerFlowers position="br" />
          <div className="card-inner-border" />
          <div className="card-front-content">
            <span className="card-eyebrow">For my favourite person</span>
            <h2 className="card-title">Make a Wish, My Love <span className="heart-ink">❤️</span></h2>
            <CakeIllustration blown={blown} onCandleBlow={handleBlow} />
            <p className="card-front-subtitle">
              {blown ? 'Your wish deserves to come true, my love.' : 'Close your eyes and think of something beautiful…'}
            </p>
            <div className="card-front-hearts" aria-hidden="true">
              <span>♥</span><span>♥</span><span>♥</span>
            </div>
          </div>
        </div>

        {/* BACK — full exact Roman Nepali letter */}
        <div className="card-face card-face--back" aria-hidden={!flipped}>
          <CardCornerFlowers position="tl" />
          <CardCornerFlowers position="tr" />
          <CardCornerFlowers position="bl" />
          <CardCornerFlowers position="br" />
          <div className="card-inner-border" />
          <div className="card-back-hearts" aria-hidden="true">
            <span>♥</span><span>♥</span><span>♥</span><span>♥</span>
          </div>
          <div className="card-letter" ref={scrollRef}>
            <span className="card-eyebrow">A letter from my heart</span>
            <h3 className="letter-heading">Happy Birthday, mero maya</h3>
            <div className="letter-body">
              {paragraphs.map((para, i) => (
                <p key={i}>
                  <HighlightedText text={para} />
                </p>
              ))}
            </div>
            <div className="letter-actions">
              <button type="button" className="btn btn-primary" onClick={onContinue}>
                Continue Our Story <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Outside-card controls */}
      <div className="card-controls">
        <AnimatePresence mode="wait">
          {!flipped && !blown && (
            <motion.button
              key="blow"
              type="button"
              className="btn btn-primary btn-blow"
              onClick={handleBlow}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
            >
              <Flame size={18} aria-hidden="true" />
              BLOW THE CANDLE 🕯️
            </motion.button>
          )}
          {blown && !flipped && (
            <motion.p
              key="wish"
              className="wish-message"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <Sparkles size={16} aria-hidden="true" />
              Your wish deserves to come true, my love.
            </motion.p>
          )}
        </AnimatePresence>
        {!blown && <p className="card-hint">Tap the button to blow out the candle</p>}
      </div>

      {/* Glowing particles released on blow */}
      {blown && (
        <div className="wish-sparkles" aria-hidden="true">
          {Array.from({ length: reducedMotion ? 4 : 14 }, (_, i) => (
            <span
              key={i}
              style={{
                '--sx': `${(i * 37) % 100}%`,
                '--sy': `${(i * 53) % 60}%`,
                '--delay': `${(i % 5) * 0.12}s`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}