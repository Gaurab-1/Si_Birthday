import React, { useMemo } from 'react';
import { LilyPetal, RosePetal } from './PetalArt';

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const VARIANTS = ['blush', 'rose', 'deep', 'white', 'lily'];

/** Lightweight CSS-animated rose & lily petals drifting across the viewport. */
export default function FloatingPetals({ count = 22, seed = 7, intensity = 'normal' }) {
  const petals = useMemo(() => {
    const rand = seeded(seed);
    return Array.from({ length: count }, (_, i) => {
      const variant = VARIANTS[Math.floor(rand() * VARIANTS.length)];
      return {
        id: `${seed}-${i}`,
        variant,
        x: rand() * 100,
        drift: (rand() - 0.5) * 32,
        duration: (intensity === 'heavy' ? 9 : 12) + rand() * 9,
        delay: -rand() * 20,
        scale: 0.55 + rand() * 0.85,
        rotation: (rand() > 0.5 ? 1 : -1) * (180 + rand() * 360),
        opacity: 0.55 + rand() * 0.4,
      };
    });
  }, [count, seed, intensity]);

  return (
    <div className="petal-layer" aria-hidden="true">
      {petals.map((p) => (
        <span
          key={p.id}
          className="falling-petal"
          style={{
            '--x': `${p.x}vw`,
            '--drift': `${p.drift}vw`,
            '--dur': `${p.duration}s`,
            '--delay': `${p.delay}s`,
            '--scale': p.scale,
            '--rot': `${p.rotation}deg`,
            '--opacity': p.opacity,
          }}
        >
          {p.variant === 'lily' ? <LilyPetal /> : <RosePetal variant={p.variant} />}
        </span>
      ))}
    </div>
  );
}
