/**
 * Central de ajustes do sistema de motion da ēloSites — modelo reutilizável.
 *
 * Tudo que controla a intensidade dos efeitos vive aqui, num só lugar, para
 * que o mesmo modelo possa ser aplicado depois nos sites dos clientes (cada
 * um no seu nicho), trocando apenas cores, textos e estes números.
 *
 * Regras do modelo:
 * - Efeito em tudo, mas com bom gosto: nada de excesso, pisca-pisca ou
 *   exagero. O objetivo é dar VIDA ao site e criar IMERSÃO.
 * - `prefers-reduced-motion`, `saveData` e aparelhos fracos caem no tier
 *   "none" (ver mediaPrefs.getMotionTier) e veem só opacidade/cor.
 * - Bibliotecas: Motion (`motion/react`, já instalada) para reveals,
 *   parallax e montagem por scroll; Lenis para scroll suave com inércia.
 *   GSAP foi avaliado e descartado: o Motion cobre os efeitos deste site
 *   com menos ~35 KB de bundle e API declarativa em React.
 * - Documentação completa do modelo: MOTION.md na raiz do repositório.
 */
export const MOTION_CONFIG = {
  /** Distância base (px) das entradas BiReveal (up/left/right). */
  revealDistance: 32,
  /** Duração base (s) das entradas BiReveal. */
  revealDuration: 0.55,
  /** Deslocamento vertical total (px) do padrão de código do fundo ao rolar a página inteira. */
  codeParallax: 90,
  /** Opacidade do padrão de código do fundo (0–1). Manter baixo: é textura, não texto. */
  codePatternOpacity: 0.5,
  /** Suavidade do scroll (Lenis `lerp`). Menor = mais suave e mais lento. */
  lenisLerp: 0.09,
  /** Inclinação 3D máxima (graus) do mockup do Hero ao rolar. */
  heroTiltMaxDeg: 4,
  /** Faixa do scroll em que as palavras do ScrollAssemble se montam (fração da viewport). */
  assembleStart: 0.88,
  assembleEnd: 0.5,
} as const;
