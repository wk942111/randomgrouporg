import { TOOLS } from '@/config/tools';
import { locales } from '@/i18n/locales';

/**
 * OurNewYear.com 2027 全站导流总开关。
 * 无自动定时下线：需要下线时将此常量改为 false 并重新构建即可。
 */
export const NEW_YEAR_PROMO_ENABLED = true;

export const OUR_NEW_YEAR_ORIGIN = 'https://ournewyear.com';
export const BANNER_DISMISS_STORAGE_KEY = 'rg_nye2027_banner_dismissed_at';
export const BANNER_DISMISS_TTL_MS = 24 * 60 * 60 * 1000;

export type PromoLocale = 'en' | 'es' | 'pt' | 'fr' | 'de';
export type PromoMedium = 'top_banner' | 'context_card' | 'tools_card';
export type PromoContextGroup = 'bingo' | 'fortune' | 'party' | 'general';
export type ViralVideoCardId = 'burning-2026' | 'peak-2027' | 'future-self';

export type PromoVideoBaseContent =
  | 'bingo_video'
  | 'fortune_video'
  | 'party_video'
  | 'general_video'
  | 'tools_video';

export type PromoVideoCardUtmSuffix = 'burning' | 'peak' | 'handshake';

export type PromoUtmContent =
  | 'banner_free'
  | 'banner_video'
  | 'bingo_free'
  | 'fortune_grapes'
  | 'party_fireworks'
  | 'general_free'
  | 'tools_free'
  | PromoVideoBaseContent
  | `${PromoVideoBaseContent}_${PromoVideoCardUtmSuffix}`;

const SUPPORTED_PROMO_LOCALES = new Set<PromoLocale>(['en', 'es', 'pt', 'fr', 'de']);
const HIDDEN_PROMO_LOCALES = new Set<string>(['zh', 'zh-Hant']);
const ALL_SITE_LOCALES = new Set<string>(Object.keys(locales));

export const CHILD_DIRECTED_SLUGS: ReadonlySet<string> = new Set(
  TOOLS.filter((tool) => tool.childDirected).map((tool) => tool.slug)
);

export const ALL_TOOL_SLUGS: ReadonlySet<string> = new Set(
  TOOLS.map((tool) => tool.slug).filter(Boolean)
);

const BINGO_TOOL_IDS = new Set<string>(['bingoCardGenerator', 'bingoNumberGenerator']);

const FORTUNE_TOOL_IDS = new Set<string>([
  'fortuneCookieGenerator',
  'tarotCard',
  'yesNoTarot',
  'zodiacWheel',
  'magic8Ball',
]);

const PARTY_TOOL_IDS = new Set<string>([
  'truthOrDare',
  'truthOrDareWheel',
  'truthOrDareCouples',
  'neverHaveIEver',
  'mostLikelyTo',
  'wouldYouRather',
  'wouldYouRatherFunny',
  'wouldYouRatherHard',
  'wouldYouRatherCouples',
  'wouldYouRatherWork',
  'icebreakerQuestions',
  'charadesGenerator',
  'spinWheel',
  'secretSanta',
  'giftExchange',
  'thisOrThat',
  'twoTruthsAndALie',
  'paranoiaQuestions',
  'pictionaryWords',
  'mafiaRoleGenerator',
  'twisterSpinner',
  'scattergoriesListGenerator',
]);

export function isPromoHiddenLocale(locale: string): boolean {
  return HIDDEN_PROMO_LOCALES.has(locale);
}

export function resolvePromoLocale(locale: string): PromoLocale {
  return SUPPORTED_PROMO_LOCALES.has(locale as PromoLocale) ? (locale as PromoLocale) : 'en';
}

export function isEsOrPtLocale(locale: string): boolean {
  return locale === 'es' || locale === 'pt';
}

/** 剥离可选语言前缀，返回站内首段路径 */
export function extractFirstRouteSegment(pathname: string | null | undefined): string {
  if (!pathname) return '';
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 0) return '';
  if (ALL_SITE_LOCALES.has(parts[0])) {
    return parts[1] ?? '';
  }
  return parts[0];
}

export function isChildDirectedPathname(pathname: string | null | undefined): boolean {
  const firstSegment = extractFirstRouteSegment(pathname);
  return firstSegment.length > 0 && CHILD_DIRECTED_SLUGS.has(firstSegment);
}

/** 仅在 about、legal 等非首页 / 非 ToolPage / 非 /tools 页面显示页脚画廊，避免同页重复出现两张大卡片 */
export function shouldShowFooterGallery(pathname: string | null | undefined): boolean {
  const firstSegment = extractFirstRouteSegment(pathname);
  if (!firstSegment) return false;
  if (firstSegment === 'tools') return false;
  if (CHILD_DIRECTED_SLUGS.has(firstSegment)) return false;
  if (ALL_TOOL_SLUGS.has(firstSegment)) return false;
  return true;
}

export function buildOurNewYearUrl(params: {
  locale: string;
  path: string;
  medium: PromoMedium;
  content: PromoUtmContent;
}): string {
  const promoLocale = resolvePromoLocale(params.locale);
  const normalizedPath = params.path.startsWith('/') ? params.path : `/${params.path}`;
  const localizedPath =
    promoLocale === 'en'
      ? normalizedPath
      : normalizedPath === '/'
        ? `/${promoLocale}`
        : `/${promoLocale}${normalizedPath}`;

  const query = new URLSearchParams({
    utm_source: 'randomgroup',
    utm_medium: params.medium,
    utm_campaign: 'nye2027_launch',
    utm_content: params.content,
  });

  return `${OUR_NEW_YEAR_ORIGIN}${localizedPath}?${query.toString()}`;
}

export function getContextGroupForTool(toolId: string): PromoContextGroup {
  if (BINGO_TOOL_IDS.has(toolId)) return 'bingo';
  if (FORTUNE_TOOL_IDS.has(toolId)) return 'fortune';
  if (PARTY_TOOL_IDS.has(toolId)) return 'party';
  return 'general';
}

/* -------------------------------------------------------------------------- */
/* 1. 全站顶部细横幅（AI 爆款短视频为主按钮 + 免费跨年工具为次按钮）               */
/* -------------------------------------------------------------------------- */

export interface BannerCopy {
  ariaLabel: string;
  badge: string;
  text: string;
  videoCta: string;
  freeCta: string;
  closeLabel: string;
}

export const TOP_BANNER_COPY: Record<PromoLocale, BannerCopy> = {
  en: {
    ariaLabel: 'OurNewYear 2027 AI Video & Free Tools promotion',
    badge: '2027 AI VIDEO',
    text: 'Turn your photo into a viral 2027 TikTok NYE video — or play free NYE tools',
    videoCta: 'Browse 9 AI Videos',
    freeCta: 'Free 2027 Tools',
    closeLabel: 'Dismiss New Year banner for 24 hours',
  },
  es: {
    ariaLabel: 'Promoción de Video IA y Juegos 2027 en OurNewYear',
    badge: 'VIDEO IA 2027',
    text: 'Convierte tu foto en un video viral de Año Nuevo 2027 o juega gratis a las 12 uvas',
    videoCta: 'Ver 9 Videos IA',
    freeCta: '12 Uvas Gratis',
    closeLabel: 'Ocultar aviso durante 24 horas',
  },
  pt: {
    ariaLabel: 'Promoção de Vídeo IA e Jogos 2027 no OurNewYear',
    badge: 'VÍDEO IA 2027',
    text: 'Transforme sua foto em vídeo viral de 2027 ou jogue grátis as 12 uvas',
    videoCta: 'Ver 9 Vídeos IA',
    freeCta: '12 Uvas Grátis',
    closeLabel: 'Ocultar aviso por 24 horas',
  },
  fr: {
    ariaLabel: 'Promotion Vidéo IA et Outils Gratuits 2027 OurNewYear',
    badge: 'VIDÉO IA 2027',
    text: 'Créez votre vidéo virale du Nouvel An 2027 ou profitez des animations gratuites',
    videoCta: '9 Modèles Vidéo IA',
    freeCta: 'Outils 2027 Gratuits',
    closeLabel: 'Masquer la bannière pendant 24 heures',
  },
  de: {
    ariaLabel: 'Silvester 2027 KI-Video & Gratis-Tools auf OurNewYear',
    badge: 'KI-VIDEO 2027',
    text: 'Verwandle dein Foto in ein virales 2027 Silvester-Video oder starte Gratis-Tools',
    videoCta: '9 KI-Videos ansehen',
    freeCta: 'Gratis 2027-Tools',
    closeLabel: 'Banner für 24 Stunden ausblenden',
  },
};

export function getTopBannerLinks(locale: string) {
  const promoLocale = resolvePromoLocale(locale);
  const esOrPt = isEsOrPtLocale(promoLocale);
  return {
    copy: TOP_BANNER_COPY[promoLocale],
    videoHref: buildOurNewYearUrl({
      locale,
      path: '/happy-new-year-video',
      medium: 'top_banner',
      content: 'banner_video',
    }),
    freeHref: buildOurNewYearUrl({
      locale,
      path: esOrPt ? '/12-grapes-under-the-table' : '/',
      medium: 'top_banner',
      content: 'banner_free',
    }),
  };
}

/* -------------------------------------------------------------------------- */
/* 2. 4 列竖版画报卡片（前 3 张：TikTok 最火 AI 视频动图；第 4 张：对口免费玩法）  */
/* -------------------------------------------------------------------------- */

export interface ShowcaseVideoCard {
  id: ViralVideoCardId;
  mp4: string;
  poster: string;
  title: string;
  description: string;
  cta: string;
  href: string;
}

const VIRAL_VIDEO_TARGETS: Record<
  ViralVideoCardId,
  { path: string; utmSuffix: PromoVideoCardUtmSuffix }
> = {
  'burning-2026': {
    path: '/step-into-2027',
    utmSuffix: 'burning',
  },
  'peak-2027': {
    path: '/hello-2027-ai',
    utmSuffix: 'peak',
  },
  'future-self': {
    path: '/2026-vs-2027-handshake',
    utmSuffix: 'handshake',
  },
};

export interface ShowcaseFreeCard {
  id: 'bingo' | 'grapes' | 'fireworks';
  image: string;
  title: string;
  description: string;
  cta: string;
  href: string;
}

export interface ShowcaseHeaderCopy {
  studioBadge: string;
  heading: string;
  subheading: string;
  videoCta: string;
  freeCta: string;
  videoCardBadge: string;
  freeCardBadge: string;
  useTemplateCta: string;
  playFreeCta: string;
}

const SHOWCASE_HEADER_COPY: Record<PromoLocale, ShowcaseHeaderCopy> = {
  en: {
    studioBadge: '2027 NEW YEAR STUDIO · OURNEWYEAR.COM',
    heading: 'Create Your 2027 AI Video or Try Free NYE Tools',
    subheading:
      'Pick from 9 trending TikTok photo-to-video templates or celebrate free with 12 grapes, fireworks & 2027 Bingo.',
    videoCta: 'Browse 9 AI Templates',
    freeCta: 'Free 2027 Stage',
    videoCardBadge: 'AI VIDEO',
    freeCardBadge: 'FREE',
    useTemplateCta: 'Use template',
    playFreeCta: 'Play free',
  },
  es: {
    studioBadge: 'ESTUDIO AÑO NUEVO 2027 · OURNEWYEAR.COM',
    heading: 'Crea tu Video IA 2027 o Disfruta Herramientas Gratis',
    subheading:
      'Elige entre 9 plantillas de foto a video virales o celebra gratis con las 12 uvas, fuegos artificiales y Bingo 2027.',
    videoCta: 'Ver las 9 Plantillas IA',
    freeCta: 'Escenario 2027 Gratis',
    videoCardBadge: 'VIDEO IA',
    freeCardBadge: 'GRATIS',
    useTemplateCta: 'Usar plantilla',
    playFreeCta: 'Jugar gratis',
  },
  pt: {
    studioBadge: 'ESTÚDIO ANO NOVO 2027 · OURNEWYEAR.COM',
    heading: 'Crie seu Vídeo IA 2027 ou Curta Jogos Grátis',
    subheading:
      'Escolha entre 9 modelos virais de foto para vídeo ou celebre grátis com as 12 uvas, fogos e Bingo 2027.',
    videoCta: 'Ver os 9 Modelos IA',
    freeCta: 'Palco 2027 Grátis',
    videoCardBadge: 'VÍDEO IA',
    freeCardBadge: 'GRÁTIS',
    useTemplateCta: 'Usar modelo',
    playFreeCta: 'Jogar grátis',
  },
  fr: {
    studioBadge: 'STUDIO NOUVEL AN 2027 · OURNEWYEAR.COM',
    heading: 'Créez votre Vidéo IA 2027 ou Testez nos Outils Gratuits',
    subheading:
      'Choisissez parmi 9 modèles photo-en-vidéo viraux ou fêtez gratuitement avec les 12 raisins, feux d’artifice et Bingo 2027.',
    videoCta: 'Voir les 9 Modèles IA',
    freeCta: 'Scène 2027 Gratuite',
    videoCardBadge: 'VIDÉO IA',
    freeCardBadge: 'GRATUIT',
    useTemplateCta: 'Utiliser le modèle',
    playFreeCta: 'Jouer gratuit',
  },
  de: {
    studioBadge: 'SILVESTER-STUDIO 2027 · OURNEWYEAR.COM',
    heading: 'Erstelle dein 2027 KI-Video oder nutze Gratis-Tools',
    subheading:
      'Wähle aus 9 viralen Foto-zu-Video-Vorlagen oder feiere kostenlos mit 12 Trauben, Feuerwerk & 2027 Bingo.',
    videoCta: 'Alle 9 KI-Vorlagen',
    freeCta: 'Gratis 2027-Bühne',
    videoCardBadge: 'KI-VIDEO',
    freeCardBadge: 'GRATIS',
    useTemplateCta: 'Vorlage nutzen',
    playFreeCta: 'Gratis starten',
  },
};

const VIRAL_VIDEOS_COPY: Record<
  PromoLocale,
  readonly {
    id: 'burning-2026' | 'peak-2027' | 'future-self';
    mp4: string;
    poster: string;
    title: string;
    description: string;
  }[]
> = {
  en: [
    {
      id: 'burning-2026',
      mp4: '/promo/ny2027/video-burning-2026.mp4',
      poster: '/promo/ny2027/video-burning-2026.webp',
      title: 'Burning 2026 → 2027',
      description: 'Leave 2026 in flames and walk boldly into 2027 from one photo.',
    },
    {
      id: 'peak-2027',
      mp4: '/promo/ny2027/video-peak-2027.mp4',
      poster: '/promo/ny2027/video-peak-2027.webp',
      title: 'Peak 2027 Summit',
      description: 'Stand on the snowy 2027 mountain peak above the clouds.',
    },
    {
      id: 'future-self',
      mp4: '/promo/ny2027/video-future-self.mp4',
      poster: '/promo/ny2027/video-future-self.webp',
      title: 'Future Self 2027',
      description: 'Shake hands with your 2027 self in a cinematic New Year reel.',
    },
  ],
  es: [
    {
      id: 'burning-2026',
      mp4: '/promo/ny2027/video-burning-2026.mp4',
      poster: '/promo/ny2027/video-burning-2026.webp',
      title: 'Quemando 2026 → 2027',
      description: 'Despide 2026 entre llamas y entra con fuerza en 2027.',
    },
    {
      id: 'peak-2027',
      mp4: '/promo/ny2027/video-peak-2027.mp4',
      poster: '/promo/ny2027/video-peak-2027.webp',
      title: 'Cumbre 2027',
      description: 'Sube a la cima nevada de 2027 con solo una foto.',
    },
    {
      id: 'future-self',
      mp4: '/promo/ny2027/video-future-self.mp4',
      poster: '/promo/ny2027/video-future-self.webp',
      title: 'Tu Yo del Futuro 2027',
      description: 'Choca la mano con tu versión de 2027 en video cinematográfico.',
    },
  ],
  pt: [
    {
      id: 'burning-2026',
      mp4: '/promo/ny2027/video-burning-2026.mp4',
      poster: '/promo/ny2027/video-burning-2026.webp',
      title: 'Queimando 2026 → 2027',
      description: 'Deixe 2026 nas chamas e entre com tudo em 2027.',
    },
    {
      id: 'peak-2027',
      mp4: '/promo/ny2027/video-peak-2027.mp4',
      poster: '/promo/ny2027/video-peak-2027.webp',
      title: 'Topo de 2027',
      description: 'Chegue ao cume nevado de 2027 com apenas uma foto.',
    },
    {
      id: 'future-self',
      mp4: '/promo/ny2027/video-future-self.mp4',
      poster: '/promo/ny2027/video-future-self.webp',
      title: 'Seu Eu de 2027',
      description: 'Aperte a mão da sua versão de 2027 em vídeo cinematográfico.',
    },
  ],
  fr: [
    {
      id: 'burning-2026',
      mp4: '/promo/ny2027/video-burning-2026.mp4',
      poster: '/promo/ny2027/video-burning-2026.webp',
      title: 'Adieu 2026 → 2027',
      description: 'Laissez 2026 dans les flammes et entrez fort en 2027.',
    },
    {
      id: 'peak-2027',
      mp4: '/promo/ny2027/video-peak-2027.mp4',
      poster: '/promo/ny2027/video-peak-2027.webp',
      title: 'Sommet 2027',
      description: 'Grimpez au sommet enneigé de 2027 à partir d’une photo.',
    },
    {
      id: 'future-self',
      mp4: '/promo/ny2027/video-future-self.mp4',
      poster: '/promo/ny2027/video-future-self.webp',
      title: 'Votre Moi de 2027',
      description: 'Serrez la main de votre futur vous en vidéo cinématographique.',
    },
  ],
  de: [
    {
      id: 'burning-2026',
      mp4: '/promo/ny2027/video-burning-2026.mp4',
      poster: '/promo/ny2027/video-burning-2026.webp',
      title: 'Tschüss 2026 → 2027',
      description: 'Lass 2026 in Flammen hinter dir und starte stark in 2027.',
    },
    {
      id: 'peak-2027',
      mp4: '/promo/ny2027/video-peak-2027.mp4',
      poster: '/promo/ny2027/video-peak-2027.webp',
      title: 'Gipfel 2027',
      description: 'Stehe mit nur einem Foto auf dem verschneiten 2027-Gipfel.',
    },
    {
      id: 'future-self',
      mp4: '/promo/ny2027/video-future-self.mp4',
      poster: '/promo/ny2027/video-future-self.webp',
      title: 'Dein 2027-Ich',
      description: 'Gib deinem Zukunfts-Ich 2027 im Filmclip die Hand.',
    },
  ],
};

const FREE_CARD_COPY: Record<
  'bingo' | 'grapes' | 'fireworks',
  Record<PromoLocale, { title: string; description: string }>
> = {
  bingo: {
    en: {
      title: '2027 Bingo Card',
      description: 'Build & share a free custom 2027 goals and party bingo card.',
    },
    es: {
      title: 'Cartón Bingo 2027',
      description: 'Crea y comparte gratis tu bingo de propósitos y fiesta 2027.',
    },
    pt: {
      title: 'Cartela Bingo 2027',
      description: 'Monte e compartilhe grátis sua cartela de metas de 2027.',
    },
    fr: {
      title: 'Carte Bingo 2027',
      description: 'Créez gratuitement une carte de bingo 2027 à partager.',
    },
    de: {
      title: '2027 Bingo-Karte',
      description: 'Erstelle kostenlos deine eigene 2027-Bingokarte für Freunde.',
    },
  },
  grapes: {
    en: {
      title: '12 Grapes Under the Table',
      description: 'Make 12 timed New Year wishes for free with live midnight chimes.',
    },
    es: {
      title: '12 Uvas Bajo la Mesa',
      description: 'Pide tus 12 deseos de Año Nuevo gratis con cuenta regresiva.',
    },
    pt: {
      title: '12 Uvas Embaixo da Mesa',
      description: 'Faça seus 12 pedidos de Ano Novo grátis no ritmo da virada.',
    },
    fr: {
      title: '12 Raisins sous la Table',
      description: 'Faites vos 12 vœux 2027 gratuitement au rythme des coups de minuit.',
    },
    de: {
      title: '12 Trauben unterm Tisch',
      description: 'Wünsche dir kostenlos 12 Dinge für 2027 zum Mitternachts-Countdown.',
    },
  },
  fireworks: {
    en: {
      title: '2027 Fireworks Wish Wall',
      description: 'Launch free interactive New Year fireworks and wishes with friends.',
    },
    es: {
      title: 'Fuegos Artificiales 2027',
      description: 'Lanza fuegos artificiales interactivos y buenos deseos gratis.',
    },
    pt: {
      title: 'Mural de Fogos 2027',
      description: 'Dispare fogos interativos e mensagens de Ano Novo grátis.',
    },
    fr: {
      title: 'Feux d’Artifice 2027',
      description: 'Lancez gratuitement des feux d’artifice et vœux interactifs.',
    },
    de: {
      title: '2027 Feuerwerks-Wand',
      description: 'Starte kostenlos virtuelle Feuerwerksgrüße zum Jahreswechsel.',
    },
  },
};

export interface ResolvedShowcaseSpec {
  header: ShowcaseHeaderCopy;
  videoHref: string;
  freeStageHref: string;
  videoCards: ShowcaseVideoCard[];
  freeCard: ShowcaseFreeCard;
}

export function getShowcaseSpec(params: {
  locale: string;
  medium: 'context_card' | 'tools_card';
  toolId?: string;
}): ResolvedShowcaseSpec {
  const promoLocale = resolvePromoLocale(params.locale);
  const esOrPt = isEsOrPtLocale(promoLocale);
  const header = SHOWCASE_HEADER_COPY[promoLocale];

  const group: PromoContextGroup = params.toolId
    ? getContextGroupForTool(params.toolId)
    : 'general';

  let videoContent: PromoVideoBaseContent;
  let freeContent: PromoUtmContent;
  let freeCardKind: 'bingo' | 'grapes' | 'fireworks';
  let freePath: string;
  let stagePath: string;

  if (params.medium === 'tools_card') {
    videoContent = 'tools_video';
    freeContent = 'tools_free';
    freeCardKind = esOrPt ? 'grapes' : 'fireworks';
    freePath = esOrPt ? '/12-grapes-under-the-table' : '/new-year-fireworks';
    stagePath = esOrPt ? '/12-grapes-under-the-table' : '/';
  } else if (group === 'bingo') {
    videoContent = 'bingo_video';
    freeContent = 'bingo_free';
    freeCardKind = 'bingo';
    freePath = '/2027-bingo-card';
    stagePath = '/2027-bingo-card';
  } else if (group === 'fortune') {
    videoContent = 'fortune_video';
    freeContent = 'fortune_grapes';
    freeCardKind = 'grapes';
    freePath = '/12-grapes-under-the-table';
    stagePath = '/12-grapes-under-the-table';
  } else if (group === 'party') {
    videoContent = 'party_video';
    freeContent = 'party_fireworks';
    freeCardKind = esOrPt ? 'grapes' : 'fireworks';
    freePath = esOrPt ? '/12-grapes-under-the-table' : '/new-year-fireworks';
    stagePath = freePath;
  } else {
    videoContent = 'general_video';
    freeContent = 'general_free';
    freeCardKind = esOrPt ? 'grapes' : 'fireworks';
    freePath = esOrPt ? '/12-grapes-under-the-table' : '/new-year-fireworks';
    stagePath = esOrPt ? '/12-grapes-under-the-table' : '/';
  }

  const videoHref = buildOurNewYearUrl({
    locale: params.locale,
    path: '/happy-new-year-video',
    medium: params.medium,
    content: videoContent,
  });

  const freeStageHref = buildOurNewYearUrl({
    locale: params.locale,
    path: stagePath,
    medium: params.medium,
    content: freeContent,
  });

  const freeCardHref = buildOurNewYearUrl({
    locale: params.locale,
    path: freePath,
    medium: params.medium,
    content: freeContent,
  });

  const freeImages: Record<'bingo' | 'grapes' | 'fireworks', string> = {
    bingo: '/promo/ny2027/bingo.webp',
    grapes: '/promo/ny2027/grapes.webp',
    fireworks: '/promo/ny2027/fireworks.webp',
  };

  const freeMeta = FREE_CARD_COPY[freeCardKind][promoLocale];

  return {
    header,
    videoHref,
    freeStageHref,
    videoCards: VIRAL_VIDEOS_COPY[promoLocale].map((item) => {
      const target = VIRAL_VIDEO_TARGETS[item.id];
      return {
        ...item,
        cta: header.useTemplateCta,
        href: buildOurNewYearUrl({
          locale: params.locale,
          path: target.path,
          medium: params.medium,
          content: `${videoContent}_${target.utmSuffix}`,
        }),
      };
    }),
    freeCard: {
      id: freeCardKind,
      image: freeImages[freeCardKind],
      title: freeMeta.title,
      description: freeMeta.description,
      cta: header.playFreeCta,
      href: freeCardHref,
    },
  };
}
