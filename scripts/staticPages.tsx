import { execFileSync } from 'node:child_process';
import React from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { createServer, type Plugin, type ViteDevServer } from 'vite';
import type { AppRoot } from '../src/AppRoot';
import type { prepareInitialPage } from '../src/App';
import { pageMeta } from '../src/sitePages';
import { generateSitemapXml, indexedPaths } from '../src/sitemap';

async function createPageRenderer(server: ViteDevServer, year: number) {
  const { AppRoot: Root } = await server.ssrLoadModule('/src/AppRoot.tsx') as { AppRoot: typeof AppRoot };
  const { prepareInitialPage: prepare } = await server.ssrLoadModule('/src/App.tsx') as {
    prepareInitialPage: typeof prepareInitialPage;
  };

  return async (template: string, path: string) => {
    const page = await prepare(path, year);
    const { title, canonical, tags } = pageMeta(page.screen, page.project);
    const head = renderToStaticMarkup(<>
      <title>{title}</title><link rel="canonical" href={canonical} />
      {Object.entries(tags).map(([key, content]) => key.startsWith('og:') ?
        <meta key={key} property={key} content={content} /> : <meta key={key} name={key} content={content} />)}
    </>);
    const content = renderToString(<Root page={page} />);
    if (content.includes('<!--$!-->')) {
      throw new Error(`A pré-renderização de ${path} deixou um limite Suspense incompleto.`);
    }
    return template.replace('<!-- page-meta -->', () => head)
      .replace(/<div id="root"><!-- page-content --><\/div>/, () =>
        `<div id="root" data-path="${path}" data-year="${year}">${content}</div>`);
  };
}

function normalizePath(pathname: string) {
  return pathname.replace(/(?:\/index\.html|\/)?$/, '/');
}

export function staticPages(): Plugin {
  let root: string;
  return {
    name: 'elosites-static-pages',
    enforce: 'post',
    configResolved(config) {
      root = config.root;
    },
    async transformIndexHtml(html, ctx) {
      if (ctx.server && html.includes('<!-- page-meta -->')) {
        const path = normalizePath(new URL(ctx.originalUrl || ctx.path, 'http://localhost').pathname);
        const render = await createPageRenderer(ctx.server, new Date().getUTCFullYear());
        return render(html, indexedPaths.includes(path) ? path : '/');
      }
    },
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = new URL(req.url || '/', 'http://localhost');
        if (indexedPaths.includes(normalizePath(url.pathname))) req.url = '/index.html' + url.search;
        next();
      });
      server.middlewares.use('/sitemap.xml', (_req, res) => {
        res.setHeader('Content-Type', 'application/xml; charset=utf-8');
        res.end(generateSitemapXml());
      });
    },
    async generateBundle(_, bundle) {
      const index = bundle['index.html'];
      if (!index || index.type !== 'asset') this.error('O HTML de entrada está ausente.');
      const builtAt = new Date();
      const commitSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();

      // Vite transforms the same TSX modules used by the browser, without
      // starting an HTTP listener or running the static pages plugin again.
      const server = await createServer({
        configFile: false,
        root,
        server: { middlewareMode: true, watch: null, ws: false },
      });
      try {
        const render = await createPageRenderer(server, builtAt.getUTCFullYear());
        const template = String(index.source);
        for (const path of indexedPaths) {
          const source = await render(template, path);
          if (path === '/') index.source = source;
          else this.emitFile({ type: 'asset', fileName: path.slice(1) + 'index.html', source });
        }
      } finally {
        await server.close();
      }
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: generateSitemapXml() });
      this.emitFile({
        type: 'asset',
        fileName: 'build-info.json',
        source: JSON.stringify({ commitSha, builtAt: builtAt.toISOString() }, null, 2) + '\n',
      });
    },
  };
}
