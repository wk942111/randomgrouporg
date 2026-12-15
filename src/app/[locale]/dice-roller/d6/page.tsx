import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { D6Roller } from '@/components/tools/dice-roller/D6Roller';
import { D6Guide } from '@/components/tools/dice-roller/D6Guide';
import { D6_PATH } from '@/config/tools';
import { pickMessages } from '@/i18n/messages';
import { buildCustomMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'diceRoller';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.d6` });
  return buildCustomMetadata({
    locale,
    path: D6_PATH,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

/** 骰子工具的 d6（标准六面骰 1d6）子页面：支持开箱即掷 1d6、即时切换 1–6 颗 d6 联动对比、空格快捷键、单点 1–6 占比统计与均匀 vs 钟形分布参考表 */
export default async function D6DiceRollerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.d6` });
  const messages = await getMessages({ locale });

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      variant={{
        path: D6_PATH,
        name: t('name'),
        title: t('title'),
        subtitle: t('subtitle'),
        description: t('metaDescription'),
        directAnswer: t('directAnswer'),
        quickFacts: t.raw('quickFacts'),
        features: t.raw('features'),
        howTo: t.raw('howTo'),
        faq: t.raw('faq'),
        sectionTitles: t.raw('sectionTitles'),
      }}
      reference={<D6Guide locale={locale} />}
    >
      <NextIntlClientProvider
        locale={locale}
        messages={pickMessages(messages, [`tools.${TOOL_ID}.d6.ui`])}
      >
        <D6Roller />
      </NextIntlClientProvider>
    </ToolPage>
  );
}
