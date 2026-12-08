import React from 'react';
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from 'motion/react';
import { getMotionTier } from '../mediaPrefs';
import { MOTION_CONFIG } from '../motionConfig';

/**
 * Fundo de código do site — camada fixa, leve (SVG + CSS, zero imagem raster).
 *
 * Substitui a sensação de "background pesado": em vez de fotos de banco de
 * imagem, o fundo é um padrão de fragmentos de código (`</>`, `{ }`, `=>`,
 * `const`, `<div>`) em tom índigo, quase invisível, sobre a grade tecnológica
 * que já existe no `body`. O padrão desliza devagar com o scroll (parallax) e
 * dois brilhos radiais mudam de intensidade ao longo da página — o fundo
 * "respira" e muda de tom conforme o usuário rola, sem pesar o carregamento.
 *
 * - Só renderiza nos tiers `full`/`lite`. Em `none` (reduced motion,
 *   saveData, aparelho fraco) não renderiza nada: fica só o fundo estático.
 * - `pointer-events-none` e `aria-hidden`: nunca intercepta clique nem
 *   aparece para leitores de tela.
 * - Intensidade: MOTION_CONFIG.codeParallax / codePatternOpacity.
 */
const CODE_GLYPHS: Array<{ x: number; y: number; text: string; size: number }> = [
  { x: 14, y: 34, text: '</>', size: 17 },
  { x: 150, y: 72, text: '{ }', size: 15 },
  { x: 262, y: 42, text: '=>', size: 15 },
  { x: 62, y: 132, text: 'const', size: 14 },
  { x: 205, y: 172, text: ';', size: 16 },
  { x: 28, y: 212, text: '<div>', size: 14 },
  { x: 248, y: 222, text: '() =>', size: 14 },
  { x: 130, y: 190, text: 'return', size: 13 },
];

/**
 * Padrão SVG de fragmentos de código (compartilhado pelas duas variantes).
 */
const CodePatternSvg: React.FC = () => (
  <svg width="100%" height="100%">
    <defs>
      <pattern
        id="elosites-code-pattern"
        width="360"
        height="240"
        patternUnits="userSpaceOnUse"
      >
        {CODE_GLYPHS.map((g, i) => (
          <text
            key={i}
            x={g.x}
            y={g.y}
            fill="#6366f1"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            fontSize={g.size}
          >
            {g.text}
          </text>
        ))}
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#elosites-code-pattern)" />
  </svg>
);

/**
 * Variante animada (tier 'full'): padrão com parallax e brilhos que mudam com o scroll.
 */
const CodeBackgroundAnimated: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.4 });
  const patternY = useTransform(smooth, [0, 1], [0, -MOTION_CONFIG.codeParallax]);
  const glowOpacity = useTransform(smooth, [0, 0.5, 1], [0.5, 0.7, 0.85]);
  const violetOpacity = useTransform(smooth, [0, 0.6, 1], [0, 0.22, 0.45]);

  return (
    <div aria-hidden="true" className="code-bg-layer">
      {/* Padrão de código com parallax suave */}
      <motion.div style={{ y: patternY }} className="code-bg-pattern">
        <CodePatternSvg />
      </motion.div>

      {/* Brilho índigo que acompanha o scroll */}
      <motion.div style={{ opacity: glowOpacity }} className="code-bg-glow-indigo" />
      {/* Brilho violeta que surge nas seções finais */}
      <motion.div style={{ opacity: violetOpacity }} className="code-bg-glow-violet" />
    </div>
  );
};

/**
 * Variante estática (tier 'lite'): mesmo padrão e brilhos, sem nenhum listener
 * de scroll nem mola — o fundo não se move. Em celular e PC fraco isso tira
 * trabalho de cada frame de rolagem e a navegação fica mais leve.
 */
const CodeBackgroundStatic: React.FC = () => (
  <div aria-hidden="true" className="code-bg-layer">
    <div className="code-bg-pattern">
      <CodePatternSvg />
    </div>
    <div className="code-bg-glow-indigo" style={{ opacity: 0.6 }} />
    <div className="code-bg-glow-violet" style={{ opacity: 0.2 }} />
  </div>
);

export const CodeBackground: React.FC = () => {
  const systemPrefersReduced = useReducedMotion();
  const tier = React.useRef(getMotionTier()).current;

  if (systemPrefersReduced || tier === 'none') return null;
  if (tier === 'lite') return <CodeBackgroundStatic />;
  return <CodeBackgroundAnimated />;
};
