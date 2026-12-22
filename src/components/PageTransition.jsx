import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export const STAGES = [
  { id: 'unlock', label: 'The Secret' },
  { id: 'bouquet', label: 'For You' },
  { id: 'birthday', label: 'Your Wish' },
  { id: 'memories', label: 'Our Story' },
  { id: 'proposal', label: 'Our Future' },
];

export default function PageTransition({ stage, reducedMotion = false, children }) {
  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={stage}
          className="stage-shell"
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 26, scale: 0.985, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -20, scale: 1.01, filter: 'blur(5px)' }}
          transition={{ duration: reducedMotion ? 0.15 : 0.65, ease: [0.22, 0.8, 0.25, 1] }}
        >
          {children}
        </motion.main>
      </AnimatePresence>

      <div className="progress-indicator" aria-label={`Stage ${STAGES.findIndex((s) => s.id === stage) + 1} of ${STAGES.length}`}>
        {STAGES.map((s, i) => {
          const active = s.id === stage;
          const currentIndex = STAGES.findIndex((x) => x.id === stage);
          return (
            <span
              key={s.id}
              className={`progress-dot ${active ? 'is-active' : ''} ${i < currentIndex ? 'is-done' : ''}`}
              title={s.label}
            />
          );
        })}
      </div>
    </>
  );
}
