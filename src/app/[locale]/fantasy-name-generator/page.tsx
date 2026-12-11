import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { CategoryGuide } from '@/components/tools/fantasy-name-generator/CategoryGuide';
import { FantasyNameGenerator } from '@/components/tools/fantasy-name-generator/FantasyNameGenerator';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'fantasyNameGenerator';
const TOOL_PATH = '/fantasy-name-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function FantasyNameGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 7 类奇幻命名风格说明与精选样例：服务端渲染，便于搜索引擎收录
      reference={<CategoryGuide locale={locale} />}
    >
      <FantasyNameGenerator />
    </ToolPage>
  );
}
