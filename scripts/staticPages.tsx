import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Plugin } from 'vite';
import { PORTFOLIO_PROJECTS, type PortfolioProjectData } from '../src/portfolioData';
import { SERVICES } from '../src/serviceData';
import { pageMeta, projectUrl } from '../src/sitePages';
import { generateSitemapXml, indexedPaths } from '../src/sitemap';
import { SITE_CONFIG, whatsappUrl } from '../src/types';

function PageContent({ section, project }: { section: string; project?: PortfolioProjectData }) {
  return <div className="static-page">
    <nav aria-label="Navegação principal"><a href="/">ēloSites</a><a href="/servicos/">Serviços</a><a href="/portfolio/">Portfólio</a></nav>
    <main>
      {project ? <>
        <h1>{project.title}</h1><p>{project.badge}</p>
        <img src={`/portfolio-previas/${project.id}.jpg`} width="1200" height="630" alt={`Site de ${project.title}`} />
        <h2>Desafio</h2><p>{project.challenge}</p><h2>Solução</h2><p>{project.solution}</p>
        <ul>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
        <p>{project.resultsNote}</p><a href={project.href}>Visitar o site de {project.title}</a>
      </> : section === 'portfolio' ? <>
        <h1>Portfólio de projetos reais</h1>
        {PORTFOLIO_PROJECTS.map(p => <article key={p.id}><h2><a href={projectUrl(p.id)}>{p.title}</a></h2><p>{p.badge}</p></article>)}
      </> : section === 'servicos' ? <>
        <h1>Serviços de desenvolvimento web</h1>
        {SERVICES.map(s => <section key={s.id}><h2>{s.title}</h2><p>{s.description}</p>
          <ul>{s.highlights.map(h => <li key={h}>{h}</li>)}</ul>
          <a href={whatsappUrl(s.ctaMessage)}>{s.ctaLabel}</a></section>)}
      </> : <>
        <h1>Criação de sites em Jundiaí para todo o Brasil</h1>
        <p>Um site com o seu nome, suas fotos e um link que você pode mandar para qualquer cliente. Ele abre no celular e no computador.</p>
        <a href="/servicos/">Escolher o formato do meu site</a><p><a href="/portfolio/">Ver projetos reais</a></p>
      </>}
    </main>
    <footer><a href={whatsappUrl(SITE_CONFIG.heroWhatsappMessage)}>Pedir orçamento pelo WhatsApp</a><a href="/cartao/">Cartão de Everton Lopes</a></footer>
  </div>;
}

function renderPage(template: string, path: string) {
  const project = PORTFOLIO_PROJECTS.find(p => projectUrl(p.id) === path);
  const section = path.startsWith('/portfolio/') ? 'portfolio' : path === '/servicos/' ? 'servicos' : 'inicio';
  const { title, canonical, tags } = pageMeta(section, project);
  const head = renderToStaticMarkup(<>
    <title>{title}</title><link rel="canonical" href={canonical} />
    {Object.entries(tags).map(([key, content]) => key.startsWith('og:') ?
      <meta key={key} property={key} content={content} /> : <meta key={key} name={key} content={content} />)}
  </>);
  return template.replace('<!-- page-meta -->', () => head)
    .replace('<!-- page-content -->', () => renderToStaticMarkup(<PageContent section={section} project={project} />));
}

export function staticPages(): Plugin {
  return {
    name: 'elosites-static-pages',
    enforce: 'post',
    transformIndexHtml(html, ctx) {
      if (ctx.server && html.includes('<!-- page-meta -->')) {
        const path = new URL(ctx.originalUrl || ctx.path, 'http://localhost').pathname;
        return renderPage(html, path.replace(/(?:\/index\.html|\/)?$/, '/'));
      }
    },
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = new URL(req.url || '/', 'http://localhost');
        const path = url.pathname.replace(/(?:\/index\.html|\/)?$/, '/');
        if (indexedPaths.includes(path)) req.url = '/index.html' + url.search;
        next();
      });
      server.middlewares.use('/sitemap.xml', (_req, res) => {
        res.setHeader('Content-Type', 'application/xml; charset=utf-8');
        res.end(generateSitemapXml());
      });
    },
    generateBundle(_, bundle) {
      const index = bundle['index.html'];
      if (!index || index.type !== 'asset') this.error('O HTML de entrada está ausente.');
      const template = String(index.source);
      for (const path of indexedPaths) {
        const source = renderPage(template, path);
        if (path === '/') index.source = source;
        else this.emitFile({ type: 'asset', fileName: path.slice(1) + 'index.html', source });
      }
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: generateSitemapXml() });
    },
  };
}
