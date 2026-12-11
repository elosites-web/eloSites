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

/**
 * LazyPortfolioVideo: vídeo de scroll do site (mp4 H.264) com lazy-load agressivo.
 *
 * - preload="none" e sem <source> até o mockup entrar na margem de visão
 *   (IntersectionObserver, mesma margem de 500px do LazyPortfolioImage):
 *   o vídeo nunca é baixado antes de estar visível e nunca bloqueia o
 *   carregamento da página.
 * - autoplay muted loop playsInline, sem som e sem controles — é uma
 *   demonstração em loop dentro do mockup, não um player.
 * - Com redução de movimento ou economia de dados (shouldReduceMedia),
 *   exibe só o poster e não baixa o vídeo.
 * - Se o vídeo falhar (ex.: arquivo ainda não enviado ao repo), exibe o
 *   poster como imagem, sem quebrar o layout do card.
 */
export const LazyPortfolioVideo: React.FC<LazyPortfolioVideoProps> = ({
  src,
  poster,
  alt,
  className = '',
  wrapperClassName = 'relative w-full h-full overflow-hidden',
  rootMargin = '500px 0px 500px 0px',
  priority = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isInView, setIsInView] = useState<boolean>(priority);
  const [hasError, setHasError] = useState<boolean>(false);
  const [posterFailed, setPosterFailed] = useState<boolean>(false);

  const reduceMedia = useReducedMedia();
  const hydrating = useHydrating();

  useEffect(() => {
    if (priority) {
      setIsInView(true);
      return;
    }

    const element = containerRef.current;
    if (!element) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      {
        rootMargin,
        threshold: 0.01,
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [rootMargin, priority, src]);

  // Se o src mudar (ex.: alternando entre projetos), reseta o estado de erro
  useEffect(() => {
    setHasError(false);
    setPosterFailed(false);
  }, [src]);

  // Garante que o vídeo comece a carregar quando o <source> entra no DOM.
  useEffect(() => {
    if (!hydrating && isInView && !reduceMedia && !hasError && videoRef.current) {
      try {
        videoRef.current.load();
      } catch {
        // Ignora: o poster continua visível
      }
    }
  }, [hydrating, isInView, reduceMedia, hasError]);

  // Redução de movimento / economia de dados ou falha: só o poster, sem vídeo.
  if (reduceMedia || hasError) {
    return (
      <div ref={containerRef} className={wrapperClassName}>
        {poster && !posterFailed ? (
          <img
            src={poster}
            alt={alt}
            loading="lazy"
            decoding="async"
            className={className}
            onError={() => setPosterFailed(true)}
          />
        ) : (
          <div
            className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center p-3 text-center text-xs text-slate-400"
            aria-label={alt}
          >
            <span>Prévia em vídeo indisponível</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={containerRef} className={wrapperClassName}>
      <video
        ref={(el) => {
          videoRef.current = el;
          // O atributo muted do React nem sempre vira propriedade do elemento;
          // sem muted=true o autoplay é bloqueado pelo navegador.
          if (el) el.muted = true;
        }}
        className={className}
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        poster={poster}
        aria-label={alt}
        onError={() => setHasError(true)}
      >
        {!hydrating && isInView && <source src={src} type="video/mp4" onError={() => setHasError(true)} />}
      </video>
    </div>
  );
};
