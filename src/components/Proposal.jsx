import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, MailOpen, Sparkles } from 'lucide-react';
import { PROPOSAL_MESSAGE } from '../data/messages';

function QuestionEnvelope() {
  return (
    <svg className="proposal-envelope" viewBox="0 0 220 175" role="img" aria-label="A heart-sealed envelope">
      <defs>
        <linearGradient id="env-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF9F5" />
          <stop offset="100%" stopColor="#F8D7E8" />
        </linearGradient>
      </defs>
      <rect x="18" y="38" width="184" height="122" rx="12" fill="url(#env-body)" stroke="#EFA4BE" strokeWidth="1.6" />
      <path d="M18 50 L110 112 L202 50" fill="none" stroke="#D6B47A" strokeWidth="1.6" />
      <path d="M18 160 L86 106 M202 160 L134 106" fill="none" stroke="#EFA4BE" strokeOpacity="0.55" strokeWidth="1.4" />
      <path
        d="M110 108 C102 98 88 98 88 88 C88 80 95 75 102 75 C106 75 109 78 110 81 C111 78 114 75 118 75 C125 75 132 80 132 88 C132 98 118 98 110 108 Z"
        fill="#B83250"
      />
      <g className="envelope-sparkles" fill="#D6B47A">
        <circle cx="38" cy="26" r="2.5" />
        <circle cx="184" cy="24" r="2" />
        <circle cx="196" cy="60" r="1.6" />
      </g>
    </svg>
  );
}

export default function Proposal({ onCelebrate, reducedMotion = false }) {
  const [opened, setOpened] = useState(false);
  const [answer, setAnswer] = useState(null);

  const handleAlways = () => {
    setAnswer('yes');
    onCelebrate?.();
  };

  return (
    <div className="proposal-stage">
      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.div
            key="popup"
            className="proposal-popup"
            initial={reducedMotion ? false : { opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.12, y: -40, filter: 'blur(8px)' }}
            transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <motion.div
              className="proposal-popup__icon"
              animate={reducedMotion ? undefined : { y: [0, -9, 0], rotate: [-2, 2, -2] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <QuestionEnvelope />
            </motion.div>
            <span className="section-eyebrow">One last thing, my love</span>
            <p className="proposal-popup__text">
              Before this little journey ends, I have one question for you...
            </p>
            <button type="button" className="btn btn-primary btn-large" onClick={() => setOpened(true)}>
              <MailOpen size={18} aria-hidden="true" />
              OPEN MY QUESTION ❤️
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="proposal"
            className="proposal-content"
            initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <span className="section-eyebrow">Our future, together</span>
            <h2 className="proposal-title">
              Will You Keep Choosing Us, <span className="script-accent">Every Single Day?</span> ❤️
            </h2>

            <div className="proposal-letter">
              {PROPOSAL_MESSAGE.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="proposal-actions">
              <motion.button
                type="button"
                className="btn btn-primary btn-large btn-always"
                onClick={handleAlways}
                whileHover={reducedMotion ? undefined : { scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
              >
                <Heart size={18} fill="currentColor" aria-hidden="true" />
                ALWAYS, MY LOVE ❤️
              </motion.button>
              <motion.button
                type="button"
                className="btn btn-soft btn-large btn-think"
                onClick={() => setAnswer('think')}
                whileHover={reducedMotion ? undefined : { scale: 1.04, rotate: -1.5 }}
                whileTap={{ scale: 0.97 }}
              >
                LET ME THINK 🙈
              </motion.button>
            </div>

            <AnimatePresence mode="wait">
              {answer === 'yes' && (
                <motion.div
                  key="yes-response"
                  className="proposal-response proposal-response--yes"
                  initial={reducedMotion ? false : { opacity: 0, y: 20, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.65, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  <Sparkles size={20} aria-hidden="true" />
                  <p>Here&apos;s to us, to our love, and to all the beautiful moments still waiting for us. ❤️</p>
                  <span className="response-signature">Forever yours, mero maya</span>
                </motion.div>
              )}
              {answer === 'think' && (
                <motion.div
                  key="think-response"
                  className="proposal-response proposal-response--think"
                  initial={reducedMotion ? false : { opacity: 0, y: 14, rotate: -1 }}
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                >
                  <Heart size={18} aria-hidden="true" />
                  <p>Take your time, babe. But you already know how much I love you. 🥺❤️</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
