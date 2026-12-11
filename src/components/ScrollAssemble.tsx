import React from 'react';
import { useReveal } from './Reveal';
import { MOTION_CONFIG } from '../motionConfig';

interface AssembleWordProps {
  /** Título já entrou na tela? */
  inView: boolean;
  index: number;
  children: string;
}

const AssembleWord: React.FC<AssembleWordProps> = ({ inView, index, children }) => (
  <span
    aria-hidden="true"
    className="inline-block"
    style={{
      opacity: inView ? 1 : 0.1,
      transform: inView ? 'none' : 'translateY(16px)',
      transitionProperty: 'opacity, transform',
      transitionDuration: `${MOTION_CONFIG.assembleWordDuration}s`,
      transitionDelay: `${index * MOTION_CONFIG.assembleWordDelay}s`,
      transitionTimingFunction: 'ease-out',
    }}
  >
    {children}
  </span>
);

interface ScrollAssembleProps {
  /** Texto completo do título. Permanece no DOM via aria-label; nada é inventado. */
  text: string;
  as?: React.ElementType;
  className?: string;
  id?: string;
}

// A entrada em cascata começa uma vez, quando o título entra na viewport.
export const ScrollAssemble: React.FC<ScrollAssembleProps> = ({
  text,
  as,
  className = '',
  id,
}) => {
  const Tag = (as ?? 'h2') as React.ElementType;
  const { ref: containerRef, visible: inView, enabled } = useReveal({ rootMargin: '0px 0px -40px 0px' });

  const words = React.useMemo(() => text.split(/\s+/).filter(Boolean), [text]);

  if (!enabled) {
    return (
      <Tag id={id} className={className}>
        {text}
      </Tag>
    );
  }

  return (
    <Tag
      id={id}
      ref={containerRef}
      aria-label={text}
      className={className}
    >
      {words.map((word, i) => (
        <React.Fragment key={`${word}-${i}`}>
          <AssembleWord inView={inView} index={i}>
            {word}
          </AssembleWord>
          {i < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </Tag>
  );
};
