import React, { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

/** Photographs fall gently like rain, rotate, and settle into an assembled collage. */
export default function PhotoRain({ photos, isMobile = false, reducedMotion = false, onComplete }) {
  const shown = useMemo(
    () => photos.slice(0, isMobile ? 6 : 10),
    [photos, isMobile],
  );

  useEffect(() => {
    if (reducedMotion || shown.length === 0) {
      const t = setTimeout(() => onComplete?.(), reducedMotion ? 150 : 400);
      return () => clearTimeout(t);
    }
    const total = 2600 + shown.length * 110;
    const t = setTimeout(() => onComplete?.(), total);
    return () => clearTimeout(t);
  }, [shown.length, reducedMotion, onComplete]);

  if (shown.length === 0) return null;

  return (
    <div className="photo-rain" aria-hidden="true">
      {shown.map((photo, i) => {
        const drift = (i % 2 ? 1 : -1) * (40 + (i * 31) % 120);
        const tilt = ((i * 17) % 15) - 7;
        return (
          <motion.div
            key={photo.id}
            className={`rain-photo rain-photo--${i % 3}`}
            initial={
              reducedMotion
                ? { opacity: 0, y: 20, rotate: 0 }
                : { opacity: 0, y: `-${110 + (i % 4) * 25}vh`, x: drift, rotate: tilt * 4 }
            }
            animate={{ opacity: 1, y: 0, x: 0, rotate: tilt }}
            transition={{
              duration: reducedMotion ? 0.2 : 1.7 + (i % 3) * 0.25,
              delay: reducedMotion ? 0 : i * 0.16,
              ease: [0.22, 0.68, 0.28, 1],
            }}
          >
            <img src={photo.src} alt="" loading="eager" draggable="false" />
          </motion.div>
        );
      })}
    </div>
  );
}
