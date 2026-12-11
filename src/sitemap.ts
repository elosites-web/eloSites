import { PORTFOLIO_PROJECTS } from './portfolioData';
import { projectUrl, SITE_ORIGIN } from './sitePages';

export const indexedPaths = ['/', '/servicos/', '/portfolio/', '/processo/', ...PORTFOLIO_PROJECTS.map(p => projectUrl(p.id))];

export function generateSitemapXml(baseUrl = SITE_ORIGIN) {
  const urls = indexedPaths.map(path => `  <url><loc>${baseUrl.replace(/\/$/, '')}${path}</loc></url>`);
  return ['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, '</urlset>', ''].join('\n');
}
