import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { AdjectiveGenerator } from '@/components/tools/random-adjective-generator/AdjectiveGenerator';
import { AdjectiveList } from '@/components/tools/random-adjective-generator/AdjectiveList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'adjectiveGenerator';
const TOOL_PATH = '/random-adjective-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomAdjectiveGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 全部形容词：服务端渲染，便于搜索引擎收录
      reference={<AdjectiveList locale={locale} />}
    >
      <AdjectiveGenerator />
    </ToolPage>
  );
}
