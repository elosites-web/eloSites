import React, { useRef } from 'react';
import { useInView } from 'motion/react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { SITE_CONFIG, whatsappUrl } from '../types';
import { Mail, Sparkles, ArrowRight } from 'lucide-react';

interface ContactCtaSectionProps {
  onNavigateToOrcamento?: () => void;
}

const shimmerClassName =
  'pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-indigo-100/10 to-transparent motion-safe:in-data-[motion-tier=full]:[transform:translateX(-100%)] motion-safe:in-data-[motion-tier=full]:animate-[shimmer_850ms_ease-out_240ms_both]';

export const ContactCtaSection: React.FC<ContactCtaSectionProps> = ({ onNavigateToOrcamento }) => {
  const mainWhatsappUrl = whatsappUrl(SITE_CONFIG.finalCtaWhatsappMessage);
  const actionsRef = useRef<HTMLDivElement>(null);
  const actionsInView = useInView(actionsRef, { amount: 0.25 });
  const shimmerStyle = { animationPlayState: actionsInView ? 'running' : 'paused' } as const;

  return (
    <section
      id="contato"
      className="section-auto-contain pt-12 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-20 bg-[#050814] relative border-t border-[#303d59] overflow-x-clip"
    >
      <div aria-hidden="true" className="hero-lighting">
        <div
          className="absolute inset-0"
          style={{
            background: [
              'radial-gradient(ellipse at center, rgb(129 140 248 / 17%), transparent 66%)',
              'linear-gradient(151deg, transparent 23%, rgb(79 70 229 / 16%) 42%, transparent 60%)',
              'linear-gradient(209deg, transparent 23%, rgb(124 58 237 / 16%) 42%, transparent 60%)',
            ].join(', '),
            maskImage: 'radial-gradient(ellipse 80% 75% at center, black 25%, transparent 96%)',
          }}
        />
      </div>
      <div aria-hidden="true" className="hairline absolute inset-x-0 top-0 pointer-events-none" />

      <div className="page-shell page-x max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-4xl mx-auto text-center space-y-7 sm:space-y-9">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/35 bg-[#161633] px-3 py-1.5 text-xs font-semibold text-indigo-100">
              <Sparkles className="w-3.5 h-3.5 shrink-0 text-violet-300" aria-hidden="true" />
              <span>Orçamento personalizado para o seu negócio</span>
            </div>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-bold tracking-[-0.035em] text-white leading-[1.12] text-balance">
            Vamos criar o site do seu negócio?
          </h2>

          <p className="text-base sm:text-lg text-slate-300/95 leading-relaxed max-w-2xl mx-auto">
            Conte sobre o seu trabalho pelo WhatsApp. Conversamos sobre o formato, o conteúdo e te enviamos um orçamento específico para o seu projeto.
          </p>

          <div className="pt-2 sm:pt-4 space-y-4">
            <div ref={actionsRef} className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <a
                id="main-contact-cta-whatsapp"
                href={mainWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="relative overflow-hidden w-full sm:w-auto inline-flex items-center justify-center text-center gap-3 px-6 sm:px-8 py-4 rounded-xl text-base sm:text-lg font-bold text-white bg-emerald-800 hover:bg-emerald-900 border border-emerald-400/55 transition-colors"
              >
                <span aria-hidden="true" className={shimmerClassName} style={shimmerStyle} />
                <WhatsAppIcon className="relative w-6 h-6 shrink-0 text-white" />
                <span className="relative text-center">Falar no WhatsApp</span>
              </a>

              <button
                id="main-contact-cta-briefing"
                type="button"
                onClick={() => {
                  if (onNavigateToOrcamento) {
                    onNavigateToOrcamento();
                  } else {
                    window.location.hash = 'orcamento';
                  }
                }}
                className="relative overflow-hidden w-full sm:w-auto inline-flex items-center justify-center text-center gap-2.5 px-6 py-4 rounded-xl border border-indigo-300/55 bg-[#161633] text-base font-bold text-indigo-100 hover:bg-indigo-950 cursor-pointer transition-colors"
              >
                <span aria-hidden="true" className={shimmerClassName} style={shimmerStyle} />
                <span className="relative text-center">Pedir orçamento pelo formulário</span>
                <ArrowRight className="relative w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-1">
              <p className="text-xs text-slate-400 font-medium">
                Atendimento direto com o fundador &bull; sem compromisso
              </p>
              <p className="text-xs text-[#acbfff] font-medium select-all" data-copy-allowed>
                {SITE_CONFIG.whatsappDisplay}
              </p>
            </div>
          </div>

          <div className="pt-8 border-t border-[#303d59] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-300 max-w-xl mx-auto">
            <a
              href={mainWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 p-4 rounded-[1.1rem] text-left bg-[#10182c] border border-[#303d59] hover:border-emerald-500/40 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-950/70 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <WhatsAppIcon className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <span className="block font-semibold text-white text-xs sm:text-sm">WhatsApp Oficial</span>
                <span className="text-xs text-slate-400">{SITE_CONFIG.whatsappDisplay}</span>
              </div>
            </a>

            {SITE_CONFIG.email && (
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="flex items-center gap-3.5 p-4 rounded-[1.1rem] text-left bg-[#10182c] border border-[#303d59] hover:border-[#6677a1] transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-[#10182c] border border-[#303d59] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-[#ffde59]" />
                </div>
                <div>
                  <span className="block font-semibold text-white text-xs sm:text-sm">E-mail Direto</span>
                  <span className="text-xs text-slate-400">{SITE_CONFIG.email}</span>
                </div>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
