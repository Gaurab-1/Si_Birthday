import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, LockKeyhole, Unlock } from 'lucide-react';

function HeartLock({ unlocked, shaking }) {
  return (
    <motion.div
      className={`heart-lock ${unlocked ? 'is-unlocked' : ''} ${shaking ? 'is-shaking' : ''}`}
      animate={unlocked ? { scale: [1, 1.18, 1.06], rotate: [0, -4, 4, 0] } : { y: [0, -7, 0] }}
      transition={unlocked ? { duration: 0.8 } : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
    >
      <svg viewBox="0 0 160 160" role="img" aria-label="A heart-shaped lock">
        <defs>
          <linearGradient id="lock-heart" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F8D7E8" />
            <stop offset="55%" stopColor="#EFA4BE" />
            <stop offset="100%" stopColor="#B83250" />
          </linearGradient>
        </defs>
        <circle cx="80" cy="86" r="70" fill="#FFF9F5" opacity="0.35" />
        <g className="lock-shackle">
          <path
            d="M64 72 L64 55 C64 42 72 34 80 34 C88 34 96 42 96 55 L96 72"
            fill="none"
            stroke="#D6B47A"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </g>
        <path
          d="M80 138 C78 138 24 106 24 70 C24 48 41 34 60 34 C70 34 77 40 80 48 C83 40 90 34 100 34 C119 34 136 48 136 70 C136 106 82 138 80 138 Z"
          fill="url(#lock-heart)"
          stroke="#FFF9F5"
          strokeOpacity="0.8"
          strokeWidth="2"
        />
        <circle cx="80" cy="82" r="9" fill="#FFF9F5" opacity="0.95" />
        <path d="M80 88 L80 102" stroke="#FFF9F5" strokeWidth="5" strokeLinecap="round" />
        <path d="M45 68 C43 59 50 52 57 52" fill="none" stroke="#FFF9F5" strokeOpacity="0.65" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="heart-lock__sparkle heart-lock__sparkle--a">✦</span>
      <span className="heart-lock__sparkle heart-lock__sparkle--b">✦</span>
    </motion.div>
  );
}

export default function UnlockPage({ onSuccess, unlockAudio, reducedMotion = false }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const inputRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleGesture = () => unlockAudio?.();

  const handleSubmit = (e) => {
    e.preventDefault();
    handleGesture();
    if (unlocked) return;
    // Case-insensitive secret; never rendered anywhere in the UI.
    if (password.trim().toLowerCase() === 'bhoj') {
      setError(false);
      setUnlocked(true);
      timerRef.current = setTimeout(() => onSuccess?.('bouquet'), reducedMotion ? 350 : 1450);
    } else {
      setError(true);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  };

  return (
    <section className="stage stage--unlock" aria-labelledby="unlock-title">
      <div className="stage-inner unlock-inner">
        <HeartLock unlocked={unlocked} shaking={error} />

        <span className="section-eyebrow">A secret garden, just for you</span>
        <h1 id="unlock-title" className="display-title">
          A Little Surprise For You <span className="heart-ink">❤️</span>
        </h1>
        <p className="stage-subtitle">Before we begin, tell me our little secret...</p>

        <motion.form
          className="unlock-form"
          onSubmit={handleSubmit}
          onPointerDown={handleGesture}
          onKeyDown={handleGesture}
          initial={reducedMotion ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
        >
          <div className={`password-field ${error ? 'is-error' : ''}`}>
            <LockKeyhole size={18} className="password-field__icon" aria-hidden="true" />
            <input
              ref={inputRef}
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(false);
              }}
              placeholder="Enter our secret…"
              aria-label="Secret password"
              aria-invalid={error}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              disabled={unlocked}
            />
            <button
              type="button"
              className="password-field__toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              disabled={unlocked}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          {error && (
            <p className="unlock-error" role="alert">
              Hmm... try our little secret again, babe ❤️
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-large btn-unlock" disabled={unlocked}>
            {unlocked ? <Unlock size={18} aria-hidden="true" /> : <LockKeyhole size={18} aria-hidden="true" />}
            {unlocked ? 'Opening our world…' : 'UNLOCK MY SURPRISE ❤️'}
          </button>
        </motion.form>

        <p className="unlock-footnote">Made with all my heart, only for you.</p>
      </div>
    </section>
  );
}
