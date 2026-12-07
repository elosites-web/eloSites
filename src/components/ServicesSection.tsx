import React from 'react';
import { SERVICES } from '../serviceData';
import { motion, useReducedMotion } from 'motion/react';
import { shouldReduceMedia } from '../mediaPrefs';
import {
  Target,
  Building2,
  Sparkles,
  CheckCircle2,
  Info,
  CreditCard,
  Percent,
  Split,
  Calendar,
  Banknote,
  Wrench,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { SplitLines } from './SplitLines';
import { SITE_CONFIG, PAYMENT_CONDITIONS, whatsappUrl } from '../types';
import { Interactive3DCard } from './Interactive3DCard';
import { MagneticButton } from './MagneticButton';
import { BiReveal } from './BiReveal';

interface FadeInBlockProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  yOffset?: number;
}

// Transição de desvanecimento suave (fade-in) nos blocos de texto conforme o usuário faz a rolagem vertical
const FadeInBlock: React.FC<FadeInBlockProps> = ({
  children,
  delay = 0,
  className = '',
  yOffset = 12,
}) => {
  const systemPrefersReduced = useReducedMotion();
  const prefersReduced = Boolean(systemPrefersReduced || shouldReduceMedia());

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px 50px 0px' }}
      transition={{
        duration: 0.48,
        delay: delay * 0.001,
        ease: [0.23, 1, 0.32, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface ServicesSectionProps {
  onNavigateToOrcamento?: () => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ onNavigateToOrcamento }) => {
  return (
    <section
      id="servicos"
      className="section-auto-contain pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-20 bg-[#090e20]/30 backdrop-blur-[0.5px] relative"
    >
      {/* Luz ambiente de fundo */}
      <div className="ambient-glow-orb ambient-glow-indigo-soft absolute top-1/3 left-0 w-80 h-80 bg-indigo-500/[0.07] blur-[130px] rounded-full pointer-events-none" />
      <div className="ambient-glow-orb ambient-glow-indigo-soft absolute bottom-1/4 right-0 w-80 h-80 bg-indigo-500/[0.07] blur-[130px] rounded-full pointer-events-none" />

      <div className="page-shell page-x relative w-full">
        {/* Cabeçalho da Seção */}
        <div>
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-12 sm:mb-16">
            <div className="commercial-kicker section-kicker inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold uppercase">
              <span>SERVIÇOS & CONDIÇÕES COMERCIAIS</span>
            </div>
            <SplitLines
              as="h1"
              text="Qual site faz sentido para você?"
              className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.03em] text-white text-balance leading-tight"
            />
            <p className="text-base sm:text-lg text-slate-300/95 leading-relaxed">
              Você escolhe uma página ou um site com várias páginas. O preço depende do conteúdo e do tamanho do projeto. Combinamos tudo antes, com parcelamento no cartão ou desconto à vista no Pix e no débito.
            </p>
          </div>

          {/* Grid dos 2 Serviços */}
          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7 lg:gap-8 max-w-5xl mx-auto w-full min-w-0 items-stretch service-list"
          >
            {SERVICES.map((service, index) => {
              const Icon = service.id === 'landing-page' ? Target : Building2;
              const ctaUrl = whatsappUrl(service.ctaMessage);

              return (
                <BiReveal
                  key={service.id}
                  direction={index === 0 ? 'left' : 'right'}
                  index={index}
                  className="h-full w-full min-w-0 max-w-full flex flex-col scroll-snap-card card-snap-item"
                >
                  <Interactive3DCard maxTilt={1.2} allowDrag={true} animatedBorder={false} className="h-full w-full min-w-0 max-w-full flex flex-col flex-1">
                    <article
                      className="glass-card-interactive surface-card service-card scroll-perf-card scroll-snap-card card-snap-item relative rounded-[1.5rem] bg-[#10182c] border border-[#303d59] hover:border-[#6677a1] p-5 sm:p-6 md:p-8 flex flex-col justify-between h-full flex-1 !mb-0 bracket-panel transition-all w-full min-w-0 max-w-full box-border"
                    >
                      {/* Topo do card: Ícone + Badge + Título + Descrição */}
                      <div className="space-y-4 pb-6">
                        <div className="flex items-center justify-between gap-2.5 min-w-0">
                          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#10182c] border border-[#303d59] flex items-center justify-center text-[#ffde59] shrink-0">
                            <Icon className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
                          </div>
                          <span className="text-[10px] min-[380px]:text-xs font-mono text-[#d6e0ff] bg-[#10182c] px-2.5 min-[380px]:px-3 py-1 rounded-full border border-[#303d59] font-medium whitespace-nowrap shrink-0">
                            {service.badge}
                          </span>
                        </div>

                        <FadeInBlock delay={40}>
                          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white mb-2">
                            {service.title}
                          </h3>
                          <p className="text-[15px] sm:text-base text-slate-200 leading-relaxed font-normal">
                            {service.description}
                          </p>
                        </FadeInBlock>

                        {/* Destaques principais do formato */}
                        <FadeInBlock delay={80} className="space-y-2.5 pt-4 border-t border-[#303d59]">
                          <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold block">
                            Destaques do formato:
                          </span>
                          <div className="grid grid-cols-1 gap-2.5 text-slate-200 service-list scroll-perf-list">
                            {service.highlights.map((item) => (
                              <div key={item} className="flex items-start gap-2.5">
                                <CheckCircle2
                                  className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                                <span className="text-[14px] sm:text-[14.5px] lg:text-[15px] leading-snug">{item}</span>
                              </div>
                            ))}
                          </div>
                        </FadeInBlock>

                        {/* Caixa de Nota de Escopo */}
                        <FadeInBlock delay={110} className="pt-2">
                          <div className="rounded-[1.1rem] border border-[#303d59] bg-[#10182c] p-3.5">
                            <div className="flex items-start gap-2.5 text-[13px] sm:text-[13.5px] text-slate-300 leading-relaxed">
                              <Info className="w-4 h-4 text-[#ffde59] shrink-0 mt-0.5" aria-hidden="true" />
                              <span>{service.scopeNote}</span>
                            </div>
                          </div>
                        </FadeInBlock>
                      </div>

                      {/* Bloco de Orçamento Personalizado & CTA */}
                      <div className="mt-auto pt-5 border-t border-[#303d59] space-y-4 flex flex-col justify-end">
                        <FadeInBlock delay={140} className="p-3.5 sm:p-4 rounded-[1.1rem] bg-[#10182c] border border-[#303d59] space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[12.5px] sm:text-xs font-semibold text-[#d6e0ff] uppercase tracking-wide">
                              Proposta Comercial
                            </span>
                            <span className="text-xs sm:text-[12.5px] text-emerald-400 font-mono font-medium">
                              Orçamento Sob Medida
                            </span>
                          </div>
                          <p className="text-[13px] sm:text-sm text-slate-200 leading-relaxed">
                            Definido por escopo e necessidade. Pagamento em até 5x sem juros ou desconto à vista no PIX e no débito.
                          </p>
                        </FadeInBlock>

                        <MagneticButton
                          href={ctaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          strength={3}
                          glowColor="rgba(99, 102, 241, 0.4)"
                          className="cta-primary w-full inline-flex items-center justify-center text-center gap-2 py-3.5 px-4 rounded-xl text-sm sm:text-[14.5px] font-semibold transition-all min-h-12"
                          ariaLabel={service.ctaLabel}
                        >
                          <WhatsAppIcon className="w-4 h-4 text-[#10152a] shrink-0" />
                          <span className="text-center">{service.ctaLabel}</span>
                        </MagneticButton>
                      </div>
                    </article>
                  </Interactive3DCard>
                </BiReveal>
              );
            })}
          </div>

          {/* SEÇÃO DESTACADA: CONDIÇÕES DE PAGAMENTO ATUALIZADAS */}
          <div className="mt-10 sm:mt-14">
            <div className="max-w-3xl mx-auto text-center mb-10">
              <div className="mb-4">
                <span className="inline-block text-xs font-mono uppercase bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full font-semibold">
                  Formas de Pagamento Transparentes
                </span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Como funciona o pagamento na ēloSites
              </h3>
              <p className="mt-3 text-sm sm:text-base text-slate-300">
                Você escolhe a melhor modalidade financeira para o momento da sua empresa, com total segurança e clareza contratual.
              </p>
            </div>

            {/* 6 Blocos de Regras Comerciais com transição de entrada dinâmica ao rolar */}
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 service-list scroll-perf-list scroll-snap-y-container card-list-container"
            >
              {/* Regra 1: 50% Entrada + 50% Final */}
              <BiReveal
                direction="left"
                index={0}
                className="h-full scroll-snap-card card-snap-item"
              >
                <Interactive3DCard maxTilt={1.0} className="h-full">
                  <div className="glass-card-interactive surface-card service-card scroll-perf-card scroll-snap-card card-snap-item relative rounded-[1.5rem] bg-[#10182c] border border-[#303d59] hover:border-[#6677a1] p-5 sm:p-6 flex flex-col justify-between h-full !mb-0 bracket-panel transition-all">
                    <FadeInBlock delay={40} className="space-y-3">
                      <div className="w-10 h-10 rounded-xl bg-[#10182c] border border-[#303d59] flex items-center justify-center text-[#ffde59]">
                        <Split className="w-5 h-5" />
                      </div>
                      <h4 className="text-base font-bold text-white">50% Início + 50% Entrega</h4>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        50% no momento da contratação para iniciar imediatamente o desenvolvimento e 50% restante após a entrega e aprovação final (via PIX).
                      </p>
                    </FadeInBlock>
                    <div className="mt-auto pt-4">
                      <div className="text-[11px] font-mono text-[#d6e0ff] bg-[#10182c] px-2.5 py-1 rounded border border-[#303d59] text-center">
                        Ideal para fluxo de caixa
                      </div>
                    </div>
                  </div>
                </Interactive3DCard>
              </BiReveal>

              {/* Regra 2: 20% de Desconto à Vista */}
              <BiReveal
                direction="right"
                index={1}
                className="h-full scroll-snap-card card-snap-item"
              >
                <Interactive3DCard maxTilt={1.0} className="h-full">
                  <div className="glass-card-interactive surface-card service-card scroll-perf-card scroll-snap-card card-snap-item relative rounded-[1.5rem] bg-[#10182c] border border-emerald-500/40 hover:border-emerald-400/70 p-5 sm:p-6 flex flex-col justify-between h-full !mb-0 bracket-panel transition-all">
                    <FadeInBlock delay={60} className="space-y-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-950/90 border border-emerald-500/40 flex items-center justify-center text-emerald-300">
                        <Percent className="w-5 h-5" />
                      </div>
                      <div className="flex items-center justify-between gap-1.5 flex-wrap">
                        <h4 className="text-base font-bold text-white">20% de Desconto no PIX à Vista</h4>
                        <span className="text-[10px] font-bold uppercase bg-emerald-500 text-black px-2 py-0.5 rounded whitespace-nowrap">
                          Maior economia
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        Pagamento integral à vista no PIX no momento do fechamento garante 20% de desconto direto sobre o valor total do projeto orçado.
                      </p>
                    </FadeInBlock>
                    <div className="mt-auto pt-4">
                      <div className="text-[11px] font-mono text-emerald-300 bg-emerald-950/40 px-2.5 py-1 rounded border border-emerald-500/20 text-center">
                        Economize 1/5 do investimento
                      </div>
                    </div>
                  </div>
                </Interactive3DCard>
              </BiReveal>

              {/* Regra 3: 15% de Desconto à Vista no Débito */}
              <BiReveal
                direction="left"
                index={2}
                className="h-full scroll-snap-card card-snap-item"
              >
                <Interactive3DCard maxTilt={1.0} className="h-full">
                  <div className="glass-card-interactive surface-card service-card scroll-perf-card scroll-snap-card card-snap-item relative rounded-[1.5rem] bg-[#10182c] border border-emerald-500/40 hover:border-emerald-400/70 p-5 sm:p-6 flex flex-col justify-between h-full !mb-0 bracket-panel transition-all">
                    <FadeInBlock delay={80} className="space-y-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-950/90 border border-emerald-500/40 flex items-center justify-center text-emerald-300">
                        <Banknote className="w-5 h-5" />
                      </div>
                      <h4 className="text-base font-bold text-white">15% de Desconto no Débito à Vista</h4>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        Pagamento integral à vista no débito no momento do fechamento garante 15% de desconto direto sobre o valor total do projeto orçado.
                      </p>
                    </FadeInBlock>
                    <div className="mt-auto pt-4">
                      <div className="text-[11px] font-mono text-emerald-300 bg-emerald-950/40 px-2.5 py-1 rounded border border-emerald-500/20 text-center">
                        Desconto garantido à vista
                      </div>
                    </div>
                  </div>
                </Interactive3DCard>
              </BiReveal>

              {/* Regra 4: Cartão até 5x sem juros */}
              <BiReveal
                direction="left"
                index={3}
                className="h-full scroll-snap-card card-snap-item"
              >
                <Interactive3DCard maxTilt={1.0} className="h-full">
                  <div className="glass-card-interactive surface-card service-card scroll-perf-card scroll-snap-card card-snap-item relative rounded-[1.5rem] bg-[#10182c] border border-[#303d59] hover:border-[#6677a1] p-5 sm:p-6 flex flex-col justify-between h-full !mb-0 bracket-panel transition-all">
                    <FadeInBlock delay={100} className="space-y-3">
                      <div className="w-10 h-10 rounded-xl bg-[#10182c] border border-[#303d59] flex items-center justify-center text-[#ffde59]">
                        <CreditCard className="w-5 h-5" />
                      </div>
                      <h4 className="text-base font-bold text-white">Até 5x Sem Juros no Cartão</h4>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        Aceitamos cartão de crédito em até 5 vezes sem nenhum juro para você (sendo 1 entrada + 4 parcelas mensais fixas).
                      </p>
                    </FadeInBlock>
                    <div className="mt-auto pt-4">
                      <div className="text-[11px] font-mono text-[#d6e0ff] bg-[#10182c] px-2.5 py-1 rounded border border-[#303d59] text-center">
                        1 Entrada + 4 Parcelas Fixas
                      </div>
                    </div>
                  </div>
                </Interactive3DCard>
              </BiReveal>

              {/* Regra 5: Cartão de 6x a 12x */}
              <BiReveal
                direction="right"
                index={4}
                className="h-full scroll-snap-card card-snap-item"
              >
                <Interactive3DCard maxTilt={1.0} className="h-full">
                  <div className="glass-card-interactive surface-card service-card scroll-perf-card scroll-snap-card card-snap-item relative rounded-[1.5rem] bg-[#10182c] border border-[#303d59] hover:border-[#6677a1] p-5 sm:p-6 flex flex-col justify-between h-full !mb-0 bracket-panel transition-all">
                    <FadeInBlock delay={120} className="space-y-3">
                      <div className="w-10 h-10 rounded-xl bg-[#10182c] border border-[#303d59] flex items-center justify-center text-[#ffde59]">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <h4 className="text-base font-bold text-white">De 6x até 12x no Cartão</h4>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        Para parcelamentos mais longos, viabilizamos de 6x até 12x no cartão de crédito, com repasse das taxas de juros da operadora para o cliente.
                      </p>
                    </FadeInBlock>
                    <div className="mt-auto pt-4">
                      <div className="text-[11px] font-mono text-[#bdcbe0] bg-[#10182c] px-2.5 py-1 rounded border border-[#303d59] text-center">
                        Parcelas mínimas mensais
                      </div>
                    </div>
                  </div>
                </Interactive3DCard>
              </BiReveal>
            </div>

              {/* Regra 6: Manutenção Opcional */}
              <BiReveal
                direction="left"
                index={5}
                className="h-full scroll-snap-card card-snap-item"
              >
                <Interactive3DCard maxTilt={1.0} className="h-full">
                  <div className="glass-card-interactive surface-card service-card scroll-perf-card scroll-snap-card card-snap-item relative rounded-[1.5rem] bg-[#10182c] border border-[#303d59] hover:border-[#6677a1] p-5 sm:p-6 flex flex-col justify-between h-full !mb-0 bracket-panel transition-all">
                    <FadeInBlock delay={140} className="space-y-3">
                      <div className="w-10 h-10 rounded-xl bg-[#10182c] border border-[#303d59] flex items-center justify-center text-[#ffde59]">
                        <Wrench className="w-5 h-5" />
                      </div>
                      <h4 className="text-base font-bold text-white">Manutenção Opcional 10%/mês</h4>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        Depois da entrega, você pode contratar a manutenção mensal por 10% do valor do projeto, sem fidelidade e sem multa para cancelar.
                      </p>
                    </FadeInBlock>
                    <div className="mt-auto pt-4">
                      <div className="text-[11px] font-mono text-[#d6e0ff] bg-[#10182c] px-2.5 py-1 rounded border border-[#303d59] text-center">
                        Sem fidelidade, sem multa
                      </div>
                    </div>
                  </div>
                </Interactive3DCard>
              </BiReveal>

            {/* Bloco de Orçamento Personalizado sob Medida */}
            <BiReveal direction="up" delay={150} className="mt-8 w-full">
              <Interactive3DCard maxTilt={0} className="w-full">
                <div className="glass-card-interactive surface-card commercial-panel service-card scroll-perf-card relative rounded-[1.5rem] border border-[#303d59] hover:border-[#6677a1] p-6 sm:p-8 !mb-0 bracket-panel transition-all">
                  <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                    <FadeInBlock delay={30} className="space-y-2 text-center lg:text-left">
                      <div className="inline-flex items-center gap-1.5 font-mono text-xs text-(--cor-destaque-comercial) font-semibold uppercase">
                        <Sparkles className="w-4 h-4" />
                        <span>Orçamento Sob Medida</span>
                      </div>
                      <h4 className="text-xl sm:text-2xl font-bold text-white">
                        Cada projeto é orçado conforme suas necessidades reais
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                        O preço depende do que você quer mostrar e de quantas páginas ou seções precisa. Conte sua ideia no formulário ou pelo WhatsApp. Você recebe uma proposta com o valor e o que está incluído.
                      </p>
                    </FadeInBlock>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full lg:w-auto shrink-0">
                      {onNavigateToOrcamento && (
                        <button
                          type="button"
                          onClick={onNavigateToOrcamento}
                          className="cta-commercial cta-commercial-ice w-full sm:w-auto min-h-12 inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold"
                        >
                          <span className="text-center">Descrever meu projeto</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <a
                        href={whatsappUrl(
                          'Olá! Gostaria de solicitar um orçamento personalizado para o meu projeto com a ēloSites.'
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto min-h-12 sm:min-h-0 inline-flex items-center justify-center text-center gap-2 px-5 py-3 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold text-emerald-100 bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/70 transition-all duration-200 hover:scale-105"
                      >
                        <WhatsAppIcon className="w-4 h-4" />
                        <span className="text-center">Conversar no WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              </Interactive3DCard>
            </BiReveal>
          </div>
        </div>

        {/* Rodapé institucional com aviso de hospedagem e domínio */}
        <div className="mt-12 sm:mt-16 max-w-3xl mx-auto rounded-[1.5rem] border border-[#303d59] bg-[#10182c]/50 p-5 sm:p-6 space-y-2 text-xs sm:text-sm text-slate-400 leading-relaxed text-center">
          <p>
            <ShieldCheck className="w-4 h-4 text-[#ffde59] inline-block mr-1.5" />
            A entrega inclui a publicação do site no serviço de hospedagem definido para o projeto. Quando o domínio faz parte do orçamento, realizamos o registro em seu CPF ou CNPJ, configuramos os servidores DNS e, ao final, entregamos os arquivos, o repositório e os acessos da infraestrutura para você.
          </p>
        </div>
      </div>
    </section>
  );
};
