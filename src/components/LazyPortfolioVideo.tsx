import React, { useEffect, useRef, useState } from 'react';
import { useHydrating, useReducedMedia } from '../mediaPrefs';

export interface LazyPortfolioVideoProps {
  /** Caminho do vídeo mp4 (ex.: /videos/historias-da-fe-desktop.mp4). */
  src: string;
  /** Imagem de capa do vídeo; também é o fallback caso o vídeo falhe. */
  poster?: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  rootMargin?: string;
  priority?: boolean;
}

export const LazyPortfolioVideo: React.FC<LazyPortfolioVideoProps> = (props) => (
  <PortfolioVideo key={JSON.stringify([props.src, props.poster])} {...props} />
);

const PortfolioVideo: React.FC<LazyPortfolioVideoProps> = ({
  src,
  poster,
  alt,
  className = '',
  wrapperClassName = 'relative w-full h-full overflow-hidden',
  rootMargin = '500px 0px 500px 0px',
  priority = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isInView, setIsInView] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);

  const reduceMedia = useReducedMedia();
  const hydrating = useHydrating();

  useEffect(() => {
    if (isInView || reduceMedia) return;

    const element = containerRef.current;
    if (!element) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [rootMargin, isInView, reduceMedia]);

  // A montagem do vídeo inicia o carregamento com a fonte já presente.
  const shouldLoad = !hydrating && isInView && !reduceMedia && !hasError;
  const showVideo = shouldLoad && isReady;
  const reportVideoError = () => setHasError(true);

  return (
    <div ref={containerRef} className={wrapperClassName}>
      {poster && !posterFailed ? (
        <img
          src={poster}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className={className}
          style={{ visibility: showVideo ? 'hidden' : 'visible' }}
          onError={() => setPosterFailed(true)}
        />
      ) : !showVideo && (
        <div
          className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center p-3 text-center text-xs text-slate-400"
          aria-label={alt}
        >
          <span>Prévia em vídeo indisponível</span>
        </div>
      )}
      {shouldLoad && (
        <video
          ref={(element) => {
            if (element) {
              element.muted = true;
              if (element.readyState >= element.HAVE_FUTURE_DATA) setIsReady(true);
            }
          }}
          className={`absolute inset-0 ${className}`}
          style={{ visibility: showVideo ? 'visible' : 'hidden' }}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label={alt}
          onCanPlay={() => setIsReady(true)}
          onError={reportVideoError}
        >
          <source src={src} type="video/mp4" onError={reportVideoError} />
        </video>
      )}
    </div>
  );
};
