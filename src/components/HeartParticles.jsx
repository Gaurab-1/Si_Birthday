import React, { useMemo } from 'react';
import { HeartShape } from './PetalArt';

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a += 0x9e3779b9;
    let t = a;
    t = Math.imul(t ^ (t >>> 16), 0x21f0aaad);
    t ^= t + Math.imul(t ^ (t >>> 15), 0x735a2d97);
    return ((t ^ (t >>> 15)) >>> 0) / 4294967296;
  };
}

/** Floating hearts + soft glowing dust particles. */
export default function HeartParticles({ count = 14, glowCount = 18, seed = 3 }) {
  const items = useMemo(() => {
    const rand = seeded(seed);
    return {
      hearts: Array.from({ length: count }, (_, i) => ({
        id: `h-${seed}-${i}`,
        x: rand() * 100,
        size: 10 + rand() * 16,
        duration: 11 + rand() * 10,
        delay: -rand() * 18,
        drift: (rand() - 0.5) * 14,
        opacity: 0.22 + rand() * 0.32,
        color: ['#EFA4BE', '#B83250', '#D6B47A'][Math.floor(rand() * 3)],
      })),
      glows: Array.from({ length: glowCount }, (_, i) => ({
        id: `g-${seed}-${i}`,
        x: rand() * 100,
        y: rand() * 100,
        size: 3 + rand() * 5,
        duration: 3.5 + rand() * 4,
        delay: -rand() * 6,
      })),
    };
  }, [count, glowCount, seed]);

  return (
    <div className="particles-layer" aria-hidden="true">
      {items.hearts.map((h) => (
        <span
          key={h.id}
          className="floating-heart"
          style={{
            '--x': `${h.x}vw`,
            '--size': `${h.size}px`,
            '--dur': `${h.duration}s`,
            '--delay': `${h.delay}s`,
            '--drift': `${h.drift}vw`,
            '--opacity': h.opacity,
          }}
        >
          <HeartShape color={h.color} />
        </span>
      ))}
      {items.glows.map((g) => (
        <span
          key={g.id}
          className="glow-mote"
          style={{
            left: `${g.x}%`,
            top: `${g.y}%`,
            '--size': `${g.size}px`,
            '--dur': `${g.duration}s`,
            '--delay': `${g.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
