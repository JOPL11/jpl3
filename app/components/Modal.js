'use client';

import React, { useEffect, useLayoutEffect, useRef } from 'react';
import styles from '../css/Modal.module.css';
import Lenis from 'lenis';
import ScrollHint from './ScrollHinter';
import RailNav from './RailNav';
import { normalizeSectionId, CONTENT_RAILS } from './sectionRegistry';
import { ScrollVelocityContext } from '../contexts/ScrollVelocityContext';
import FullscreenToggle from './FullscreenToggle';
// Scheme variables a stacked panel inherits from the panel beneath it
const THEME_VARS = ['--modal-bg', '--modal-fg', '--modal-glow', '--modal-hint', '--modal-heading'];

// 'playgroundModal playgroundModal' -> 'playground'
function sectionIdFromClass(className = '') {
  const cls = className.split(' ').find((c) => c.endsWith('Modal'));
  return cls ? normalizeSectionId(cls.replace(/Modal$/, '')) : null;
}



export default function Modal({
  isOpen,
  isClosing = false,
  onClose,
  layers = [],
  fullBleed = false,
}) {
  console.log('Modal layers:', layers);
  const contentRef = useRef(null);
  // Panels that have been covered by a stacked panel already played their intro;
  // when they become the top panel again they must NOT replay the slide-up.
  const coveredRef = useRef(new Set());
  // Scroll pinning for covered panels: something else (a child's querySelector,
  // focus, layout) must not be able to scroll a panel that's sitting underneath.
  const scrollerEls = useRef(new Map());   // layer.key -> scroller element
  const savedTopRef = useRef(new Map());   // layer.key -> scrollTop when it got covered
  const panelEls = useRef(new Map());      // layer.key -> panel element
  const themedRef = useRef(new Set());     // stacked layers that already copied the theme
  // Same shape as the page-level provider's ref: px/ms, smoothed, decaying.
  // DeformImage etc. read this instead of window scroll while a modal is open.
  const velocityRef = useRef(0);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const topLayer = layers.length ? layers[layers.length - 1] : null;
  const topKey = topLayer ? topLayer.key : null;
  const topContentKey = topLayer ? topLayer.contentKey : null;

  // Page scroll lock + ESC: once per open, not per swap.
  // (Wheel bleed is handled by overflow:hidden on html/body plus the page
  // Lenis being stopped in ModalContext, so no window wheel listener needed.)
  useEffect(() => {
    if (!isOpen) return;

    const handleEsc = (e) => e.key === 'Escape' && onCloseRef.current();
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    window.addEventListener('keydown', handleEsc);
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`;

    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
      document.activeElement?.blur?.();
    };
  }, [isOpen]);

  // One Lenis instance per top panel. Re-runs when a new panel mounts,
  // destroying the previous instance.
  useEffect(() => {
    if (!isOpen) return;
    const wrapper = contentRef.current;
    if (!wrapper || !wrapper.firstElementChild) return;

    const lenis = new Lenis({
      wrapper,
      content: wrapper.firstElementChild,
      lerp: 0.1,
      smoothWheel: true,
    });

    // Velocity sampling: identical algorithm to ScrollVelocityProvider, but
    // reading this panel's scroller instead of window.scrollY.
    let lastY = wrapper.scrollTop;
    let lastT = performance.now();
    velocityRef.current = 0;

    let rafId;
    const raf = (time) => {
      lenis.raf(time);

      const now = performance.now();
      const dt = now - lastT;
      if (dt > 0) {
        const raw = (wrapper.scrollTop - lastY) / dt;
        velocityRef.current += (raw - velocityRef.current) * 0.15;
        velocityRef.current *= 0.92;
      }
      lastY = wrapper.scrollTop;
      lastT = now;

      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      velocityRef.current = 0;
    };
  }, [isOpen, topKey, topContentKey]);

  // A stacked panel (pushed: true) takes the color scheme of the panel beneath it.
  // Done before paint, so there's no flash of the default navy.
  useLayoutEffect(() => {
    layers.forEach((layer, i) => {
      if (!layer.pushed || i === 0 || themedRef.current.has(layer.key)) return;
      const el = panelEls.current.get(layer.key);
      const parent = panelEls.current.get(layers[i - 1].key);
      if (!el || !parent) return;
      const cs = getComputedStyle(parent);
      THEME_VARS.forEach((v) => {
        const val = cs.getPropertyValue(v).trim();
        if (val) el.style.setProperty(v, val);
      });
      themedRef.current.add(layer.key);
    });
  }, [layers]);

  useLayoutEffect(() => {
    const cleanups = [];
    layers.forEach((layer, i) => {
      if (i === layers.length - 1) return;                 // top panel scrolls freely
      const el = scrollerEls.current.get(layer.key);
      const y = savedTopRef.current.get(layer.key);
      if (!el || y == null) return;
      el.scrollTop = y;                                    // undo any jump before paint
      const pin = () => {
        if (Math.abs(el.scrollTop - y) > 1) el.scrollTop = y;
      };
      el.addEventListener('scroll', pin);
      cleanups.push(() => el.removeEventListener('scroll', pin));
    });
    return () => cleanups.forEach((fn) => fn());
  }, [layers]);

  if (!isOpen && !isClosing) return null;

  return (
    <div
      className={`${styles.modalOverlay} ${isClosing ? styles.closing : ''}`}
      onClick={() => onCloseRef.current()}
      // The overlay is overflow:hidden but can still be scrolled by focus() or
      // scrollIntoView() on a child. It must never move.
      onScroll={(e) => {
        const el = e.currentTarget;
        if (el.scrollTop !== 0) el.scrollTop = 0;
        if (el.scrollLeft !== 0) el.scrollLeft = 0;
      }}
    >
      <ScrollVelocityContext.Provider value={velocityRef}>
      {layers.map((layer, i) => {
        const isTop = i === layers.length - 1;
        if (!isTop) {
          coveredRef.current.add(layer.key);
          if (!savedTopRef.current.has(layer.key)) {
            const el = scrollerEls.current.get(layer.key);
            savedTopRef.current.set(layer.key, el ? el.scrollTop : 0);
          }
        } else {
          savedTopRef.current.delete(layer.key);           // back on top: free again
        }
        const body =
          typeof layer.content === 'function'
            ? layer.content({ contentRef })
            : layer.content;

        return (
          <div
            key={layer.key}
            ref={(el) => {
              if (el) panelEls.current.set(layer.key, el);
              else panelEls.current.delete(layer.key);
            }}
            className={[
              styles.modalContent,
              layer.className,
              fullBleed ? styles.fullBleed : '',
              isClosing || layer.closing ? styles.closing : '',
              !isTop ? styles.outgoing : '',
              coveredRef.current.has(layer.key) ? styles.noIntro : '',
            ].join(' ')}
            onClick={(e) => e.stopPropagation()}
            aria-hidden={!isTop}
          >
            {isTop && (
              <button
                className={styles.closeButton}
                onClick={() => onCloseRef.current()}
                aria-label="Close modal"
              >
                &times;
              </button>
            )}
            {/* Standing header: outside the keyed scroller, so it doesn't
                remount or fade when the content swaps (LogoCard arrows). */}
            {layer.header && (
              <div className={styles.standingHeader}>{layer.header}</div>
            )}
            {/* Scroller (wrapper) */}
            <div
              key={layer.contentKey}
              ref={(el) => {
                if (el) scrollerEls.current.set(layer.key, el);
                else scrollerEls.current.delete(layer.key);
                if (isTop) contentRef.current = el;
              }}
              className={`scrollableContent ${layer.swap ? styles.contentFade : ''}`}
              style={{ overflowY: 'auto', flex: '1 1 0', minHeight: 0, width: '100%' }}
            >
              {/* Lenis needs exactly one child to measure (content) */}
              <div>{body}</div>
            </div>
            {isTop && (
              <ScrollHint targetRef={contentRef} watchKey={layer.contentKey} />
            )}
            {isTop && <FullscreenToggle variant="panel" />}
            {isTop && !layer.pushed && layer.rail && <RailNav indexRail={layer.rail} />}
            {isTop && !layer.pushed && !layer.rail && CONTENT_RAILS[sectionIdFromClass(layer.className)] !== false && (
              <RailNav
                activeId={sectionIdFromClass(layer.className)}
                contentRail={CONTENT_RAILS[sectionIdFromClass(layer.className)]}
                scrollerRef={contentRef}
                watchKey={layer.contentKey}
              />
            )}
          </div>
        );
      })}
      </ScrollVelocityContext.Provider>
    </div>
  );
}