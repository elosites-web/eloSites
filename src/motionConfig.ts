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
 * - Lote do guia (dez/2026, Guia-UI-UX-Motion-Web-Imersiva.pdf): tilt 3D real
 *   nos cards (Interactive3DCard), atração magnética nos botões
 *   (MagneticButton), scroll-scrub na seção Processo (a posição do dedo
 *   controla a cena) e montagem por scroll nos títulos (ScrollAssemble).
 *   Three.js foi descartado: cena WebGL custaria centenas de KB e risco de
 *   LCP/INP no celular; o "3D real" vem de transformações 3D CSS
 *   (perspectiva, tilt, cilindro), sem custo de bundle.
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
  /** Faixa do scroll em que as palavras do ScrollAssemble se montam (fração da viewport).
      O fim usa a borda 'start': a montagem completa quando o TOPO do título chega a 45%
      da viewport — ou seja, enquanto o título ainda está bem visível. Com 'end' o progresso
      só completava quando o FIM do título atingia o meio da tela, o que em seções curtas
      nunca acontecia e deixava a última palavra presa borrada. Ver ScrollAssemble.tsx. */
  assembleStart: 0.9,
  assembleEnd: 0.45,
  /** Mola do tilt 3D dos cards (Interactive3DCard): inclinação com o ponteiro. */
  cardTiltSpring: { stiffness: 170, damping: 20, mass: 0.4 },
  /** Inclinação máxima (graus) do tilt POR SCROLL no celular (Interactive3DCard):
      no toque não há mouse, então o card inclina conforme atravessa a viewport.
      É o teto do efeito — cards com maxTilt menor usam o próprio maxTilt. */
  scrollTiltMaxDeg: 2,
  /** Mola da atração magnética dos botões (MagneticButton). */
  magneticSpring: { stiffness: 240, damping: 17, mass: 0.25 },
  /** Janela de ativação de cada etapa no scrub do Processo (fração do progresso 0–1). */
  scrubStepWindow: 0.08,
} as const;
