import { useState } from 'react';
import { getPortfolioImageSource } from '../portfolioResponsiveImages';

interface LazyPortfolioImageProps {
  src: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  onClick?: () => void;
  priority?: boolean;
  sizes?: string;
  width?: number;
  height?: number;
}

export function LazyPortfolioImage(props: LazyPortfolioImageProps) {
  return <PortfolioImage key={props.src} {...props} />;
}

function PortfolioImage({
  src,
  alt,
  className = '',
  wrapperClassName = 'relative w-full h-full overflow-hidden',
  onClick,
  priority = false,
  sizes,
  width,
  height,
}: LazyPortfolioImageProps) {
  const [hasError, setHasError] = useState(false);
  const responsive = getPortfolioImageSource(src);
  const slot = sizes || responsive?.defaultSizes;
  const effectiveSizes = !priority && slot ? `auto, ${slot}` : slot;

  return (
    <div className={`${wrapperClassName} ${onClick ? 'cursor-pointer' : ''}`} onClick={onClick}>
      {hasError ? (
        <div className="absolute inset-0 bg-slate-900/90 flex items-center justify-center p-3 text-center text-xs text-slate-400">
          Prévia indisponível
        </div>
      ) : (
        <picture className="w-full h-full block">
          {responsive?.avifSrcSet && (
            <source type="image/avif" srcSet={responsive.avifSrcSet} sizes={effectiveSizes} />
          )}
          {responsive?.webpSrcSet && (
            <source type="image/webp" srcSet={responsive.webpSrcSet} sizes={effectiveSizes} />
          )}
          <img
            src={responsive?.fallbackSrc || src}
            alt={alt}
            width={width || responsive?.width}
            height={height || responsive?.height}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : 'auto'}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className={className}
          />
        </picture>
      )}
    </div>
  );
}
