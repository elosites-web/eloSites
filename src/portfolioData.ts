export interface PortfolioProjectData {
  id: string;
  badge: string;
  status: string;
  title: string;
  category: 'landing' | 'institutional';
  challenge: string;
  solution: string;
  tags: string[];
  urlLabel: string;
  href: string;
  desktopImage: string;
  mobileImage: string;
  features: string[];
  resultsNote: string;
  highlightNote?: string;
  /**
   * Vídeo de scroll do site (mp4 H.264 em public/videos/). Opcional:
   * cases sem vídeo continuam usando desktopImage/mobileImage.
   * Os arquivos são carregados com lazy-load (ver LazyPortfolioVideo) e
   * nunca bloqueiam o carregamento da página.
   */
  desktopVideo?: string;
  mobileVideo?: string;
  tabletVideo?: string;
  /** Poster do vídeo (jpg em public/videos/): capa do vídeo e fallback da imagem do case. */
  videoPoster?: string;
}

export const PORTFOLIO_PROJECTS: PortfolioProjectData[] = [
  {
    id: 'jv-salvaia',
    badge: 'Landing Page para Personal Trainer',
    status: 'Publicado & Ativo',
    title: 'JV Salvaia Personal Trainer',
    category: 'landing',
    challenge:
      'O treinador precisava apresentar seus treinos presenciais, consultoria online e avaliação física de forma profissional, facilitando para quem tem interesse entrar em contato direto pelo WhatsApp.',
    solution:
      'Criamos uma página rápida e focada em atrair novos alunos (conversão direta), com botões de WhatsApp específicos para cada tipo de treino, galeria de fotos de resultados, apresentação dos benefícios e depoimentos de alunos.',
    tags: ['Treino Presencial', 'Consultoria Online', 'Avaliação Física', 'Contato no WhatsApp'],
    urlLabel: 'jvsalvaiapersonal.netlify.app',
    href: 'https://jvsalvaiapersonal.netlify.app',
    desktopImage: '/portifolio-jvsalvaia-desktop.webp',
    mobileImage: '/portifolio-jvsalvaia-mobile.webp',
    desktopVideo: '/videos/jv-salvaia-desktop.mp4',
    mobileVideo: '/videos/jv-salvaia-mobile.mp4',
    tabletVideo: '/videos/jv-salvaia-tablet.mp4',
    videoPoster: '/videos/jv-salvaia-desktop-poster.jpg',
    features: [
      'Botões de WhatsApp com mensagem pronta para cada plano de treino',
      'Site com layout responsivo para celular e computador',
      'Carregamento rápido das imagens e informações organizadas para os mecanismos de busca',
    ],
    resultsNote: 'Contatos organizados pelo WhatsApp, com mensagens que já identificam o serviço desejado pelo aluno.',
    highlightNote: 'Desenvolvido para abrir rápido no celular e facilitar o primeiro contato pelo WhatsApp.',
  },
  {
    id: 'toledo-seguranca',
    badge: 'Site Institucional para Empresa de Segurança',
    status: 'Publicado & Ativo',
    title: 'Toledo Segurança',
    category: 'institutional',
    challenge:
      'Empresa de segurança para eventos, portaria e rondas preventivas em Jundiaí e região. Precisava de um site profissional para transmitir confiança a condomínios e empresas e receber pedidos de cotação.',
    solution:
      'Desenvolvemos um site institucional completo com visual sério e corporativo, detalhes de cada serviço prestado, formulário direto para solicitar orçamento e canal no WhatsApp também para recebimento de currículos.',
    tags: ['Segurança para Eventos', 'Portaria & Acesso', 'Rondas Preventivas', 'Empresas & Condomínios'],
    urlLabel: 'www.toledoseg.com.br',
    href: 'https://www.toledoseg.com.br',
    desktopImage: '/portifolio-toledoseguranca-desktop.webp',
    mobileImage: '/portifolio-toledoseguranca-mobile.webp',
    desktopVideo: '/videos/toledo-seguranca-desktop.mp4',
    mobileVideo: '/videos/toledo-seguranca-mobile.mp4',
    tabletVideo: '/videos/toledo-seguranca-tablet.mp4',
    videoPoster: '/videos/toledo-seguranca-desktop-poster.jpg',
    features: [
      'Apresentação completa da empresa e dos serviços para transmitir seriedade e confiança',
      'Seções organizadas para condomínios, eventos particulares e empresas',
      'Dois caminhos de atendimento no WhatsApp: orçamentos comerciais e envio de currículos',
    ],
    resultsNote: 'Presença profissional na internet para apresentar a empresa a clientes corporativos e agilizar cotações.',
    highlightNote: 'Estruturado para transmitir autoridade e receber solicitações comerciais com rapidez.',
  },
  {
    id: 'garagem-mailasque',
    badge: 'Landing Page para Oficina de Funilaria e Pintura',
    status: 'Publicado & Ativo',
    title: 'Garagem Mailasque',
    category: 'landing',
    challenge:
      'Oficina especializada em funilaria, pintura automotiva e polimento em São Roque e região. Precisava de uma página organizada para os mecanismos de busca e para agilizar orçamentos de reparos pelo WhatsApp, inclusive com envio de fotos dos veículos.',
    solution:
      'Criamos uma página direta e fácil de navegar no celular, apresentando os serviços de funilaria, pintura e restauração, mapa de localização e botão de WhatsApp preparado para o cliente enviar fotos do veículo batido ou arranhado.',
    tags: ['Funilaria & Pintura', 'São Roque e Região', 'Envio de Fotos do Carro', 'Orçamento no WhatsApp'],
    urlLabel: 'www.garagemmailasque.com.br',
    href: 'https://www.garagemmailasque.com.br',
    desktopImage: '/garagem-mailasque-desktop.webp',
    mobileImage: '/garagem-mailasque-mobile.jpg',
    desktopVideo: '/videos/garagem-mailasque-desktop.mp4',
    mobileVideo: '/videos/garagem-mailasque-mobile.mp4',
    tabletVideo: '/videos/garagem-mailasque-tablet.mp4',
    videoPoster: '/videos/garagem-mailasque-desktop-poster.jpg',
    features: [
      'Mensagem pronta no WhatsApp para agilizar o orçamento e envio de fotos do veículo',
      'Apresentação clara dos serviços automotivos de funilaria, pintura e polimento',
      'Endereço e mapa para ajudar motoristas de São Roque e região a encontrar a oficina',
    ],
    resultsNote: 'Estrutura organizada para buscas locais e canal direto de WhatsApp para pedidos de orçamento com envio de fotos.',
    highlightNote: 'Estruturado para apresentar serviços com clareza e levar o cliente direto para o WhatsApp.',
  },
  {
    id: 'duelo-fim-de-ano',
    badge: 'Landing Page para Evento Esportivo',
    status: 'Publicado & Ativo',
    title: 'Duelo de Fim de Ano — Badem vs Becala',
    category: 'landing',
    challenge:
      'Evento esportivo tradicional e beneficente de fim de ano que precisava envolver torcedores, permitir votação dos melhores jogadores e exibir fotos dos jogos de forma leve e prática no celular.',
    solution:
      'Criamos uma página interativa com campinho de futebol visual para ver a escalação dos times, sistema de votação de "Bola Cheia e Bola Murcha" que funciona direto no navegador e galeria de fotos das edições anteriores.',
    tags: ['Interatividade no Navegador', 'Engajamento de Torcedores', 'Futebol Amador', 'Navegação Fácil no Celular'],
    urlLabel: 'jogodefimdeano.netlify.app',
    href: 'https://jogodefimdeano.netlify.app',
    desktopImage: '/portifolio-jogodefimdeano-desktop.webp',
    mobileImage: '/portifolio-jogodefimdeano-mobile.webp',
    desktopVideo: '/videos/duelo-fim-de-ano-desktop.mp4',
    mobileVideo: '/videos/duelo-fim-de-ano-mobile.mp4',
    tabletVideo: '/videos/duelo-fim-de-ano-tablet.mp4',
    videoPoster: '/videos/duelo-fim-de-ano-desktop-poster.jpg',
    features: [
      'Campo tático visual com a escalação completa dos dois times',
      'Votação dos melhores jogadores funcionando direto no navegador, sem precisar de cadastro',
      'Mural de fotos com carregamento leve para não pesar na internet do celular',
    ],
    resultsNote: 'Engajamento dos torcedores e participantes com uma experiência dinâmica, moderna e sem necessidade de login.',
    highlightNote: 'Estruturado para envolver a comunidade esportiva com carregamento ágil no celular.',
  },
  {
    id: 'historias-da-fe',
    badge: 'Site Institucional para Canal no YouTube',
    status: 'Publicado & Ativo',
    title: 'As Histórias da Fé',
    category: 'institutional',
    challenge:
      'Canal no YouTube que conta histórias da Bíblia em vídeo, com fé e simplicidade, para toda a família — uma história nova toda semana. Precisava de um site para reunir os episódios, as histórias escritas do blog e a doação voluntária via Pix em um só lugar.',
    solution:
      'Criamos um site institucional com os episódios em vídeo — Davi e Golias já no ar no YouTube e Daniel na cova dos leões como próxima história —, o blog "Histórias Escritas" para ler cada história no próprio ritmo, página de doação via Pix e cadastro de e-mail para avisar quando sair uma história nova.',
    tags: ['Histórias da Bíblia em Vídeo', 'Blog', 'Doação via Pix', 'YouTube'],
    urlLabel: 'ashistoriasdafe.com.br',
    href: 'https://ashistoriasdafe.com.br',
    desktopImage: '/videos/historias-da-fe-desktop-poster.jpg',
    mobileImage: '/videos/historias-da-fe-mobile-poster.jpg',
    desktopVideo: '/videos/historias-da-fe-desktop.mp4',
    mobileVideo: '/videos/historias-da-fe-mobile.mp4',
    tabletVideo: '/videos/historias-da-fe-tablet.mp4',
    videoPoster: '/videos/historias-da-fe-desktop-poster.jpg',
    features: [
      'Episódios em vídeo com referência bíblica explícita em cada história',
      'Blog "Histórias Escritas" para ler a história no próprio ritmo',
      'Doação voluntária via Pix para manter a produção das histórias',
      'Cadastro de e-mail para avisar quando sair uma história nova',
    ],
    resultsNote: 'Um só lugar para assistir aos vídeos no YouTube, ler as histórias escritas e apoiar o canal com doações voluntárias.',
    highlightNote: 'Site pensado para a família assistir junta: linguagem simples, fé e referência bíblica em cada história.',
  },
  {
    id: 'jl-jardinagem',
    badge: 'Site Institucional para Jardinagem e Paisagismo',
    status: 'Em breve — site em produção',
    title: 'JL Jardinagem e Paisagismo',
    category: 'institutional',
    challenge:
      'Empresa de jardinagem e paisagismo em Jundiaí e região. Precisava de um site profissional para apresentar os serviços de jardinagem, paisagismo, podas e plantio e manutenção de jardins, e receber pedidos de orçamento direto no WhatsApp.',
    solution:
      'Site institucional em produção para a empresa de Julio Cesar Marques da Silva (CNPJ 20.192.088/0001-06), com apresentação dos serviços, área de atuação em Jundiaí e região e contato direto pelo WhatsApp (11) 95106-2408, além do Instagram @juliojardinagemepaisagismo com fotos dos trabalhos realizados.',
    tags: ['Jardinagem', 'Paisagismo', 'Podas e Plantio', 'Manutenção de Jardins'],
    urlLabel: 'instagram.com/juliojardinagemepaisagismo',
    href: 'https://www.instagram.com/juliojardinagemepaisagismo',
    desktopImage: '/videos/jl-jardinagem-desktop-poster.jpg',
    mobileImage: '/videos/jl-jardinagem-mobile-poster.jpg',
    desktopVideo: '/videos/jl-jardinagem-desktop.mp4',
    mobileVideo: '/videos/jl-jardinagem-mobile.mp4',
    tabletVideo: '/videos/jl-jardinagem-tablet.mp4',
    videoPoster: '/videos/jl-jardinagem-desktop-poster.jpg',
    features: [
      'Apresentação dos serviços de jardinagem, paisagismo e manutenção de jardins',
      'Atendimento em Jundiaí e região',
      'Contato direto no WhatsApp para pedir orçamento',
      'Link para o Instagram com fotos dos trabalhos realizados',
    ],
    resultsNote: 'Site em produção: esta página será atualizada com o endereço do site e o vídeo de demonstração assim que o domínio for registrado e o site publicado.',
    highlightNote: 'Site em produção — o endereço oficial e a demonstração em vídeo entram aqui assim que o site for publicado.',
  },
];

export const GARAGEM_MAILASQUE_PROJECT: PortfolioProjectData = PORTFOLIO_PROJECTS[2];

export const ALL_CASES: PortfolioProjectData[] = PORTFOLIO_PROJECTS;

export function getProjectById(id: string): PortfolioProjectData | undefined {
  return ALL_CASES.find((p) => p.id === id);
}

// ---------------------------------------------------------------------------
// PRÉ-CARREGAMENTO (PRELOAD) ESTRATÉGICO DE IMAGENS WEBP
// ---------------------------------------------------------------------------

// Cache em memória de URLs já requisitadas para evitar requisições duplicadas
const preloadedWebpCache = new Set<string>();

/**
 * Verifica se o dispositivo do usuário está com economia de dados (Save-Data)
 * ativada ou em conexão muito lenta (2G / slow-2g), evitando consumo indevido.
 */
function isNetworkRestricted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    if (nav.connection?.saveData) return true;
    const type = nav.connection?.effectiveType;
    if (type === 'slow-2g' || type === '2g') return true;
  } catch {
    // Ambiente sem suporte a Network Information API
  }
  return false;
}

/**
 * Retorna as URLs das capturas em formato WebP pertencentes a um projeto específico.
 */
export function getProjectWebpImages(projectOrId: PortfolioProjectData | string): string[] {
  const project = typeof projectOrId === 'string' ? getProjectById(projectOrId) : projectOrId;
  if (!project) return [];

  const candidates = [project.desktopImage, project.mobileImage];
  return candidates.filter(
    (src): src is string => typeof src === 'string' && src.toLowerCase().endsWith('.webp')
  );
}

/**
 * Retorna uma lista sem repetições de todas as imagens em formato WebP de todos os projetos do portfólio.
 */
export function getAllPortfolioWebpImages(): string[] {
  const urls = new Set<string>();
  for (const project of ALL_CASES) {
    for (const url of getProjectWebpImages(project)) {
      urls.add(url);
    }
  }
  return Array.from(urls);
}

/**
 * Pré-carrega uma imagem individual em memória com controle de prioridade e decodificação assíncrona.
 * O uso de img.decode() assegura que a decodificação ocorra fora da thread principal de renderização.
 */
export function preloadWebpImage(src: string, priority: 'high' | 'low' = 'low'): Promise<void> {
  if (typeof window === 'undefined' || !src || preloadedWebpCache.has(src) || isNetworkRestricted()) {
    return Promise.resolve();
  }

  // Marca no cache antes do término para evitar requisições concorrentes
  preloadedWebpCache.add(src);

  return new Promise<void>((resolve) => {
    const img = new Image();

    // Dica de prioridade para o navegador (fetchpriority)
    if ('fetchPriority' in img) {
      try {
        (img as HTMLImageElement & { fetchPriority: string }).fetchPriority = priority;
      } catch {
        // Fallback gracioso
      }
    }

    img.src = src;

    if ('decode' in img && typeof img.decode === 'function') {
      img
        .decode()
        .then(() => resolve())
        .catch(() => resolve());
    } else {
      img.onload = () => resolve();
      img.onerror = () => resolve();
    }
  });
}

/**
 * Pré-carregamento imediato/por intenção (hover, foco ou clique prévio) das imagens WebP de um projeto.
 * Reduz expressivamente a latência visual no instante exato em que o usuário abre o case ou a captura em tela cheia.
 */
export function preloadProjectWebpImages(
  projectOrId: PortfolioProjectData | string,
  priority: 'high' | 'low' = 'high'
): Promise<void[]> {
  if (isNetworkRestricted()) return Promise.resolve([]);
  const urls = getProjectWebpImages(projectOrId);
  return Promise.all(urls.map((url) => preloadWebpImage(url, priority)));
}

/**
 * Pré-carregamento em segundo plano (idle) de todas as imagens WebP de todos os projetos.
 * Executado preferencialmente via requestIdleCallback com intervalo distribuído para não
 * competir com o First Contentful Paint (FCP) ou Largest Contentful Paint (LCP) da página.
 */
export function preloadAllPortfolioWebpImages(options: { idle?: boolean; force?: boolean } = {}): void {
  if (typeof window === 'undefined') return;

  const { idle = true, force = false } = options;

  if (!force && isNetworkRestricted()) {
    return;
  }

  const runPreload = () => {
    const urls = getAllPortfolioWebpImages();
    // Carrega em fila escalonada para distribuir requisições e não congestionar a rede
    urls.forEach((url, index) => {
      window.setTimeout(() => {
        preloadWebpImage(url, 'low');
      }, index * 120);
    });
  };

  if (idle && typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(runPreload, { timeout: 3500 });
  } else if (idle) {
    window.setTimeout(runPreload, 1500);
  } else {
    runPreload();
  }
}
