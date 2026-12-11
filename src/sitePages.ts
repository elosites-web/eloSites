// Page addresses and metadata shared by the static build and the interactive site.
import type { PortfolioProjectData } from './portfolioData';
import { SCREENS, type ScreenId } from './types';

export const SITE_ORIGIN = 'https://elosites.ia.br';

export function screenUrl(screen: string) {
  if (screen === 'inicio') return '/';
  if (screen === 'servicos' || screen === 'portfolio' || screen === 'processo') return `/${screen}/`;
  return `/#${screen}`;
}

export function projectUrl(id: string) {
  return `/portfolio/${id}/`;
}

export function routeAtLocation({ pathname, hash }: Pick<Location, 'pathname' | 'hash'>) {
  const path = pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '');
  const fragment = hash.replace(/^#\/?/, '');
  const project = /^\/portfolio\/([a-z0-9-]+)$/.exec(path);
  if (project && (fragment === 'desktop' || fragment === 'mobile')) {
    return `case/${project[1]}/${fragment}`;
  }
  if (fragment && fragment !== 'main-content') return fragment;
  if (project) return `case/${project[1]}`;
  return path.slice(1) || 'inicio';
}

// Keep campaign parameters while upgrading links already shared with clients.
export function withCurrentSearch(href: string) {
  const url = new URL(href, location.origin);
  url.search = location.search;
  return url.pathname + url.search + url.hash;
}

export function pageMeta(screen: ScreenId, project?: PortfolioProjectData | null) {
  const item = SCREENS.find(item => item.id === screen) ?? SCREENS[0];
  const path = project ? projectUrl(project.id) : screenUrl(screen).split('#')[0];
  let title = `${item.title} | ēloSites — Sites profissionais e landing pages`;
  let description = `${item.description} Sites feitos em Jundiaí, com atendimento em todo o Brasil.`;
  if (project) {
    title = `${project.title} — Projeto de site | ēloSites`;
    description = project.resultsNote;
  } else if (screen === 'inicio') {
    title = 'Criação de sites em Jundiaí para todo o Brasil | ēloSites';
    description = 'Mostre o que você vende e receba pedidos pelo WhatsApp. A ēloSites cria sites e landing pages em Jundiaí (SP) para pequenos negócios de todo o Brasil.';
  }
  const canonical = SITE_ORIGIN + path;
  const image = SITE_ORIGIN + (project ? `/portfolio-previas/${project.id}.jpg` : '/og-image.png');
  const imageAlt = project ? `Site de ${project.title}, desenvolvido pela ēloSites` : 'ēloSites | Estúdio de Desenvolvimento Web';
  const tags: Record<string, string> = {
    description,
    'og:title': title, 'og:url': canonical, 'og:description': description,
    'og:image': image, 'og:image:secure_url': image, 'og:image:alt': imageAlt,
    'og:image:type': project ? 'image/jpeg' : 'image/png',
    'twitter:title': title, 'twitter:url': canonical, 'twitter:description': description,
    'twitter:image': image, 'twitter:image:alt': imageAlt,
  };
  return { title, canonical, tags };
}

// Intercept plain clicks only, so links still support new tabs and native menus.
export function followInApp(event: React.MouseEvent<HTMLAnchorElement>, navigate?: () => void) {
  if (!navigate || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate();
}
