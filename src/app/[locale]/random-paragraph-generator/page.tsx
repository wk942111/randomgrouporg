import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ParagraphGenerator } from '@/components/tools/random-paragraph-generator/ParagraphGenerator';
import { ParagraphMetricsGuide } from '@/components/tools/random-paragraph-generator/ParagraphMetricsGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'paragraphGenerator';
const TOOL_PATH = '/random-paragraph-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomParagraphGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 服务端渲染的段落长度参考表与真实文本 vs Lorem Ipsum 对比说明
      reference={<ParagraphMetricsGuide locale={locale} />}
    >
      <ParagraphGenerator />
    </ToolPage>
  );
}
