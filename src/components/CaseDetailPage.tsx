import { followInApp } from '../sitePages';
import React, { useEffect } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Target,
  Lightbulb,
  TrendingUp,
  Sparkles,
  Layers,
  CheckCircle2,
  Maximize2,
  Monitor,
  Smartphone,
} from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { PortfolioProjectData } from '../portfolioData';
import { LazyPortfolioVideo } from './LazyPortfolioVideo';
import { PAYMENT_OPTIONS_TEXT, whatsappUrl } from '../types';
import { getPortfolioImageSource } from '../portfolioResponsiveImages';
import { BiReveal } from './BiReveal';
import { SplitLines } from './SplitLines';
import { Interactive3DCard } from './Interactive3DCard';

export interface CaseDetailPageProps {
  project: PortfolioProjectData;
  onBack: () => void;
  onOpenImage: (type: 'desktop' | 'mobile') => void;
}

export const CaseDetailPage: React.FC<CaseDetailPageProps> = ({
  project,
  onBack,
  onOpenImage,
}) => {

  // Tecla Escape para voltar ao portfólio
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (targetTag === 'input' || targetTag === 'textarea' || targetTag === 'select') {
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        onBack();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onBack]);

  const projectWhatsappMessage = `Olá! 💻 Estive conhecendo o projeto *${project.title}* no portfólio da *ēloSites*.\n\nGostaria de entender melhor como vocês podem desenvolver um site sob medida para o meu negócio!`;

  return (
    <article
      id="case-detail-page"
      className="w-full min-h-screen pt-20 sm:pt-24 lg:pt-28 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8 relative text-slate-100"
    >
      {/* Luz ambiente de fundo sutil */}
      <div className="ambient-glow-orb ambient-glow-indigo-soft absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/[0.06] blur-[140px] rounded-full pointer-events-none" />
      <div className="ambient-glow-orb ambient-glow-indigo-soft absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/[0.06] blur-[140px] rounded-full pointer-events-none" />

      <div className="max-w-5xl mx-auto space-y-8 sm:space-y-10 relative z-10">
        {/* Barra superior acessível de navegação (próxima ao topo) */}
        <BiReveal direction="up">
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-[1.5rem] bg-[#10182c] border border-[#303d59]">
          <a
            href="/portfolio/"
            onClick={event => followInApp(event, onBack)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#10182c] hover:bg-[#10182c] border border-[#303d59] hover:border-[#6677a1] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffde59]"
            aria-label="Voltar para o Portfólio de Trabalhos"
          >
            <ArrowLeft className="w-4 h-4 text-[#ffde59]" />
            <span>Voltar ao Portfólio</span>
          </a>

          {/* Breadcrumb e Status */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap text-xs sm:text-sm">
            <span className="text-slate-400">Portfólio</span>
            <span className="text-[#6677a1]">/</span>
            <span className="font-semibold text-white truncate max-w-[200px] sm:max-w-xs">
              {project.title}
            </span>
            <span className={`hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full ml-1 ${project.status === 'Publicado & Ativo' ? 'text-emerald-300 bg-emerald-950/70 border border-emerald-400/40' : 'text-amber-300 bg-amber-950/70 border border-amber-400/40'}`} >
              <span className={`w-1.5 h-1.5 rounded-full ${project.status === 'Publicado & Ativo' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              {project.status}
            </span>
          </div>
        </div>
        </BiReveal>

        {/* Cabeçalho do Estudo de Caso */}
        <BiReveal direction="up" delay={80}>
        <header className="p-6 sm:p-8 rounded-[1.5rem] bg-[#10182c] border border-[#303d59] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="section-kicker text-xs font-mono uppercase bg-[#10182c] text-[#ffde59] border border-[#303d59] px-3.5 py-1.5 rounded-full font-bold">
              {project.badge}
            </span>
            <div className="flex items-center gap-2">
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-mono text-[#d6e0ff] hover:text-white transition-colors bg-[#10182c] border border-[#303d59] px-3 py-1.5 rounded-lg"
              >
                <span>🌐</span>
                <span>{project.urlLabel}</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#ffde59] ml-0.5" />
              </a>
            </div>
          </div>

          <SplitLines
            as="h1"
            text={project.title}
            className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold text-white tracking-tight leading-tight"
          />

          <p className="text-base sm:text-lg text-slate-200 leading-relaxed font-medium max-w-3xl">
            Estudo de caso detalhado do projeto desenvolvido pela ēloSites, com foco em presença no Google, velocidade no celular e facilidade de contato pelo WhatsApp.
          </p>

          {/* Botões Rápidos de Ação */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-[#10152a] bg-[#b6c8ff] hover:bg-[#d1ddff] border border-[#b6c8ff] transition-all cursor-pointer"
            >
              <span>Ver Site Publicado</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <a
              href={whatsappUrl(projectWhatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold text-white bg-emerald-700 hover:bg-emerald-800 border border-emerald-300/50 transition-all cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4 text-white" />
              <span className="font-bold text-white">Quero um Site Parecido</span>
            </a>
          </div>
        </header>
        </BiReveal>

        {/* Capturas de Tela em Destaque (Desktop e Mobile) com Clique para Tela Cheia */}
        <BiReveal direction="up">
        <section aria-labelledby="capturas-heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="capturas-heading" className="text-xl sm:text-2xl font-bold font-display text-white">
              Capturas de Tela do Projeto
            </h2>
            <span className="text-xs text-slate-300 font-medium">
              Clique nas capturas para navegar e visualizar em tela cheia
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Captura Desktop */}
            <Interactive3DCard className="lg:col-span-8 p-4 sm:p-5 bg-[#10182c] border border-[#303d59] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-[#ffde59]" />
                  <span className="text-xs sm:text-sm font-bold text-white">Versão Desktop (Computador)</span>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenImage('desktop')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-[#d6e0ff] bg-[#10182c] hover:bg-[#10182c] border border-[#303d59] transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-[#d6e0ff]" />
                  <span>Ver ampliado</span>
                </button>
              </div>

              <div
                onClick={() => onOpenImage('desktop')}
                className="group relative rounded-xl overflow-hidden border border-[#303d59] bg-[#090e20] cursor-pointer"
                title="Clique para abrir a captura desktop completa"
              >
                {/* Browser bar */}
                <div className="px-3 py-1.5 bg-[#090e20] border-b border-[#303d59] flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  </div>
                  <div className="flex-1 bg-[#090e20] rounded px-2.5 py-0.5 text-[11px] text-slate-300 font-mono truncate border border-[#303d59]">
                    https://{project.urlLabel}
                  </div>
                </div>

                <div className="aspect-[16/10] overflow-hidden bg-[#090e20] relative">
                  {(() => {
                    // Vídeo de scroll quando o case tem desktopVideo; imagem caso contrário.
                    if (project.desktopVideo) {
                      return (
                        <LazyPortfolioVideo
                          src={project.desktopVideo}
                          poster={project.videoPoster || project.desktopImage}
                          sizes="(max-width: 639px) calc(100vw - 68px), (max-width: 1023px) calc(100vw - 92px), (max-width: 1087px) 57vw, 632px"
                          alt={`Vídeo de demonstração Desktop de ${project.title}`}
                          className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      );
                    }
                    const srcInfo = getPortfolioImageSource(project.desktopImage);
                    if (srcInfo) {
                      return (
                        <picture className="w-full h-full block">
                          <source type="image/avif" srcSet={srcInfo.avifSrcSet} sizes="(max-width: 639px) calc(100vw - 68px), (max-width: 1023px) calc(100vw - 92px), (max-width: 1087px) 57vw, 632px" />
                          <source type="image/webp" srcSet={srcInfo.webpSrcSet} sizes="(max-width: 639px) calc(100vw - 68px), (max-width: 1023px) calc(100vw - 92px), (max-width: 1087px) 57vw, 632px" />
                          <img
                            src={srcInfo.fallbackSrc}
                            alt={`Screenshot Desktop de ${project.title}`}
                            className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                            loading="eager"
                          />
                        </picture>
                      );
                    }
                    return (
                      <img
                        src={project.desktopImage}
                        alt={`Screenshot Desktop de ${project.title}`}
                        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                        loading="eager"
                      />
                    );
                  })()}

                  <div className="absolute inset-0 bg-[#6366f1]/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="px-4 py-2 rounded-xl bg-[#090e20] text-white text-xs font-bold border border-[#303d59] flex items-center gap-2">
                      <Maximize2 className="w-4 h-4 text-[#ffde59]" />
                      <span>Clique para ver imagem completa</span>
                    </span>
                  </div>
                </div>
              </div>
            </Interactive3DCard>

            {/* Captura Mobile */}
            <Interactive3DCard className="lg:col-span-4 p-4 sm:p-5 bg-[#10182c] border border-[#303d59] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#acbfff]" />
                  <span className="text-xs sm:text-sm font-bold text-white">Versão Mobile (Celular)</span>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenImage('mobile')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-[#d6e0ff] bg-[#10182c] hover:bg-[#10182c] border border-[#303d59] transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-[#d6e0ff]" />
                  <span>Ver ampliado</span>
                </button>
              </div>

              <div
                onClick={() => onOpenImage('mobile')}
                className="group relative rounded-2xl p-2 bg-[#090e20] border-2 border-[#303d59] cursor-pointer max-w-[240px] mx-auto"
                title="Clique para abrir a captura mobile completa"
              >
                <div className="w-12 h-1 bg-[#303d59] mx-auto rounded-full mb-1.5" />
                <div className="rounded-[16px] overflow-hidden aspect-[9/16] bg-black border border-[#303d59] relative">
                  {(() => {
                    // Vídeo de scroll quando o case tem mobileVideo; imagem caso contrário.
                    if (project.mobileVideo) {
                      return (
                        <LazyPortfolioVideo
                          src={project.mobileVideo}
                          poster={project.mobileImage}
                          sizes="218px"
                          alt={`Vídeo de demonstração Mobile de ${project.title}`}
                          className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      );
                    }
                    const srcInfo = getPortfolioImageSource(project.mobileImage);
                    if (srcInfo) {
                      return (
                        <picture className="w-full h-full block">
                          <source type="image/avif" srcSet={srcInfo.avifSrcSet} sizes="218px" />
                          <source type="image/webp" srcSet={srcInfo.webpSrcSet} sizes="218px" />
                          <img
                            src={srcInfo.fallbackSrc}
                            alt={`Screenshot Mobile de ${project.title}`}
                            className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                            loading="eager"
                          />
                        </picture>
                      );
                    }
                    return (
                      <img
                        src={project.mobileImage}
                        alt={`Screenshot Mobile de ${project.title}`}
                        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                        loading="eager"
                      />
                    );
                  })()}

                  <div className="absolute inset-0 bg-[#6366f1]/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="px-3 py-1.5 rounded-lg bg-[#090e20] text-white text-[11px] font-bold border border-[#303d59] flex items-center gap-1.5">
                      <Maximize2 className="w-3 h-3 text-[#ffde59]" />
                      <span>Ampliar</span>
                    </span>
                  </div>
                </div>
              </div>
            </Interactive3DCard>
          </div>
        </section>
        </BiReveal>

        {/* 3 Blocos Principais: Desafio, Solução e Resultados */}
        <div className="space-y-6">
          {/* Seção 1: O DESAFIO DO NEGÓCIO */}
          <BiReveal direction="left">
          <section className="p-6 sm:p-7 rounded-[1.5rem] bg-[#10182c] border border-[#303d59] space-y-3.5">
            <div className="flex items-center gap-2.5 text-amber-400">
              <Target className="w-5 h-5 shrink-0" />
              <h2 className="text-lg sm:text-xl font-bold font-display uppercase tracking-wide text-white">
                O Desafio do Negócio
              </h2>
            </div>
            <p className="text-base sm:text-lg leading-relaxed text-slate-100 font-medium">
              {project.challenge}
            </p>
          </section>
          </BiReveal>

          {/* Seção 2: SOLUÇÃO DESENVOLVIDA PELA ēloSites */}
          <BiReveal direction="tilt">
          <section className="p-6 sm:p-7 rounded-[1.5rem] bg-[#10182c] border border-[#303d59] space-y-5">
            <div className="flex items-center gap-2.5 text-blue-400">
              <Lightbulb className="w-5 h-5 shrink-0" />
              <h2 className="text-lg sm:text-xl font-bold font-display uppercase tracking-wide text-white">
                Solução Desenvolvida pela ēloSites
              </h2>
            </div>
            <p className="text-base sm:text-lg leading-relaxed text-slate-100 font-medium">
              {project.solution}
            </p>

            {/* Diferenciais Implementados */}
            {project.features && project.features.length > 0 && (
              <div className="pt-4 border-t border-[#303d59] space-y-3">
                <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#d6e0ff]">
                  Diferenciais e Recursos Implementados:
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm sm:text-base text-slate-100 font-medium">
                  {project.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2.5 bg-[#10182c] p-3 rounded-[1.1rem] border border-[#303d59]">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Temas do projeto */}
            {project.tags && project.tags.length > 0 && (
              <div className="pt-4 border-t border-[#303d59] space-y-3">
                <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#d6e0ff]">
                  Temas do projeto
                </h3>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#10182c] border border-[#303d59] text-xs font-semibold text-slate-200"
                    >
                      <Layers className="w-3.5 h-3.5 text-[#ffde59]" />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
          </BiReveal>

          {/* Seção 3: RESULTADOS E BENEFÍCIOS */}
          <BiReveal direction="scale">
          <section className="p-6 sm:p-7 rounded-[1.5rem] bg-[#10182c] border border-emerald-500/30 space-y-4">
            <div className="flex items-center gap-2.5 text-emerald-400">
              <TrendingUp className="w-5 h-5 shrink-0" />
              <h2 className="text-lg sm:text-xl font-bold font-display uppercase tracking-wide text-white">
                Resultados e Benefícios Práticos
              </h2>
            </div>
            <p className="text-base sm:text-lg leading-relaxed text-slate-100 font-medium">
              {project.resultsNote}
            </p>
            <div className="flex items-center gap-2 pt-2 text-xs sm:text-sm text-emerald-300 font-semibold">
              <Sparkles className="w-4 h-4" />
              <span>{project.highlightNote || 'Estruturado para apresentar serviços com autoridade e levar clientes qualificados direto para o WhatsApp.'}</span>
            </div>
          </section>
          </BiReveal>
        </div>

        {/* Banner Inferior com Conversão e Botão Voltar */}
        <BiReveal direction="up">
        <div className="p-6 sm:p-8 rounded-[1.5rem] bg-[#10182c] border border-[#303d59] flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center sm:text-left">
            <h3 className="text-xl sm:text-2xl font-bold text-white font-display">
              Precisa de um site com essa qualidade?
            </h3>
            <p className="text-sm text-slate-200 font-medium">
              {PAYMENT_OPTIONS_TEXT}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <a
              href="/portfolio/"
              onClick={event => followInApp(event, onBack)}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#10182c] hover:bg-[#10182c] border border-[#303d59] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#ffde59]" />
              <span>Voltar ao Portfólio</span>
            </a>

            <a
              href={whatsappUrl(projectWhatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold text-white bg-emerald-700 hover:bg-emerald-800 border border-emerald-300/50 transition-all cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4 text-white" />
              <span className="font-bold text-white">Solicitar Orçamento</span>
            </a>
          </div>
        </div>
        </BiReveal>
      </div>
    </article>
  );
};
