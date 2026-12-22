import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Heart, ImagePlus, X } from 'lucide-react';

const SIZES = ['standard', 'standard', 'standard', 'standard', 'standard', 'standard', 'standard', 'standard'];

export default function MemoryGallery({ photos, onAddFiles, onNext, reducedMotion = false }) {
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const inputRef = useRef(null);
  const touchStartX = useRef(null);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const prev = useCallback(
    () => setLightboxIndex((i) => (i === null ? null : (i - 1 + photos.length) % photos.length)),
    [photos.length],
  );
  const next = useCallback(
    () => setLightboxIndex((i) => (i === null ? null : (i + 1) % photos.length)),
    [photos.length],
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxIndex, closeLightbox, prev, next]);

  const handleFiles = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length) onAddFiles?.(files);
    e.target.value = '';
  };

  const onTouchStart = (e) => {
    touchStartX.current = e.changedTouches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    if (Math.abs(dx) > 45) (dx < 0 ? next : prev)();
    touchStartX.current = null;
  };

  const activePhoto = lightboxIndex !== null ? photos[lightboxIndex] : null;

  return (
    <div className="gallery-section">
      <p className="gallery-quote">
        Some moments pass, but the memories we create together stay forever.
      </p>

      <div className="gallery-upload-row">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          multiple
          className="visually-hidden"
          onChange={handleFiles}
          aria-label="Choose photographs to add to the memory gallery"
        />
        <button
          type="button"
          className="btn btn-soft btn-upload"
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlus size={17} aria-hidden="true" />
          ADD OUR MEMORIES ❤️
        </button>
      </div>

      {photos.length > 0 ? (
        <div className="reels-track" role="list" aria-label="Our memory reels">
          {/* Infinite loop container */}
          <motion.div
            className="reels-loop"
            whileAnimation={{ x: [-100, 0] }}
            transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
            style={{ width: 'max-content' }}
          >
            {photos.map((photo, i) => (
              <motion.button
                type="button"
                role="listitem"
                key={photo.id}
                className={`reel-card reel-card--${SIZES[i % SIZES.length]}`}
                onClick={() => setLightboxIndex(i)}
                initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.55, delay: Math.min(i * 0.07, 0.7) }}
                whileHover={reducedMotion ? undefined : { scale: 1.04, rotate: i % 2 ? 1.4 : -1.4 }}
                aria-label={`Open memory ${i + 1}: ${photo.name || 'our photo'}`}
              >
                <img src={photo.src} alt={photo.name || `Our memory ${i + 1}`} loading="lazy" />
                <span className="reel-card__sheen" aria-hidden="true" />
                <span className="reel-card__index">{String(i + 1).padStart(2, '0')}</span>
              </motion.button>
            ))}
          </motion.div>
        </div>
      ) : (
        <div className="gallery-empty">
          <div className="gallery-empty__icon" aria-hidden="true">
            <Heart size={28} />
          </div>
          <h3>Your memories belong right here</h3>
          <p>
            Add your photos from <strong>ADD OUR MEMORIES ❤️</strong> above, or place them in{' '}
            <code>public/memories/</code> and list their filenames in{' '}
            <code>src/data/memories.js</code>. Only your own photographs will ever appear here.
          </p>
        </div>
      )}

      <p className="gallery-caption">
        These are not just pictures. They are little pieces of my favourite story — OUR STORY. ❤️
      </p>

      <button type="button" className="btn btn-primary btn-next-stage" onClick={onNext}>
        ONE MORE SURPRISE, BABE <ArrowRight size={17} aria-hidden="true" />
      </button>

      <AnimatePresence>
        {activePhoto && (
          <motion.div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Memory lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <button
              type="button"
              className="lightbox__close"
              onClick={closeLightbox}
              aria-label="Close photo"
            >
              <X size={22} />
            </button>
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  className="lightbox__nav lightbox__nav--prev"
                  onClick={(e) => {
                    e.stopPropagation();
                    prev();
                  }}
                  aria-label="Previous photo"
                >
                  <ChevronLeft size={24} />
                </button>
                <button
                  type="button"
                  className="lightbox__nav lightbox__nav--next"
                  onClick={(e) => {
                    e.stopPropagation();
                    next();
                  }}
                  aria-label="Next photo"
                >
                  <ChevronRight size={24} />
                </button>
              </>
            )}
            <motion.img
              key={activePhoto.id}
              src={activePhoto.src}
              alt={activePhoto.name || `Our memory ${lightboxIndex + 1}`}
              initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              draggable="false"
            />
            <span className="lightbox__counter">
              {lightboxIndex + 1} / {photos.length}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
