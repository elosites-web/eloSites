import { SITE_CONFIG } from './types';

interface ServiceCategory {
  id: string;
  badge: string;
  title: string;
  description: string;
  highlights: string[];
  scopeNote: string;
  ctaLabel: string;
  ctaId: string;
  ctaMessage: string;
}

export const SERVICES: ServiceCategory[] = [
  {
    id: 'landing-page',
    badge: 'Página única',
    title: 'Uma página para vender (landing page)',
    description:
      'Vende um produto ou serviço? Reúna fotos, tamanhos, preços e um botão de pedido em um só lugar. Você envia o link e o cliente chama no WhatsApp.',
    highlights: [
      'Apresentação direta do seu trabalho em página única',
      'Botões de WhatsApp em pontos estratégicos para contato imediato',
      'Opção de apresentar sua oferta por escrito ou em um vídeo de vendas (VSL)',
      'Design adaptado para celulares, tablets e computadores',
    ],
    scopeNote: 'Antes de começar, combinamos o que vai na página e quanto vai custar.',
    ctaLabel: 'Quero uma página para vender',
    ctaId: 'service-cta-landing-page',
    ctaMessage: SITE_CONFIG.landingPageWhatsappMessage,
  },
  {
    id: 'site-institucional',
    badge: 'Múltiplas Páginas',
    title: 'Um site para a sua empresa',
    description:
      'O site institucional tem espaço para sua história, fotos, serviços e contato. Quem chega pode escolher o que quer conhecer.',
    highlights: [
      'Páginas e seções dedicadas (Início, Sobre, Serviços, Contato e Localização)',
      'Apresentação completa da sua história, equipe e credibilidade',
      'Informações organizadas para que o Google entenda o conteúdo do seu site.',
      'Navegação fluida e adaptada para celulares e computadores',
    ],
    scopeNote: 'A quantidade de páginas e seções é combinada com clareza no orçamento individual.',
    ctaLabel: 'Quero um site para minha empresa',
    ctaId: 'service-cta-institucional',
    ctaMessage: SITE_CONFIG.siteInstitucionalWhatsappMessage,
  },
];
