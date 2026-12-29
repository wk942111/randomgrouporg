import type { Metadata } from 'next';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { NewYearGalleryCard } from '@/components/promo/NewYearGalleryCard';
import { ToolsDirectorySearch } from '@/components/tools/ToolsDirectorySearch';
import {
  ALL_TOOLS,
  D100_PATH,
  D20_PATH,
  EIGHT_DIGIT_PATH,
  FIVE_DICE_PATH,
  FIVE_DIGIT_PATH,
  FOUR_DICE_PATH,
  FOUR_DIGIT_PATH,
  SIX_DIGIT_PATH,
  THREE_DICE_PATH,
  THREE_DIGIT_PATH,
  TOOL_CATEGORIES,
  TWO_DICE_PATH,
  getToolPath,
} from '@/config/tools';
import { buildPageMetadata } from '@/lib/tool-metadata';
import { localizedUrl } from '@/lib/site';

type Props = { params: { locale: string } };

/** 保留的 11 组头部预设子页，收录进 HTML 站点地图确保零孤岛页 */
const RETAINED_PRESETS = [
  { href: THREE_DIGIT_PATH, key: 'numberGenerator.threeDigit.name' },
  { href: FOUR_DIGIT_PATH, key: 'numberGenerator.fourDigit.name' },
  { href: FIVE_DIGIT_PATH, key: 'numberGenerator.fiveDigit.name' },
  { href: SIX_DIGIT_PATH, key: 'numberGenerator.sixDigit.name' },
  { href: EIGHT_DIGIT_PATH, key: 'numberGenerator.eightDigit.name' },
  { href: D20_PATH, key: 'diceRoller.d20.name' },
  { href: D100_PATH, key: 'diceRoller.d100.name' },
  { href: TWO_DICE_PATH, key: 'diceRoller.twoDice.name' },
  { href: THREE_DICE_PATH, key: 'diceRoller.threeDice.name' },
  { href: FOUR_DICE_PATH, key: 'diceRoller.fourDice.name' },
  { href: FIVE_DICE_PATH, key: 'diceRoller.fiveDice.name' },
] as const;

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: '/tools', namespace: 'toolsIndex' });
}

export default async function ToolsIndexPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'toolsIndex' });
  const tTools = await getTranslations({ locale, namespace: 'tools' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });

  const groups = TOOL_CATEGORIES.map((category) => ({
    category,
    tools: ALL_TOOLS.filter((tool) => tool.category === category).map((tool) => ({
      id: tool.id,
      href: getToolPath(tool),
      name: tTools(`${tool.id}.name`),
    })),
  })).filter((group) => group.tools.length > 0);

  const presets = RETAINED_PRESETS.map((preset) => ({
    href: preset.href,
    name: tTools(preset.key),
  }));

  const sitePages = [
    { href: '/', label: tCommon('nav.home') },
    { href: '/about', label: tCommon('nav.about') },
    { href: '/legal/privacy', label: tCommon('nav.privacy') },
    { href: '/legal/terms', label: tCommon('nav.terms') },
    { href: '/legal', label: tCommon('nav.legal') },
  ];

  const totalSearchable = ALL_TOOLS.length + presets.length;

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: t('title'),
    itemListElement: ALL_TOOLS.map((tool, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: tTools(`${tool.id}.name`),
      url: localizedUrl(locale, getToolPath(tool)),
    })),
  };

  return (
    <div className="flex flex-col min-w-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Hero + 4-Category Anchor Bar + Instant Search */}
      <section className="bg-gradient-to-b from-primary-50 to-white pt-10 pb-8 sm:pt-12 sm:pb-10">
        <div className="container max-w-4xl mx-auto text-center min-w-0">
          <h1
            dir="auto"
            className="text-3xl min-[360px]:text-4xl sm:text-5xl font-extrabold text-neutral-900 tracking-tight mb-3 break-words hyphens-auto"
          >
            {t('title')}
          </h1>
          <p dir="auto" className="text-base sm:text-lg text-neutral-600 max-w-2xl mx-auto break-words">
            {t('subtitle')}
          </p>

          {/* 4-Category Anchor Quick Nav */}
          <nav
            aria-label={t('title')}
            className="mt-6 flex flex-wrap justify-center gap-2 min-w-0"
          >
            {groups.map((group) => (
              <a
                key={group.category}
                href={`#${group.category}`}
                className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-sm font-medium text-neutral-700 shadow-sm hover:border-primary-400 hover:text-primary-700 transition-colors"
              >
                <span dir="auto" className="break-words">
                  {t(`categories.${group.category}`)}
                </span>
                <span
                  dir="ltr"
                  className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-semibold text-neutral-600 tabular-nums"
                >
                  {group.tools.length}
                </span>
              </a>
            ))}
          </nav>

          <ToolsDirectorySearch
            totalCount={totalSearchable}
            searchLabel={t('searchLabel')}
            placeholder={t('searchPlaceholder', { count: totalSearchable })}
            clearLabel={t('clearSearch')}
            noResultsLabel={t('noResults')}
          />
        </div>
      </section>

      {/* 2027 New Year Visual Spotlight */}
      <NewYearGalleryCard
        locale={locale}
        medium="tools_card"
        className="container max-w-5xl mx-auto pt-6"
      />

      {/* Pure-Text HTML Sitemap Directory */}
      <div id="tools-directory" className="container max-w-5xl mx-auto py-8 space-y-10 min-w-0">
        {groups.map((group) => (
          <section
            key={group.category}
            id={group.category}
            data-tool-section
            className="scroll-mt-6 min-w-0"
          >
            <div className="flex flex-wrap items-baseline gap-2 border-b border-neutral-200 pb-2.5 mb-4">
              <h2
                dir="auto"
                className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
              >
                {t(`categories.${group.category}`)}
              </h2>
              <span
                dir="ltr"
                data-section-count
                className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700 tabular-nums"
              >
                {group.tools.length}
              </span>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1.5">
              {group.tools.map((tool) => (
                <li
                  key={tool.id}
                  data-tool-item
                  data-tool-name={tool.name.toLowerCase()}
                  className="min-w-0"
                >
                  <LocalizedLink
                    href={tool.href}
                    dir="auto"
                    className="block py-1 text-start text-sm sm:text-base text-neutral-700 hover:text-primary-600 hover:underline underline-offset-2 transition-colors break-words"
                  >
                    {tool.name}
                  </LocalizedLink>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {/* Retained 11 Popular Preset Subpages */}
        <section id="presets" data-tool-section className="scroll-mt-6 min-w-0">
          <div className="flex flex-wrap items-baseline gap-2 border-b border-neutral-200 pb-2.5 mb-4">
            <h2
              dir="auto"
              className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
            >
              {t('presetsHeading')}
            </h2>
            <span
              dir="ltr"
              data-section-count
              className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold text-neutral-700 tabular-nums"
            >
              {presets.length}
            </span>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1.5">
            {presets.map((preset) => (
              <li
                key={preset.href}
                data-tool-item
                data-tool-name={preset.name.toLowerCase()}
                className="min-w-0"
              >
                <LocalizedLink
                  href={preset.href}
                  dir="auto"
                  className="block py-1 text-start text-sm sm:text-base text-neutral-700 hover:text-primary-600 hover:underline underline-offset-2 transition-colors break-words"
                >
                  {preset.name}
                </LocalizedLink>
              </li>
            ))}
          </ul>
        </section>

        {/* Essential Site Pages */}
        <section id="site-pages" className="scroll-mt-6 min-w-0 border-t border-neutral-200 pt-6">
          <h2
            dir="auto"
            className="text-lg font-bold text-neutral-900 mb-3 break-words hyphens-auto"
          >
            {t('sitePagesHeading')}
          </h2>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {sitePages.map((page) => (
              <li key={page.href} className="min-w-0">
                <LocalizedLink
                  href={page.href}
                  dir="auto"
                  className="text-sm sm:text-base text-neutral-700 hover:text-primary-600 hover:underline underline-offset-2 transition-colors break-words"
                >
                  {page.label}
                </LocalizedLink>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
