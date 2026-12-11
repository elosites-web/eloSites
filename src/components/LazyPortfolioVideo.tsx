import React, { useCallback, useEffect, useRef, useState } from 'react';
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

const PLAY_THRESHOLD = 0.3;
// Limite global: no máximo 2 vídeos do portfólio decodificando ao mesmo tempo.
// Ao entrar um terceiro, o que começou primeiro pausa (o pôster volta a cobrir).
const MAX_CONCURRENT_VIDEOS = 1;
const playingVideos: Array<() => void> = [];
const FRAMES_BEFORE_REVEAL = 12;
const REVEAL_WITHOUT_FRAME_CALLBACK_MS = 600;
const MAX_REVEAL_WAIT_MS = 2500;

const PortfolioVideo: React.FC<LazyPortfolioVideoProps> = ({
  src,
  poster,
  alt,
  className = '',
  wrapperClassName = 'relative w-full h-full overflow-hidden',
  rootMargin = '250px 0px 250px 0px',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [shouldPreload, setShouldPreload] = useState(false);
  const [hasPresentedFrames, setHasPresentedFrames] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);

  const reduceMedia = useReducedMedia();
  const hydrating = useHydrating();

  const attachVideo = useCallback((video: HTMLVideoElement | null) => {
    const element = containerRef.current;
    if (!video || !element || typeof IntersectionObserver === 'undefined') return;

    video.muted = true;
    setHasPresentedFrames(false);
    let cancelPlayback: (() => void) | undefined;

    const startPlayback = () => {
      let timeout: number | undefined;
      let frameCallback: number | undefined;

      const stopWaiting = () => {
        window.clearTimeout(timeout);
        if (frameCallback !== undefined) video.cancelVideoFrameCallback(frameCallback);
      };

      const reveal = () => {
        stopWaiting();
        setHasPresentedFrames(true);
      };

      const waitForFrames = () => {
        if (typeof video.requestVideoFrameCallback !== 'function') {
          timeout = window.setTimeout(reveal, REVEAL_WITHOUT_FRAME_CALLBACK_MS);
          return;
        }

        timeout = window.setTimeout(reveal, MAX_REVEAL_WAIT_MS);
        let frames = 0;
        const countFrame = () => {
          frameCallback = undefined;
          frames += 1;
          if (frames >= FRAMES_BEFORE_REVEAL) {
            reveal();
          } else {
            frameCallback = video.requestVideoFrameCallback(countFrame);
          }
        };
        frameCallback = video.requestVideoFrameCallback(countFrame);
      };

      const cancel = () => {
        video.removeEventListener('playing', waitForFrames);
        stopWaiting();
      };

      cancelPlayback = cancel;
      setHasPresentedFrames(false);
      if (video.currentTime > 0) video.currentTime = 0;
      video.addEventListener('playing', waitForFrames, { once: true });
      video.play().catch(() => {
        if (cancelPlayback === cancel) cancel();
      });
    };

    const pausePlayback = () => {
      const idx = playingVideos.indexOf(pausePlayback);
      if (idx >= 0) playingVideos.splice(idx, 1);
      cancelPlayback?.();
      cancelPlayback = undefined;
      video.pause();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            pausePlayback();
            setHasPresentedFrames(false);
          } else if (entry.intersectionRatio >= PLAY_THRESHOLD && !cancelPlayback) {
            while (playingVideos.length >= MAX_CONCURRENT_VIDEOS) {
              playingVideos[0]?.();
            }
            playingVideos.push(pausePlayback);
            startPlayback();
          }
        }
      },
      { rootMargin: '0px', threshold: [0, PLAY_THRESHOLD] }
    );

    observer.observe(element);
    return () => {
      observer.disconnect();
      observer.takeRecords();
      pausePlayback();
    };
  }, []);

  useEffect(() => {
    if (shouldPreload || reduceMedia) return;

    const element = containerRef.current;
    if (!element) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldPreload(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShouldPreload(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [rootMargin, shouldPreload, reduceMedia]);

  // A montagem do vídeo inicia o carregamento com a fonte já presente.
  const shouldLoad = !hydrating && shouldPreload && !reduceMedia && !hasError;
  const showVideo = shouldLoad && hasPresentedFrames;
  const reportVideoError = () => setHasError(true);

  return (
    <div ref={containerRef} className={wrapperClassName}>
      {poster && !posterFailed ? (
        <img
          src={poster}
          alt={alt}
          loading="eager"
          decoding="async"
          className={`absolute inset-0 z-10 h-full w-full bg-slate-900 ${className}`}
          style={{
            opacity: showVideo ? 0 : 1,
            visibility: showVideo ? 'hidden' : 'visible',
            transition: showVideo ? 'opacity 250ms ease, visibility 0s linear 250ms' : undefined,
          }}
          onError={() => setPosterFailed(true)}
        />
      ) : !showVideo && (
        <div
          className="absolute inset-0 z-10 bg-slate-900 flex flex-col items-center justify-center p-3 text-center text-xs text-slate-400"
          aria-label={alt}
        >
          <span>Prévia em vídeo indisponível</span>
        </div>
      )}
      {shouldLoad && (
        <video
          ref={attachVideo}
          className={`absolute inset-0 h-full w-full ${className}`}
          muted
          loop
          playsInline
          preload="auto"
          aria-label={alt}
          aria-hidden={!showVideo}
          onError={reportVideoError}
        >
          <source src={src} type="video/mp4" onError={reportVideoError} />
        </video>
      )}
    </div>
  );
};
