import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ThisOrThatGenerator } from '@/components/tools/this-or-that-questions/ThisOrThatGenerator';
import { ThisOrThatGuide } from '@/components/tools/this-or-that-questions/ThisOrThatGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'thisOrThat';
const TOOL_PATH = '/this-or-that-questions';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function ThisOrThatQuestionsPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 服务端渲染的 This or That vs. Would You Rather 对比表与 90 组分类目录
      reference={<ThisOrThatGuide locale={locale} />}
    >
      <ThisOrThatGenerator />
    </ToolPage>
  );
}
