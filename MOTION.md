# Modelo de Motion ēloSites — efeito em tudo, com bom gosto

Sistema de motion do site ēloSites, pensado como **modelo reutilizável**: no
futuro, o mesmo tipo de motion vai para os sites dos clientes, cada um no seu
nicho. A regra do modelo: **efeito em tudo, mas com bom gosto** — dar VIDA ao
site e criar IMERSÃO, sem virar atração circense nem árvore de Natal (nada de
excesso, pisca-pisca ou exagero).

## Bibliotecas (e por que essas)

| Biblioteca | Versão | Para quê | Peso |
|---|---|---|---|
| **Motion** (`motion/react`, ex-Framer Motion) | ^13.2.0 (já instalada) | Reveals, parallax, montagem por scroll, tilt 3D | ~32 KB gzip |
| **Lenis** (`lenis`) | ^1.3.30 | Scroll suave com inércia (o "cinematográfico") | ~3 KB gzip |
| GSAP + ScrollTrigger | — | Avaliado e **descartado**: o Motion cobre os efeitos deste site com ~35 KB a menos e API declarativa em React | — |

## Onde cada efeito vive

| Efeito | Arquivo | Como funciona |
|---|---|---|
| Scroll suave com inércia | `src/App.tsx` (efeito Lenis) | `new Lenis({ lerp })` com RAF; **só tier `full`** — revisão dez/2026: antes full/lite; em PC fraco e celular o scroll com inércia pesava e travava a navegação, então o `lite` voltou ao scroll nativo |
| Fundo de código (padrão `</>`, `{ }`, `=>`) + brilhos que mudam com o scroll | `src/components/CodeBackground.tsx` + CSS em `src/index.css` (`.code-bg-*`) | Camada fixa SVG + `useScroll`/`useSpring`; parallax do padrão e opacidade dos brilhos. **Revisão dez/2026:** no tier `lite` o fundo é estático (`CodeBackgroundStatic`, sem listener de scroll nem mola) — mesmo visual, zero trabalho por frame |
| Entradas variadas dos cards (cada um de um jeito) | `src/components/BiReveal.tsx` (`direction`: left/right/up/down/**tilt**/**scale**) | CSS transitions + IntersectionObserver; inverte ao rolar para cima |
| Frase que se monta ao rolar | `src/components/ScrollAssemble.tsx` | Palavras surgem em cascata (opacidade + subida + desfoque) ligadas ao progresso do scroll. **Revisão dez/2026:** o offset era `['start 0.88', 'end 0.5']` e o progresso só chegava a 1 quando o FIM do título atingia o meio da tela — em seções curtas isso nunca acontecia e a última palavra ficava presa borrada. Agora `['start 0.9', 'start 0.45']`: completa quando o TOPO do título chega a 45% da viewport, com o título bem visível |
| Slogan do Hero digitado letra por letra | `src/components/TypewriterSlogan.tsx` | Digita "Um site que traz clientes para o seu WhatsApp." em ~1,5s. **Revisão dez/2026:** só no tier `full` — em `lite` (celular e PC fraco) a frase aparece completa de imediato, legível no primeiro paint, sem começar quase invisível |
| Código digitado no mockup do Hero | `src/components/Hero.tsx` (`HERO_CODE_LINES`) | Digita as linhas de código do mockup. **Revisão dez/2026:** só no tier `full` — em `lite` as linhas já nascem completas, sem loops de animação no primeiro carregamento |
| Tilt 3D real dos cards (ponteiro) | `src/components/Interactive3DCard.tsx` (`maxTilt`) | Card inclina de verdade (rotateX/rotateY com mola) seguindo o mouse; só tier `full`. Mockup do Hero ±5°, cards ±1–1,2° |
| Tilt 3D por scroll (celular) | `src/components/Interactive3DCard.tsx` (scroll-linked) | **Revisão dez/2026:** no toque não há mouse, então o card inclina conforme atravessa a viewport (entra inclinado, reto no centro, inclina ao sair); só tier `lite`, teto `scrollTiltMaxDeg` (2°) |
| Atração magnética dos botões | `src/components/MagneticButton.tsx` (`strength`, px) | Botão puxado levemente em direção ao cursor (mola) e volta ao soltar; só tier `full`. Hero "Ver projetos reais" (5px), CTAs de Serviços (3px) |
| Feedback de toque nos botões | `src/components/MagneticButton.tsx` (`whileTap`) | **Revisão dez/2026:** no celular o botão afunda levemente (scale 0,97) ao ser pressionado — o equivalente tátil do magnético; fora do tier `none` |
| Transição entre telas | `src/App.tsx` (`fadeVariants`) | **Revisão dez/2026:** fade + deslize vertical sutil (entra subindo 12px, sai descendo 8px); antes era só opacidade. Com reduced motion, só opacidade |
| Motion nas páginas de case/imagem | `src/components/CaseDetailPage.tsx`, `src/components/ProjectImageView.tsx` | **Revisão dez/2026:** eram as únicas telas sem nenhum motion. Case: `SplitLines` no H1, `BiReveal` em todas as seções, `Interactive3DCard` nas capturas. Imagem: entrada com fade+scale, `SplitLines` no H1, `BiReveal` nas barras |
| Fundo sem fotos de banco de imagens | `public/media/ambientes.css` | **Revisão dez/2026:** a camada `::before` de cada tela usava fotos de banco de imagens (teclado, esboço, projetos etc.). Removidas: agora só gradiente + padrão de circuitos (SVG). As 17 fotos foram deletadas do repo |
| Scroll-scrub do Processo | `src/components/ProcessSection.tsx` (`scrollYProgress`, sem mola) | Trilho de progresso enche com o scroll e cada etapa acende na sua vez; parar congela, voltar reverte. Só tiers full/lite |
| Títulos que se montam | `ScrollAssemble` no H2 de Diferenciais e no "O que você recebe?" (inicio) | 1 por tela, no máximo 2 por página |
| Tilt 3D do mockup do Hero | `src/components/Hero.tsx` (`mockupTiltX`) | `rotateX` ligado ao `smoothProgress` do Hero; no lite (celular) inclina 2,5° — **revisão dez/2026:** antes era zero no celular. Parallax do fundo radial também ganhou versão reduzida no lite (12px) |
| Cilindro 3D de depoimentos | `src/components/TestimonialsSection.tsx` | Rotação 3D com `preserve-3d` (já existia; base suavizada) |
| Borda animada orbitando o botão | `src/index.css` (`.btn-orbit`, `@keyframes border-orbit`) | Conic-gradient (já existia) |

## Revisão dez/2026 — alívio de peso (4 problemas confirmados por inspeção visual)

O site carregava rápido em rede boa, mas parecia pesado no PC antigo do Everton (GPU de 2007, sem aceleração) por causa das animações simultâneas no primeiro carregamento. O que mudou:

- **Lenis só no tier `full`:** o scroll com inércia pesava em PC fraco e celular — o `lite` voltou ao scroll nativo (`src/App.tsx`).
- **Slogan do Hero e código do mockup só digitam no `full`:** em `lite` ambos já nascem completos e legíveis no primeiro paint (`TypewriterSlogan.tsx`, `Hero.tsx`).
- **Fundo de código estático no `lite`:** sem listener de scroll nem mola (`CodeBackgroundStatic` em `CodeBackground.tsx`).
- **ScrollAssemble com offset corrigido:** a montagem agora completa com o título bem visível (`['start 0.9', 'start 0.45']`) — antes a última palavra ficava presa borrada.
- **Seção "O que você recebe?" remontada:** lista agora flui como parágrafo único (rótulo + descrição na mesma linha de base, `.home-offer-list li` em `block` com `✓` absoluto), colunas alinhadas no topo (`align-items: start`) e padding vertical reduzido (`clamp(2rem, 4vw, 3.25rem)`).
- **FOUC:** `index.html` ganhou `<meta name="color-scheme" content="dark">` e CSS crítico inline (fundo escuro + regras do `.static-page`) para o fallback estático nascer estilizado mesmo antes do CSS principal (~176 KB) baixar. O `<link rel="stylesheet">` do Vite já era bloqueante; o problema era o tempo até o CSS chegar em rede lenta.

Nada disso muda a identidade (imersão, não circo): no desktop capaz todos os efeitos continuam iguais.

## Como ajustar a intensidade

Tudo vive em **`src/motionConfig.ts`** (`MOTION_CONFIG`) — um só lugar:

- `revealDistance` / `revealDuration` — distância e duração das entradas.
- `codeParallax` / `codePatternOpacity` — deslocamento e opacidade do fundo de código.
- `lenisLerp` — suavidade do scroll (menor = mais suave/lento).
- `heroTiltMaxDeg` — inclinação 3D máxima do mockup do Hero.
- `assembleStart` / `assembleEnd` — faixa da montagem da frase por scroll.
- `cardTiltSpring` — mola do tilt 3D dos cards.
- `scrollTiltMaxDeg` — teto (graus) do tilt por scroll no celular.
- `magneticSpring` — mola da atração magnética dos botões.
- `scrubStepWindow` — fração do progresso do scrub que acende cada etapa do Processo.

## Técnicas do guia aplicadas (e descartadas)

Guia de referência: `~/workspace/elosites-motion/Guia-UI-UX-Motion-Web-Imersiva.pdf` (17 págs).

| Técnica do guia | Status | Onde / por quê |
|---|---|---|
| Tilt (card inclina com o ponteiro) | ✅ Aplicado | `Interactive3DCard` — o `maxTilt` era código morto; agora inclina de verdade |
| Spotlight (brilho que segue o ponteiro) | ✅ Já existia | Glare do `Interactive3DCard` + glow do `MagneticButton` — sem mudança |
| Magnetic button (desloca em direção ao cursor) | ✅ Aplicado | `MagneticButton` — o `strength` era código morto; agora puxa de verdade (não usar junto com `.btn-orbit`: o `overflow-hidden` corta o anel) |
| Split text / mask reveal (linhas sobem de dentro de máscara) | ✅ Já existia | `SplitLines` nos títulos de Serviços, Processo, Portfólio e Depoimentos |
| Scroll-scrub / scroll-linked (o dedo controla a cena) | ✅ Aplicado | Seção Processo: trilho + etapas que acendem em sequência, sem mola |
| Scrollytelling / pinning | ⚠️ Parcial | O scrub do Processo é scrollytelling sem pinning (pinning fixaria a seção e mudaria o layout/CLS — descartado por enquanto) |
| 3D em tempo real (Three.js / R3F) | ❌ Descartado | Cena WebGL custaria centenas de KB e risco de LCP/INP no celular; o "3D real" vem de transformações 3D CSS (perspectiva, tilt, cilindro), sem custo de bundle |
| Rive / Lottie / PixiJS (ilustração interativa, partículas) | ❌ Descartado | Nenhuma ilustração do site precisa de máquina de estados ou campo de partículas; seria peso sem função |
| Remotion (composição de vídeo) | ❌ Não é para site | É para vídeo (reels), não para scroll — o guia mesmo separa os dois |

## Regras de bom gosto (não quebrar)

1. **Um efeito de destaque por seção, no máximo.** O resto é reveal suave.
2. `ScrollAssemble` em no máximo 1–2 títulos por página.
3. Nada pisca, nada gira sem parar, nada muda de cor bruscamente.
4. Todo efeito novo precisa de caminho `prefers-reduced-motion` (texto puro
   ou só opacidade) e de checagem de `getMotionTier()` (`full`/`lite`/`none`
   em `src/mediaPrefs.ts`).

## Reaproveitar em outro site (outro nicho)

1. Copie: `src/motionConfig.ts`, `src/components/BiReveal.tsx`,
   `src/components/ScrollAssemble.tsx`, `src/components/CodeBackground.tsx`,
   `src/components/Interactive3DCard.tsx`, `src/components/MagneticButton.tsx`,
   `src/components/SplitLines.tsx`
   e o bloco `.code-bg-*` + CSS do Lenis de `src/index.css`.
2. Instale `motion` e `lenis` e monte o `CodeBackground` + o efeito Lenis no
   `App` (copiar de `src/App.tsx`).
3. Troque: cores do padrão de código (`CODE_GLYPHS` em `CodeBackground.tsx`
   e os brilhos em `index.css`), textos e os números de `MOTION_CONFIG`.
4. Não copie a seção de Tráfego Pago — ela pertence ao parceiro Thomaz.

## Performance

- Zero imagem raster no fundo (SVG + CSS). O `public/` tem ~8,3 MB, quase
  todo de capturas de portfólio (conteúdo legítimo, com variantes
  webp/avif responsivas). `public/eu.png` (715 KB) já foi removido do
  repositório (commit a940505f); as 17 fotos de banco de imagens de
  `public/media/ambientes/` (~260 KB) foram removidas nesta revisão — o
  fundo de cada tela agora é só gradiente + circuitos (SVG).
- `three` continua em `package.json`, mas o `FluidRippleBackground` (WebGL)
  não é importado por nenhuma tela: não entra no bundle.
- Efeitos de scroll usam `useSpring` + `transform`/`opacity` (compositor),
  sem layout thrash; RAF do Lenis é destruído no unmount.
