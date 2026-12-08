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
| Scroll suave com inércia | `src/App.tsx` (efeito Lenis) | `new Lenis({ lerp })` com RAF; só tiers full/lite |
| Fundo de código (padrão `</>`, `{ }`, `=>`) + brilhos que mudam com o scroll | `src/components/CodeBackground.tsx` + CSS em `src/index.css` (`.code-bg-*`) | Camada fixa SVG + `useScroll`/`useSpring`; parallax do padrão e opacidade dos brilhos |
| Entradas variadas dos cards (cada um de um jeito) | `src/components/BiReveal.tsx` (`direction`: left/right/up/down/**tilt**/**scale**) | CSS transitions + IntersectionObserver; inverte ao rolar para cima |
| Frase que se monta ao rolar | `src/components/ScrollAssemble.tsx` | Palavras surgem em cascata (opacidade + subida + desfoque) ligadas ao progresso do scroll |
| Tilt 3D do mockup do Hero | `src/components/Hero.tsx` (`mockupTiltX`) | `rotateX` ligado ao `smoothProgress` do Hero |
| Cilindro 3D de depoimentos | `src/components/TestimonialsSection.tsx` | Rotação 3D com `preserve-3d` (já existia; base suavizada) |
| Borda animada orbitando o botão | `src/index.css` (`.btn-orbit`, `@keyframes border-orbit`) | Conic-gradient (já existia) |

## Como ajustar a intensidade

Tudo vive em **`src/motionConfig.ts`** (`MOTION_CONFIG`) — um só lugar:

- `revealDistance` / `revealDuration` — distância e duração das entradas.
- `codeParallax` / `codePatternOpacity` — deslocamento e opacidade do fundo de código.
- `lenisLerp` — suavidade do scroll (menor = mais suave/lento).
- `heroTiltMaxDeg` — inclinação 3D máxima do mockup do Hero.
- `assembleStart` / `assembleEnd` — faixa da montagem da frase por scroll.

## Regras de bom gosto (não quebrar)

1. **Um efeito de destaque por seção, no máximo.** O resto é reveal suave.
2. `ScrollAssemble` em no máximo 1–2 títulos por página.
3. Nada pisca, nada gira sem parar, nada muda de cor bruscamente.
4. Todo efeito novo precisa de caminho `prefers-reduced-motion` (texto puro
   ou só opacidade) e de checagem de `getMotionTier()` (`full`/`lite`/`none`
   em `src/mediaPrefs.ts`).

## Reaproveitar em outro site (outro nicho)

1. Copie: `src/motionConfig.ts`, `src/components/BiReveal.tsx`,
   `src/components/ScrollAssemble.tsx`, `src/components/CodeBackground.tsx`
   e o bloco `.code-bg-*` + CSS do Lenis de `src/index.css`.
2. Instale `motion` e `lenis` e monte o `CodeBackground` + o efeito Lenis no
   `App` (copiar de `src/App.tsx`).
3. Troque: cores do padrão de código (`CODE_GLYPHS` em `CodeBackground.tsx`
   e os brilhos em `index.css`), textos e os números de `MOTION_CONFIG`.
4. Não copie a seção de Tráfego Pago — ela pertence ao parceiro Thomaz.

## Performance

- Zero imagem raster no fundo (SVG + CSS). O `public/` tem 8,6 MB, quase
  todo de capturas de portfólio (conteúdo legítimo, com variantes
  webp/avif responsivas) — `public/eu.png` (715 KB) não é referenciado por
  nenhum arquivo e pode ser removido do repositório.
- `three` continua em `package.json`, mas o `FluidRippleBackground` (WebGL)
  não é importado por nenhuma tela: não entra no bundle.
- Efeitos de scroll usam `useSpring` + `transform`/`opacity` (compositor),
  sem layout thrash; RAF do Lenis é destruído no unmount.
