import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { HeartShape, LilyPetal, RosePetal } from './PetalArt';

const COLORS = ['#EFA4BE', '#B83250', '#F8D7E8', '#D6B47A'];
const PETALS = ['blush', 'rose', 'deep', 'white'];

/** Full-screen celebratory burst of hearts and rose petals. */
export default function HeartExplosion({ count = 56, isMobile = false }) {
  const pieces = useMemo(() => {
    const total = isMobile ? Math.round(count * 0.55) : count;
    return Array.from({ length: total }, (_, i) => {
      const angle = (i / total) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const distance = (isMobile ? 180 : 320) + Math.random() * (isMobile ? 260 : 420);
      const kind = i % 3;
      return {
        id: i,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance - 60,
        rotate: (Math.random() - 0.5) * 720,
        scale: 0.6 + Math.random() * 1.1,
        delay: Math.random() * 0.22,
        duration: 1.6 + Math.random() * 1.1,
        kind,
        color: COLORS[i % COLORS.length],
        petal: PETALS[i % PETALS.length],
      };
    });
  }, [count, isMobile]);

  return (
    <div className="explosion-layer" aria-hidden="true">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="explosion-piece"
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.3, rotate: 0 }}
          animate={{
            x: p.x,
            y: [0, p.y, p.y + 140],
            opacity: [1, 1, 0],
            scale: [0.3, p.scale, p.scale * 0.8],
            rotate: p.rotate,
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            ease: [0.16, 0.8, 0.3, 1],
          }}
        >
          {p.kind === 0 ? (
            <HeartShape color={p.color} />
          ) : p.kind === 1 ? (
            <RosePetal variant={p.petal} />
          ) : (
            <LilyPetal />
          )}
        </motion.span>
      ))}
    </div>
  );
}
