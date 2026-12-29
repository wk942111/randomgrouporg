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

export type PromoUtmContent =
  | 'banner_free'
  | 'banner_video'
  | 'bingo_free'
  | 'bingo_video'
  | 'fortune_grapes'
  | 'fortune_video'
  | 'party_fireworks'
  | 'party_video'
  | 'general_free'
  | 'general_video'
  | 'tools_free'
  | 'tools_video';

const SUPPORTED_PROMO_LOCALES = new Set<PromoLocale>(['en', 'es', 'pt', 'fr', 'de']);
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

export function resolvePromoLocale(locale: string): PromoLocale {
  return SUPPORTED_PROMO_LOCALES.has(locale as PromoLocale) ? (locale as PromoLocale) : 'en';
}

export function isEsOrPtLocale(locale: string): boolean {
  return locale === 'es' || locale === 'pt';
}

/** 剥离可选语言前缀，返回站内首段路径（如 "would-you-rather-questions-for-kids"、"tools" 或 ""） */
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

/** 仅在首页、about、legal 等非 ToolPage / 非 /tools 页面显示页脚画廊，避免同页重复出现两张大卡片 */
export function shouldShowFooterGallery(pathname: string | null | undefined): boolean {
  const firstSegment = extractFirstRouteSegment(pathname);
  if (!firstSegment) return true; // 首页
  if (firstSegment === 'tools') return false; // /tools 顶部已有画廊
  if (CHILD_DIRECTED_SLUGS.has(firstSegment)) return false; // 儿童页零外推
  if (ALL_TOOL_SLUGS.has(firstSegment)) return false; // 工具页正文已有情境卡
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

export interface BannerCopy {
  ariaLabel: string;
  badge: string;
  text: string;
  primaryCta: string;
  secondaryCta: string;
  closeLabel: string;
}

export const TOP_BANNER_COPY: Record<PromoLocale, BannerCopy> = {
  en: {
    ariaLabel: 'OurNewYear 2027 New Year promotion',
    badge: '2027 NYE',
    text: 'Free interactive NYE games & AI celebration videos',
    primaryCta: 'Free 2027 Tools',
    secondaryCta: 'AI NYE Video',
    closeLabel: 'Dismiss New Year banner for 24 hours',
  },
  es: {
    ariaLabel: 'Promoción de Año Nuevo 2027 en OurNewYear',
    badge: '2027',
    text: '12 uvas gratis y videos festivos con IA',
    primaryCta: '12 Uvas Gratis',
    secondaryCta: 'Video IA 2027',
    closeLabel: 'Ocultar aviso durante 24 horas',
  },
  pt: {
    ariaLabel: 'Promoção de Ano Novo 2027 no OurNewYear',
    badge: '2027',
    text: '12 uvas grátis e vídeos de virada com IA',
    primaryCta: '12 Uvas Grátis',
    secondaryCta: 'Vídeo IA 2027',
    closeLabel: 'Ocultar aviso por 24 horas',
  },
  fr: {
    ariaLabel: 'Promotion Nouvel An 2027 OurNewYear',
    badge: '2027',
    text: 'Jeux festifs gratuits et vidéos de vœux IA',
    primaryCta: 'Outils 2027 Gratuits',
    secondaryCta: 'Vidéo IA 2027',
    closeLabel: 'Masquer la bannière pendant 24 heures',
  },
  de: {
    ariaLabel: 'Silvester 2027 Aktion auf OurNewYear',
    badge: '2027',
    text: 'Gratis-Silvestertools & KI-Neujahrsvideos',
    primaryCta: 'Gratis 2027-Tools',
    secondaryCta: 'KI-Neujahrsvideo',
    closeLabel: 'Banner für 24 Stunden ausblenden',
  },
};

export interface VideoReelAsset {
  id: 'times-square' | 'burning-2026' | 'champagne';
  mp4: string;
  poster: string;
  label: Record<PromoLocale, string>;
}

export const AI_VIDEO_REELS: readonly VideoReelAsset[] = [
  {
    id: 'times-square',
    mp4: '/promo/ny2027/video-times-square.mp4',
    poster: '/promo/ny2027/video-times-square.webp',
    label: {
      en: 'Times Square 2027',
      es: 'Times Square 2027',
      pt: 'Times Square 2027',
      fr: 'Times Square 2027',
      de: 'Times Square 2027',
    },
  },
  {
    id: 'burning-2026',
    mp4: '/promo/ny2027/video-burning-2026.mp4',
    poster: '/promo/ny2027/video-burning-2026.webp',
    label: {
      en: 'Burning 2026 → 2027',
      es: 'Adiós 2026 → 2027',
      pt: 'Adeus 2026 → 2027',
      fr: 'Adieu 2026 → 2027',
      de: 'Tschüss 2026 → 2027',
    },
  },
  {
    id: 'champagne',
    mp4: '/promo/ny2027/video-champagne.mp4',
    poster: '/promo/ny2027/video-champagne.webp',
    label: {
      en: 'Champagne Toast',
      es: 'Brindis 2027',
      pt: 'Brinde 2027',
      fr: 'Toast Champagne',
      de: 'Champagner-Toast',
    },
  },
] as const;

export interface ContextCardCopy {
  freePill: string;
  title: string;
  description: string;
  sceneCaption: string;
  primaryCta: string;
  secondaryCta: string;
  videoBadge: string;
  videoTitle: string;
  videoSubtitle: string;
}

const CONTEXT_COPY: Record<PromoContextGroup, Record<PromoLocale, ContextCardCopy>> = {
  bingo: {
    en: {
      freePill: '100% Free Interactive Card',
      title: 'Make Your Free 2027 New Year Bingo Card',
      description:
        'Build a custom 2027 goals & party bingo card to share with friends on OurNewYear.com, or turn your photo into an AI New Year video.',
      sceneCaption: '2027 Bingo Card · Free Interactive',
      primaryCta: 'Create 2027 Bingo',
      secondaryCta: 'Make AI NYE Video',
      videoBadge: 'AI Video · 9 Templates',
      videoTitle: 'Times Square 2027 & 8 more',
      videoSubtitle: 'Turn any photo into a 2027 reel',
    },
    es: {
      freePill: 'Cartón Interactivo 100% Gratis',
      title: 'Crea tu cartón de Bingo 2027 gratis',
      description:
        'Diseña tu bingo interactivo de propósitos y fiesta para 2027 en OurNewYear.com, o crea un video de Año Nuevo con IA.',
      sceneCaption: 'Bingo 2027 · Gratis e Interactivo',
      primaryCta: 'Crear Bingo 2027',
      secondaryCta: 'Crear Video IA',
      videoBadge: 'Video IA · 9 Plantillas',
      videoTitle: 'Times Square 2027 y 8 más',
      videoSubtitle: 'Convierte tu foto en un reel 2027',
    },
    pt: {
      freePill: 'Cartela Interativa 100% Grátis',
      title: 'Crie sua Cartela de Bingo 2027 grátis',
      description:
        'Monte um bingo interativo de metas e festa para 2027 no OurNewYear.com ou transforme sua foto em um vídeo de Ano Novo com IA.',
      sceneCaption: 'Bingo 2027 · Grátis e Interativo',
      primaryCta: 'Criar Bingo 2027',
      secondaryCta: 'Fazer Vídeo IA',
      videoBadge: 'Vídeo IA · 9 Modelos',
      videoTitle: 'Times Square 2027 e mais 8',
      videoSubtitle: 'Transforme sua foto em vídeo 2027',
    },
    fr: {
      freePill: 'Carte Interactive 100% Gratuite',
      title: 'Créez votre carte Bingo 2027 gratuite',
      description:
        'Préparez une carte de bingo 2027 interactive à partager sur OurNewYear.com, ou générez une vidéo de Nouvel An par IA.',
      sceneCaption: 'Bingo 2027 · Gratuit & Interactif',
      primaryCta: 'Créer mon Bingo 2027',
      secondaryCta: 'Vidéo IA 2027',
      videoBadge: 'Vidéo IA · 9 Modèles',
      videoTitle: 'Times Square 2027 et 8 autres',
      videoSubtitle: 'Animez votre photo pour 2027',
    },
    de: {
      freePill: '100% Kostenlose Bingokarte',
      title: 'Kostenlose Silvester-Bingo-Karte 2027',
      description:
        'Erstelle deine interaktive 2027-Bingokarte für Freunde auf OurNewYear.com oder gestalte ein KI-Neujahrsvideo.',
      sceneCaption: '2027 Bingo-Karte · Gratis',
      primaryCta: '2027 Bingo erstellen',
      secondaryCta: 'KI-Neujahrsvideo',
      videoBadge: 'KI-Video · 9 Vorlagen',
      videoTitle: 'Times Square 2027 & 8 mehr',
      videoSubtitle: 'Aus deinem Foto wird ein 2027-Clip',
    },
  },
  fortune: {
    en: {
      freePill: 'Free New Year Ritual',
      title: 'Try the 12 Grapes Under the Table 2027 Ritual',
      description:
        'Make 12 timed New Year wishes for free on OurNewYear.com, or turn your favorite photo into a viral 2027 AI celebration video.',
      sceneCaption: '12 Grapes Under the Table · Free',
      primaryCta: 'Try 12 Grapes Free',
      secondaryCta: 'Make AI NYE Video',
      videoBadge: 'AI Video · 9 Templates',
      videoTitle: 'Burning 2026 → 2027 & 8 more',
      videoSubtitle: 'Create your 2027 AI video reel',
    },
    es: {
      freePill: 'Ritual de Fin de Año Gratis',
      title: 'Ritual interactivo de las 12 uvas bajo la mesa',
      description:
        'Pide tus 12 deseos de 2027 al ritmo de las campanadas gratis en OurNewYear.com, o crea un video festivo con IA.',
      sceneCaption: '12 Uvas Bajo la Mesa · Gratis',
      primaryCta: 'Probar las 12 Uvas',
      secondaryCta: 'Crear Video IA',
      videoBadge: 'Video IA · 9 Plantillas',
      videoTitle: 'Adiós 2026 → 2027 y 8 más',
      videoSubtitle: 'Crea tu video de Año Nuevo con IA',
    },
    pt: {
      freePill: 'Ritual de Virada Grátis',
      title: 'Ritual das 12 uvas embaixo da mesa 2027',
      description:
        'Faça seus 12 pedidos de Ano Novo grátis no ritmo da virada no OurNewYear.com ou crie um vídeo de 2027 com IA.',
      sceneCaption: '12 Uvas Embaixo da Mesa · Grátis',
      primaryCta: 'Fazer as 12 Uvas',
      secondaryCta: 'Fazer Vídeo IA',
      videoBadge: 'Vídeo IA · 9 Modelos',
      videoTitle: 'Adeus 2026 → 2027 e mais 8',
      videoSubtitle: 'Crie seu vídeo viral de 2027',
    },
    fr: {
      freePill: 'Rituel du Nouvel An Gratuit',
      title: 'Testez le rituel des 12 raisins sous la table',
      description:
        'Faites vos 12 vœux pour 2027 gratuitement sur OurNewYear.com, ou créez une vidéo de vœux avec l’IA.',
      sceneCaption: '12 Raisins sous la Table · Gratuit',
      primaryCta: 'Essayer les 12 Raisins',
      secondaryCta: 'Vidéo IA 2027',
      videoBadge: 'Vidéo IA · 9 Modèles',
      videoTitle: 'Adieu 2026 → 2027 et 8 autres',
      videoSubtitle: 'Créez votre vidéo IA 2027',
    },
    de: {
      freePill: 'Gratis-Silvesterritual',
      title: '12-Trauben-Ritual für deine 2027-Wünsche',
      description:
        'Probiere das kostenlose 12-Trauben-Wunschritual auf OurNewYear.com aus oder erstelle ein KI-Neujahrsvideo.',
      sceneCaption: '12 Trauben unterm Tisch · Gratis',
      primaryCta: '12 Trauben starten',
      secondaryCta: 'KI-Neujahrsvideo',
      videoBadge: 'KI-Video · 9 Vorlagen',
      videoTitle: 'Tschüss 2026 → 2027 & 8 mehr',
      videoSubtitle: 'Erstelle dein KI-Neujahrsvideo',
    },
  },
  party: {
    en: {
      freePill: 'Free Live Party Stage',
      title: 'Hosting a 2027 New Year’s Eve Party?',
      description:
        'Launch a free interactive fireworks wishes wall & live countdown on OurNewYear.com, or craft an AI New Year video.',
      sceneCaption: '2027 Fireworks Wish Wall · Free',
      primaryCta: 'Launch Free Fireworks',
      secondaryCta: 'Make AI NYE Video',
      videoBadge: 'AI Video · 9 Templates',
      videoTitle: 'Champagne Toast & 8 more',
      videoSubtitle: 'Turn party photos into a 2027 video',
    },
    es: {
      freePill: 'Fiesta de Nochevieja Gratis',
      title: '¿Organizas la fiesta de Nochevieja 2027?',
      description:
        'Vive gratis las 12 uvas bajo la mesa y los fuegos artificiales con tus invitados en OurNewYear.com, o crea un video con IA.',
      sceneCaption: '12 Uvas para tu Fiesta · Gratis',
      primaryCta: 'Jugar 12 Uvas Gratis',
      secondaryCta: 'Crear Video IA',
      videoBadge: 'Video IA · 9 Plantillas',
      videoTitle: 'Brindis 2027 y 8 más',
      videoSubtitle: 'Convierte fotos de fiesta en video IA',
    },
    pt: {
      freePill: 'Festa da Virada Grátis',
      title: 'Vai celebrar a virada de 2027 com amigos?',
      description:
        'Experimente grátis o ritual das 12 uvas e fogos interativos no OurNewYear.com ou crie um vídeo de Ano Novo com IA.',
      sceneCaption: '12 Uvas na Virada · Grátis',
      primaryCta: 'Jogar 12 Uvas Grátis',
      secondaryCta: 'Fazer Vídeo IA',
      videoBadge: 'Vídeo IA · 9 Modelos',
      videoTitle: 'Brinde 2027 e mais 8',
      videoSubtitle: 'Crie um vídeo da virada com IA',
    },
    fr: {
      freePill: 'Animation Soirée Gratuite',
      title: 'Une soirée du Nouvel An 2027 en préparation ?',
      description:
        'Lancez un mur de feux d’artifice et de vœux gratuit sur OurNewYear.com, ou créez une vidéo 2027 par IA.',
      sceneCaption: 'Mur de Feux d’Artifice 2027 · Gratuit',
      primaryCta: 'Feux d’artifice gratuits',
      secondaryCta: 'Vidéo IA 2027',
      videoBadge: 'Vidéo IA · 9 Modèles',
      videoTitle: 'Toast Champagne et 8 autres',
      videoSubtitle: 'Transformez vos photos en vidéo 2027',
    },
    de: {
      freePill: 'Gratis-Party-Highlight',
      title: 'Silvesterparty 2027 geplant?',
      description:
        'Starte kostenlos virtuelle Feuerwerksgrüße und Countdown auf OurNewYear.com oder erstelle ein KI-Neujahrsvideo.',
      sceneCaption: '2027 Feuerwerks-Grußwand · Gratis',
      primaryCta: 'Gratis-Feuerwerk starten',
      secondaryCta: 'KI-Neujahrsvideo',
      videoBadge: 'KI-Video · 9 Vorlagen',
      videoTitle: 'Champagner-Toast & 8 mehr',
      videoSubtitle: 'Partyfotos als 2027 KI-Video',
    },
  },
  general: {
    en: {
      freePill: '100% Free Interactive Stage',
      title: 'Celebrate 2027 with Free NYE Interactive Tools',
      description:
        'Explore the free fireworks wish wall, 2027 Bingo card, 12 grapes ritual & live countdown on OurNewYear.com — plus 9 AI video templates.',
      sceneCaption: 'Fireworks · Bingo · 12 Grapes · Countdown',
      primaryCta: 'Open Free 2027 Stage',
      secondaryCta: 'Make AI NYE Video',
      videoBadge: 'AI Video · 9 Templates',
      videoTitle: 'Times Square 2027 & 8 more',
      videoSubtitle: 'Turn your photo into a 2027 video',
    },
    es: {
      freePill: '100% Gratis · Especial 2027',
      title: 'Celebra 2027 con las 12 uvas y juegos gratis',
      description:
        'Disfruta gratis del ritual de las 12 uvas, muro de fuegos artificiales, Bingo 2027 y cuenta regresiva en OurNewYear.com — o crea un video con IA.',
      sceneCaption: '12 Uvas · Fuegos · Bingo · Cuenta Regresiva',
      primaryCta: 'Probar 12 Uvas Gratis',
      secondaryCta: 'Crear Video IA',
      videoBadge: 'Video IA · 9 Plantillas',
      videoTitle: 'Times Square 2027 y 8 más',
      videoSubtitle: 'Crea tu video viral de Año Nuevo',
    },
    pt: {
      freePill: '100% Grátis · Especial 2027',
      title: 'Celebre 2027 com as 12 uvas e jogos grátis',
      description:
        'Aproveite grátis o ritual das 12 uvas, mural de fogos, Bingo 2027 e contagem regressiva no OurNewYear.com — ou faça um vídeo com IA.',
      sceneCaption: '12 Uvas · Fogos · Bingo · Contagem',
      primaryCta: 'Fazer 12 Uvas Grátis',
      secondaryCta: 'Fazer Vídeo IA',
      videoBadge: 'Vídeo IA · 9 Modelos',
      videoTitle: 'Times Square 2027 e mais 8',
      videoSubtitle: 'Transforme sua foto em vídeo 2027',
    },
    fr: {
      freePill: '100% Gratuit · Spécial 2027',
      title: 'Fêtez 2027 avec nos animations gratuites',
      description:
        'Feux d’artifice interactifs, Bingo 2027, 12 raisins et compte à rebours gratuits sur OurNewYear.com — plus 9 modèles vidéo IA.',
      sceneCaption: 'Feux · Bingo · 12 Raisins · Compte à rebours',
      primaryCta: 'Ouvrir les outils 2027',
      secondaryCta: 'Vidéo IA 2027',
      videoBadge: 'Vidéo IA · 9 Modèles',
      videoTitle: 'Times Square 2027 et 8 autres',
      videoSubtitle: 'Créez votre vidéo 2027 par IA',
    },
    de: {
      freePill: '100% Gratis · Silvester 2027',
      title: 'Feiere 2027 mit kostenlosen Silvester-Tools',
      description:
        'Feuerwerks-Wand, 2027-Bingo, 12-Trauben-Ritual & Live-Countdown kostenlos auf OurNewYear.com — plus 9 KI-Videovorlagen.',
      sceneCaption: 'Feuerwerk · Bingo · 12 Trauben · Countdown',
      primaryCta: 'Gratis 2027-Bühne öffnen',
      secondaryCta: 'KI-Neujahrsvideo',
      videoBadge: 'KI-Video · 9 Vorlagen',
      videoTitle: 'Times Square 2027 & 8 mehr',
      videoSubtitle: 'Dein Foto als KI-Neujahrsvideo',
    },
  },
};

export interface ResolvedContextCard {
  group: PromoContextGroup;
  primaryHref: string;
  secondaryHref: string;
  sceneImage: string;
  video: VideoReelAsset;
  copy: ContextCardCopy;
}

export function getContextCardSpec(toolId: string, locale: string): ResolvedContextCard {
  const group = getContextGroupForTool(toolId);
  const promoLocale = resolvePromoLocale(locale);
  const esOrPt = isEsOrPtLocale(promoLocale);

  if (group === 'bingo') {
    return {
      group,
      primaryHref: buildOurNewYearUrl({
        locale,
        path: '/2027-bingo-card',
        medium: 'context_card',
        content: 'bingo_free',
      }),
      secondaryHref: buildOurNewYearUrl({
        locale,
        path: '/happy-new-year-video',
        medium: 'context_card',
        content: 'bingo_video',
      }),
      sceneImage: '/promo/ny2027/bingo.webp',
      video: AI_VIDEO_REELS[0],
      copy: CONTEXT_COPY.bingo[promoLocale],
    };
  }

  if (group === 'fortune') {
    return {
      group,
      primaryHref: buildOurNewYearUrl({
        locale,
        path: '/12-grapes-under-the-table',
        medium: 'context_card',
        content: 'fortune_grapes',
      }),
      secondaryHref: buildOurNewYearUrl({
        locale,
        path: '/happy-new-year-video',
        medium: 'context_card',
        content: 'fortune_video',
      }),
      sceneImage: '/promo/ny2027/grapes.webp',
      video: AI_VIDEO_REELS[1],
      copy: CONTEXT_COPY.fortune[promoLocale],
    };
  }

  if (group === 'party') {
    return {
      group,
      primaryHref: buildOurNewYearUrl({
        locale,
        path: esOrPt ? '/12-grapes-under-the-table' : '/new-year-fireworks',
        medium: 'context_card',
        content: 'party_fireworks',
      }),
      secondaryHref: buildOurNewYearUrl({
        locale,
        path: '/happy-new-year-video',
        medium: 'context_card',
        content: 'party_video',
      }),
      sceneImage: esOrPt ? '/promo/ny2027/grapes.webp' : '/promo/ny2027/fireworks.webp',
      video: AI_VIDEO_REELS[2],
      copy: CONTEXT_COPY.party[promoLocale],
    };
  }

  return {
    group: 'general',
    primaryHref: buildOurNewYearUrl({
      locale,
      path: esOrPt ? '/12-grapes-under-the-table' : '/',
      medium: 'context_card',
      content: 'general_free',
    }),
    secondaryHref: buildOurNewYearUrl({
      locale,
      path: '/happy-new-year-video',
      medium: 'context_card',
      content: 'general_video',
    }),
    sceneImage: esOrPt ? '/promo/ny2027/grapes.webp' : '/promo/ny2027/fireworks.webp',
    video: AI_VIDEO_REELS[0],
    copy: CONTEXT_COPY.general[promoLocale],
  };
}

export function getTopBannerLinks(locale: string) {
  const promoLocale = resolvePromoLocale(locale);
  const esOrPt = isEsOrPtLocale(promoLocale);
  return {
    copy: TOP_BANNER_COPY[promoLocale],
    primaryHref: buildOurNewYearUrl({
      locale,
      path: esOrPt ? '/12-grapes-under-the-table' : '/',
      medium: 'top_banner',
      content: 'banner_free',
    }),
    secondaryHref: buildOurNewYearUrl({
      locale,
      path: '/happy-new-year-video',
      medium: 'top_banner',
      content: 'banner_video',
    }),
  };
}

export interface GalleryCopy {
  badge: string;
  heading: string;
  exploreAllCta: string;
  freeSectionLabel: string;
  videoSectionTitle: string;
  videoSectionSubtitle: string;
  videoCta: string;
  tiles: {
    fireworks: string;
    grapes: string;
    bingo: string;
    countdown: string;
  };
}

export const GALLERY_COPY: Record<PromoLocale, GalleryCopy> = {
  en: {
    badge: '2027 New Year Special · OurNewYear.com',
    heading: 'Free 2027 Interactive NYE Stage & AI Video Studio',
    exploreAllCta: 'Explore Free 2027 Stage',
    freeSectionLabel: '4 Free Interactive Playgrounds',
    videoSectionTitle: 'AI New Year Video Studio (9 Templates)',
    videoSectionSubtitle: 'Live muted previews — turn photos into 2027 celebration reels',
    videoCta: 'Create My 2027 AI Video',
    tiles: {
      fireworks: 'Fireworks Wish Wall',
      grapes: '12 Grapes Under the Table',
      bingo: '2027 Bingo Card',
      countdown: '2027 Live Countdown',
    },
  },
  es: {
    badge: 'Especial Año Nuevo 2027 · OurNewYear.com',
    heading: 'Juegos gratis de Nochevieja 2027 y Estudio de Video IA',
    exploreAllCta: 'Abrir Juegos 2027 Gratis',
    freeSectionLabel: '4 Experiencias Interactivas Gratis',
    videoSectionTitle: 'Videos de Año Nuevo con IA (9 Plantillas)',
    videoSectionSubtitle: 'Convierte tus fotos en reels festivos de 2027',
    videoCta: 'Crear mi Video IA 2027',
    tiles: {
      fireworks: 'Muro de Fuegos Artificiales',
      grapes: '12 Uvas Bajo la Mesa',
      bingo: 'Cartón Bingo 2027',
      countdown: 'Cuenta Regresiva 2027',
    },
  },
  pt: {
    badge: 'Especial Ano Novo 2027 · OurNewYear.com',
    heading: 'Jogos grátis de Virada 2027 e Estúdio de Vídeo IA',
    exploreAllCta: 'Abrir Jogos 2027 Grátis',
    freeSectionLabel: '4 Experiências Interativas Grátis',
    videoSectionTitle: 'Vídeos de Ano Novo com IA (9 Modelos)',
    videoSectionSubtitle: 'Transforme suas fotos em vídeos virais de 2027',
    videoCta: 'Criar meu Vídeo IA 2027',
    tiles: {
      fireworks: 'Mural de Fogos 2027',
      grapes: '12 Uvas Embaixo da Mesa',
      bingo: 'Cartela Bingo 2027',
      countdown: 'Contagem Regressiva 2027',
    },
  },
  fr: {
    badge: 'Spécial Nouvel An 2027 · OurNewYear.com',
    heading: 'Animations 2027 gratuites & Studio Vidéo IA',
    exploreAllCta: 'Ouvrir les Outils 2027',
    freeSectionLabel: '4 Expériences Interactives Gratuites',
    videoSectionTitle: 'Studio Vidéo Nouvel An IA (9 Modèles)',
    videoSectionSubtitle: 'Transformez vos photos en vidéos festives 2027',
    videoCta: 'Créer ma Vidéo IA 2027',
    tiles: {
      fireworks: 'Mur de Feux d’Artifice',
      grapes: '12 Raisins sous la Table',
      bingo: 'Carte Bingo 2027',
      countdown: 'Compte à Rebours 2027',
    },
  },
  de: {
    badge: 'Silvester-Special 2027 · OurNewYear.com',
    heading: 'Gratis Silvester-Tools 2027 & KI-Videostudio',
    exploreAllCta: 'Gratis 2027-Bühne öffnen',
    freeSectionLabel: '4 Kostenlose Mitmach-Tools',
    videoSectionTitle: 'KI-Neujahrsvideo-Studio (9 Vorlagen)',
    videoSectionSubtitle: 'Aus deinen Fotos werden festliche 2027-Clips',
    videoCta: 'Mein 2027 KI-Video erstellen',
    tiles: {
      fireworks: 'Feuerwerks-Grußwand',
      grapes: '12 Trauben unterm Tisch',
      bingo: '2027 Bingo-Karte',
      countdown: '2027 Live-Countdown',
    },
  },
};

export function getGallerySpec(locale: string, medium: 'tools_card' | 'context_card') {
  const promoLocale = resolvePromoLocale(locale);
  const copy = GALLERY_COPY[promoLocale];
  const freeContent: PromoUtmContent = medium === 'tools_card' ? 'tools_free' : 'general_free';
  const videoContent: PromoUtmContent = medium === 'tools_card' ? 'tools_video' : 'general_video';
  const esOrPt = isEsOrPtLocale(promoLocale);

  const fireworksTile = {
    id: 'fireworks',
    title: copy.tiles.fireworks,
    image: '/promo/ny2027/fireworks.webp',
    href: buildOurNewYearUrl({
      locale,
      path: '/new-year-fireworks',
      medium,
      content: freeContent,
    }),
  };
  const grapesTile = {
    id: 'grapes',
    title: copy.tiles.grapes,
    image: '/promo/ny2027/grapes.webp',
    href: buildOurNewYearUrl({
      locale,
      path: '/12-grapes-under-the-table',
      medium,
      content: freeContent,
    }),
  };
  const bingoTile = {
    id: 'bingo',
    title: copy.tiles.bingo,
    image: '/promo/ny2027/bingo.webp',
    href: buildOurNewYearUrl({
      locale,
      path: '/2027-bingo-card',
      medium,
      content: freeContent,
    }),
  };
  const countdownTile = {
    id: 'countdown',
    title: copy.tiles.countdown,
    image: '/promo/ny2027/countdown.webp',
    href: buildOurNewYearUrl({
      locale,
      path: '/new-year-countdown',
      medium,
      content: freeContent,
    }),
  };

  return {
    promoLocale,
    copy,
    stageHref: buildOurNewYearUrl({
      locale,
      path: esOrPt ? '/12-grapes-under-the-table' : '/',
      medium,
      content: freeContent,
    }),
    videoHref: buildOurNewYearUrl({
      locale,
      path: '/happy-new-year-video',
      medium,
      content: videoContent,
    }),
    tiles: esOrPt
      ? [grapesTile, fireworksTile, bingoTile, countdownTile]
      : [fireworksTile, grapesTile, bingoTile, countdownTile],
    reels: AI_VIDEO_REELS.map((reel) => ({
      id: reel.id,
      mp4: reel.mp4,
      poster: reel.poster,
      label: reel.label[promoLocale],
    })),
  };
}
