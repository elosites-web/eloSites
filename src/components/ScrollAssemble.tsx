import React, { useRef } from 'react';
import {
  motion,
  useInView,
  useReducedMotion,
} from 'motion/react';
import { getMotionTier } from '../mediaPrefs';
import { MOTION_CONFIG } from '../motionConfig';

interface AssembleWordProps {
  /** Título já entrou na tela? */
  inView: boolean;
  index: number;
  children: string;
}

/**
 * Uma palavra da frase: vai de "desmontada" (quase invisível, deslocada e
 * desfocada) a montada, com um atraso curto em cascata quando o título
 * entra na tela. Montagem RÁPIDA (ver MOTION_CONFIG.assembleWordDelay /
 * assembleWordDuration): o título inteiro monta em ~0,5s — o dono pediu
 * velocidade, não o efeito lento.
 */
const AssembleWord: React.FC<AssembleWordProps> = ({ inView, index, children }) => {
  return (
    <motion.span
      aria-hidden="true"
      initial={{ opacity: 0.1, y: 16, filter: 'blur(5px)' }}
      animate={
        inView
          ? { opacity: 1, y: 0, filter: 'blur(0px)' }
          : { opacity: 0.1, y: 16, filter: 'blur(5px)' }
      }
      transition={{
        delay: index * MOTION_CONFIG.assembleWordDelay,
        duration: MOTION_CONFIG.assembleWordDuration,
        ease: 'easeOut',
      }}
      className="inline-block will-change-transform"
    >
      {children}
    </motion.span>
  );
};

interface ScrollAssembleProps {
  /** Texto completo do título. Permanece no DOM via aria-label; nada é inventado. */
  text: string;
  as?: React.ElementType;
  className?: string;
  id?: string;
}

/**
 * Título que SE MONTA ao entrar na tela — "frases se montando ao rolar".
 *
 * Cada palavra surge em cascata RÁPIDA (opacidade + subida + desfoque)
 * assim que o título aparece, em vez de depender da posição do scroll.
 *
 * Antes, a montagem era ligada ao scroll (useScroll com faixa de 45% da
 * viewport + mola): em rolagem lenta as palavras ficavam borradas/invisíveis
 * por segundos, e em seções curtas a última palavra nem chegava a montar.
 * O dono relatou que o texto "está muuuuito lento" — por isso a montagem
 * agora dispara por IntersectionObserver e completa em ~0,5s, sem esperar
 * o usuário rolar mais. É o efeito de "letras se juntando" que o modelo de
 * motion prevê para um título de destaque por página — usar em no máximo 1
 * ou 2 títulos, para não virar excesso.
 *
 * - O texto real continua no `aria-label` do heading; os spans são
 *   `aria-hidden`, como no SplitLines.
 * - Em tier `none` ou `prefers-reduced-motion`, renderiza o texto puro.
 */
export const ScrollAssemble: React.FC<ScrollAssembleProps> = ({
  text,
  as,
  className = '',
  id,
}) => {
  const Tag = (as ?? 'h2') as React.ElementType;
  const containerRef = useRef<HTMLElement | null>(null);
  const systemPrefersReduced = useReducedMotion();
  const enabled = React.useRef(
    getMotionTier() !== 'none' && !systemPrefersReduced
  ).current;

  // Dispara a montagem quando o título entra na tela (um pouco antes, com
  // margem), uma única vez. Não depende mais da posição do scroll.
  const inView = useInView(containerRef, { once: true, margin: '0px 0px -40px 0px' });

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
