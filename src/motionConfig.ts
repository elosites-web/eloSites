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
 * - Lote do guia (dez/2026, Guia-UI-UX-Motion-Web-Imersiva.pdf): atração
 *   magnética nos botões (MagneticButton), scroll-scrub na seção Processo
 *   (a posição do dedo controla a cena) e montagem dos títulos
 *   (ScrollAssemble). O tilt 3D dos cards foi REMOVIDO em dez/2026 a pedido
 *   do dono do site (atrapalhava o clique nos botões); o "3D real" que
 *   resta é o cilindro de depoimentos (geometria do carrossel, não tilt
 *   de mouse). Three.js foi descartado: cena WebGL custaria centenas de KB
 *   e risco de LCP/INP no celular.
 * - Documentação completa do modelo: MOTION.md na raiz do repositório.
 */
export const MOTION_CONFIG = {
  /** Distância base (px) das entradas BiReveal (up/left/right). */
  revealDistance: 32,
  /** Duração base (s) das entradas BiReveal. */
  revealDuration: 0.55,
  /** Deslocamento vertical máximo (px) da luz enquanto a Hero está na viewport. */
  heroLightParallax: 24,
  /** Deslocamento vertical total (px) do padrão de código do fundo ao rolar a página inteira. */
  codeParallax: 90,
  /** Opacidade do padrão de código do fundo (0–1). Manter baixo: é textura, não texto. */
  codePatternOpacity: 0.5,
  /** Suavidade do scroll (Lenis `lerp`). Menor = mais suave e mais lento. */
  lenisLerp: 0.09,
  /** Velocidade da montagem dos títulos (ScrollAssemble): atraso entre
      palavras (s) e duração de cada palavra (s). A montagem é RÁPIDA e
      dispara ao entrar na tela — o dono pediu velocidade, não efeito lento.
      Ex.: 4 palavras × 0,06s de atraso + 0,35s = ~0,5s no total. */
  assembleWordDelay: 0.06,
  assembleWordDuration: 0.35,
  /** Mola da atração magnética dos botões (MagneticButton). */
  magneticSpring: { stiffness: 240, damping: 17, mass: 0.25 },
  /** Janela de ativação de cada etapa no scrub do Processo (fração do progresso 0–1). */
  scrubStepWindow: 0.08,
} as const;
