import React, { useEffect, useRef, useState } from 'react';
import { useHydrating, useMotionTier, useReducedMedia } from '../mediaPrefs';

export { BiReveal } from './BiReveal';

interface UseRevealOptions {
  once?: boolean;
  threshold?: number;
  rootMargin?: string;
}

type RevealCallback = (entry: IntersectionObserverEntry) => void;
type RevealObserver = {
  observer: IntersectionObserver;
  callbacks: Map<Element, RevealCallback>;
};
const observers = new Map<string, RevealObserver>();

function observeReveal(element: Element, threshold: number, rootMargin: string, callback: RevealCallback) {
  const key = JSON.stringify([threshold, rootMargin]);
  let group = observers.get(key);
  if (!group) {
    const callbacks = new Map<Element, RevealCallback>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) callbacks.get(entry.target)?.(entry);
    }, { threshold, rootMargin });
    group = { observer, callbacks };
    observers.set(key, group);
  }

  const { observer, callbacks } = group;
  callbacks.set(element, callback);
  observer.observe(element);
  return () => {
    if (callbacks.get(element) !== callback) return;
    callbacks.delete(element);
    observer.unobserve(element);
    if (callbacks.size === 0) {
      observer.disconnect();
      observers.delete(key);
    }
  };
}

export function useReveal<T extends HTMLElement = HTMLDivElement>(options: UseRevealOptions = {}) {
  const { once = true, threshold = 0.01, rootMargin = '0px 0px 80px 0px' } = options;
  const ref = useRef<T | null>(null);
  const hydrating = useHydrating();
  const [visible, setVisible] = useState(hydrating);
  const enabled = useMotionTier() !== 'none';

  useEffect(() => {
    if (!enabled) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const unobserve = observeReveal(el, threshold, rootMargin, entry => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting && once) unobserve();
    });
    return unobserve;
  }, [enabled, once, threshold, rootMargin]);

  return { ref, visible, enabled };
}

interface RevealProps {
  children: React.ReactNode;
  as?: React.ElementType;
  className?: string;
  delay?: number;
  y?: number;
  direction?: 'left' | 'right' | 'up' | 'down' | 'auto';
  index?: number;
  variant?: 'fade' | 'mask';
  once?: boolean;
  id?: string;
  style?: React.CSSProperties;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  as,
  className = '',
  delay = 0,
  y,
  direction = 'up',
  index,
  once = false,
  id,
  style,
}) => {
  const Tag = (as ?? 'div') as React.ElementType;
  const { ref, visible, enabled } = useReveal<HTMLElement>({ once });
  const reducedMedia = useReducedMedia();
  const isReduced = reducedMedia || !enabled;

  const effectiveDirection =
    direction === 'auto'
      ? index !== undefined
        ? index % 2 === 0
          ? 'left'
          : 'right'
        : 'up'
      : direction;

  const dist = y ?? (effectiveDirection === 'up' || effectiveDirection === 'down' ? 28 : 48);

  let transformHidden = 'none';
  if (!isReduced) {
    switch (effectiveDirection) {
      case 'left':
        transformHidden = `translate3d(-${dist}px, 0, 0)`;
        break;
      case 'right':
        transformHidden = `translate3d(${dist}px, 0, 0)`;
        break;
      case 'up':
        transformHidden = `translate3d(0, ${dist}px, 0)`;
        break;
      case 'down':
        transformHidden = `translate3d(0, -${dist}px, 0)`;
        break;
    }
  }

  const mergedStyle: React.CSSProperties = {
    ...style,
    opacity: visible || isReduced ? 1 : 0,
    transform: visible || isReduced ? 'none' : transformHidden,
    transition: isReduced
      ? 'opacity 0.2s ease-out'
      : `opacity 0.5s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
  };

  return (
    <Tag ref={ref} id={id} className={className} style={mergedStyle}>
      {children}
    </Tag>
  );
};
