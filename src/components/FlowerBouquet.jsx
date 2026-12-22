import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';

const ROSE_FILL = {
  blush: 'url(#petal-blush)',
  rose: 'url(#petal-rose)',
  deep: 'url(#petal-deep)',
  white: 'url(#petal-white)',
};

function RoseBloom({ x, y, scale = 1, variant = 'blush', rotate = 0 }) {
  const fill = ROSE_FILL[variant] || ROSE_FILL.blush;
  const outer = [0, 51, 102, 153, 204, 255, 306, 357];
  const middle = [25.5, 76.5, 127.5, 178.5, 229.5, 280.5, 331.5, 382.5];
  const inner = [0, 51, 102, 153, 204];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <circle r="42" fill="#8E1E38" opacity="0.08" />
      {outer.map((a) => (
        <path
          key={`o-${a}`}
          d="M0 5 C-22 -8 -25 -38 0 -52 C25 -38 22 -8 0 5 Z"
          transform={`rotate(${a})`}
          fill={fill}
          stroke="#FFF9F5"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
      ))}
      {middle.map((a) => (
        <path
          key={`m-${a}`}
          d="M0 4 C-18 -6 -20 -28 0 -36 C18 -28 20 -6 0 4 Z"
          transform={`rotate(${a})`}
          fill={fill}
          stroke="#B83250"
          strokeOpacity="0.18"
          strokeWidth="0.8"
        />
      ))}
      {inner.map((a) => (
        <path
          key={`i-${a}`}
          d="M0 3 C-12 -4 -13 -20 0 -27 C12 -20 13 -4 0 3 Z"
          transform={`rotate(${a})`}
          fill={fill}
          opacity="0.97"
        />
      ))}
      <circle r="9.5" fill="url(#rose-core)" />
      <path
        d="M-3 -1 C-3 -6 6 -7 7 -3 C9 2 -2 6 -4 3 C-7 -1 -4 -8 2 -9"
        fill="none"
        stroke="#F8D7E8"
        strokeOpacity="0.65"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </g>
  );
}

function LilyBloom({ x, y, scale = 1, rotate = 0 }) {
  const petals = [0, 45, 90, 135, 180, 225, 315];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {petals.map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path
            d="M0 5 C-15 -12 -17 -48 0 -70 C17 -48 15 -12 0 5 Z"
            fill="url(#petal-lily)"
            stroke="#EFA4BE"
            strokeOpacity="0.4"
            strokeWidth="1"
          />
          <path d="M0 -3 L0 -55" stroke="#D6B47A" strokeOpacity="0.55" strokeWidth="1.2" />
        </g>
      ))}
      <circle r="9" fill="#D6B47A" opacity="0.9" />
      {[0, 72, 144, 216, 288].map((a) => (
        <g key={`st-${a}`} transform={`rotate(${a})`}>
          <line x1="0" y1="0" x2="0" y2="-25" stroke="#D6B47A" strokeWidth="1.3" />
          <circle cx="0" cy="-28" r="3" fill="#B83250" />
        </g>
      ))}
    </g>
  );
}

const FLOWERS = [
  /* Lilies - larger, more abundant */
  { type: 'lily', x: 120, y: 180, scale: 1.3, rotate: -40 },
  { type: 'lily', x: 300, y: 180, scale: 1.3, rotate: 40 },
  { type: 'lily', x: 210, y: 80, scale: 1.2, rotate: 20 },
  { type: 'lily', x: 210, y: 320, scale: 1.2, rotate: -20 },
  { type: 'lily', x: 60, y: 260, scale: 1.1, rotate: 10 },
  { type: 'lily', x: 360, y: 260, scale: 1.1, rotate: -10 },
  /* Roses - denser, bigger arrangement */
  { type: 'rose', x: 100, y: 120, scale: 1.4, variant: 'deep', rotate: 10 },
  { type: 'rose', x: 320, y: 120, scale: 1.4, variant: 'deep', rotate: -10 },
  { type: 'rose', x: 150, y: 60, scale: 1.3, variant: 'rose', rotate: 15 },
  { type: 'rose', x: 270, y: 60, scale: 1.3, variant: 'rose', rotate: -15 },
  { type: 'rose', x: 120, y: 200, scale: 1.25, variant: 'blush', rotate: 8 },
  { type: 'rose', x: 280, y: 200, scale: 1.25, variant: 'blush', rotate: -8 },
  { type: 'rose', x: 180, y: 280, scale: 1.2, variant: 'white', rotate: 5 },
  { type: 'rose', x: 240, y: 280, scale: 1.2, variant: 'white', rotate: -5 },
  { type: 'rose', x: 160, y: 360, scale: 1.15, variant: 'blush', rotate: 0 },
  { type: 'rose', x: 250, y: 360, scale: 1.15, variant: 'blush', rotate: 0 },
  { type: 'rose', x: 100, y: 400, scale: 1.05, variant: 'deep', rotate: 3 },
  { type: 'rose', x: 320, y: 400, scale: 1.05, variant: 'deep', rotate: -3 },
  /* Leaves - more generous */
  { type: 'leaf', x: 200, y: 440, a: -70, s: 1.4 },
  { type: 'leaf', x: 200, y: 440, a: -55, s: 1.2 },
  { type: 'leaf', x: 200, y: 430, a: -95, s: 1.3 },
  { type: 'leaf', x: 200, y: 430, a: -115, s: 1.1 },
  { type: 'leaf', x: 170, y: 420, a: -60, s: 1.15 },
  { type: 'leaf', x: 230, y: 420, a: -120, s: 1.15 },
];

const LEAVES = [
  { x: 200, y: 440, a: -70, s: 1.4 },
  { x: 200, y: 440, a: -55, s: 1.2 },
  { x: 200, y: 430, a: -95, s: 1.3 },
  { x: 200, y: 430, a: -115, s: 1.1 },
  { x: 170, y: 420, a: -60, s: 1.15 },
  { x: 230, y: 420, a: -120, s: 1.15 },
];

const BABY_BREATH = [
  [70, 215], [84, 226], [62, 240], [350, 212], [338, 228], [360, 242],
  [132, 132], [288, 132], [176, 100], [244, 102], [120, 315], [300, 315],
  [188, 336], [232, 336], [56, 190], [364, 188],
];

/**
 * Animated SVG bouquet: petals rain down, rotate, then assemble into a
 * hand-tied arrangement of roses, lilies, foliage and a satin ribbon.
 */
export default function FlowerBouquet({ onComplete, reducedMotion = false, isMobile = false }) {
  const [phase, setPhase] = useState(reducedMotion ? 'bloomed' : 'petals');

  useEffect(() => {
    if (reducedMotion) {
      const t = setTimeout(() => onComplete?.(), 300);
      return () => clearTimeout(t);
    }
    const t1 = setTimeout(() => setPhase('assembling'), 1750);
    const t2 = setTimeout(() => setPhase('bloomed'), 3100);
    const t3 = setTimeout(() => onComplete?.(), 3900);
    return () => [t1, t2, t3].forEach(clearTimeout);
  }, [reducedMotion, onComplete]);

  const fallingPetals = useMemo(() => {
    const count = isMobile ? 12 : 20;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: 40 + ((i * 97) % 380),
      y: 120 + ((i * 53) % 260),
      delay: (i % 6) * 0.14,
      rotate: (i % 2 ? 1 : -1) * (100 + (i * 37) % 200),
      variant: ['blush', 'rose', 'deep', 'white'][i % 4],
    }));
  }, [isMobile]);

  const bloomDelay = (i) => 1.3 + i * 0.1;

  return (
    <div className={`bouquet-scene ${phase === 'bloomed' ? 'is-bloomed' : ''}`}>
      <div className="bouquet-halo" aria-hidden="true" />
      <motion.svg
        className="bouquet-svg"
        viewBox="0 0 500 580"
        role="img"
        aria-label="An illustrated bouquet of pink, red and white roses with lilies"
        initial={{ opacity: 0.2, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reducedMotion ? 0.2 : 1.1, ease: 'easeOut' }}
      >
        {/* Individual falling petals that assemble into the bouquet */}
        {(phase === 'petals' || phase === 'assembling') &&
          fallingPetals.map((p) => (
            <motion.g
              key={`fp-${p.id}`}
              initial={{ y: -580, x: (p.id % 2 ? 1 : -1) * 50, opacity: 0, rotate: 0 }}
              animate={{
                y: p.y - 620,
                x: 0,
                opacity: phase === 'assembling' ? 0 : 0.92,
                rotate: p.rotate,
              }}
              transition={{
                duration: 1.7,
                delay: p.delay,
                ease: [0.22, 0.61, 0.36, 1],
              }}
            >
              <path
                d="M0 14 C-7 10 -9 0 -6 -8 C-4 -13 0 -15 0 -11 C0 -15 4 -13 6 -8 C9 0 7 10 0 14 Z"
                transform={`translate(${p.x} 650) scale(0.9)`}
                fill={ROSE_FILL[p.variant]}
                stroke="#FFF9F5"
                strokeOpacity="0.4"
                strokeWidth="0.7"
              />
            </motion.g>
          ))}

        {/* Back foliage */}
        <motion.g
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: phase !== 'petals' ? 1 : 0, scale: phase !== 'petals' ? 1 : 0.85 }}
          transition={{ duration: 0.9, delay: 1.35 }}
          style={{ transformOrigin: '250px 400px' }}
        >
          {LEAVES.map((l, i) => (
            <path
              key={`leaf-${i}`}
              d="M0 0 C-11 -18 -9 -44 0 -60 C9 -44 11 -18 0 0 Z"
              transform={`translate(${l.x} ${l.y}) rotate(${l.a}) scale(${l.s})`}
              fill="url(#leaf-grad)"
              opacity={0.88 - i * 0.02}
            />
          ))}
          <path
            d="M250 460 C200 380 140 300 70 220"
            fill="none"
            stroke="#6F9276"
            strokeWidth="2.5"
            opacity="0.7"
          />
          <path
            d="M250 460 C300 380 360 290 430 220"
            fill="none"
            stroke="#6F9276"
            strokeWidth="2.5"
            opacity="0.7"
          />
        </motion.g>

        {/* Baby's breath */}
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: phase !== 'petals' ? 1 : 0 }}
          transition={{ duration: 0.8, delay: 2.0 }}
        >
          {BABY_BREATH.map(([x, y], i) => (
            <g key={`bb-${i}`}>
              <circle cx={x} cy={y} r="3.6" fill="#FFF9F5" />
              <circle cx={x} cy={y} r="1.6" fill="#D6B47A" opacity="0.7" />
            </g>
          ))}
        </motion.g>

        {/* Flowers assemble one after another */}
        {FLOWERS.map((f, i) => (
          <motion.g
            key={`flower-${i}`}
            initial={{ opacity: 0, scale: 0.15, y: -120 }}
            animate={
              phase !== 'petals'
                ? { opacity: 1, scale: 1, y: 0 }
                : { opacity: 0, scale: 0.15, y: -120 }
            }
            transition={{
              type: reducedMotion ? 'tween' : 'spring',
              stiffness: 120,
              damping: 14,
              delay: bloomDelay(i),
            }}
            style={{ transformOrigin: `${f.x}px ${f.y}px` }}
          >
            {f.type === 'lily' ? (
              <LilyBloom x={f.x} y={f.y} scale={f.scale} rotate={f.rotate} />
            ) : (
              <RoseBloom
                x={f.x}
                y={f.y}
                scale={f.scale}
                variant={f.variant}
                rotate={f.rotate}
              />
            )}
          </motion.g>
        ))}

        {/* Wrapping paper cone & satin bow */}
        <motion.g
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: phase !== 'petals' ? 1 : 0, y: phase !== 'petals' ? 0 : 40 }}
          transition={{ duration: 0.9, delay: 2.35, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <path
            d="M95 280 L210 480 L325 280 L285 332 L210 360 L135 332 Z"
            fill="#FFF9F5"
            opacity="0.92"
            stroke="#EFA4BE"
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />
          <path
            d="M130 320 L210 480 L292 320 L210 376 Z"
            fill="url(#petal-blush)"
            opacity="0.94"
          />
          <path
            d="M158 356 L210 480 L262 356 L210 390 Z"
            fill="#FFF9F5"
            opacity="0.7"
          />
          {/* Ribbon bow */}
          <path
            d="M210 378 C178 360 156 370 164 394 C170 410 196 404 210 390 C224 404 250 410 256 394 C242 354 210 360 210 368 Z"
            fill="url(#ribbon-grad)"
            stroke="#D6B47A"
            strokeWidth="1.2"
          />
          <path
            d="M210 380 C194 408 180 440 172 468 L196 454 L210 396 L224 454 L248 468 C240 440 226 360 210 368 Z"
            fill="url(#ribbon-grad)"
            opacity="0.92"
          />
          <circle cx="210" cy="378" r="9" fill="#EFA4BE" stroke="#D6B47A" strokeWidth="1.5" />
          <path
            d="M206 376 C207 372 213 372 214 376 C215 380 206 382 206 376 Z"
            fill="#FFF9F5"
            opacity="0.75"
          />
        </motion.g>
      </motion.svg>
      <div className="bouquet-glow-sparkles" aria-hidden="true">
        <span /><span /><span /><span /><span /><span />
      </div>
    </div>
  );
}