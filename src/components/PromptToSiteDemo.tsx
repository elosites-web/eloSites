import { useEffect, useRef } from 'react';
import { ImageIcon, Layers, MessageSquare, Monitor } from 'lucide-react';
import { getMotionTier } from '../mediaPrefs';

let hasPlayed = false;

export function PromptToSiteDemo() {
  const previewRef = useRef<HTMLDivElement>(null);
  const captureRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const preview = previewRef.current;
    const capture = captureRef.current;
    if (hasPlayed || getMotionTier() !== 'full' || !preview || !capture ||
        typeof IntersectionObserver === 'undefined' || typeof capture.animate !== 'function') return;

    const threshold = 0.25;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const animations: Animation[] = [];
    let inView = false;

    const finish = () => animations.forEach(animation => animation.cancel());
    const observer = new IntersectionObserver(async ([entry]) => {
      inView = Boolean(entry?.isIntersecting && entry.intersectionRatio >= threshold);
      if (!inView) return;

      // A montagem só começa quando a captura que encerra a cena estiver pronta.
      try {
        await capture.decode();
      } catch {
        return;
      }
      if (!inView || hasPlayed || getMotionTier() !== 'full') return;

      hasPlayed = true;
      observer.disconnect();

      preview.querySelectorAll<HTMLElement>('[data-composition-piece]').forEach((piece, index) => {
        animations.push(piece.animate([
          { opacity: 0, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], { delay: 120 * index, duration: 440, easing: 'ease-out', fill: 'backwards' }));
      });
      animations.push(capture.animate([
        { opacity: 0, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { delay: 930, duration: 480, easing: 'ease-out', fill: 'backwards' }));
    }, { threshold });

    observer.observe(preview);
    reducedMotion.addEventListener('change', finish);
    return () => {
      inView = false;
      observer.disconnect();
      reducedMotion.removeEventListener('change', finish);
      finish();
    };
  }, []);

  return (
    <section
      aria-labelledby="prompt-to-site-title"
      className="relative isolate overflow-hidden rounded-3xl border border-indigo-300/25 bg-[#050814] p-5 sm:p-8 lg:p-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,.23),transparent_70%)]"
      >
        <div className="absolute inset-x-[-35%] bottom-[-30%] h-[88%] origin-top [transform:perspective(350px)_rotateX(45deg)] [background-image:linear-gradient(to_right,rgba(129,140,248,.18)_1px,transparent_1px),linear-gradient(to_bottom,rgba(129,140,248,.18)_1px,transparent_1px)] bg-size-[38px_38px] [mask-image:linear-gradient(transparent,black_55%)]" />
      </div>

      <header className="mb-6 sm:mb-8">
        <p className="mb-2 text-sm font-semibold text-indigo-200">Ilustração do processo da ēloSites</p>
        <h2 id="prompt-to-site-title" className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
          Da necessidade ao site pronto
        </h2>
      </header>

      <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-10">
        <dl className="min-w-0 space-y-5 border-l border-indigo-300/30 pl-4 sm:pl-6">
          <div>
            <dt className="mb-2 flex items-center gap-2 font-display font-bold text-indigo-200">
              <MessageSquare className="size-4 shrink-0" aria-hidden="true" />
              Exemplo de necessidade comercial
            </dt>
            <dd className="rounded-xl border border-indigo-300/20 bg-[#10152b] px-4 py-3 text-sm leading-relaxed text-white sm:text-base">
              “Quero apresentar os serviços de funilaria e pintura da minha oficina e receber pedidos de orçamento pelo WhatsApp.”
            </dd>
          </div>
          <div>
            <dt className="mb-2 flex items-center gap-2 font-display font-bold text-indigo-200">
              <Layers className="size-4 shrink-0" aria-hidden="true" />
              Composição visual
            </dt>
            <dd className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Serviços em destaque, fotos da oficina e um caminho direto para o WhatsApp.
            </dd>
          </div>
        </dl>

        <figure className="min-w-0 overflow-hidden rounded-xl border border-indigo-300/30 bg-[#10152b] shadow-xl shadow-black/30">
          <div ref={previewRef} className="relative aspect-[360/560] overflow-hidden sm:aspect-[720/391]">
            <div aria-hidden="true" className="absolute inset-0 grid grid-cols-2 grid-rows-[auto_1fr] gap-3 bg-[#0b1024] p-4 sm:gap-4 sm:p-6">
              <div data-composition-piece className="col-span-2 flex items-center justify-between gap-4 rounded-lg border border-indigo-300/25 bg-indigo-400/10 p-3">
                <span className="h-2 w-1/5 rounded-full bg-indigo-300/60" />
                <span className="h-2 w-1/6 rounded-full bg-violet-300/35" />
              </div>
              <div data-composition-piece className="flex flex-col justify-center gap-3 rounded-lg border border-indigo-300/25 bg-indigo-400/10 p-3 sm:p-5">
                <span className="h-4 w-4/5 rounded bg-indigo-200/65 sm:h-6" />
                <span className="h-4 w-3/5 rounded bg-indigo-200/50 sm:h-6" />
                <span className="mt-2 h-4 w-3/4 rounded bg-violet-400/60 sm:h-7" />
              </div>
              <div data-composition-piece className="grid place-items-center rounded-lg border border-indigo-300/25 bg-violet-400/15">
                <ImageIcon className="size-9 text-violet-300/65" />
              </div>
            </div>
            <picture>
              <source media="(max-width: 639px)" type="image/avif" srcSet="/garagem-mailasque-mobile-360w.avif" />
              <source media="(max-width: 639px)" srcSet="/garagem-mailasque-mobile-360w.webp" />
              <source type="image/avif" srcSet="/garagem-mailasque-desktop-720w.avif" />
              <img
                ref={captureRef}
                src="/garagem-mailasque-desktop-720w.webp"
                width={720}
                height={391}
                loading="lazy"
                decoding="async"
                alt="Página da Garagem Mailasque com os serviços de funilaria e pintura e o botão para pedir orçamento pelo WhatsApp"
                className="absolute inset-0 h-full w-full bg-[#050814] object-cover object-top"
              />
            </picture>
          </div>
          <figcaption className="flex flex-wrap items-center gap-x-2 gap-y-1 px-4 py-3 text-sm text-indigo-100">
            <Monitor className="size-4 shrink-0 text-indigo-300" aria-hidden="true" />
            <strong className="font-semibold text-white">Site pronto</strong>
            <span aria-hidden="true">·</span> Garagem Mailasque
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
