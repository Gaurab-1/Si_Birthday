import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import MemoryGallery from '../components/MemoryGallery';
import PhotoRain from '../components/PhotoRain';
import { getLocalMemories, isSupportedImage } from '../data/memories';

export default function MemoriesPage({ onNext, isMobile = false, reducedMotion = false }) {
  const localPhotos = useMemo(() => getLocalMemories(), []);
  const [uploaded, setUploaded] = useState([]);
  const [assembled, setAssembled] = useState(false);
  const urlsRef = useRef([]);

  useEffect(() => {
    const urls = urlsRef.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const photos = useMemo(() => [...localPhotos, ...uploaded], [localPhotos, uploaded]);

  const handleAddFiles = useCallback((files) => {
    const valid = files.filter(isSupportedImage);
    if (!valid.length) return;
    const added = valid.map((file, i) => {
      const url = URL.createObjectURL(file);
      urlsRef.current.push(url);
      return {
        id: `upload-${Date.now()}-${i}-${file.name}`,
        src: url,
        name: file.name,
        source: 'upload',
      };
    });
    setUploaded((prev) => [...prev, ...added]);
  }, []);

  return (
    <section className="stage stage--memories" aria-labelledby="memories-title">
      <div className="stage-inner memories-inner">
        <span className="section-eyebrow">Our little world</span>
        <h1 id="memories-title" className="display-title display-title--compact">
          Every Picture Holds A Piece Of Us <span className="heart-ink">❤️</span>
        </h1>

        <AnimatePresence mode="wait">
          {!assembled ? (
            <motion.div
              key="rain"
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.55 }}
            >
              <PhotoRain
                photos={photos}
                isMobile={isMobile}
                reducedMotion={reducedMotion}
                onComplete={() => setAssembled(true)}
              />
              {!reducedMotion && (
                <p className="rain-caption">A little rain of our favourite moments…</p>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="gallery"
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <MemoryGallery
                photos={photos}
                onAddFiles={handleAddFiles}
                onNext={() => onNext?.('proposal')}
                reducedMotion={reducedMotion}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
