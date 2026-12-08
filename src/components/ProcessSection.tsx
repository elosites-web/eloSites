import React, { useRef } from 'react';
import { MessageSquare, Layers, Code2, Globe2, ShieldCheck, Sparkles } from 'lucide-react';
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from 'motion/react';
import { getMotionTier, shouldReduceMedia } from '../mediaPrefs';
import { MOTION_CONFIG } from '../motionConfig';
import { SplitLines } from './SplitLines';
import { Interactive3DCard } from './Interactive3DCard';
import { BiReveal } from './BiReveal';

interface ProcessStep {
  number: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
}

const STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Conversa inicial',
    description:
      'Conversamos sobre o seu negócio: o que você oferece, quem são seus clientes e qual o objetivo principal do site.',
    icon: MessageSquare,
  },
  {
    number: '02',
    title: 'Textos, fotos e marca',
    description:
      'Reunimos seus textos, fotos e logotipo. Organizamos tudo com clareza para o visitante entender sua empresa sem esforço.',
    icon: Layers,
  },
  {
    number: '03',
    title: 'Fazemos o site e revisamos',
    description:
      'Montamos o seu site com ajuda de inteligência artificial para ficar pronto mais rápido, e revisamos cada detalhe com cuidado.',
    icon: Code2,
  },
  {
    number: '04',
    title: 'Site no ar e publicado',
    description:
      'Colocamos o site no ar e entregamos os arquivos, o histórico do código e os acessos. Se o endereço do site estiver no orçamento, registramos em seu CPF ou CNPJ e ligamos o endereço ao site.',
    icon: Globe2,
  },
];

interface ProcessStepCardProps {
  /** Progresso do scroll na seção (0–1). Sem mola: parar o dedo congela a cena e voltar reverte — é o scrub do guia. */
  progress: MotionValue<number>;
  index: number;
  step: ProcessStep;
  scrubEnabled: boolean;
}

/**
 * Um card de etapa com destaque ligado ao scroll: conforme o progresso passa
 * pela faixa da etapa, um brilho de borda acende e o número cresce levemente.
 * O destaque é só opacidade/escala de elementos internos — não mexe no
 * transform do BiReveal (entrada) nem no layout. Em tier 'none' ou
 * prefers-reduced-motion, o card é o estático de sempre.
 */
const ProcessStepCard: React.FC<ProcessStepCardProps> = ({
  progress,
  index,
  step,
  scrubEnabled,
}) => {
  const Icon = step.icon;
  const start = index / STEPS.length;
  const end = Math.min(1, start + MOTION_CONFIG.scrubStepWindow);
  const highlightOpacity = useTransform(progress, [start, end], [0, 1]);
  const badgeScale = useTransform(progress, [start, end], [1, 1.1]);

  return (
    <BiReveal
      key={step.number}
      direction={(['left', 'tilt', 'right', 'scale'] as const)[index % 4]}
      index={index}
      className="h-full flex flex-col scroll-snap-card card-snap-item"
    >
      <Interactive3DCard maxTilt={1.2} className="h-full flex flex-col flex-1">
        <article
          className="relative rounded-[1.5rem] bg-[#10182c] border border-[#303d59] hover:border-[#6677a1] h-full w-full p-6 sm:p-7 lg:p-8 flex flex-col justify-between flex-1 group bracket-panel transition-all process-card scroll-perf-card scroll-snap-card card-snap-item"
        >
          {/* Brilho de etapa ativa (scrub): acende quando o scroll chega nela. */}
          {scrubEnabled && (
            <motion.div
              aria-hidden="true"
              style={{ opacity: highlightOpacity }}
              className="pointer-events-none absolute inset-0 rounded-[1.5rem] border border-[#6677a1] bg-indigo-500/[0.07]"
            />
          )}
          <div>
            <div className="flex items-center justify-between gap-2.5 mb-6">
              <motion.span
                style={scrubEnabled ? { scale: badgeScale } : undefined}
                className="font-mono text-xs font-bold text-[#ffde59] bg-[#10182c] border border-[#303d59] px-3 py-1 rounded-lg"
              >
                {step.number}
              </motion.span>
              <div className="w-11 h-11 rounded-xl bg-[#10182c] border border-[#303d59] flex items-center justify-center text-[#ffde59]">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
            <h3 className="font-display text-xl font-bold tracking-tight text-white mb-3 group-hover:text-[#d6e0ff] transition-colors">
              {step.title}
            </h3>
            <p className="text-sm sm:text-[15px] xl:text-base text-slate-300 leading-relaxed font-normal">
              {step.description}
            </p>
          </div>
        </article>
      </Interactive3DCard>
    </BiReveal>
  );
};

export const ProcessSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const systemPrefersReduced = useReducedMotion();
  const isReduced = Boolean(systemPrefersReduced || shouldReduceMedia());
  // Scrub (guia, "Quando o dedo dirige a cena" — scroll-linked): a posição
  // do dedo controla o progresso da cena. Sem mola de propósito: parar
  // congela, voltar reverte. Só nos tiers full/lite; em 'none' a seção é
  // a estática de sempre.
  const scrubEnabled = !isReduced && getMotionTier() !== 'none';
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.8', 'end 0.45'],
  });

  return (
    <section
      id="como-funciona"
      ref={sectionRef}
      className="section-auto-contain pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-20 bg-[#090e20] relative border-t border-[#303d59] overflow-x-clip"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#acbfff]/20 to-transparent pointer-events-none" />

      {/* Luz ambiente de fundo */}
      <div className="ambient-glow-orb ambient-glow-indigo-soft absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-indigo-600/[0.08] blur-[150px] rounded-full pointer-events-none" />

      <div className="page-shell page-x max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <BiReveal direction="up">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-16 sm:mb-20">
            <div className="section-kicker inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#10182c] border border-[#303d59] text-[#ffde59] text-xs font-semibold uppercase">
              <Sparkles className="w-3.5 h-3.5 text-[#ffde59]" />
              <span>Como funciona</span>
            </div>
            <SplitLines
              as="h2"
              text="Do primeiro oi ao site no ar"
              className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.03em] text-white text-balance"
            />
            <p className="text-base sm:text-lg text-slate-300/95 leading-relaxed">
              O processo é direto e acompanhado de perto. Cuidamos da criação com agilidade e revisão humana em cada detalhe para que o site represente bem o seu negócio.
            </p>
          </div>
        </BiReveal>

        {/* Trilho de progresso do scrub: enche conforme o dedo rola a seção. */}
        {scrubEnabled && (
          <div
            aria-hidden="true"
            className="relative h-1 rounded-full bg-[#10182c] border border-[#303d59] overflow-hidden mb-10 sm:mb-12 max-w-5xl mx-auto"
          >
            <motion.div
              style={{ scaleX: scrollYProgress }}
              className="h-full w-full origin-left bg-gradient-to-r from-[#6366f1] via-[#acbfff] to-[#ffde59]"
            />
          </div>
        )}

        {/* Grade 4 Etapas: empilhamento no mobile, 2 colunas em tablets/telas médias e 4 colunas em desktops amplos */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch relative min-w-0 process-list scroll-perf-list scroll-snap-y-container card-list-container"
        >
          {STEPS.map((step, index) => (
            <ProcessStepCard
              key={step.number}
              progress={scrollYProgress}
              index={index}
              step={step}
              scrubEnabled={scrubEnabled}
            />
          ))}
        </div>

        {/* Rodapé da seção de processo com aviso de domínio e hospedagem */}
        <BiReveal direction="up" delay={200}>
          <div className="mt-12 sm:mt-16 max-w-3xl mx-auto rounded-[1.5rem] border border-[#303d59] bg-[#10182c] p-5 sm:p-6 space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed text-center">
            <p>
              <ShieldCheck className="w-4 h-4 text-[#ffde59] inline-block mr-1.5" />
              A publicação no serviço de hospedagem definido para o projeto já faz parte da entrega. Quando o domínio estiver previsto no orçamento, realizamos o registro em seu CPF ou CNPJ, configuramos os DNS e, na conclusão, entregamos os arquivos, o repositório e os acessos da infraestrutura para você.
            </p>
          </div>
        </BiReveal>
      </div>
    </section>
  );
};
