import { followInApp, projectUrl } from '../sitePages';
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useHydrating, useReducedMedia } from '../mediaPrefs';
import {
  ExternalLink,
  Maximize2,
  Monitor,
  Smartphone,
  Layers,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { SITE_CONFIG, whatsappUrl } from '../types';
import { LazyPortfolioImage } from './LazyPortfolioImage';
import { LazyPortfolioVideo } from './LazyPortfolioVideo';
import { SplitLines } from './SplitLines';
import { Reveal } from './Reveal';
import { BiReveal } from './BiReveal';
import { Interactive3DCard } from './Interactive3DCard';
import { MagneticButton } from './MagneticButton';
import {
  PORTFOLIO_PROJECTS,
  PortfolioProjectData,
} from '../portfolioData';
import { preloadCaseViews } from '../preloadScreens';

export type { PortfolioProjectData };
export { PORTFOLIO_PROJECTS };

type ViewMode = 'composite' | 'desktop' | 'mobile';

/**
 * Mídia do mockup do case: vídeo de scroll (mp4, lazy-load) quando o projeto
 * tem desktopVideo/mobileVideo; imagem (LazyPortfolioImage) caso contrário.
 * O poster do vídeo mobile é a própria imagem mobile do case.
 */
const ProjectMockupMedia: React.FC<{
  project: PortfolioProjectData;
  type: 'desktop' | 'mobile';
  alt: string;
  className: string;
  sizes: string;
  priority?: boolean;
}> = ({ project, type, alt, className, sizes, priority = false }) => {
  const videoSrc = type === 'desktop' ? project.desktopVideo : project.mobileVideo;
  const poster =
    type === 'desktop' ? project.videoPoster || project.desktopImage : project.mobileImage;
  const imageSrc = type === 'desktop' ? project.desktopImage : project.mobileImage;

  if (videoSrc) {
    return (
      <LazyPortfolioVideo
        src={videoSrc}
        poster={poster}
        alt={alt}
        className={className}
        wrapperClassName="relative w-full h-full overflow-hidden"
        rootMargin="500px 0px 500px 0px"
        priority={priority}
      />
    );
  }

  return (
    <LazyPortfolioImage
      src={imageSrc}
      alt={alt}
      wrapperClassName="relative w-full h-full overflow-hidden"
      className={className}
      rootMargin="500px 0px 500px 0px"
      sizes={sizes}
      priority={priority}
    />
  );
};

interface ProjectCardProps {
  project: PortfolioProjectData;
  onOpenCase: (projectId: string) => void;
  onOpenImage: (projectId: string, type: 'desktop' | 'mobile') => void;
  priority?: boolean;
}

const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onOpenCase,
  onOpenImage,
  priority = false,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('composite');

  // Disparo de preload do chunk da página de case/imagem por intenção de navegação
  const handleIntentPreload = () => {
    preloadCaseViews();
  };

  return (
    <Interactive3DCard maxTilt={1.2} animatedBorder={true} className="h-full w-full flex flex-col">
      <article
        onMouseEnter={handleIntentPreload}
        onFocusCapture={handleIntentPreload}
        onTouchStart={handleIntentPreload}
        className="glass-card-interactive surface-card portfolio-card scroll-perf-card scroll-snap-card card-snap-item relative rounded-[1.5rem] bg-[#10182c] border border-[#303d59] hover:border-[#6677a1] p-5 sm:p-6 md:p-8 flex flex-col justify-between h-full group bracket-panel transition-all w-full min-w-0 max-w-full box-border !mb-0"
      >
        {/* Top Header / Informações */}
        <div className="pb-3.5 sm:pb-4 border-b border-[#303d59] flex flex-col gap-2.5 w-full">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="section-kicker text-[11px] font-mono uppercase bg-[#10182c] text-[#ffde59] border border-[#303d59] px-3 py-1 rounded-full font-bold">
              {project.badge}
            </span>
            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full ${project.status === 'Publicado & Ativo' ? 'text-emerald-300 bg-emerald-950/60 border border-emerald-400/40' : 'text-amber-300 bg-amber-950/60 border border-amber-400/40'}`} >
              <span className={`w-1.5 h-1.5 rounded-full ${project.status === 'Publicado & Ativo' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              {project.status}
            </span>
          </div>

          <div>
            <p className="text-xs text-slate-300 font-mono flex items-center gap-1.5 font-medium">
              <span className="text-[#acbfff] font-bold">🌐</span>
              <span>{project.urlLabel}</span>
            </p>
          </div>
        </div>

        {/* Visual Mockup Area com Seletor */}
        <div className="pt-4 sm:pt-5 flex flex-col justify-between gap-4 w-full flex-1">
          {/* Controles de visualização: Composto, Desktop, Mobile */}
          <div className="relative flex items-center justify-center gap-2 border-b border-[#303d59] pb-3 w-full">
            <div className="flex items-center gap-1 bg-[#10182c]/90 p-1 rounded-xl border border-[#303d59] text-xs font-medium">
              <button
                type="button"
                onClick={() => setViewMode('composite')}
                aria-label="Ver mockup composto sobreposto"
                className={`flex items-center justify-center text-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'composite'
                    ? 'bg-[#b6c8ff] text-[#10152a] font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span className="hidden xs:inline text-center">Composto</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('desktop')}
                aria-label="Ver imagem desktop"
                className={`flex items-center justify-center text-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'desktop'
                    ? 'bg-[#b6c8ff] text-[#10152a] font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span className="text-center">Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('mobile')}
                aria-label="Ver imagem mobile"
                className={`flex items-center justify-center text-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'mobile'
                    ? 'bg-[#b6c8ff] text-[#10152a] font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="text-center">Mobile</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                onOpenImage(
                  project.id,
                  viewMode === 'mobile' ? 'mobile' : 'desktop'
                )
              }
              className="absolute right-0 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#10182c] transition-colors cursor-pointer"
              title="Abrir captura em tela cheia"
              aria-label="Abrir captura em tela cheia"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Display do Mockup conforme Modo (centralizado e padronizado dentro do card) */}
          <Reveal
            variant="mask"
            className="relative min-h-[300px] sm:min-h-[330px] w-full mx-auto my-auto flex items-center justify-center overflow-hidden rounded-[1.1rem] bg-[#090e20] border border-[#303d59] p-3 sm:p-4"
          >
            {/* MODO 1: COMPOSTO (Desktop com largura total + Celular sobreposto à direita e abaixo) */}
            {viewMode === 'composite' && (
              <div className="relative w-full h-full flex items-center justify-center py-2 px-1 mx-auto my-auto">
                {/* Desktop Window Frame com largura total expandida */}
                <div className="w-full rounded-xl overflow-hidden border border-[#303d59] bg-[#090e20] transition-transform duration-300 group-hover:scale-[1.01]">
                  {/* Browser topbar */}
                  <div className="px-3 py-1.5 bg-[#090e20] border-b border-[#303d59] flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-rose-500/80" />
                      <span className="w-2 h-2 rounded-full bg-amber-500/80" />
                      <span className="w-2 h-2 rounded-full bg-emerald-500/80" />
                    </div>
                    <div className="flex-1 bg-[#090e20] rounded px-2 py-0.5 text-[10px] text-slate-400 font-mono truncate border border-[#303d59]">
                      {project.urlLabel}
                    </div>
                  </div>
                  {/* Desktop Screenshot */}
                  <div
                    className="aspect-[16/10] overflow-hidden bg-[#090e20] cursor-pointer"
                    onClick={() => onOpenImage(project.id, 'desktop')}
                    title="Clique para abrir captura Desktop completa"
                  >
                    <ProjectMockupMedia
                      project={project}
                      type="desktop"
                      alt={`Versão Desktop do site ${project.title}`}
                      className="w-full h-full object-cover object-top transition-transform duration-500 hover:scale-105"
                      sizes="(max-width: 767px) calc(100vw - 7rem), (max-width: 1280px) calc(50vw - 7rem), 480px"
                      priority={priority}
                    />
                  </div>
                </div>

                {/* Mobile Phone Mockup Sobreposto com 3D Breakout de Profundidade */}
                <div
                  className="absolute right-2 sm:right-3 bottom-2 sm:bottom-2.5 w-[35%] sm:w-[32%] max-w-[150px] sm:max-w-[165px] rounded-[20px] p-1.5 sm:p-2 bg-[#090e20] border-2 border-[#303d59] breakout-layer-front cursor-pointer z-20 hover:scale-105 transition-all duration-300"
                  style={{ transform: 'translateZ(38px)' }}
                  onClick={() => onOpenImage(project.id, 'mobile')}
                  title="Clique para abrir captura Mobile completa"
                >
                  {/* Phone screen */}
                  <div className="rounded-[14px] overflow-hidden aspect-[9/18] bg-black border border-[#303d59] w-full">
                    <ProjectMockupMedia
                      project={project}
                      type="mobile"
                      alt={`Versão Mobile do site ${project.title}`}
                      className="w-full h-full object-cover object-top"
                      sizes="(max-width: 639px) min(34vw, 132px), 144px"
                    />
                  </div>
                  {/* Badge visual */}
                  <div className="absolute -bottom-1.5 -left-1.5 bg-[#b6c8ff] text-[#10152a] text-[9px] font-bold px-2 py-0.5 rounded-full border border-[#b6c8ff]">
                    📱 Mobile
                  </div>
                </div>
              </div>
            )}

            {/* MODO 2: APENAS DESKTOP */}
            {viewMode === 'desktop' && (
              <div className="w-full h-full flex items-center justify-center py-2 px-1 mx-auto my-auto">
                <div className="w-full rounded-xl overflow-hidden border border-[#303d59] bg-[#090e20]">
                  <div className="px-3 py-2 bg-[#090e20] border-b border-[#303d59] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    </div>
                    <span className="text-[11px] text-slate-400 font-mono truncate">
                      {project.urlLabel}
                    </span>
                    <span className="text-[10px] text-[#acbfff] font-semibold uppercase">Desktop</span>
                  </div>
                  <div
                    className="aspect-[16/10] overflow-hidden bg-[#090e20] cursor-pointer"
                    onClick={() => onOpenImage(project.id, 'desktop')}
                    title="Clique para abrir captura Desktop completa"
                  >
                    <ProjectMockupMedia
                      project={project}
                      type="desktop"
                      alt={`Captura Desktop completa de ${project.title}`}
                      className="w-full h-full object-cover object-top transition-transform duration-500 hover:scale-105"
                      sizes="(max-width: 767px) calc(100vw - 7rem), (max-width: 1280px) calc(50vw - 7rem), 480px"
                      priority={priority}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* MODO 3: APENAS MOBILE (Largura ampliada e centrada) */}
            {viewMode === 'mobile' && (
              <div className="flex items-center justify-center py-2 px-1 w-full h-full mx-auto my-auto">
                <div
                  className="w-[210px] sm:w-[240px] max-w-full rounded-[26px] p-2 sm:p-2.5 bg-[#090e20] border-2 border-[#303d59] cursor-pointer mx-auto"
                  onClick={() => onOpenImage(project.id, 'mobile')}
                  title="Clique para abrir captura Mobile completa"
                >
                  {/* Speaker pill */}
                  <div className="w-12 h-1.5 bg-[#303d59] mx-auto rounded-full mb-1.5" />
                  <div className="rounded-[20px] overflow-hidden aspect-[9/18] bg-black border border-[#303d59] w-full">
                    <ProjectMockupMedia
                      project={project}
                      type="mobile"
                      alt={`Captura Mobile completa de ${project.title}`}
                      className="w-full h-full object-cover object-top"
                      sizes="(max-width: 640px) 210px, 240px"
                    />
                  </div>
                </div>
              </div>
            )}
          </Reveal>

          {/* Rodapé do Card com Ações */}
          <div className="pt-3 border-t border-[#303d59] flex flex-wrap items-center justify-between gap-2.5 w-full">
            <div className="flex items-center gap-2">
              <a
                href={projectUrl(project.id)}
                onClick={event => followInApp(event, () => onOpenCase(project.id))}
                className="cta-primary inline-flex items-center justify-center text-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer group/casebtn"
              >
                <span>Ver o projeto</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#10152a] transition-transform group-hover/casebtn:translate-x-0.5" />
              </a>

              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center text-center gap-1 text-xs font-semibold text-slate-200 hover:text-white bg-[#10182c] hover:bg-[#10182c] border border-[#303d59] hover:border-[#6677a1] rounded-lg p-2 transition-colors"
                title="Abrir site publicado em nova aba"
              >
                <ExternalLink className="w-3.5 h-3.5 text-slate-200" aria-hidden="true" />
              </a>
            </div>

            <a
              href={whatsappUrl(
                `Olá! 💻 Vi o projeto *${project.title}* no portfólio da *ēloSites*.\n\nGostei muito do resultado e gostaria de solicitar um orçamento para desenvolver um site similar para o meu negócio!`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center text-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white border border-emerald-300 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
            >
              <WhatsAppIcon className="w-3.5 h-3.5 text-white shrink-0" />
              <span className="text-white font-bold tracking-tight text-center">Quero similar</span>
            </a>
          </div>
        </div>
      </article>
    </Interactive3DCard>
  );
};

export interface PortfolioSectionProps {
  onNavigateToServices?: () => void;
  onOpenCase?: (projectId: string) => void;
  onOpenImage?: (projectId: string, type: 'desktop' | 'mobile') => void;
}

export const PortfolioSection: React.FC<PortfolioSectionProps> = ({
  onNavigateToServices,
  onOpenCase,
  onOpenImage,
}) => {
  const [filter, setFilter] = useState<'all' | 'landing' | 'institutional'>('all');

  // Detecção de preferências de acessibilidade e redução de movimento
  const prefersReduced = useReducedMedia();
  const startsVisible = React.useRef(useHydrating()).current;

  const filteredProjects = PORTFOLIO_PROJECTS.filter((p) => {
    if (filter === 'all') return true;
    return p.category === filter;
  });

  const whatsappInquiryUrl = whatsappUrl(SITE_CONFIG.portfolioWhatsappMessage);

  const handleOpenCase = (projectId: string) => {
    if (onOpenCase) {
      onOpenCase(projectId);
    } else {
      window.location.hash = `case/${projectId}`;
    }
  };

  const handleOpenImage = (projectId: string, type: 'desktop' | 'mobile') => {
    if (onOpenImage) {
      onOpenImage(projectId, type);
    } else {
      window.location.hash = `case/${projectId}/${type}`;
    }
  };

  return (
    <section
      id="portfolio"
      className="section-auto-contain pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-32 lg:pb-20 bg-[#090e20]/30 backdrop-blur-[0.5px] relative"
    >
      {/* Luz ambiente de fundo */}
      <div className="ambient-glow-orb ambient-glow-indigo-soft absolute top-1/4 left-0 w-96 h-96 bg-indigo-500/[0.08] blur-[140px] rounded-full pointer-events-none" />
      <div className="ambient-glow-orb ambient-glow-indigo-soft absolute bottom-10 right-0 w-96 h-96 bg-indigo-600/[0.08] blur-[140px] rounded-full pointer-events-none" />

      <div className="page-shell page-x relative w-full">
        {/* Cabeçalho da Seção / Tela */}
        <div>
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-10 sm:mb-12">
            <div className="section-kicker inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#10182c] border border-[#303d59] text-[#ffde59] text-xs sm:text-sm font-semibold uppercase">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>PORTFÓLIO DE PROJETOS REAIS</span>
            </div>
            <SplitLines
              as="h1"
              text="Sites reais no ar para apresentar seu negócio"
              className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.03em] text-white text-balance leading-tight"
            />
            <p className="text-base sm:text-lg text-slate-300/95 leading-relaxed">
              Veja como os sites ficam no celular e no computador. Cada projeto mostra o que o negócio vende, passa confiança e leva o visitante direto para o WhatsApp.
            </p>

            {/* Filtros de Categoria */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`inline-flex items-center justify-center text-center px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  filter === 'all'
                    ? 'bg-[#b6c8ff] text-[#10152a] border border-[#b6c8ff]'
                    : 'bg-[#10182c] text-slate-200 hover:text-white border border-[#303d59] hover:border-[#6677a1]'
                }`}
              >
                Todos ({PORTFOLIO_PROJECTS.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('landing')}
                className={`inline-flex items-center justify-center text-center px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  filter === 'landing'
                    ? 'bg-[#b6c8ff] text-[#10152a] border border-[#b6c8ff]'
                    : 'bg-[#10182c] text-slate-200 hover:text-white border border-[#303d59] hover:border-[#6677a1]'
                }`}
              >
                Landing Pages ({PORTFOLIO_PROJECTS.filter((p) => p.category === 'landing').length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('institutional')}
                className={`inline-flex items-center justify-center text-center px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  filter === 'institutional'
                    ? 'bg-[#b6c8ff] text-[#10152a] border border-[#b6c8ff]'
                    : 'bg-[#10182c] text-slate-200 hover:text-white border border-[#303d59] hover:border-[#6677a1]'
                }`}
              >
                Sites Institucionais ({PORTFOLIO_PROJECTS.filter((p) => p.category === 'institutional').length})
              </button>
            </div>
          </div>

          {/* Grade de Projetos Reais */}
          <motion.div
            initial={startsVisible ? false : { opacity: 0, y: prefersReduced ? 0 : 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05, margin: '0px 0px 80px 0px' }}
            transition={{ duration: prefersReduced ? 0 : 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7 lg:gap-8 items-stretch portfolio-list scroll-fade-card"
          >
            {filteredProjects.map((project, index) => {
              return (
                <BiReveal
                  key={project.id}
                  direction={index % 2 === 0 ? 'left' : 'right'}
                  index={index}
                  className="h-full w-full flex flex-col"
                >
                  <Interactive3DCard maxTilt={5} className="h-full w-full flex flex-col">
                    <ProjectCard
                      project={project}
                      priority={index === 0}
                      onOpenCase={handleOpenCase}
                      onOpenImage={handleOpenImage}
                    />
                  </Interactive3DCard>
                </BiReveal>
              );
            })}
          </motion.div>
        </div>

        {/* Banner Inferior com Conversão Direta (sem tilt — removido dez/2026) */}
        <motion.div
          initial={startsVisible ? false : { opacity: 0, y: prefersReduced ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.01, margin: '0px 0px 80px 0px' }}
          transition={{ duration: prefersReduced ? 0 : 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 sm:mt-7 lg:mt-8 w-full"
        >
          <Interactive3DCard maxTilt={3} className="w-full">
            <div className="portfolio-card p-6 sm:p-7 md:p-8 rounded-[1.5rem] bg-[#10182c] border border-[#303d59] hover:border-[#6677a1] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 bracket-panel transition-all">
              <div className="space-y-2 text-left w-full lg:max-w-xl">
                <h3 className="text-xl sm:text-2xl font-bold text-white font-display tracking-tight">
                  Quer um site com esse mesmo nível de acabamento?
                </h3>
                <p className="text-sm sm:text-[15px] text-slate-100 font-medium leading-relaxed">
                  Cada projeto recebe uma proposta sob medida para as necessidades do seu negócio. Pagamento facilitado: 50% no início e 50% na aprovação final (PIX), 20% de desconto para pagamento à vista no PIX, 15% à vista no débito, ou cartão de crédito em até 5x sem juros (e de 6x a 12x com taxas da operadora). Manutenção opcional de 10% do valor do projeto por mês, sem fidelidade e sem multa para cancelar.
                </p>
              </div>

              <div className="card-action-cluster flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0 pt-2 lg:pt-0">
                {onNavigateToServices && (
                  <a
                    href="/servicos/"
                    onClick={event => followInApp(event, onNavigateToServices)}
                    className="w-full sm:w-auto inline-flex items-center justify-center text-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-bold text-[#10152a] bg-[#b6c8ff] hover:bg-[#d1ddff] border border-[#b6c8ff] active:scale-[0.98] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffde59]"
                  >
                    <span className="text-center font-bold text-[#10152a]">Ver Formatos & Condições</span>
                    <ArrowRight className="w-4 h-4 text-white" />
                  </a>
                )}
                <MagneticButton
                  href={whatsappInquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  strength={12}
                  glowColor="rgba(37, 211, 102, 0.45)"
                  className="w-full sm:w-auto inline-flex items-center justify-center text-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-bold text-white bg-emerald-700 hover:bg-emerald-800 border border-emerald-300/50 active:scale-[0.98] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  ariaLabel="Conversar no WhatsApp"
                >
                  <WhatsAppIcon className="w-4 h-4 text-white" />
                  <span className="text-center font-bold text-white">Conversar no WhatsApp</span>
                </MagneticButton>
              </div>
            </div>
          </Interactive3DCard>
        </motion.div>
      </div>
    </section>
  );
};
