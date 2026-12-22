import React from 'react';
import BirthdayCard from '../components/BirthdayCard';

export default function BirthdayPage({ onNext, playEffect, reducedMotion = false }) {
  return (
    <section className="stage stage--birthday" aria-labelledby="birthday-title">
      <div className="stage-inner birthday-inner">
        <span className="section-eyebrow">A card, opened just for you</span>
        <h1 id="birthday-title" className="display-title display-title--compact">
          Your Birthday Card <span className="heart-ink">🎂</span>
        </h1>
        <BirthdayCard
          onCandleBlow={() => playEffect?.('candle')}
          onContinue={() => onNext?.('memories')}
          reducedMotion={reducedMotion}
        />
      </div>
    </section>
  );
}
