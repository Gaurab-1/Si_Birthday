import { useEffect, useState } from 'react';

const query = (q) => (typeof window !== 'undefined' ? window.matchMedia(q).matches : false);

/** Tracks viewport class and reduced-motion preference for performance & accessibility. */
export function useDevice() {
  const [device, setDevice] = useState(() => ({
    isMobile: query('(max-width: 640px)'),
    isTablet: query('(min-width: 641px) and (max-width: 1024px)'),
    reducedMotion: query('(prefers-reduced-motion: reduce)'),
    isLandscape: query('(orientation: landscape) and (max-height: 560px)'),
  }));

  useEffect(() => {
    const mqMobile = window.matchMedia('(max-width: 640px)');
    const mqTablet = window.matchMedia('(min-width: 641px) and (max-width: 1024px)');
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqLandscape = window.matchMedia('(orientation: landscape) and (max-height: 560px)');
    const update = () =>
      setDevice({
        isMobile: mqMobile.matches,
        isTablet: mqTablet.matches,
        reducedMotion: mqMotion.matches,
        isLandscape: mqLandscape.matches,
      });
    [mqMobile, mqTablet, mqMotion, mqLandscape].forEach((m) => m.addEventListener('change', update));
    update();
    return () =>
      [mqMobile, mqTablet, mqMotion, mqLandscape].forEach((m) =>
        m.removeEventListener('change', update),
      );
  }, []);

  return device;
}
