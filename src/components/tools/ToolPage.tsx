import type { ReactNode } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { AdSlot } from '@/components/ads/AdSlot';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { NewYearContextCard } from '@/components/promo/NewYearContextCard';
import {
  TOOL_CATEGORIES,
  getCategoryRelatedTools,
  getToolById,
  getToolPath,
} from '@/config/tools';
import { pickMessages } from '@/i18n/messages';
import { localizedUrl } from '@/lib/site';

interface Step {
  title: string;
  description: string;
}

interface FaqItem {
  question: string;
  answer: string;
}

export interface QuickFact {
  label: string;
  value: string;
}

/** 语义化 H2 标题的可选覆盖（为空时回退到 toolPage.*Heading 默认参数化模板） */
export interface SectionTitles {
  quickFacts?: string;
  howTo?: string;
  useCases?: string;
  faq?: string;
}

/** 工具的子页面（如随机数位数预设页 /random-number-generator/4-digit）覆盖的标题信息 */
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
  /** 子页面专属的一句话结论先行定义（GEO 摘引段落） */
  directAnswer?: string;
  /** 子页面专属的核心规格/事实速览 */
  quickFacts?: QuickFact[];
  /** 子页面专属的功能列表（注入 WebApplication.featureList） */
  features?: string[];
  /** 子页面专属的语义化 H2 标题覆盖 */
  sectionTitles?: SectionTitles;
}

interface ToolPageProps {
  toolId: string;
  locale: string;
  variant?: ToolPageVariant;
  /** 独立的服务端深度参考模块槽位（渲染在 GEO 核心速览下方、使用步骤上方；向后兼容不传的页面） */
  reference?: ReactNode;
  /** 工具的交互组件（客户端组件），可使用 tools.<toolId>.ui 文案 */
  children: ReactNode;
}

/**
 * 所有工具页共用的页面模板：
 * 1. 面包屑 + H1 + 副标题（Hero）
 * 2. top 广告位
 * 3. 工具交互主卡片 + 更多免费工具入口
 * 4. belowTool 广告位
 * 5. GEO 核心定义与规格速览（directAnswer + quickFacts，可选）
 * 6. 专属服务端深度参考模块（reference 槽位，可选）
 * 7. 如何使用（3 步）
 * 8. inContent 广告位
 * 9. 典型场景（4 个）
 * 10. 常见问题 FAQ（5–6 条）
 * 11. bottom 广告位
 * 12. 相关工具集群互链
 * 并输出 WebApplication / BreadcrumbList / HowTo / FAQPage 结构化数据（HowTo.name 与可见 H2 1:1 一致）。
 */
export async function ToolPage({ toolId, locale, variant, reference, children }: ToolPageProps) {
  const tool = getToolById(toolId);
  if (!tool) throw new Error(`Unknown tool: ${toolId}`);

  const t = await getTranslations({ locale, namespace: `tools.${toolId}` });
  const tPage = await getTranslations({ locale, namespace: 'toolPage' });
  const tTools = await getTranslations({ locale, namespace: 'tools' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });
  const messages = await getMessages({ locale });

  const howTo = variant?.howTo ?? (t.raw('howTo') as Step[]);
  const useCases = t.raw('useCases') as Step[];
  const faq = variant?.faq ?? (t.raw('faq') as FaqItem[]);
  const toolRaw = (
    messages as { tools?: Record<string, Record<string, unknown>> }
  ).tools?.[toolId];
  const directAnswer = variant
    ? variant.directAnswer
    : typeof toolRaw?.directAnswer === 'string'
      ? toolRaw.directAnswer
      : undefined;
  const quickFacts = variant
    ? variant.quickFacts
    : Array.isArray(toolRaw?.quickFacts)
      ? (toolRaw.quickFacts as QuickFact[])
      : undefined;
  const features = variant
    ? variant.features
    : Array.isArray(toolRaw?.features)
      ? (toolRaw.features as string[])
      : undefined;
  const relatedTools = getCategoryRelatedTools(toolId, 12);
  const toolUrl = localizedUrl(locale, getToolPath(tool));
  const pageUrl = variant ? localizedUrl(locale, variant.path) : toolUrl;
  const pageName = variant?.name ?? t('name');
  const pageTitle = variant?.title ?? t('title');
  const pageSubtitle = variant?.subtitle ?? t('subtitle');
  const pageDescription = variant?.description ?? t('meta.description');

  const rawSectionTitles = variant
    ? variant.sectionTitles
    : toolRaw?.sectionTitles &&
        typeof toolRaw.sectionTitles === 'object' &&
        !Array.isArray(toolRaw.sectionTitles)
      ? (toolRaw.sectionTitles as SectionTitles)
      : undefined;

  const pickHeading = (
    custom: unknown,
    fallbackKey: 'quickFactsHeading' | 'howToHeading' | 'useCasesHeading' | 'faqHeading'
  ) => {
    if (typeof custom === 'string' && custom.trim().length > 0) {
      return custom.trim();
    }
    return tPage(fallbackKey, { tool: pageName });
  };

  const quickFactsHeading = pickHeading(rawSectionTitles?.quickFacts, 'quickFactsHeading');
  const howToHeading = pickHeading(rawSectionTitles?.howTo, 'howToHeading');
  const useCasesHeading = pickHeading(rawSectionTitles?.useCases, 'useCasesHeading');
  const faqHeading = pickHeading(rawSectionTitles?.faq, 'faqHeading');

  const hasGeoOverview = Boolean(directAnswer || (quickFacts && quickFacts.length > 0));
  const hasReference = Boolean(reference);

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: pageName,
      description: directAnswer ?? pageDescription,
      url: pageUrl,
      inLanguage: locale,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      isPartOf: {
        '@type': 'WebSite',
        name: 'Random Group',
        url: localizedUrl(locale, '/'),
      },
      ...(features && features.length > 0 ? { featureList: features } : {}),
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
      '@type': 'HowTo',
      name: howToHeading,
      description: pageDescription,
      inLanguage: locale,
      step: howTo.map((step, index) => ({
        '@type': 'HowToStep',
        position: index + 1,
        name: step.title,
        text: step.description,
      })),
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
        </div>
      </section>

      <AdSlot
        position="belowTool"
        locale={locale}
        childDirected={tool.childDirected}
        className="pb-12 sm:pb-16"
      />

      <NewYearContextCard
        toolId={toolId}
        locale={locale}
        childDirected={tool.childDirected}
      />

      {/* GEO 核心规格与结论速览（可选，供用户与 AI 搜索引擎直接摘引） */}
      {hasGeoOverview && (
        <section
          className={
            hasReference
              ? 'pt-12 sm:pt-16 lg:pt-20 pb-8 sm:pb-10 bg-neutral-50'
              : 'section bg-neutral-50'
          }
        >
          <div className="container">
            <div className="max-w-4xl mx-auto min-w-0">
              <h2 dir="auto" className="section-title">
                {quickFactsHeading}
              </h2>
              {directAnswer && (
                <p
                  dir="auto"
                  className="mt-6 text-base sm:text-lg leading-relaxed text-neutral-700 text-center max-w-3xl mx-auto break-words"
                >
                  {directAnswer}
                </p>
              )}
              {quickFacts && quickFacts.length > 0 && (
                <dl className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {quickFacts.map((fact) => (
                    <div
                      key={fact.label}
                      className="rounded-xl border border-neutral-200 bg-white p-4 min-w-0"
                    >
                      <dt
                        dir="auto"
                        className="text-xs font-semibold uppercase tracking-wide text-neutral-500 break-words"
                      >
                        {fact.label}
                      </dt>
                      <dd
                        dir="auto"
                        className="mt-1.5 text-sm sm:text-base font-semibold text-neutral-900 break-words"
                      >
                        {fact.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 专属服务端深度参考模块（可选） */}
      {hasReference && (
        <section
          className={
            hasGeoOverview ? 'pt-2 pb-12 sm:pb-16 lg:pb-20 bg-neutral-50' : 'section bg-neutral-50'
          }
        >
          <div className="container">
            <div className="space-y-8 [&>*:first-child]:mt-0">{reference}</div>
          </div>
        </section>
      )}

      {/* How to use */}
      <section className="section bg-white">
        <div className="container">
          <h2 dir="auto" className="section-title">
            {howToHeading}
          </h2>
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
          <h2 dir="auto" className="section-title">
            {useCasesHeading}
          </h2>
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
          <h2 dir="auto" className="section-title">
            {faqHeading}
          </h2>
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

      {/* Related tools: strict same-category clustering (12 items) + category CTA & 4-category bar */}
      {relatedTools.length > 0 && (
        <section className="section bg-neutral-50">
          <div className="container max-w-5xl mx-auto min-w-0">
            <h2 dir="auto" className="section-title">
              {tPage('relatedTitle')}
            </h2>
            <p dir="auto" className="section-subtitle">
              {tPage('relatedSubtitle')}
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {relatedTools.map((related) => (
                <li key={related.id} className="min-w-0">
                  <LocalizedLink
                    href={getToolPath(related)}
                    dir="auto"
                    className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-start text-sm font-medium text-neutral-800 hover:border-primary-400 hover:text-primary-700 transition-colors"
                  >
                    <span className="min-w-0 break-words">{tTools(`${related.id}.name`)}</span>
                    <span aria-hidden="true" className="shrink-0 text-neutral-400 rtl:rotate-180">
                      →
                    </span>
                  </LocalizedLink>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-col items-center gap-4 min-w-0">
              <LocalizedLink
                href={`/tools#${tool.category}`}
                dir="auto"
                className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors break-words"
              >
                <span>
                  {tPage('moreCategoryTools', {
                    category: tCommon(`toolCategories.${tool.category}`),
                  })}
                </span>
                <span aria-hidden="true" className="shrink-0 rtl:rotate-180">
                  →
                </span>
              </LocalizedLink>

              <nav
                aria-label={tPage('browseCategories')}
                className="flex flex-wrap justify-center gap-2 min-w-0 max-w-full"
              >
                {TOOL_CATEGORIES.map((category) => {
                  const isCurrent = category === tool.category;
                  return (
                    <LocalizedLink
                      key={category}
                      href={`/tools#${category}`}
                      dir="auto"
                      className={`rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                        isCurrent
                          ? 'border-primary-600 bg-primary-50 text-primary-700'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-400 hover:text-primary-700'
                      }`}
                    >
                      {tCommon(`toolCategories.${category}`)}
                    </LocalizedLink>
                  );
                })}
              </nav>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
