'use client';
import Modal from './Modal';
import { createContext, useContext, useState, useRef, useEffect } from 'react';

const ModalContext = createContext();

const SLIDE_MS = 1900;   // 0.3s delay + 1.6s fadeInSlideUp
const CLOSE_MS = 1600;   // closing the whole modal system
const POP_MS = 600;      // closing just the top layer of a stack

export function ModalProvider({ children }) {
  // layers: [{ key, contentKey, swap, content, className, header, rail, pushed, closing }]
  const [layers, setLayers] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const layersRef = useRef([]);
  const statusRef = useRef('closed'); // 'closed' | 'open' | 'closing'
  const keyRef = useRef(0);
  const contentKeyRef = useRef(0);
  const closeTimeoutRef = useRef(null);
  const dropTimeoutRef = useRef(null);

  // URL sync (so Vercel Analytics sees modal opens as route changes)
  const pushedRef = useRef(false);   // we added a history entry for the modal system
  const hasPathRef = useRef(false);  // URL currently reflects a modal path

  const commit = (next) => {
    layersRef.current = next;
    setLayers(next);
  };

  useEffect(() => {
    document.body.classList.toggle('modal-open', isOpen);
    if (isOpen) window.lenis?.stop();
    else window.lenis?.start();
    return () => {
      document.body.classList.remove('modal-open');
      window.lenis?.start();
    };
  }, [isOpen]);

  /**
   * openModal(content, className, options)
   *   default            new section: slides over what's open, old panels dropped afterwards
   *   { layer: false }   swap the top panel's content in place (LogoCard arrows / rail)
   *   { stack: true }    push ON TOP: the layers below stay; closing returns to them
   *   { header, rail, path, push }  as before
   */
  const openModal = (
    content,
    className = '',
    { layer: doLayer = true, stack = false, header = null, path = null, push = true, rail = null } = {}
  ) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }

    const prev = layersRef.current;
    const top = prev[prev.length - 1];
    const wasOpen = statusRef.current === 'open';
    const contentKey = ++contentKeyRef.current;

    // ---- URL sync ----
    if (path && typeof window !== 'undefined') {
      if (!wasOpen && push) {
        window.history.pushState({ modal: true }, '', path);   // counted as a pageview
        pushedRef.current = true;
      } else if (window.location.pathname !== path) {
        window.history.replaceState(window.history.state, '', path);
      }
      hasPathRef.current = true;
    }

    // ---- Swap: same panel, new content ----
    if (!doLayer && !stack && top && wasOpen) {
      const next = {
        ...top,
        contentKey,
        swap: true,
        content,
        className: className || top.className,
        rail: rail ?? top.rail,
      };
      commit([...prev.slice(0, -1), next]);
      return;
    }

    const next = {
      key: ++keyRef.current,
      contentKey,
      swap: false,
      content,
      className,
      header,
      rail,
      pushed: stack && wasOpen,
      closing: false,
    };

    // ---- Fresh open ----
    if (!wasOpen) {
      clearTimeout(dropTimeoutRef.current);
      commit([next]);
      statusRef.current = 'open';
      setIsClosing(false);
      setIsOpen(true);
      return;
    }

    // ---- Stack: keep everything beneath ----
    if (stack) {
      commit([...prev, next]);
      return;
    }

    // ---- New section: slide over, then drop the older panels ----
    commit([...prev, next]);
    clearTimeout(dropTimeoutRef.current);
    dropTimeoutRef.current = setTimeout(() => {
      commit(layersRef.current.filter((l) => l.key >= next.key));
    }, SLIDE_MS);
  };

  // Close the whole modal system
  const closeAll = () => {
    if (statusRef.current !== 'open') return;
    statusRef.current = 'closing';
    setIsClosing(true);
    clearTimeout(dropTimeoutRef.current);

    // Restore the URL
    if (hasPathRef.current && typeof window !== 'undefined') {
      if (pushedRef.current) {
        pushedRef.current = false;
        hasPathRef.current = false;
        window.history.back();                         // pops our entry
      } else {
        hasPathRef.current = false;                    // deep-linked: no entry of ours to pop
        window.history.replaceState(window.history.state, '', '/');
      }
    }

    closeTimeoutRef.current = setTimeout(() => {
      commit([]);
      statusRef.current = 'closed';
      setIsOpen(false);
      setIsClosing(false);
      closeTimeoutRef.current = null;
    }, CLOSE_MS);
  };

  // Close button / Esc / overlay click: pops a stacked layer first,
  // closes everything only when the top panel isn't a stacked one.
  const closeModal = () => {
    if (statusRef.current !== 'open') return;

    const ls = layersRef.current;
    const top = ls[ls.length - 1];
    if (!top || top.closing) return;

    if (top.pushed) {
      commit([...ls.slice(0, -1), { ...top, closing: true }]);
      setTimeout(() => {
        commit(layersRef.current.filter((l) => l.key !== top.key));
      }, POP_MS);
      return;
    }

    closeAll();
  };

  // Browser Back button closes the whole modal system
  useEffect(() => {
    const onPop = () => {
      if (statusRef.current === 'open' && pushedRef.current) {
        pushedRef.current = false;
        hasPathRef.current = false;
        closeAll();   // URL was already restored by the browser
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ModalContext.Provider value={{ openModal, closeModal, closeAll }}>
      {children}
      {isOpen && (
        <Modal isOpen={isOpen} isClosing={isClosing} onClose={closeModal} layers={layers} />
      )}
    </ModalContext.Provider>
  );
}

export const useModal = () => useContext(ModalContext);