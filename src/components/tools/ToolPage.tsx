import type { ReactNode } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { AdSlot } from '@/components/ads/AdSlot';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { getRelatedTools, getToolById, getToolPath } from '@/config/tools';
import { pickMessages } from '@/i18n/messages';
import { localizedUrl } from '@/lib/site';
import { ToolCard } from './ToolCard';
import { MoreToolsStrip } from './MoreToolsStrip';

interface Step {
  title: string;
  description: string;
}

interface FaqItem {
  question: string;
  answer: string;
}

/** 工具的子页面（如随机数预设页 /random-number-generator/1-100）覆盖的标题信息 */
export interface ToolPageVariant {
  /** 站内路径，用于结构化数据与面包屑 */
  path: string;
  /** 面包屑与结构化数据中的名称 */
  name: string;
  title: string;
  subtitle: string;
  description: string;
  /** 子页面自己的 FAQ，不传则使用主工具的 FAQ */
  faq?: FaqItem[];
  /** 子页面自己的使用步骤，不传则使用主工具的步骤 */
  howTo?: Step[];
}

interface ToolPageProps {
  toolId: string;
  locale: string;
  variant?: ToolPageVariant;
  /** 工具的交互组件（客户端组件），可使用 tools.<toolId>.ui 文案 */
  children: ReactNode;
}

/**
 * 所有工具页共用的页面模板：
 * 面包屑 → H1 与简介 → 工具区 → 使用步骤 → 使用场景 → FAQ → 相关工具，
 * 中间有 4 个固定广告位（在 config/ads.ts 中开启），
 * 并输出 WebApplication / BreadcrumbList / FAQPage 结构化数据。
 */
export async function ToolPage({ toolId, locale, variant, children }: ToolPageProps) {
  const tool = getToolById(toolId);
  if (!tool) throw new Error(`Unknown tool: ${toolId}`);

  const t = await getTranslations({ locale, namespace: `tools.${toolId}` });
  const tPage = await getTranslations({ locale, namespace: 'toolPage' });
  const tTools = await getTranslations({ locale, namespace: 'tools' });
  const messages = await getMessages({ locale });

  const howTo = variant?.howTo ?? (t.raw('howTo') as Step[]);
  const useCases = t.raw('useCases') as Step[];
  const faq = variant?.faq ?? (t.raw('faq') as FaqItem[]);
  const relatedTools = getRelatedTools(toolId);
  const toolUrl = localizedUrl(locale, getToolPath(tool));
  const pageUrl = variant ? localizedUrl(locale, variant.path) : toolUrl;
  const pageName = variant?.name ?? t('name');
  const pageTitle = variant?.title ?? t('title');
  const pageSubtitle = variant?.subtitle ?? t('subtitle');
  const pageDescription = variant?.description ?? t('meta.description');

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: pageName,
      description: pageDescription,
      url: pageUrl,
      inLanguage: locale,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { name: tPage('breadcrumbHome'), item: localizedUrl(locale, '/') },
        { name: tPage('breadcrumbTools'), item: localizedUrl(locale, '/tools') },
        ...(variant ? [{ name: t('name'), item: toolUrl }] : []),
        { name: pageName, item: pageUrl },
      ].map((entry, index) => ({ '@type': 'ListItem', position: index + 1, ...entry })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    },
  ];

  return (
    <div className="flex flex-col min-w-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Hero */}
      <section className="bg-gradient-to-b from-primary-50 to-white pt-8 pb-12 sm:pt-12 sm:pb-16">
        <div className="container">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-neutral-500">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <LocalizedLink href="/" className="hover:text-primary-600">
                  {tPage('breadcrumbHome')}
                </LocalizedLink>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <LocalizedLink href="/tools" className="hover:text-primary-600">
                  {tPage('breadcrumbTools')}
                </LocalizedLink>
              </li>
              <li aria-hidden="true">/</li>
              {variant && (
                <>
                  <li>
                    <LocalizedLink href={getToolPath(tool)} className="hover:text-primary-600">
                      {t('name')}
                    </LocalizedLink>
                  </li>
                  <li aria-hidden="true">/</li>
                </>
              )}
              <li className="min-w-0 text-neutral-700 break-words" aria-current="page">
                {pageName}
              </li>
            </ol>
          </nav>
          <div className="text-center max-w-3xl mx-auto min-w-0">
            <h1
              dir="auto"
              className="text-3xl min-[360px]:text-4xl sm:text-5xl font-extrabold text-neutral-900 tracking-tight mb-4 break-words hyphens-auto"
            >
              {pageTitle}
            </h1>
            <p dir="auto" className="text-lg sm:text-xl text-neutral-600 break-words">
              {pageSubtitle}
            </p>
          </div>
        </div>
      </section>

      <AdSlot
        position="top"
        locale={locale}
        childDirected={tool.childDirected}
        className="pt-4 pb-10"
      />

      {/* Tool */}
      <section className="pb-12 sm:pb-16">
        <div className="container">
          <NextIntlClientProvider
            locale={locale}
            messages={pickMessages(messages, [`tools.${toolId}.ui`])}
          >
            {children}
          </NextIntlClientProvider>
          <MoreToolsStrip excludeId={toolId} />
        </div>
      </section>

      <AdSlot
        position="belowTool"
        locale={locale}
        childDirected={tool.childDirected}
        className="pb-12 sm:pb-16"
      />

      {/* How to use */}
      <section className="section bg-white">
        <div className="container">
          <h2 className="section-title">{tPage('howToTitle')}</h2>
          <ol className="grid md:grid-cols-3 gap-8 mt-12">
            {howTo.map((step, index) => (
              <li key={step.title} className="feature-card">
                <span className="w-10 h-10 rounded-full bg-primary-600 text-white font-bold flex items-center justify-center mb-4">
                  {index + 1}
                </span>
                <h3 className="feature-title">{step.title}</h3>
                <p className="feature-description">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <AdSlot
        position="inContent"
        locale={locale}
        childDirected={tool.childDirected}
        className="py-10"
      />

      {/* Use cases */}
      <section className="section bg-neutral-50">
        <div className="container">
          <h2 className="section-title">{tPage('useCasesTitle')}</h2>
          <div className="grid md:grid-cols-2 gap-8 mt-12">
            {useCases.map((item) => (
              <div key={item.title} className="feature-card">
                <h3 className="feature-title">{item.title}</h3>
                <p className="feature-description">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section bg-white">
        <div className="container">
          <h2 className="section-title">{tPage('faqTitle')}</h2>
          <div className="max-w-3xl mx-auto divide-y divide-neutral-200 mt-8">
            {faq.map((item) => (
              <div key={item.question} className="faq-item">
                <h3 className="faq-question">{item.question}</h3>
                <p className="faq-answer">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AdSlot
        position="bottom"
        locale={locale}
        childDirected={tool.childDirected}
        className="py-10"
      />

      {/* Related tools */}
      {relatedTools.length > 0 && (
        <section className="section bg-neutral-50">
          <div className="container">
            <h2 className="section-title">{tPage('relatedTitle')}</h2>
            <p className="section-subtitle">{tPage('relatedSubtitle')}</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedTools.map((related) => (
                <ToolCard
                  key={related.id}
                  tool={related}
                  name={tTools(`${related.id}.name`)}
                  summary={tTools(`${related.id}.summary`)}
                  actionLabel={tPage('openTool')}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
