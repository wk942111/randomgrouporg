import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FiveLetterWordGenerator } from '@/components/tools/5-letter-word-generator/FiveLetterWordGenerator';
import { WordList } from '@/components/tools/5-letter-word-generator/WordList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'fiveLetterWord';
const TOOL_PATH = '/5-letter-word-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function FiveLetterWordGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 完整词表：服务端渲染，便于搜索引擎收录
      reference={<WordList locale={locale} />}
    >
      <FiveLetterWordGenerator />
    </ToolPage>
  );
}
