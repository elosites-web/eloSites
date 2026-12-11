import { useEffect, useRef, useState } from 'react';
import { getPortfolioImageSource } from '../portfolioResponsiveImages';
import { useHydrating, useMotionTier } from '../mediaPrefs';

interface LazyPortfolioVideoProps {
  src: string;
  poster?: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  priority?: boolean;
  sizes?: string;
}

const PLAY_THRESHOLD = 0.3;
const STOP_THRESHOLD = 0.15;
const VIEW_DWELL_MS = 160;
type Preview = {
  visibleRatio: number;
  start: () => void;
  stop: () => void;
};

const previews = new Map<Element, Preview>();
let observer: IntersectionObserver | undefined;
let active: Preview | undefined;
let pending: { preview: Preview; timer: number } | undefined;

function updatePlayback() {
  if (active && (document.hidden || active.visibleRatio < STOP_THRESHOLD)) {
    active.stop();
    active = undefined;
  }

  const next = !active && !document.hidden
    ? Array.from(previews.values()).find(preview => preview.visibleRatio >= PLAY_THRESHOLD)
    : undefined;
  if (pending?.preview === next) return;
  window.clearTimeout(pending?.timer);
  pending = next && {
    preview: next,
    timer: window.setTimeout(() => {
      pending = undefined;
      active = next;
      next.start();
    }, VIEW_DWELL_MS),
  };
}

function observePreview(element: Element, preview: Preview) {
  if (!observer) {
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const item = previews.get(entry.target);
        if (item) item.visibleRatio = entry.isIntersecting ? entry.intersectionRatio : 0;
      }
      updatePlayback();
    }, { threshold: [STOP_THRESHOLD, PLAY_THRESHOLD] });
    document.addEventListener('visibilitychange', updatePlayback);
  }

  previews.set(element, preview);
  observer.observe(element);
  return () => {
    observer?.unobserve(element);
    previews.delete(element);
    preview.visibleRatio = 0;
    updatePlayback();
    if (previews.size === 0) {
      observer?.disconnect();
      observer = undefined;
      document.removeEventListener('visibilitychange', updatePlayback);
    }
  };
}

export function LazyPortfolioVideo(props: LazyPortfolioVideoProps) {
  return <PortfolioVideo key={JSON.stringify([props.src, props.poster])} {...props} />;
}

function PortfolioVideo({
  src,
  poster,
  alt,
  className = '',
  wrapperClassName = 'relative w-full h-full overflow-hidden',
  priority = false,
  sizes,
}: LazyPortfolioVideoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showVideo, setShowVideo] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const hydrating = useHydrating();
  const canPlay = useMotionTier() !== 'none' && !hydrating && !videoFailed;

  useEffect(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    if (!canPlay || !container || !video || typeof IntersectionObserver === 'undefined') return;

    let frame: number | undefined;
    let playbackId = 0;
    const reveal = () => setShowVideo(true);
    const fail = () => setVideoFailed(true);
    video.addEventListener('error', fail);
    const unsubscribe = observePreview(container, {
      visibleRatio: 0,
      start() {
        const id = ++playbackId;
        video.muted = true;
        video.src = src;
        video.play().then(() => {
          if (id !== playbackId) return;
          if (typeof video.requestVideoFrameCallback === 'function') {
            frame = video.requestVideoFrameCallback(reveal);
          } else {
            reveal();
          }
        }).catch(() => {
          if (id === playbackId) fail();
        });
      },
      stop() {
        playbackId++;
        if (frame !== undefined) video.cancelVideoFrameCallback(frame);
        frame = undefined;
        video.pause();
        video.removeAttribute('src');
        video.load();
        setShowVideo(false);
      },
    });
    return () => {
      video.removeEventListener('error', fail);
      unsubscribe();
    };
  }, [canPlay, src]);

  const responsive = poster && getPortfolioImageSource(poster);
  const slot = sizes || (responsive ? responsive.defaultSizes : undefined);
  const posterSizes = !priority && slot ? `auto, ${slot}` : slot;
  const presented = canPlay && showVideo;
  return (
    <div ref={containerRef} className={wrapperClassName}>
      {poster && !posterFailed ? (
        <picture
          className="absolute inset-0 z-10 block"
          style={{
            opacity: presented ? 0 : 1,
            visibility: presented ? 'hidden' : 'visible',
            transition: presented ? 'opacity 250ms ease, visibility 0s linear 250ms' : undefined,
          }}
        >
          {responsive && (
            <>
              <source type="image/avif" srcSet={responsive.avifSrcSet} sizes={posterSizes} />
              <source type="image/webp" srcSet={responsive.webpSrcSet} sizes={posterSizes} />
            </>
          )}
          <img
            src={poster}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            className={`h-full w-full bg-slate-900 ${className}`}
            onError={() => setPosterFailed(true)}
          />
        </picture>
      ) : !presented && (
        <div
          className="absolute inset-0 z-10 bg-slate-900 flex flex-col items-center justify-center p-3 text-center text-xs text-slate-400"
          aria-label={alt}
        >
          <span>Prévia em vídeo indisponível</span>
        </div>
      )}
      {canPlay && (
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full ${className}`}
          muted
          loop
          playsInline
          preload="none"
          aria-label={alt}
          aria-hidden={!presented}
        />
      )}
    </div>
  );
}
