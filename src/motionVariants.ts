import type { Variants } from 'motion/react';

/**
 * Variantes de transição de entrada dinâmica padrão (service-card)
 * Utiliza física de mola (spring: stiffness 105, damping 22), blur progressivo,
 * escala suave e deslocamento vertical com stagger por índice.
 * Respeita estritamente preferências de redução de movimento (prefers-reduced-motion).
 * Parte do modelo de motion da ēloSites (ver MOTION.md na raiz do repo e
 * motionConfig.ts): as entradas variadas (BiReveal: left/right/up/down/
 * tilt-SEM-inclinação/scale), a montagem rápida dos títulos (ScrollAssemble)
 * e o fundo de código (CodeBackground) compõem o mesmo sistema. Para
 * reaproveitar em outro site (outro nicho), copie motionConfig.ts + BiReveal
 * + ScrollAssemble + CodeBackground e ajuste cores/textos e os números de
 * motionConfig.
 */
export const getDynamicCardVariants = (prefersReduced: boolean = false): Variants => ({
  hidden: {
    opacity: 0,
    scale: prefersReduced ? 1 : 0.96,
    y: prefersReduced ? 0 : 24,
  },
  visible: (i: number = 0) => ({
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      y: prefersReduced
        ? { duration: 0 }
        : { type: 'spring', damping: 22, stiffness: 105, mass: 0.85, delay: i * 0.08 },
      scale: prefersReduced
        ? { duration: 0 }
        : { type: 'spring', damping: 22, stiffness: 105, mass: 0.85, delay: i * 0.08 },
      opacity: prefersReduced
        ? { duration: 0 }
        : { duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: i * 0.08 },
    },
  }),
});
