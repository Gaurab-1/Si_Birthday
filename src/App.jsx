import React, { useCallback, useEffect, useState } from 'react';
import AudioControls from './components/AudioControls';
import FloatingPetals from './components/FloatingPetals';
import HeartParticles from './components/HeartParticles';
import PageTransition from './components/PageTransition';
import { PetalDefs } from './components/PetalArt';
import { useAudioManager } from './hooks/useAudioManager';
import { useDevice } from './hooks/useDevice';
import BirthdayPage from './pages/BirthdayPage';
import BouquetPage from './pages/BouquetPage';
import MemoriesPage from './pages/MemoriesPage';
import ProposalPage from './pages/ProposalPage';
import UnlockPage from './pages/UnlockPage';

export default function App() {
  const [stage, setStage] = useState('unlock');
  const audio = useAudioManager();
  const { isMobile, isTablet, reducedMotion } = useDevice();

  // Happy Birthday restarts once per stage entry, never repeatedly on the same stage.
  useEffect(() => {
    audio.playBirthday(stage);
  }, [stage, audio.playBirthday]);

  // Subtle pointer parallax on desktop (disabled for reduced motion / touch).
  useEffect(() => {
    if (reducedMotion || isMobile || isTablet) return;
    let frame = 0;
    const onMove = (e) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const x = (e.clientX / window.innerWidth - 0.5) * -1;
        const y = (e.clientY / window.innerHeight - 0.5) * -1;
        document.documentElement.style.setProperty('--px', x.toFixed(3));
        document.documentElement.style.setProperty('--py', y.toFixed(3));
        frame = 0;
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reducedMotion, isMobile, isTablet]);

  const goToStage = useCallback((next) => setStage(next), []);

  const renderStage = () => {
    switch (stage) {
      case 'bouquet':
        return (
          <BouquetPage
            onNext={goToStage}
            playEffect={audio.playEffect}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
          />
        );
      case 'birthday':
        return (
          <BirthdayPage
            onNext={goToStage}
            playEffect={audio.playEffect}
            reducedMotion={reducedMotion}
          />
        );
      case 'memories':
        return (
          <MemoriesPage
            onNext={goToStage}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
          />
        );
      case 'proposal':
        return (
          <ProposalPage
            playEffect={audio.playEffect}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
          />
        );
      default:
        return (
          <UnlockPage
            onSuccess={goToStage}
            unlockAudio={audio.unlock}
            reducedMotion={reducedMotion}
          />
        );
    }
  };

  return (
    <div className={`app-root stage-theme--${stage}`}>
      <PetalDefs />
      <div className="ambient-backdrop" aria-hidden="true">
        <div className="ambient-orb ambient-orb--one" />
        <div className="ambient-orb ambient-orb--two" />
        <div className="ambient-orb ambient-orb--three" />
        <div className="ambient-vignette" />
      </div>

      <FloatingPetals
        count={reducedMotion ? 5 : isMobile ? 11 : isTablet ? 17 : 24}
        seed={stage.length * 13}
      />
      <HeartParticles
        count={reducedMotion ? 3 : isMobile ? 7 : 14}
        glowCount={reducedMotion ? 4 : isMobile ? 9 : 18}
        seed={stage.length * 7}
      />

      <PageTransition stage={stage} reducedMotion={reducedMotion}>
        {renderStage()}
      </PageTransition>

      <AudioControls
        birthdayEnabled={audio.birthdayEnabled}
        musicEnabled={audio.musicEnabled}
        birthdayPlaying={audio.birthdayPlaying}
        musicPlaying={audio.musicPlaying}
        blocked={audio.blocked}
        missingFiles={audio.missingFiles}
        onToggleBirthday={() => audio.setBirthdayEnabled(!audio.birthdayEnabled)}
        onToggleMusic={() => audio.setMusicEnabled(!audio.musicEnabled)}
        onUnlock={audio.unlock}
      />
    </div>
  );
}
