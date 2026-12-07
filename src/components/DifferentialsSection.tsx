import React from 'react';
import {
  Zap,
  User,
  Server,
  TrendingUp,
  CheckCircle2,
  Flame,
  Sparkles,
} from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { SplitLines } from './SplitLines';
import { Interactive3DCard } from './Interactive3DCard';
import { BiReveal } from './BiReveal';

interface DifferentialsSectionProps {
  onNavigateToPortfolio?: () => void;
}

export const DifferentialsSection: React.FC<DifferentialsSectionProps> = () => {

  const differentials: {
    title: string;
    description: string;
    icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
    isWhatsApp?: boolean;
  }[] = [
    {
      title: 'Navegação leve e carregamento ágil',
      description:
        'Desenvolvimento leve e pensado para abrir com agilidade no celular e no computador, sem modelos pesados que dificultam a leitura do visitante.',
      icon: Zap,
    },
    {
      title: 'Trabalho direto com o fundador',
      description:
        'Você conversa diretamente com quem desenha e programa o site. Sem intermediários, sem ruído na comunicação e com atendimento transparente.',
      icon: User,
    },
    {
      title: 'Infraestrutura entregue sob seu controle',
      description:
        'Cuidamos da publicação e das configurações técnicas do projeto. Quando o domínio faz parte do orçamento, registramos em seu CPF ou CNPJ e configuramos os DNS. Na entrega, você recebe os arquivos, o repositório e os acessos da estrutura.',
      icon: Server,
    },
    {
      title: 'Estrutura focada em gerar contatos',
      description:
        'Cada parte do site tem um objetivo prático: apresentar seus serviços com clareza e transformar visitantes em conversas reais no WhatsApp.',
      icon: TrendingUp,
    },
    {
      title: 'Clientes mais preparados para conversar',
      description:
        'O visitante já lê seus diferenciais, vê fotos e entende seus serviços antes de chamar. Assim, quem clica no WhatsApp já chega sabendo o que quer, economizando seu tempo.',
      icon: Flame,
    },
    {
      title: 'WhatsApp em primeiro lugar',
      description:
        'O site é pensado para facilitar o contato: botões bem posicionados e mensagens pré-formatadas para o cliente iniciar a conversa em um clique.',
      icon: WhatsAppIcon,
      isWhatsApp: true,
    },
  ];

  return (
    <section
      id="diferenciais"
      className="section-auto-contain pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-20 bg-[#090e20] relative border-t border-[#303d59] overflow-x-clip"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#acbfff]/20 to-transparent pointer-events-none" />

      {/* Luz ambiente de fundo azul elétrico */}
      <div className="ambient-glow-orb ambient-glow-indigo-soft absolute top-1/3 right-0 w-96 h-96 bg-indigo-600/[0.08] blur-[150px] rounded-full pointer-events-none" />
      <div className="ambient-glow-orb ambient-glow-indigo-soft absolute bottom-1/4 left-0 w-96 h-96 bg-indigo-600/[0.08] blur-[150px] rounded-full pointer-events-none" />

      <div className="page-shell page-x max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Cabeçalho da Seção de Diferenciais */}
        <BiReveal direction="up">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-16 sm:mb-20">
            <div className="section-kicker inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#10182c] border border-[#303d59] text-[#ffde59] text-xs sm:text-sm font-semibold uppercase">
              <Sparkles className="w-3.5 h-3.5 text-[#ffde59]" aria-hidden="true" />
              <span>Diferenciais Estratégicos</span>
            </div>
            <SplitLines
              as="h2"
              text="O que muda quando o site é feito para o seu negócio"
              className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.03em] text-white text-balance leading-tight"
            />
            <p className="text-base sm:text-lg text-slate-300/95 leading-relaxed">
              Menos agência genérica. Mais presença profissional, conversa direta e resultado.
            </p>
          </div>
        </BiReveal>

        {/* Grade 3 Colunas dos Diferenciais com BiReveal alternado */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 relative min-w-0 differentials-list scroll-perf-list"
        >
          {differentials.map((item, index) => {
            const Icon = item.icon;
            return (
              <BiReveal
                key={item.title}
                direction={index % 2 === 0 ? 'left' : 'right'}
                index={index}
                className="h-full"
              >
                <Interactive3DCard maxTilt={1.2} className="h-full">
                  <article
                    className="differential-card scroll-perf-card scroll-snap-card card-snap-item relative rounded-[1.5rem] bg-[#10182c] border border-[#303d59] hover:border-[#6677a1] h-full w-full p-5 sm:p-6 md:p-8 flex flex-col justify-between group bracket-panel transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2.5 mb-5">
                        <div
                          className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300 ${
                            item.isWhatsApp
                              ? 'bg-[#25D366] text-white border border-emerald-300/40'
                              : 'bg-[#10182c] border border-[#303d59] text-[#ffde59]'
                          }`}
                        >
                          {item.isWhatsApp ? (
                            <WhatsAppIcon className="w-5 h-5 text-white" />
                          ) : (
                            <Icon className="w-5 h-5" aria-hidden="true" />
                          )}
                        </div>
                        <span className="font-mono text-xs font-bold text-[#ffde59] bg-[#10182c] px-2.5 py-0.5 rounded-md border border-[#303d59]">
                          0{index + 1}
                        </span>
                      </div>

                      <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-white mb-2.5">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-100 font-medium leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-3.5 border-t border-[#303d59] flex items-center gap-2 text-xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                      <span className="font-semibold text-slate-200">Padrão ēloSites</span>
                    </div>
                  </article>
                </Interactive3DCard>
              </BiReveal>
            );
          })}
        </div>

        {/* Aviso de responsabilidade e alinhamento estratégico */}
        <BiReveal direction="up" delay={150}>
          <div className="mt-10 sm:mt-12 max-w-2xl mx-auto text-center px-4">
            <p className="inline-flex items-center justify-center gap-3 text-sm sm:text-base text-[#fff0bf] font-medium leading-relaxed bg-[#343022] border border-[#ffde59]/60 rounded-[1.5rem] px-5 sm:px-6 py-4">
              <CheckCircle2
                className="w-5 h-5 text-[#ffde59] shrink-0"
                aria-hidden="true"
              />
              <span className="text-yellow-200 font-medium">
                O site apoia sua divulgação. Você continua responsável por atrair pessoas, atender os contatos e conduzir as vendas.
              </span>
            </p>
          </div>
        </BiReveal>
      </div>
    </section>
  );
};
