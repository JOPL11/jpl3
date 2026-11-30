'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import styles from '../css/DesktopCarousel.module.css';

const FADE_MS = 280; // keep in sync with the transition in DesktopCarousel.module.css

const getImageSource = (src) => {
  if (!src) return '';
  if (src.startsWith('http') || src.startsWith('//') || src.startsWith('data:')) return src;
  return src.startsWith('/') ? src : `/${src}`;
};

const Chevron = ({ dir }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
       strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points={dir === 'left' ? '15 5 8 12 15 19' : '9 5 16 12 9 19'} />
  </svg>
);

// offsetX / offsetY (optional): any CSS length, e.g. offsetX="-6rem". They override the
// defaults (--carousel-offset-x / -y) in DesktopCarousel.module.css for this instance.
export default function DesktopCarousel({ title, description, images = [], className, offsetX, offsetY }) {
  // Slide 0 is the description; slides 1..N are the images.
  const total = images.length + 1;

  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);   // drives the fade
  const [failed, setFailed] = useState({});       // per-slide image errors
  const [loaded, setLoaded] = useState({});       // per-slide "image has loaded"

  const indexRef = useRef(0);
  const busyRef = useRef(false);
  const timerRef = useRef(null);

  // Fade out -> swap -> fade in
  const goTo = useCallback((next) => {
    if (busyRef.current || next === indexRef.current) return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      indexRef.current = next;
      setIndex(next);
      return;
    }

    busyRef.current = true;
    setVisible(false);
    timerRef.current = setTimeout(() => {
      indexRef.current = next;
      setIndex(next);
      setVisible(true);
      busyRef.current = false;
    }, FADE_MS);
  }, []);

  const step = useCallback(
    (delta) => goTo((indexRef.current + delta + total) % total),
    [goTo, total]
  );

  // Arrow keys
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const imageIndex = index - 1;
  const currentImage = images[imageIndex];

  const markLoaded = (i) => setLoaded((l) => (l[i] ? l : { ...l, [i]: true }));
  const markFailed = (i) => setFailed((f) => ({ ...f, [i]: true }));

  return (
    <div
      className={`${styles.carouselContainer} ${className || ''}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={title}
      style={{
        ...(offsetX != null && { '--carousel-offset-x': offsetX }),
        ...(offsetY != null && { '--carousel-offset-y': offsetY }),
      }}
    >
      <div className={styles.stage}>
        <div className={`${styles.slide} ${visible ? styles.slideIn : styles.slideOut}`}>
          {index === 0 ? (
            <div className={styles.descriptionSlide} data-lenis-prevent>
              <div className={styles.descriptionContent}>
                <div className={styles.descriptionTextContent}>
                  <h3>{title}</h3>
                  <div
                    className={styles.descriptionText}
                    dangerouslySetInnerHTML={{ __html: description }}
                  />
                </div>
                {images[0]?.src && !failed[0] && (
                  <div className={styles.descriptionImage}>
                    <Image
                      src={getImageSource(images[0].src)}
                      alt={images[0]?.alt || 'Project hero image'}
                      width={1200}
                      height={800}
                      className={`${styles.heroImage} ${loaded['hero'] ? styles.imgReady : ''}`}
                      priority
                      onLoad={() => markLoaded('hero')}
                      onError={() => markFailed(0)}
                      unoptimized={process.env.NODE_ENV === 'development'}
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className={styles.imageSlide}>
              {currentImage?.src && !failed[imageIndex] ? (
                <Image
                  src={getImageSource(currentImage.src)}
                  alt={currentImage?.alt || `Project image ${imageIndex + 1}`}
                  width={1200}
                  height={800}
                  className={`${styles.carouselImage} ${loaded[imageIndex] ? styles.imgReady : ''}`}
                  priority={index === 1}
                  onLoad={() => markLoaded(imageIndex)}
                  onError={() => markFailed(imageIndex)}
                  unoptimized={process.env.NODE_ENV === 'development'}
                />
              ) : (
                <div className={styles.imagePlaceholder}>
                  <p>Image not found or failed to load</p>
                  <p>Source: {currentImage?.src || 'No source provided'}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className={styles.navigation}>
        <button className={styles.navButton} onClick={() => step(-1)} aria-label="Previous">
          ◀
        </button>

        <div className={styles.pagination}>
          <button
            className={`${styles.paginationDot} ${index === 0 ? styles.active : ''}`}
            onClick={() => goTo(0)}
            aria-label="Go to description"
          />
          {images.map((_, i) => (
            <button
              key={i}
              className={`${styles.paginationDot} ${index === i + 1 ? styles.active : ''}`}
              onClick={() => goTo(i + 1)}
              aria-label={`Go to image ${i + 1}`}
            />
          ))}
        </div>

        <button className={styles.navButton} onClick={() => step(1)} aria-label="Next">
          ▶
        </button>
      </div>
    </div>
  );
}