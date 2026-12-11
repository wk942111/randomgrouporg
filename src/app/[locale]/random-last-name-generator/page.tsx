import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { LastNameGenerator } from '@/components/tools/random-last-name-generator/LastNameGenerator';
import { MeaningTable } from '@/components/tools/random-last-name-generator/MeaningTable';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'lastNameGenerator';
const TOOL_PATH = '/random-last-name-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function LastNameGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 完整含义表：服务端渲染，便于搜索引擎收录
      reference={<MeaningTable locale={locale} />}
    >
      <LastNameGenerator />
    </ToolPage>
  );
}
