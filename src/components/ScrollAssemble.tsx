import React, { useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from 'motion/react';
import { getMotionTier } from '../mediaPrefs';
import { MOTION_CONFIG } from '../motionConfig';

interface AssembleWordProps {
  progress: MotionValue<number>;
  range: [number, number];
  children: string;
}

/**
 * Uma palavra da frase: vai de "desmontada" (quase invisível, deslocada e
 * desfocada) a montada, conforme o progresso do scroll passa pela sua faixa.
 */
const AssembleWord: React.FC<AssembleWordProps> = ({ progress, range, children }) => {
  const opacity = useTransform(progress, range, [0.1, 1]);
  const y = useTransform(progress, range, [16, 0]);
  const filter = useTransform(progress, range, ['blur(5px)', 'blur(0px)']);
  return (
    <motion.span
      aria-hidden="true"
      style={{ opacity, y, filter }}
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
 * Título que SE MONTA com o scroll — "frases se montando ao rolar".
 *
 * Cada palavra surge em cascata (opacidade + subida + desfoque) conforme o
 * usuário rola a página, em vez de aparecer de uma vez. É o efeito de
 * "letras se juntando" que o modelo de motion prevê para um título de
 * destaque por página — usar em no máximo 1 ou 2 títulos, para não virar
 * excesso.
 *
 * - O texto real continua no `aria-label` do heading; os spans são
 *   `aria-hidden`, como no SplitLines.
 * - Em tier `none` ou `prefers-reduced-motion`, renderiza o texto puro.
 * - Faixa de montagem: MOTION_CONFIG.assembleStart / assembleEnd.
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

  // A montagem precisa COMPLETAR enquanto o título está em tela: o fim da
  // faixa usa a borda 'start' (topo do título a 45% da viewport), não 'end'.
  // Com 'end 0.5' o progresso só chegava a 1 quando o fim do título atingia
  // o meio da tela — em seções curtas isso nunca acontecia e a última palavra
  // ficava presa borrada/fantasma. Ver MOTION_CONFIG.assembleStart/End.
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.9', 'start 0.45'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 });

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
      {words.map((word, i) => {
        const start = i / words.length;
        const end = (i + 1) / words.length;
        return (
          <React.Fragment key={`${word}-${i}`}>
            <AssembleWord progress={smooth} range={[start, end]}>
              {word}
            </AssembleWord>
            {i < words.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })}
    </Tag>
  );
};
