import type { Metadata } from 'next';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { ALL_TOOLS, TOOL_CATEGORIES, getToolPath } from '@/config/tools';
import { ToolCard } from '@/components/tools/ToolCard';
import { buildPageMetadata } from '@/lib/tool-metadata';
import { localizedUrl } from '@/lib/site';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: '/tools', namespace: 'toolsIndex' });
}

export default async function ToolsIndexPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'toolsIndex' });
  const tTools = await getTranslations({ locale, namespace: 'tools' });
  const tPage = await getTranslations({ locale, namespace: 'toolPage' });

  const groups = TOOL_CATEGORIES.map((category) => ({
    category,
    tools: ALL_TOOLS.filter((tool) => tool.category === category),
  })).filter((group) => group.tools.length > 0);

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
    <div className="flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <section className="bg-gradient-to-b from-primary-50 to-white pt-12 pb-12 sm:pt-16">
        <div className="container text-center max-w-3xl mx-auto min-w-0">
          <h1 className="text-3xl min-[360px]:text-4xl sm:text-5xl font-extrabold text-neutral-900 tracking-tight mb-4 break-words hyphens-auto">
            {t('title')}
          </h1>
          <p className="text-lg sm:text-xl text-neutral-600 break-words">{t('subtitle')}</p>
        </div>
      </section>

      {groups.map((group) => (
        <section key={group.category} className="pb-12 sm:pb-16">
          <div className="container">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 break-words hyphens-auto">
              {t(`categories.${group.category}`)}
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {group.tools.map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  name={tTools(`${tool.id}.name`)}
                  summary={tTools(`${tool.id}.summary`)}
                  actionLabel={tPage('openTool')}
                />
              ))}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
