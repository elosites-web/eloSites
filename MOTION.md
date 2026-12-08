# Modelo de Motion ēloSites — efeito em tudo, com bom gosto

Sistema de motion do site ēloSites, pensado como **modelo reutilizável**: no
futuro, o mesmo tipo de motion vai para os sites dos clientes, cada um no seu
nicho. A regra do modelo: **efeito em tudo, mas com bom gosto** — dar VIDA ao
site e criar IMERSÃO, sem virar atração circense nem árvore de Natal (nada de
excesso, pisca-pisca ou exagero).

## Bibliotecas (e por que essas)

| Biblioteca | Versão | Para quê | Peso |
|---|---|---|---|
| **Motion** (`motion/react`, ex-Framer Motion) | ^13.2.0 (já instalada) | Reveals, parallax, montagem rápida | ~32 KB gzip |
| **Lenis** (`lenis`) | ^1.3.30 | Scroll suave com inércia (o "cinematográfico") | ~3 KB gzip |
| GSAP + ScrollTrigger | — | Avaliado e **descartado**: o Motion cobre os efeitos deste site com ~35 KB a menos e API declarativa em React | — |

## Onde cada efeito vive

| Efeito | Arquivo | Como funciona |
|---|---|---|
| Scroll suave com inércia | `src/App.tsx` (efeito Lenis) | `new Lenis({ lerp })` com RAF; **só tier `full`** — revisão dez/2026: antes full/lite; em PC fraco e celular o scroll com inércia pesava e travava a navegação, então o `lite` voltou ao scroll nativo |
| Fundo de código (padrão `</>`, `{ }`, `=>`) + brilhos que mudam com o scroll | `src/components/CodeBackground.tsx` + CSS em `src/index.css` (`.code-bg-*`) | Camada fixa SVG + `useScroll`/`useSpring`; parallax do padrão e opacidade dos brilhos. **Revisão dez/2026:** no tier `lite` o fundo é estático (`CodeBackgroundStatic`, sem listener de scroll nem mola) — mesmo visual, zero trabalho por frame |
| Entradas variadas dos cards (cada um de um jeito) | `src/components/BiReveal.tsx` (`direction`: left/right/up/down/**tilt**/**scale**) | CSS transitions + IntersectionObserver; inverte ao rolar para cima. **Revisão dez/2026:** a direção `tilt` NÃO inclina mais (era rotateX 7° com perspectiva) — agora é só entrada vertical, sem inclinação, a pedido do dono |
| Frase que se monta ao entrar na tela | `src/components/ScrollAssemble.tsx` | Palavras surgem em cascata RÁPIDA (opacidade + subida + desfoque) quando o título entra na tela, com atraso de ~0,06s por palavra — o título inteiro monta em ~0,5s. **Revisão dez/2026:** antes era ligada ao progresso do scroll (faixa de 45% da viewport + mola) e ficava borrada/invisível por segundos em rolagem lenta; o dono pediu velocidade, não efeito lento |
| Slogan do Hero digitado letra por letra | `src/components/TypewriterSlogan.tsx` | Digita "Um site que traz clientes para o seu WhatsApp." em ~0,8s. **Revisão dez/2026:** só no tier `full` — em `lite` (celular e PC fraco) a frase aparece completa de imediato, legível no primeiro paint, sem começar quase invisível; e a digitação foi acelerada (~1,4s → ~0,8s) |
| Código digitado no mockup do Hero | `src/components/Hero.tsx` (`HERO_CODE_LINES`) | Digita as linhas de código do mockup. **Revisão dez/2026:** só no tier `full` — em `lite` as linhas já nascem completas, sem loops de animação no primeiro carregamento |
| ~~Tilt 3D real dos cards (ponteiro)~~ — REMOVIDO | `src/components/Interactive3DCard.tsx` (`maxTilt`, ignorado) | **Removido dez/2026 a pedido do dono:** o card inclinava (rotateX/rotateY com mola) ao passar o mouse e ficava ruim de clicar nos botões. O card fica sempre reto; só ficaram o glare (brilho que segue o cursor, sem mexer no transform) e a borda animada |
| ~~Tilt 3D por scroll (celular)~~ — REMOVIDO | `src/components/Interactive3DCard.tsx` | **Removido dez/2026 junto com o tilt de mouse:** no tier `lite` o card inclinava conforme atravessava a viewport (teto 2°). Removido pelo mesmo motivo |
| Atração magnética dos botões | `src/components/MagneticButton.tsx` (`strength`, px) | Botão puxado levemente em direção ao cursor (mola) e volta ao soltar; só tier `full`. Hero "Ver projetos reais" (5px), CTAs de Serviços (3px) |
| Feedback de toque nos botões | `src/components/MagneticButton.tsx` (`whileTap`) | **Revisão dez/2026:** no celular o botão afunda levemente (scale 0,97) ao ser pressionado — o equivalente tátil do magnético; fora do tier `none` |
| Transição entre telas | `src/App.tsx` (`fadeVariants`) | **Revisão dez/2026:** fade + deslize vertical sutil (entra subindo 12px, sai descendo 8px); antes era só opacidade. Com reduced motion, só opacidade. **O crossfade das View Transitions foi removido:** ele mantinha a página anterior semi-transparente por cima da nova e o dono chamava isso de "prévia antes do carregamento". A troca agora é sempre o fade do `AnimatePresence` (mode="wait": a saída completa antes da entrada, sem sobreposição). Os chunks das telas também passam a ser pré-carregados em idle após o primeiro paint (`preloadScreen` em `src/App.tsx`), para o esqueleto do Suspense quase nunca aparecer |
| Motion nas páginas de case/imagem | `src/components/CaseDetailPage.tsx`, `src/components/ProjectImageView.tsx` | **Revisão dez/2026:** eram as únicas telas sem nenhum motion. Case: `SplitLines` no H1, `BiReveal` em todas as seções, `Interactive3DCard` nas capturas. Imagem: entrada com fade+scale, `SplitLines` no H1, `BiReveal` nas barras |
| Fundo sem fotos de banco de imagens | `public/media/ambientes.css` | **Revisão dez/2026:** a camada `::before` de cada tela usava fotos de banco de imagens (teclado, esboço, projetos etc.). Removidas: agora só gradiente + padrão de circuitos (SVG). As 17 fotos foram deletadas do repo |
| Scroll-scrub do Processo | `src/components/ProcessSection.tsx` (`scrollYProgress`, sem mola) | Cada etapa acende na sua vez com o scroll (brilho de borda + número); parar congela, voltar reverte. Só tiers full/lite. **Revisão dez/2026:** a barrinha/trilha de progresso acima dos cards foi REMOVIDA a pedido do dono — o destaque das etapas não dependia dela |
| Títulos que se montam | `ScrollAssemble` no H2 de Diferenciais e no "O que você recebe?" (inicio) | 1 por tela, no máximo 2 por página |
| ~~Tilt 3D do mockup do Hero~~ — REMOVIDO | `src/components/Hero.tsx` | **Removido dez/2026:** o mockup inclinava (rotateX) com o scroll. Mockup reto agora. O parallax do fundo radial continua (12–24px, gradiente sem blur — barato); o parallax das orbes com blur-[130/140px] também foi removido: mover camadas desfocadas de 500px repintava o quadro inteiro a cada frame e pesava no PC fraco do dono — paradas, o visual é idêntico em repouso |
| Cilindro 3D de depoimentos | `src/components/TestimonialsSection.tsx` | Rotação 3D com `preserve-3d` (já existia; base suavizada). **Revisão dez/2026:** o anel orbital inferior foi REMOVIDO — a elipse brilhante na base dos cards era a "mancha" que o dono via. O glow direcional também foi suavizado (menor, mais acima, opacidade menor) para não escorrer para a base. O anel superior continua; a geometria do cilindro (rotateY das cartas) NÃO é tilt de mouse e foi mantida |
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

## Revisão dez/2026 — tilt removido, texto rápido, base limpa e fim das "prévias"

O dono navegou na prévia do Netlify e pediu 5 coisas:

- **Tilt 3D removido de todos os cards:** ao passar o cursor, o card inclinava e ficava ruim de clicar nos botões. Saiu o tilt de mouse e o tilt por scroll do `Interactive3DCard`, o tilt do mockup do Hero e a inclinação da entrada `tilt` do `BiReveal` (virou entrada vertical). O `maxTilt` continua aceito nos chamadores, mas é ignorado. O cilindro de depoimentos NÃO foi desmontado: o `rotateY` das cartas é a geometria do carrossel (a carta ativa fica reta e clicável), não tilt de mouse. O botão magnético, os reveals, o parallax, o scroll-scrub e o `CodeBackground` continuam.
- **Texto com scroll muito mais rápido:** o `ScrollAssemble` era ligado ao scroll (45% da viewport + mola) e ficava borrado por segundos. Agora dispara por `IntersectionObserver` ao entrar na tela e monta em ~0,5s (`assembleWordDelay` 0,06s + `assembleWordDuration` 0,35s por palavra). O slogan digitado do Hero também foi acelerado (~1,4s → ~0,8s).
- **Barrinha de progresso do Processo removida:** o trilho horizontal acima dos 4 cards de etapas saiu por completo. O destaque das etapas continua (brilho de borda + número), porque ele usa o `scrollYProgress` direto, sem depender da barra.
- **Base dos depoimentos limpa:** o anel orbital inferior foi removido — a elipse brilhante na base dos cards era a "mancha" que o dono via. O glow direcional foi suavizado (menor, mais acima, opacidade 0,30/0,70 em vez de 0,45/0,95) para não escorrer para a base. O anel superior continua.
- **Fim das "prévias antes do carregamento":** a inspeção no navegador do dono não viu esqueleto nem FOUC. O culpado era o crossfade das View Transitions: a página anterior ficava sobreposta e semi-transparente sobre a nova por um instante. O crossfade foi removido — a troca agora é sempre o fade do `AnimatePresence` (mode="wait", sem sobreposição) — e os chunks das telas passam a ser pré-carregados em idle após o primeiro paint, para o esqueleto do Suspense quase nunca aparecer (o preload respeita `saveData`/conexão lenta). O seletor "Preview ao Vivo / Código React" do Hero é funcionalidade deliberada, não estado de carregamento — não foi mexido. As orbes com blur do Hero também pararam de deslizar com o scroll: mover camadas desfocadas de 500px repintava o quadro inteiro a cada frame no PC fraco do dono; paradas, o visual é idêntico em repouso.

## Como ajustar a intensidade

Tudo vive em **`src/motionConfig.ts`** (`MOTION_CONFIG`) — um só lugar:

- `revealDistance` / `revealDuration` — distância e duração das entradas.
- `codeParallax` / `codePatternOpacity` — deslocamento e opacidade do fundo de código.
- `lenisLerp` — suavidade do scroll (menor = mais suave/lento).
- `assembleWordDelay` / `assembleWordDuration` — atraso entre palavras e duração de cada palavra na montagem dos títulos.
- `magneticSpring` — mola da atração magnética dos botões.
- `scrubStepWindow` — fração do progresso do scrub que acende cada etapa do Processo.

Removidos em dez/2026 (tilt): `heroTiltMaxDeg`, `assembleStart` / `assembleEnd`, `cardTiltSpring`, `scrollTiltMaxDeg`.

## Técnicas do guia aplicadas (e descartadas)

Guia de referência: `~/workspace/elosites-motion/Guia-UI-UX-Motion-Web-Imersiva.pdf` (17 págs).

| Técnica do guia | Status | Onde / por quê |
|---|---|---|
| Tilt (card inclina com o ponteiro) | ❌ Removido dez/2026 | A pedido do dono: a inclinação atrapalhava o clique nos botões. O `maxTilt` ficou como prop ignorada; o glare continua |
| Spotlight (brilho que segue o ponteiro) | ✅ Já existia | Glare do `Interactive3DCard` + glow do `MagneticButton` — sem mudança |
| Magnetic button (desloca em direção ao cursor) | ✅ Aplicado | `MagneticButton` — o `strength` era código morto; agora puxa de verdade (não usar junto com `.btn-orbit`: o `overflow-hidden` corta o anel) |
| Split text / mask reveal (linhas sobem de dentro de máscara) | ✅ Já existia | `SplitLines` nos títulos de Serviços, Processo, Portfólio e Depoimentos |
| Scroll-scrub / scroll-linked (o dedo controla a cena) | ✅ Aplicado | Seção Processo: etapas que acendem em sequência, sem mola (a barrinha de progresso acima dos cards foi removida dez/2026 a pedido do dono) |
| Scrollytelling / pinning | ⚠️ Parcial | O scrub do Processo é scrollytelling sem pinning (pinning fixaria a seção e mudaria o layout/CLS — descartado por enquanto) |
| 3D em tempo real (Three.js / R3F) | ❌ Descartado | Cena WebGL custaria centenas de KB e risco de LCP/INP no celular; o "3D real" que resta é o cilindro de depoimentos, sem custo de bundle |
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
