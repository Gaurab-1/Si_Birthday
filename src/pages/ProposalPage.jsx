import React, { useState } from 'react';
import FloatingPetals from '../components/FloatingPetals';
import HeartExplosion from '../components/HeartExplosion';
import Proposal from '../components/Proposal';

export default function ProposalPage({
  playEffect,
  isMobile = false,
  reducedMotion = false,
}) {
  const [celebrating, setCelebrating] = useState(false);

  const handleCelebrate = () => {
    playEffect?.('celebration');
    setCelebrating(true);
  };

  return (
    <section className="stage stage--proposal" aria-labelledby="proposal-page-title">
      {celebrating && (
        <>
          <HeartExplosion count={96} isMobile={isMobile} />
          <FloatingPetals count={isMobile ? 34 : 70} seed={404} intensity="heavy" />
          <div className="celebration-glow" aria-hidden="true" />
        </>
      )}
      <h1 id="proposal-page-title" className="visually-hidden">
        One Last Question — Our Future
      </h1>
      <div className="stage-inner proposal-inner">
        <Proposal onCelebrate={handleCelebrate} reducedMotion={reducedMotion} />
      </div>
    </section>
  );
}
