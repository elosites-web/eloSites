import { pageMeta, projectUrl, routeAtLocation, screenUrl, withCurrentSearch } from './sitePages';
import { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import { motion, AnimatePresence, useReducedMotion, type Variants } from 'motion/react';
import { SectionErrorBoundary } from './components/SectionErrorBoundary';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Footer } from './components/Footer';
import { ReadingProgressBar } from './components/ReadingProgressBar';
import {
  DifferentialsSkeleton,
  PortfolioSkeleton,
  ServicesSkeleton,
  BookingSkeleton,
  SimpleSectionSkeleton,
} from './components/SectionSkeletons';
import { preloadDeferredChrome, preloadScreen } from './preloadScreens';
import { ScreenId, SCREENS } from './types';
import { shouldReduceMedia, getMotionTier } from './mediaPrefs';
import { Sparkles } from 'lucide-react';
import { MOTION_CONFIG } from './motionConfig';
import { CodeBackground } from './components/CodeBackground';
import { BiReveal } from './components/BiReveal';
import { ScrollAssemble } from './components/ScrollAssemble';
import { useWhatsAppEligibility } from './useWhatsAppEligibility';
import { useWhatsAppSchedule } from './whatsAppTimers';
import type { PortfolioProjectData } from './portfolioData';

const CustomCursor = lazy(() =>
  import('./components/CustomCursor').then(mod => ({ default: mod.CustomCursor }))
);
const FloatingWhatsApp = lazy(() =>
  import('./components/FloatingWhatsApp').then(mod => ({ default: mod.FloatingWhatsApp }))
);

function useFinePointer() {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const query = window.matchMedia?.('(pointer: fine)');
    if (!query) return;
    const update = () => setMatches(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return matches;
}

const resolvedLazyModules = new Set<string>();
const lazyModuleListeners = new Set<() => void>();

function subscribeLazyModuleResolved(listener: () => void): () => void {
  lazyModuleListeners.add(listener);
  return () => {
    lazyModuleListeners.delete(listener);
  };
}

function lazyTracked<P>(
  key: string,
  loader: () => Promise<{ default: React.ComponentType<P> }>
) {
  return lazy(() =>
    loader().then((mod) => {
      resolvedLazyModules.add(key);
      lazyModuleListeners.forEach((listener) => listener());
      return mod;
    })
  );
}

// Load the initial route before rendering so renderToString can complete its
// Suspense boundaries and the browser can hydrate them without a fallback.
function preloadable<P extends object>(key: string, loader: () => Promise<{ default: React.ComponentType<P> }>) {
  let loaded: React.ComponentType<P> | undefined;
  const Lazy = lazyTracked(key, loader);
  function Section(props: P) {
    const Component = loaded ?? Lazy;
    return <Component {...props} />;
  }
  return Object.assign(Section, {
    async preload() {
      loaded ??= (await loader()).default;
    },
  });
}

// Code-splitting via React.lazy para acelerar a carga inicial da tela Início
const FounderCard = lazyTracked('FounderCard', () =>
  import('./components/FounderCard').then((mod) => ({ default: mod.FounderCard }))
);
const TechnicalSpecialtiesBanner = lazyTracked('TechnicalSpecialtiesBanner', () =>
  import('./components/TechnicalSpecialtiesBanner').then((mod) => ({
    default: mod.TechnicalSpecialtiesBanner,
  }))
);
const PortfolioSection = preloadable('PortfolioSection', () =>
  import('./components/PortfolioSection').then((mod) => ({ default: mod.PortfolioSection }))
);
const TestimonialsSection = lazyTracked('TestimonialsSection', () =>
  import('./components/TestimonialsSection').then((mod) => ({ default: mod.TestimonialsSection }))
);
const ServicesSection = preloadable('ServicesSection', () =>
  import('./components/ServicesSection').then((mod) => ({ default: mod.ServicesSection }))
);
const DifferentialsSection = preloadable('DifferentialsSection', () =>
  import('./components/DifferentialsSection').then((mod) => ({ default: mod.DifferentialsSection }))
);
const ProjectBriefBookingSection = lazyTracked('ProjectBriefBookingSection', () =>
  import('./components/ProjectBriefBookingSection').then((mod) => ({
    default: mod.ProjectBriefBookingSection,
  }))
);
const ProcessSection = preloadable('ProcessSection', () =>
  import('./components/ProcessSection').then((mod) => ({ default: mod.ProcessSection }))
);
const FaqSection = lazyTracked('FaqSection', () =>
  import('./components/FaqSection').then((mod) => ({ default: mod.FaqSection }))
);
const ContactCtaSection = lazyTracked('ContactCtaSection', () =>
  import('./components/ContactCtaSection').then((mod) => ({
    default: mod.ContactCtaSection,
  }))
);
const PaidTrafficPartnershipSection = lazyTracked('PaidTrafficPartnershipSection', () =>
  import('./components/PaidTrafficPartnershipSection').then((mod) => ({
    default: mod.PaidTrafficPartnershipSection,
  }))
);
const LegalModals = lazyTracked('LegalModals', () =>
  import('./components/LegalModals').then((mod) => ({ default: mod.LegalModals }))
);
const SitemapModal = lazyTracked('SitemapModal', () =>
  import('./components/SitemapModal').then((mod) => ({ default: mod.SitemapModal }))
);
const CaseDetailPage = preloadable('CaseDetailPage', () =>
  import('./components/CaseDetailPage').then((mod) => ({ default: mod.CaseDetailPage }))
);
const ProjectImageView = lazyTracked('ProjectImageView', () =>
  import('./components/ProjectImageView').then((mod) => ({ default: mod.ProjectImageView }))
);

export interface InitialPage {
  screen: ScreenId;
  project: PortfolioProjectData | null;
  year: number;
}

export async function prepareInitialPage(pathname: string, year: number): Promise<InitialPage> {
  const route = routeAtLocation({ pathname, hash: '' });
  const projectId = route.startsWith('case/') ? route.slice(5) : null;
  if (projectId) {
    const { getProjectById } = await import('./portfolioData');
    const project = getProjectById(projectId);
    if (project) {
      await CaseDetailPage.preload();
      return { screen: 'portfolio', project, year };
    }
  }
  const screen = SCREENS.find(item => item.id === route)?.id ?? 'inicio';
  if (screen === 'servicos') await ServicesSection.preload();
  if (screen === 'portfolio') await PortfolioSection.preload();
  if (screen === 'processo') await Promise.all([ProcessSection.preload(), DifferentialsSection.preload()]);
  return { screen, project: null, year };
}

export default function App({ initialPage }: { initialPage: InitialPage }) {
  const [currentScreen, setCurrentScreen] = useState<ScreenId>(initialPage.screen);
  const [direction, setDirection] = useState<number>(1);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [hasMountedLegal, setHasMountedLegal] = useState<boolean>(false);
  const [isSitemapOpen, setIsSitemapOpen] = useState<boolean>(false);
  const [hasMountedSitemap, setHasMountedSitemap] = useState<boolean>(false);
  const [isWhatsAppBubbleOpen, setIsWhatsAppBubbleOpen] = useState<boolean>(false);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [, setLazyLoadTick] = useState<number>(0);

  useEffect(() => {
    return subscribeLazyModuleResolved(() => {
      setLazyLoadTick((tick) => tick + 1);
    });
  }, []);

  // Scroll suave com inércia (Lenis) — parte do modelo de motion: o scroll
  // cinematográfico. SÓ no tier 'full' (desktop capaz com ponteiro fino).
  // Em 'lite' (celular e PC fraco) o scroll nativo permanece: o Lenis com
  // inércia + os efeitos de scroll pesam demais em hardware fraco e deixam a
  // navegação lenta/travada. Em 'none' (reduced motion, saveData, aparelho
  // fraco) também não há Lenis. Ver MOTION.md.
  //
  // O Lenis é importado dinamicamente SÓ quando o tier é 'full': antes ele
  // vinha no chunk inicial (index-*.js) de TODOS os tiers, inclusive do
  // celular, onde nunca é instanciado — peso morto no primeiro paint.
  // Medido em 2026-12-10 (perf batch B).
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (shouldReduceMedia() || getMotionTier() !== 'full') return;
    let lenis: { raf: (time: number) => void; destroy: () => void } | null = null;
    let rafId = 0;
    let cancelled = false;
    void import('lenis')
      .then((mod) => {
        if (cancelled) return;
        const Lenis = mod.default;
        try {
          lenis = new Lenis({
            lerp: MOTION_CONFIG.lenisLerp,
            smoothWheel: true,
          });
          const raf = (time: number) => {
            lenis?.raf(time);
            rafId = requestAnimationFrame(raf);
          };
          rafId = requestAnimationFrame(raf);
        } catch {
          lenis = null;
        }
      })
      .catch(() => {
        lenis = null;
      });
    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  // Pré-carrega os chunks das telas em idle, após o primeiro paint, para
  // que navegar não mostre o esqueleto ("prévia") antes da página: com o
  // chunk já em cache, a troca de tela é imediata. O preload só acontecia
  // no hover/foco do menu — no toque não há hover e no clique rápido o
  // chunk ainda não estava lá, então o Suspense exibia o esqueleto. O
  // preloadScreen já bloqueia em saveData/conexão lenta
  // (isPrefetchBlocked), então nada é baixado nesses casos. Ver
  // preloadScreens.ts. (dez/2026)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    // Escalonado: um chunk por vez, com respiro entre eles, para o parse
    // não travar a rolagem em aparelhos fracos (performance, dez/2026).
    const timers: number[] = [];
    const preloadAllScreens = () => {
      const ids: ScreenId[] = [
        'servicos',
        'portfolio',
        'avaliacoes',
        'processo',
        'orcamento',
        'parceria-trafego',
        'faq',
      ];
      ids.forEach((id, index) => {
        timers.push(window.setTimeout(() => preloadScreen(id), index * 700));
      });
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const idleId = w.requestIdleCallback(preloadAllScreens, { timeout: 8000 });
      return () => {
        w.cancelIdleCallback?.(idleId);
        timers.forEach((timer) => window.clearTimeout(timer));
      };
    }
    const timer = window.setTimeout(preloadAllScreens, 4000);
    return () => {
      window.clearTimeout(timer);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // Estados dedicados de navegação para Case e Captura de Imagem (Substituição de modais por páginas)
  const hasFinePointer = useFinePointer();
  const { heroRef, eligible } = useWhatsAppEligibility();
  const whatsApp = useWhatsAppSchedule(eligible, isWhatsAppBubbleOpen);
  const [activeProject, setActiveProject] = useState<PortfolioProjectData | null>(initialPage.project);
  const [catalogStatus, setCatalogStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const routeVersion = useRef(0);
  const [activeImageView, setActiveImageView] = useState<{
    projectId: string;
    imageType: 'desktop' | 'mobile';
  } | null>(null);

  const activeCaseId = activeImageView ? null : activeProject?.id;

  // Armazenamento em memória das posições de scroll exclusivamente para o fluxo Portfólio <-> Case <-> Imagem
  const scrollPositionsRef = useRef<Record<string, number>>({});
  const currentRouteKeyRef = useRef<string>(initialPage.project ? `case/${initialPage.project.id}` : initialPage.screen);
  const isRestoringScrollRef = useRef<boolean>(false);
  const activeScrollJobCancelRef = useRef<(() => void) | null>(null);

  const cancelActiveScrollJob = useCallback(() => {
    if (activeScrollJobCancelRef.current) {
      activeScrollJobCancelRef.current();
      activeScrollJobCancelRef.current = null;
    }
    isRestoringScrollRef.current = false;
  }, []);

  useEffect(() => {
    return () => {
      cancelActiveScrollJob();
    };
  }, [cancelActiveScrollJob]);

  // Calcula a posição exata de rolagem descontando a altura real do cabeçalho fixo (#header-nav)
  const computeAnchorScrollTop = useCallback((el: HTMLElement): number => {
    const headerEl =
      document.getElementById('header-nav') ||
      document.getElementById('site-header') ||
      document.querySelector('header');
    const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 72;
    const rect = el.getBoundingClientRect();
    const currentScrollY = window.scrollY || window.pageYOffset || 0;

    if (el.tagName === 'SECTION') {
      const computedStyle = window.getComputedStyle(el);
      const paddingTop = parseFloat(computedStyle.paddingTop) || 0;
      // Respiro de 24px entre a borda inferior do cabeçalho fixo e o início do conteúdo da seção
      const desiredGap = 24;
      const effectivePadding = paddingTop >= 16 ? paddingTop : 0;
      const contentTopInDoc = rect.top + currentScrollY + effectivePadding;
      return Math.max(0, Math.round(contentTopInDoc - (headerHeight + desiredGap)));
    }

    const elementTopInDoc = rect.top + currentScrollY;
    return Math.max(0, Math.round(elementTopInDoc - (headerHeight + 24)));
  }, []);

  // Garante abertura no topo (scrollY = 0) para telas institucionais, inclusive após transições
  const scrollToInstitutionalTop = useCallback(() => {
    cancelActiveScrollJob();
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    let cancelled = false;
    let rafId: number | null = null;
    let timerId: number | null = null;

    const cleanup = () => {
      cancelled = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
      window.removeEventListener('wheel', cleanup);
      window.removeEventListener('touchstart', cleanup);
      window.removeEventListener('pointerdown', cleanup);
      window.removeEventListener('keydown', cleanup);
    };

    window.addEventListener('wheel', cleanup, { passive: true, once: true });
    window.addEventListener('touchstart', cleanup, { passive: true, once: true });
    window.addEventListener('pointerdown', cleanup, { passive: true, once: true });
    window.addEventListener('keydown', cleanup, { passive: true, once: true });

    rafId = window.requestAnimationFrame(() => {
      if (!cancelled) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
    });

    timerId = window.setTimeout(() => {
      if (!cancelled) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
      cleanup();
    }, 80);

    activeScrollJobCancelRef.current = cleanup;
  }, [cancelActiveScrollJob]);

  // Aguarda o elemento de âncora existir no DOM (mesmo com lazy loading / Suspense) e posiciona abaixo do header fixo
  const scrollToAnchorWhenReady = useCallback(
    (candidateIds: string[]) => {
      cancelActiveScrollJob();

      let cancelled = false;
      let attempts = 0;
      const maxAttempts = 50; // Limite de 50 tentativas (~2s) para nunca manter observadores ativos indefinidamente
      let pollTimer: number | null = null;
      let observer: MutationObserver | null = null;
      let rafId: number | null = null;
      let stabilizeTimer: number | null = null;

      const cleanup = () => {
        cancelled = true;
        if (observer) {
          observer.disconnect();
          observer = null;
        }
        if (pollTimer !== null) {
          window.clearTimeout(pollTimer);
          pollTimer = null;
        }
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (stabilizeTimer !== null) {
          window.clearTimeout(stabilizeTimer);
          stabilizeTimer = null;
        }
        window.removeEventListener('wheel', cleanup);
        window.removeEventListener('touchstart', cleanup);
        window.removeEventListener('pointerdown', cleanup);
        window.removeEventListener('keydown', cleanup);
      };

      // Interrupção imediata quando o usuário interagir
      window.addEventListener('wheel', cleanup, { passive: true, once: true });
      window.addEventListener('touchstart', cleanup, { passive: true, once: true });
      window.addEventListener('pointerdown', cleanup, { passive: true, once: true });
      window.addEventListener('keydown', cleanup, { passive: true, once: true });

      const findReadyTarget = (): HTMLElement | null => {
        for (const id of candidateIds) {
          const el = document.getElementById(id);
          if (el && el.isConnected) {
            const rect = el.getBoundingClientRect();
            if (rect.height > 0) {
              return el;
            }
          }
        }
        return null;
      };

      const tryResolve = (): boolean => {
        if (cancelled) return true;
        const el = findReadyTarget();
        const mainEl = document.getElementById('main-content');
        const hasPendingSkeleton = Boolean(mainEl?.querySelector('[aria-busy="true"]'));

        if (el && (!hasPendingSkeleton || attempts > 15)) {
          // Desconecta MutationObserver e encerra o polling imediatamente
          if (observer) {
            observer.disconnect();
            observer = null;
          }
          if (pollTimer !== null) {
            window.clearTimeout(pollTimer);
            pollTimer = null;
          }

          const targetY = computeAnchorScrollTop(el);
          window.scrollTo({ top: targetY, left: 0, behavior: 'instant' });

          // Único ajuste pós-renderização no próximo frame para compensar carregamento de fontes/imagens
          rafId = window.requestAnimationFrame(() => {
            if (cancelled) return;
            const currentEl = findReadyTarget();
            if (currentEl) {
              const updatedY = computeAnchorScrollTop(currentEl);
              if (Math.abs((window.scrollY || 0) - updatedY) > 2) {
                window.scrollTo({ top: updatedY, left: 0, behavior: 'instant' });
              }
            }
            stabilizeTimer = window.setTimeout(() => {
              cleanup();
            }, 80);
          });

          return true;
        }
        return false;
      };

      const step = () => {
        if (cancelled) return;
        if (tryResolve()) return;
        attempts += 1;
        if (attempts >= maxAttempts) {
          cleanup();
          return;
        }
        pollTimer = window.setTimeout(step, 40);
      };

      const mainRoot = document.getElementById('main-content') || document.body;
      if (typeof MutationObserver !== 'undefined' && mainRoot) {
        observer = new MutationObserver(() => {
          if (!cancelled) {
            tryResolve();
          }
        });
        observer.observe(mainRoot, { childList: true, subtree: true });
      }

      rafId = window.requestAnimationFrame(() => {
        step();
      });

      activeScrollJobCancelRef.current = cleanup;
    },
    [cancelActiveScrollJob, computeAnchorScrollTop]
  );

  // Desativa restauração automática truncada do navegador para controle milimétrico de scroll
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  // Monitora continuamente e salva a posição de rolagem vertical apenas das rotas de portfólio, case e imagem
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (!isRestoringScrollRef.current) {
            const routeKey = currentRouteKeyRef.current;
            if (
              routeKey === 'portfolio' ||
              routeKey.startsWith('case/') ||
              routeKey.startsWith('imagem/')
            ) {
              scrollPositionsRef.current[routeKey] = window.scrollY || window.pageYOffset || 0;
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Hook do Framer Motion combinado com a preferência de acessibilidade
  const systemPrefersReduced = useReducedMotion();
  const prefersReduced = Boolean(systemPrefersReduced || shouldReduceMedia());

  // Troca de tela sempre com o fade do AnimatePresence (mode="wait"): a
  // saída completa antes da entrada, sem sobreposição. O crossfade das View
  // Transitions foi removido (2026-12-08): ele mantinha a página anterior
  // semi-transparente por cima da nova, e o dono chamava isso de "prévia
  // antes do carregamento".

  // Modo de alto contraste para acessibilidade
  const [isHighContrast, setIsHighContrast] = useState(false);
  useEffect(() => {
    try {
      setIsHighContrast(localStorage.getItem('elosites_contrast') === 'high');
    } catch {}
  }, []);

  // Registro de limpeza automática caso o usuário abra modais jurídicos sob demanda

  // Referências para deduplicação precisa de eventos popstate e hashchange
  const lastHandledHashRef = useRef<string | null>(null);

  // Sincronização centralizada e bidirecional do histórico (popstate + hashchange)
  const syncRouteFromHash = useCallback(
    async (source: 'init' | 'popstate' | 'hashchange' | 'direct') => {
      const rawHash = routeAtLocation(window.location);
      const requestedUrl = location.href;
      const replaceRoute = (href: string) => {
        const url = withCurrentSearch(href);
        if (location.pathname + location.search + location.hash !== url) history.replaceState(history.state, '', url);
      };

      // popstate e hashchange podem chegar em frames diferentes para a mesma navegação.
      if (
        source !== 'init' &&
        source !== 'direct' &&
        lastHandledHashRef.current === rawHash
      ) {
        return;
      }

      const version = ++routeVersion.current;
      setCatalogStatus('idle');
      lastHandledHashRef.current = rawHash;

      // Fecha o menu móvel ao sincronizar rota
      setIsMenuOpen(false);

      const restoreSavedPosition = (targetY: number) => {
        cancelActiveScrollJob();
        isRestoringScrollRef.current = true;
        window.scrollTo({ top: targetY, left: 0, behavior: 'instant' });

        let cancelled = false;
        let rafId: number | null = null;
        let timerId: number | null = null;

        const cleanup = () => {
          cancelled = true;
          if (rafId !== null) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
          }
          if (timerId !== null) {
            window.clearTimeout(timerId);
            timerId = null;
          }
          window.removeEventListener('wheel', cleanup);
          window.removeEventListener('touchstart', cleanup);
          window.removeEventListener('pointerdown', cleanup);
          window.removeEventListener('keydown', cleanup);
          isRestoringScrollRef.current = false;
        };

        window.addEventListener('wheel', cleanup, { passive: true, once: true });
        window.addEventListener('touchstart', cleanup, { passive: true, once: true });
        window.addEventListener('pointerdown', cleanup, { passive: true, once: true });
        window.addEventListener('keydown', cleanup, { passive: true, once: true });

        rafId = window.requestAnimationFrame(() => {
          if (!cancelled) {
            window.scrollTo({ top: targetY, left: 0, behavior: 'instant' });
          }
        });

        timerId = window.setTimeout(() => {
          if (!cancelled) {
            window.scrollTo({ top: targetY, left: 0, behavior: 'instant' });
          }
          cleanup();
        }, 100);

        activeScrollJobCancelRef.current = cleanup;
      };

      // 1. Rota de captura de imagem em alta resolução:
      // #case/:id/:type ou #case/:id/imagem/:type ou #imagem/:id/:type ou #case-:id-:type
      const imageMatch = rawHash.match(
        /^(?:case\/([a-z0-9-]+)\/(?:imagem\/)?(desktop|mobile)|imagem\/([a-z0-9-]+)\/(desktop|mobile)|case-([a-z0-9-]+)-(desktop|mobile))$/
      );
      const caseMatch = rawHash.match(/^(?:case\/([a-z0-9-]+)|case-([a-z0-9-]+))$/);
      const projectId = imageMatch?.[1] || imageMatch?.[3] || imageMatch?.[5] || caseMatch?.[1] || caseMatch?.[2];
      let project: PortfolioProjectData | undefined;
      if (projectId) {
        // Em uma navegação interna, mantenha a página de origem até salvar seu scroll.
        if (source === 'init') setCatalogStatus('loading');
        const isCurrent = () => version === routeVersion.current && location.href === requestedUrl;
        try {
          const { getProjectById } = await import('./portfolioData');
          if (!isCurrent()) return;
          project = getProjectById(projectId);
          setCatalogStatus('idle');
        } catch {
          if (isCurrent()) setCatalogStatus('error');
          return;
        }
      }
      if (imageMatch && project) {
        const pId = project.id;
        const iType = (imageMatch[2] || imageMatch[4] || imageMatch[6]) as 'desktop' | 'mobile';
        replaceRoute(projectUrl(pId) + `#${iType}`);
        const prevRouteKey = currentRouteKeyRef.current;
        if (
          !isRestoringScrollRef.current &&
          (prevRouteKey === 'portfolio' || prevRouteKey.startsWith('case/'))
        ) {
          scrollPositionsRef.current[prevRouteKey] = window.scrollY || window.pageYOffset || 0;
        }
        const routeKey = `case/${pId}/${iType}`;
        const savedY = scrollPositionsRef.current[routeKey];
        currentRouteKeyRef.current = routeKey;
        setCurrentScreen('portfolio');
        setActiveProject(project);
        setActiveImageView({ projectId: pId, imageType: iType });
        restoreSavedPosition(typeof savedY === 'number' ? savedY : 0);
        return;
      }

      // 2. Rota de estudo de caso completo
      if (caseMatch && project) {
        const pId = project.id;
        replaceRoute(projectUrl(pId));
        const prevRouteKey = currentRouteKeyRef.current;
        if (!isRestoringScrollRef.current && prevRouteKey === 'portfolio') {
          scrollPositionsRef.current['portfolio'] = window.scrollY || window.pageYOffset || 0;
        }
        const isReturningFromImage =
          prevRouteKey.startsWith(`case/${pId}/`) || prevRouteKey.startsWith(`imagem/${pId}/`);
        const routeKey = `case/${pId}`;
        const savedY = isReturningFromImage ? scrollPositionsRef.current[routeKey] : 0;
        currentRouteKeyRef.current = routeKey;
        setCurrentScreen('portfolio');
        setActiveImageView(null);
        setActiveProject(project);
        restoreSavedPosition(typeof savedY === 'number' ? savedY : 0);
        return;
      }

      // 3. Ao entrar em qualquer tela institucional, desativa visualizações de case e imagem
      setActiveProject(null);
      setActiveImageView(null);

      // 4. Redirecionamento de compatibilidade para links legados (#home -> #inicio)
      if (rawHash === 'home') {
        setCurrentScreen('inicio');
        currentRouteKeyRef.current = 'inicio';
        replaceRoute('/');
        scrollToInstitutionalTop();
        return;
      }

      // 5. Rota raiz vazia ou Início oficial
      if (['inicio', 'portfolio', 'servicos', 'processo'].includes(rawHash) && location.hash !== '#main-content') {
        replaceRoute(screenUrl(rawHash));
      } else if (rawHash === 'como-funciona') {
        replaceRoute(screenUrl('processo'));
      } else if (['solucoes-web', 'solucoes', 'especialidades'].includes(rawHash)) {
        replaceRoute('/servicos/');
      } else if (location.pathname !== '/' && location.hash && location.hash !== '#main-content') {
        replaceRoute('/' + location.hash);
      }

      if (rawHash === '' || rawHash === 'inicio') {
        currentRouteKeyRef.current = 'inicio';
        setCurrentScreen((prev) => {
          if (prev !== 'inicio') {
            const prevIdx = SCREENS.findIndex((s) => s.id === prev);
            const nextIdx = SCREENS.findIndex((s) => s.id === 'inicio');
            if (nextIdx !== -1 && prevIdx !== -1) {
              setDirection(nextIdx > prevIdx ? 1 : -1);
            }
          }
          return 'inicio';
        });
        scrollToInstitutionalTop();
        return;
      }

      // 6. Portfólio de projetos
      if (rawHash === 'portfolio') {
        const prevRouteKey = currentRouteKeyRef.current;
        const isReturningFromCase =
          prevRouteKey.startsWith('case/') || prevRouteKey.startsWith('imagem/');
        const savedY = scrollPositionsRef.current['portfolio'];
        currentRouteKeyRef.current = 'portfolio';
        setCurrentScreen((prev) => {
          if (prev !== 'portfolio') {
            const prevIdx = SCREENS.findIndex((s) => s.id === prev);
            const nextIdx = SCREENS.findIndex((s) => s.id === 'portfolio');
            if (nextIdx !== -1 && prevIdx !== -1) {
              setDirection(nextIdx > prevIdx ? 1 : -1);
            }
          }
          return 'portfolio';
        });
        if (isReturningFromCase) {
          restoreSavedPosition(typeof savedY === 'number' ? savedY : 0);
        } else {
          scrollPositionsRef.current['portfolio'] = 0;
          scrollToInstitutionalTop();
        }
        return;
      }

      // 7. Aliases e rotas institucionais
      const validIds: ScreenId[] = [
        'inicio',
        'servicos',
        'portfolio',
        'avaliacoes',
        'processo',
        'orcamento',
        'parceria-trafego',
        'trafego-pago',
        'faq',
      ];

      if (rawHash === 'solucoes-web' || rawHash === 'solucoes' || rawHash === 'especialidades') {
        currentRouteKeyRef.current = 'servicos';
        setCurrentScreen((prev) => {
          if (prev !== 'servicos') {
            const prevIdx = SCREENS.findIndex((s) => s.id === prev);
            const nextIdx = SCREENS.findIndex((s) => s.id === 'servicos');
            if (nextIdx !== -1 && prevIdx !== -1) {
              setDirection(nextIdx > prevIdx ? 1 : -1);
            }
          }
          return 'servicos';
        });
        scrollToInstitutionalTop();
      } else if (
        rawHash === 'testemunhos' ||
        rawHash === 'depoimentos' ||
        rawHash === 'social-proof' ||
        rawHash === 'avaliacoes'
      ) {
        currentRouteKeyRef.current = 'avaliacoes';
        setCurrentScreen((prev) => {
          if (prev !== 'avaliacoes') {
            const prevIdx = SCREENS.findIndex((s) => s.id === prev);
            const nextIdx = SCREENS.findIndex((s) => s.id === 'avaliacoes');
            if (nextIdx !== -1 && prevIdx !== -1) {
              setDirection(nextIdx > prevIdx ? 1 : -1);
            }
          }
          return 'avaliacoes';
        });
        scrollToInstitutionalTop();
      } else if (rawHash === 'parceria' || rawHash === 'trafego' || rawHash === 'trafego-pago') {
        currentRouteKeyRef.current = 'parceria-trafego';
        setCurrentScreen((prev) => {
          if (prev !== 'parceria-trafego') {
            const prevIdx = SCREENS.findIndex((s) => s.id === prev);
            const nextIdx = SCREENS.findIndex((s) => s.id === 'parceria-trafego');
            if (nextIdx !== -1 && prevIdx !== -1) {
              setDirection(nextIdx > prevIdx ? 1 : -1);
            }
          }
          return 'parceria-trafego';
        });
        scrollToInstitutionalTop();
      } else if (rawHash === 'como-funciona') {
        currentRouteKeyRef.current = 'processo';
        setCurrentScreen((prev) => {
          if (prev !== 'processo') {
            const prevIdx = SCREENS.findIndex((s) => s.id === prev);
            const nextIdx = SCREENS.findIndex((s) => s.id === 'processo');
            if (nextIdx !== -1 && prevIdx !== -1) {
              setDirection(nextIdx > prevIdx ? 1 : -1);
            }
          }
          return 'processo';
        });
        scrollToInstitutionalTop();
      } else if (rawHash === 'agendamento') {
        currentRouteKeyRef.current = 'orcamento';
        setCurrentScreen((prev) => {
          if (prev !== 'orcamento') {
            const prevIdx = SCREENS.findIndex((s) => s.id === prev);
            const nextIdx = SCREENS.findIndex((s) => s.id === 'orcamento');
            if (nextIdx !== -1 && prevIdx !== -1) {
              setDirection(nextIdx > prevIdx ? 1 : -1);
            }
          }
          return 'orcamento';
        });
        scrollToInstitutionalTop();
      } else if (validIds.includes(rawHash as ScreenId)) {
        const targetScreen = rawHash as ScreenId;
        currentRouteKeyRef.current = targetScreen;
        setCurrentScreen((prev) => {
          if (prev !== targetScreen) {
            const prevIdx = SCREENS.findIndex((s) => s.id === prev);
            const nextIdx = SCREENS.findIndex((s) => s.id === targetScreen);
            if (nextIdx !== -1 && prevIdx !== -1) {
              setDirection(nextIdx > prevIdx ? 1 : -1);
            }
          }
          return targetScreen;
        });
        scrollToInstitutionalTop();
      } else if (rawHash === 'diferenciais') {
        currentRouteKeyRef.current = 'processo';
        setCurrentScreen((prev) => {
          if (prev !== 'processo') {
            const prevIdx = SCREENS.findIndex((s) => s.id === prev);
            const nextIdx = SCREENS.findIndex((s) => s.id === 'processo');
            if (nextIdx !== -1 && prevIdx !== -1) {
              setDirection(nextIdx > prevIdx ? 1 : -1);
            }
          }
          return 'processo';
        });
        scrollToAnchorWhenReady(['diferenciais']);
      } else if (rawHash === 'contato') {
        currentRouteKeyRef.current = 'faq';
        setCurrentScreen((prev) => {
          if (prev !== 'faq') {
            const prevIdx = SCREENS.findIndex((s) => s.id === prev);
            const nextIdx = SCREENS.findIndex((s) => s.id === 'faq');
            if (nextIdx !== -1 && prevIdx !== -1) {
              setDirection(nextIdx > prevIdx ? 1 : -1);
            }
          }
          return 'faq';
        });
        scrollToAnchorWhenReady(['contato']);
      } else if (
        rawHash === 'cartao-digital' ||
        rawHash === 'cartao' ||
        rawHash === 'cartao-visitas' ||
        rawHash === 'cartao-de-visitas'
      ) {
        window.location.replace('/cartao/');
      } else if (['apresentacao', 'sobre', 'fundador', 'card-do-fundador', 'sobre-fundador', 'base-tecnica', 'base-tecnica-especialidades'].includes(rawHash)) {
        currentRouteKeyRef.current = 'faq';
        setCurrentScreen('faq');
        scrollToAnchorWhenReady(rawHash.startsWith('base-tecnica') ? ['base-tecnica'] : ['fundador', 'sobre-fundador']);
      } else if (rawHash === 'sitemap' || rawHash === 'mapa-do-site') {
        setHasMountedSitemap(true);
        setIsSitemapOpen(true);
      }
    },
    [cancelActiveScrollJob, scrollToAnchorWhenReady, scrollToInstitutionalTop]
  );

  // Registro unificado de listeners popstate e hashchange com sincronização na montagem
  useEffect(() => {
    // Fragments are available only after hydration. A canonical case is
    // already rendered with its project and must not re-enter the loading state.
    if (!initialPage.project || routeAtLocation(window.location) !== `case/${initialPage.project.id}`) {
      void syncRouteFromHash('init');
    }

    const handlePopState = () => {
      syncRouteFromHash('popstate');
    };

    const handleHashChange = () => {
      syncRouteFromHash('hashchange');
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      routeVersion.current++;
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [initialPage.project, syncRouteFromHash]);

  // Ao trocar de tela institucional pelo menu superior, rodapé ou CTAs, abre sempre no topo (scrollY = 0)
  const navigateToScreen = useCallback(
    (screenId: ScreenId) => {
      const version = ++routeVersion.current;
      setCatalogStatus('idle');
      setIsMenuOpen(false);
      setActiveProject(null);
      setActiveImageView(null);
      const prevIdx = SCREENS.findIndex((s) => s.id === currentScreen);
      const nextIdx = SCREENS.findIndex((s) => s.id === screenId);
      const nextDirection =
        nextIdx !== -1 && prevIdx !== -1 && nextIdx !== prevIdx
          ? nextIdx > prevIdx
            ? 1
            : -1
          : direction;
      scrollPositionsRef.current[screenId] = 0;
      currentRouteKeyRef.current = screenId;

      const targetUrl = withCurrentSearch(screenUrl(screenId));
      lastHandledHashRef.current = screenId;

      const applyScreenUpdate = () => {
        if (routeVersion.current !== version) return;
        setDirection(nextDirection);
        setCurrentScreen(screenId);
      };

      // Troca direta: sem View Transitions (crossfade removido — ver acima).
      applyScreenUpdate();

      if (location.pathname + location.search + location.hash !== targetUrl) {
        window.history.pushState(null, '', targetUrl);
      }

      scrollToInstitutionalTop();
    },
    [currentScreen, direction, scrollToInstitutionalTop]
  );

  const openPortfolioUrl = (path: string) => {
    const href = withCurrentSearch(path);
    if (location.pathname + location.search + location.hash !== href) history.pushState(null, '', href);
    void syncRouteFromHash('direct');
  };

  const currentIndex = SCREENS.findIndex((s) => s.id === currentScreen);
  const previousScreen = currentIndex > 0 ? SCREENS[currentIndex - 1] : null;
  const nextScreen = currentIndex < SCREENS.length - 1 ? SCREENS[currentIndex + 1] : null;

  // Sincronização dinâmica de meta tags OpenGraph, Twitter Cards, Canonical e Title para cada seção/tela/case
  useEffect(() => {
    if (!activeProject && catalogStatus !== 'idle') return;
    const { title, canonical, tags } = pageMeta(currentScreen, activeProject);
    document.title = activeImageView && activeProject
      ? `${activeProject.title} — Captura ${activeImageView.imageType} | ēloSites`
      : title;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical);
    for (const [key, value] of Object.entries(tags)) {
      const attribute = key.startsWith('og:') ? 'property' : 'name';
      document.querySelector(`meta[${attribute}="${key}"]`)?.setAttribute('content', value);
    }
  }, [currentScreen, activeImageView, activeProject, catalogStatus]);

  const currentMeta = SCREENS[currentIndex] || SCREENS[0];

  // Transição entre telas: fade + deslize vertical sutil (a tela entra
  // subindo levemente e sai descendo). O deslize também roda no celular
  // (tier lite), onde antes a troca era só opacidade. Com reduced motion,
  // fica só opacidade, sem deslocamento.
  const fadeVariants: Variants = {
    initial: {
      opacity: 0,
      y: prefersReduced ? 0 : 12,
    },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        duration: prefersReduced ? 0.08 : 0.25,
        ease: 'easeOut',
      },
    },
    exit: {
      opacity: 0,
      y: prefersReduced ? 0 : -8,
      transition: {
        duration: prefersReduced ? 0.06 : 0.15,
        ease: 'easeIn',
      },
    },
  };

  // Conteúdo da tela ativa, reutilizado pelos dois caminhos de transição:
  // View Transitions (crossfade) ou AnimatePresence (fallback suave atual).
  const renderActiveScreen = () => (
    <>
      {/* TELA 01: Início */}
      {currentScreen === 'inicio' && (
        <>
          <div ref={heroRef}>
            <Hero onNavigateToPortfolio={() => navigateToScreen('portfolio')} />
          </div>
          <section className="home-offer" aria-labelledby="home-offer-title">
            <BiReveal direction="left" className="home-offer-intro">
              <ScrollAssemble
                as="h2"
                id="home-offer-title"
                text="O que você recebe?"
                className=""
              />
              <p>Um site com o seu nome, suas fotos e um link que você pode mandar para qualquer cliente. Ele abre no celular e no computador.</p>
              <ul className="home-offer-list">
                <li><strong>Site pronto e publicado:</strong> com a hospedagem configurada, no ar para receber clientes.</li>
                <li><strong>Domínio no seu CPF ou CNPJ:</strong> registrado e com o DNS configurado, quando faz parte do orçamento.</li>
                <li><strong>Arquivos do site e o repositório:</strong> com todo o histórico do código.</li>
                <li><strong>Todos os acessos da infraestrutura:</strong> hospedagem, domínio e painel.</li>
                <li><strong>Manual de instruções básicas:</strong> para publicar e cuidar do site no dia a dia.</li>
                <li><strong>Textos organizados para o Google:</strong> para as pessoas e o Google entenderem o que você vende.</li>
              </ul>
              <p className="home-offer-note">Tudo isso já vem na entrega, com ou sem manutenção.</p>
              <a href="/portfolio/">Ver sites que já entregamos →</a>
            </BiReveal>
            <BiReveal direction="right" className="home-offer-example">
              <h3>Do produto à conversa</h3>
              <p>Imagine que você vende sacos de lixo. Na página, o cliente vê os tamanhos, quantas unidades vêm no pacote e o preço. Toca em “Pedir pelo WhatsApp” e combina o pedido com você.</p>
              <p>A ēloSites cria as páginas e os botões. Você cuida do pagamento, do estoque e da entrega. Se também quiser anunciar, a gestão de anúncios é contratada à parte.</p>
              <a href="/servicos/">Escolher o formato do meu site →</a>
            </BiReveal>
          </section>
        </>
      )}

      {/* TELA 02: Serviços & Condições Comerciais */}
      {currentScreen === 'servicos' && (
        <div className="w-full space-y-0">
          <SectionErrorBoundary>
            <Suspense fallback={<ServicesSkeleton />}>
              <ServicesSection onNavigateToOrcamento={() => navigateToScreen('orcamento')} />
            </Suspense>
          </SectionErrorBoundary>
        </div>
      )}

      {/* TELA 05: Portfólio de Projetos Reais */}
      {currentScreen === 'portfolio' && (
        <div className="w-full">
          <SectionErrorBoundary>
            <Suspense fallback={<PortfolioSkeleton />}>
              <PortfolioSection
                onNavigateToServices={() => navigateToScreen('servicos')}
                onOpenCase={(id) => {
                  openPortfolioUrl(projectUrl(id));
                }}
                onOpenImage={(id, type) => {
                  openPortfolioUrl(projectUrl(id) + `#${type}`);
                }}
              />
            </Suspense>
          </SectionErrorBoundary>
        </div>
      )}

      {/* TELA 06: Avaliações de Clientes Reais (Social Proof & Carrossel Cilíndrico) */}
      {currentScreen === 'avaliacoes' && (
        <div className="w-full">
          <SectionErrorBoundary>
            <Suspense fallback={<PortfolioSkeleton />}>
              <TestimonialsSection
                onNavigateToServices={() => navigateToScreen('servicos')}
              />
            </Suspense>
          </SectionErrorBoundary>
        </div>
      )}

      {/* TELA 07: Processo em 4 Etapas & Diferenciais como continuidade */}
      {currentScreen === 'processo' && (
        <div className="w-full space-y-0">
          <SectionErrorBoundary>
            <Suspense fallback={<DifferentialsSkeleton />}>
              <ProcessSection />
              <Suspense fallback={<DifferentialsSkeleton />}>
                <DifferentialsSection onNavigateToPortfolio={() => navigateToScreen('orcamento')} />
              </Suspense>
            </Suspense>
          </SectionErrorBoundary>
        </div>
      )}

      {/* TELA 08: Briefing & Agendamento */}
      {currentScreen === 'orcamento' && (
        <div className="w-full">
          <SectionErrorBoundary>
            <Suspense fallback={<BookingSkeleton />}>
              <ProjectBriefBookingSection
                onOpenPrivacy={() => {
                  setHasMountedLegal(true);
                  setLegalModal('privacy');
                }}
              />
            </Suspense>
          </SectionErrorBoundary>
        </div>
      )}

      {/* TELA 09: Tráfego Pago & Gestão de Leads */}
      {(currentScreen === 'parceria-trafego' || currentScreen === 'trafego-pago') && (
        <div className="w-full space-y-0">
          <SectionErrorBoundary>
            <Suspense fallback={<SimpleSectionSkeleton />}>
              <PaidTrafficPartnershipSection />
            </Suspense>
          </SectionErrorBoundary>
        </div>
      )}

      {/* TELA 10: Perguntas Frequentes (FAQ) & Contato */}
      {currentScreen === 'faq' && (
        <div className="w-full space-y-0">
          <SectionErrorBoundary>
            <Suspense fallback={<SimpleSectionSkeleton />}>
              <FaqSection />
              <ContactCtaSection onNavigateToOrcamento={() => navigateToScreen('orcamento')} />
            </Suspense>
          </SectionErrorBoundary>
          <section
            id="sobre-fundador"
            aria-labelledby="sobre-fundador-heading"
            className="section-auto-contain pt-16 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28 bg-[#050814]/90 border-t border-blue-500/15 relative overflow-hidden"
          >
            {/* Âncora dedicada para compatibilidade com #apresentacao */}
            <div id="apresentacao" className="scroll-mt-24 pointer-events-none" aria-hidden="true" />

            {/* Luz ambiente sutil */}
            <div className="ambient-glow-orb ambient-glow-blue-soft absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-blue-600/[0.06] blur-[140px] rounded-full pointer-events-none" />

            <div className="page-shell page-x max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10 sm:space-y-12">
              <div>
                <div className="text-center max-w-3xl mx-auto space-y-4">
                  <div className="section-kicker inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-blue-500/30 text-cyan-300 text-xs sm:text-sm font-semibold uppercase shadow-[0_0_15px_rgba(34,211,238,0.2)]">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                    <span>Sobre a ēloSites</span>
                  </div>

                  <h2
                    id="sobre-fundador-heading"
                    className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-tight"
                  >
                    Quem vai criar o seu site?
                  </h2>

                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto">
                    Você fala direto com quem cria o site. Em Jundiaí (SP), atendemos pequenos negócios e profissionais de todo o Brasil. Combinamos o que será entregue e quanto custa antes de começar.
                  </p>
                </div>
              </div>

              <div id="fundador" className="scroll-mt-24">
                <SectionErrorBoundary>
                  <Suspense fallback={<SimpleSectionSkeleton />}>
                    <FounderCard />
                  </Suspense>
                </SectionErrorBoundary>
              </div>

              {/* Banner de Base Técnica e Especialidades */}
              <div id="base-tecnica" className="scroll-mt-24">
                <SectionErrorBoundary>
                  <Suspense fallback={<SimpleSectionSkeleton />}>
                    <TechnicalSpecialtiesBanner />
                  </Suspense>
                </SectionErrorBoundary>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );

  return (
    <div className={`min-h-screen-dvh text-slate-800 flex flex-col selection:bg-blue-600 selection:text-white relative ${isHighContrast ? 'high-contrast' : ''}`}>
      {/* Cursor personalizado de mira redonda para dispositivos desktop com ponteiro fino */}
      {hasFinePointer && (
        <SectionErrorBoundary>
          <Suspense fallback={null}><CustomCursor /></Suspense>
        </SectionErrorBoundary>
      )}

      {/* Link de pular para o conteúdo (primeiro elemento focável) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-blue-600 focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Pular para o conteúdo
      </a>

      {/* Região viva: anuncia a tela atual para leitores de tela */}
      <div className="sr-only" role="status" aria-live="polite">
        {activeImageView && activeProject
          ? `Visualização da Captura: ${activeProject.title}`
          : activeCaseId && activeProject
          ? `Estudo de Caso: ${activeProject.title}`
          : `Tela ${currentMeta.number}: ${currentMeta.title}`}
      </div>

      {/* Fundo de código com parallax de scroll (camada fixa, leve, sem imagem raster) */}
      <CodeBackground />

      {/* Barra de Progresso de Leitura no Topo */}
      {!isMenuOpen && (
        <ReadingProgressBar
          key={activeImageView ? `img-${activeImageView.projectId}` : activeCaseId ? `case-${activeCaseId}` : currentScreen}
          currentScreen={currentScreen}
        />
      )}

      {/* Header Fixo com Botão Único "MENU DE NAVEGAÇÃO" */}
      <Header
        currentScreen={currentScreen}
        onSelectScreen={navigateToScreen}
        isMenuOpen={isMenuOpen}
        setIsMenuOpen={setIsMenuOpen}
      />

      {/* Conteúdo Principal — Exibição Estratégica da Tela Ativa */}
      <main
        className={`flex-1 relative z-10 overflow-x-hidden transition-opacity duration-300 ${
          isMenuOpen ? 'pointer-events-none select-none' : ''
        }`}
        id="main-content"
        tabIndex={-1}
        aria-hidden={isMenuOpen ? 'true' : undefined}
        inert={isMenuOpen}
      >
        {catalogStatus === 'loading' ? <PortfolioSkeleton /> : catalogStatus === 'error' ? (
          <button type="button" onClick={() => syncRouteFromHash('direct')}>Tentar carregar o projeto novamente</button>
        ) : activeImageView && activeProject ? (
          <div
            key={`image-${activeImageView.projectId}-${activeImageView.imageType}`}
            className="w-full"
          >
            <SectionErrorBoundary>
              <Suspense fallback={<PortfolioSkeleton />}>
                <ProjectImageView
                  project={activeProject}
                  imageType={activeImageView.imageType}
                  onBack={() => {
                    openPortfolioUrl(projectUrl(activeProject.id));
                  }}
                  onSwitchType={(type) => {
                    openPortfolioUrl(projectUrl(activeProject.id) + `#${type}`);
                  }}
                />
              </Suspense>
            </SectionErrorBoundary>
          </div>
        ) : activeCaseId && activeProject ? (
          <div
            key={`case-${activeCaseId}`}
            className="w-full"
          >
            <SectionErrorBoundary>
              <Suspense fallback={<PortfolioSkeleton />}>
                <CaseDetailPage
                  project={activeProject}
                  onBack={() => {
                    openPortfolioUrl('/portfolio/');
                  }}
                  onOpenImage={(type) => {
                    openPortfolioUrl(projectUrl(activeProject.id) + `#${type}`);
                  }}
                />
              </Suspense>
            </SectionErrorBoundary>
          </div>
        ) : (
          // Troca de tela em crossfade (mode="popLayout"): a tela que sai é
          // retirada do fluxo (position:absolute) e a nova entra por cima,
          // sem intervalo em branco. Com mode="wait" (anterior) a tela
          // antiga desmontava, a página ficava vazia por ~150ms e só então
          // a nova montava com os BiReveals em opacity 0 — era o "pisca"
          // na troca de seção, medido em 2026-12-10 (main vazio aos +50ms
          // no desktop e no mobile). Ver perf batch B.
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={currentScreen}
              variants={fadeVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              style={{ contain: 'layout style' }}
              className="w-full [contain:layout_style]"
            >
              {renderActiveScreen()}
            </motion.div>
          </AnimatePresence>
        )}
        {!activeProject && catalogStatus === 'idle' && (
          <nav className="section-steps" aria-label="Continuar explorando o site">
            {previousScreen && <a href={screenUrl(previousScreen.id)}>← {previousScreen.shortTitle}</a>}
            {nextScreen
              ? <a className="next-step" href={screenUrl(nextScreen.id)}>A seguir: {nextScreen.shortTitle} →</a>
              : <a className="next-step" href="/#orcamento">Pedir meu orçamento →</a>}
          </nav>
        )}
      </main>

      {/* Rodapé Institucional com Links de Telas e Termos Legais */}
      <div
        className="contents"
        aria-hidden={isMenuOpen ? 'true' : undefined}
        inert={isMenuOpen}
      >
        <Footer
          initialYear={initialPage.year}
          onOpenPrivacy={() => {
            setHasMountedLegal(true);
            setLegalModal('privacy');
          }}
          onOpenTerms={() => {
            setHasMountedLegal(true);
            setLegalModal('terms');
          }}
          onPrefetchLegal={preloadDeferredChrome}
          onSelectScreen={navigateToScreen}
          currentScreen={currentScreen}
          isWhatsAppBubbleOpen={isWhatsAppBubbleOpen}
        />

        {/* Botão Flutuante Oficial do WhatsApp */}
        {whatsApp.requested && (
          <SectionErrorBoundary>
            <Suspense fallback={null}>
              <FloatingWhatsApp
                eligible={eligible}
                open={whatsApp.open}
                held={whatsApp.held}
                onHold={whatsApp.setHeld}
                onClose={whatsApp.close}
                onBubbleStateChange={setIsWhatsAppBubbleOpen}
              />
            </Suspense>
          </SectionErrorBoundary>
        )}
      </div>

      {/* Modais Legais (Política de Privacidade e Termos de Uso) — carregados somente sob demanda */}
      {(hasMountedLegal || legalModal !== null) && (
        <Suspense fallback={null}>
          <LegalModals
            isOpen={legalModal !== null}
            type={legalModal}
            onClose={() => setLegalModal(null)}
          />
        </Suspense>
      )}

      {/* Modal do Mapa do Site Dinâmico XML (Google Search Console) — carregado somente sob demanda */}
      {(hasMountedSitemap || isSitemapOpen) && (
        <Suspense fallback={null}>
          <SitemapModal
            isOpen={isSitemapOpen}
            onClose={() => setIsSitemapOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
