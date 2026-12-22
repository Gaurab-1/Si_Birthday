import React from 'react';

/** Shared gradients for every petal/flower SVG so colours stay consistent. */
export function PetalDefs() {
  return (
    <svg aria-hidden="true" className="svg-defs" width="0" height="0" focusable="false">
      <defs>
        <linearGradient id="petal-blush" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF0F6" />
          <stop offset="55%" stopColor="#F8D7E8" />
          <stop offset="100%" stopColor="#EFA4BE" />
        </linearGradient>
        <linearGradient id="petal-rose" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EFA4BE" />
          <stop offset="50%" stopColor="#D96A8C" />
          <stop offset="100%" stopColor="#B83250" />
        </linearGradient>
        <linearGradient id="petal-deep" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D9607E" />
          <stop offset="55%" stopColor="#B83250" />
          <stop offset="100%" stopColor="#8E1E38" />
        </linearGradient>
        <linearGradient id="petal-white" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#FFF9F5" />
          <stop offset="100%" stopColor="#F0DFE7" />
        </linearGradient>
        <linearGradient id="petal-lily" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#FFF3E4" />
          <stop offset="100%" stopColor="#F8D7E8" />
        </linearGradient>
        <radialGradient id="rose-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#B83250" />
          <stop offset="100%" stopColor="#8E1E38" />
        </radialGradient>
        <linearGradient id="leaf-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8EB18E" />
          <stop offset="100%" stopColor="#5F8368" />
        </linearGradient>
        <linearGradient id="ribbon-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F8D7E8" />
          <stop offset="50%" stopColor="#EFA4BE" />
          <stop offset="100%" stopColor="#D6B47A" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const fillFor = (variant) => {
  switch (variant) {
    case 'rose':
      return 'url(#petal-rose)';
    case 'deep':
      return 'url(#petal-deep)';
    case 'white':
      return 'url(#petal-white)';
    case 'lily':
      return 'url(#petal-lily)';
    default:
      return 'url(#petal-blush)';
  }
};

/** Cupped rose petal. */
export function RosePetal({ variant = 'blush', className = '', style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 40 48" aria-hidden="true" focusable="false">
      <path
        d="M20 45 C7 40 3 27 6 15 C8 8 14 4 20 7 C26 4 32 8 34 15 C37 27 33 40 20 45 Z"
        fill={fillFor(variant)}
      />
      <path
        d="M20 40 C13 35 11 25 14 16"
        fill="none"
        stroke="#FFF9F5"
        strokeOpacity="0.45"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M20 40 C26 34 29 25 27 16"
        fill="none"
        stroke="#B83250"
        strokeOpacity="0.12"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Elongated lily petal with a soft central vein. */
export function LilyPetal({ className = '', style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 40 48" aria-hidden="true" focusable="false">
      <path
        d="M20 46 C9 34 8 19 14 8 C17 3 20 2 20 2 C20 2 23 3 26 8 C32 19 31 34 20 46 Z"
        fill="url(#petal-lily)"
      />
      <path
        d="M20 42 L20 8"
        stroke="#EFA4BE"
        strokeOpacity="0.45"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Soft glowing heart used in ambient particles & celebrations. */
export function HeartShape({ className = '', style, color = '#EFA4BE' }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 22" aria-hidden="true" focusable="false">
      <path
        d="M12 20.4 C11.6 20.4 2 14.3 2 7.8 C2 4.3 4.7 1.8 7.9 1.8 C9.8 1.8 11.2 2.8 12 4.2 C12.8 2.8 14.2 1.8 16.1 1.8 C19.3 1.8 22 4.3 22 7.8 C22 14.3 12.4 20.4 12 20.4 Z"
        fill={color}
      />
    </svg>
  );
}
