import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ParanoiaQuestions } from '@/components/tools/paranoia-questions/ParanoiaQuestions';
import { ParanoiaGuide } from '@/components/tools/paranoia-questions/ParanoiaGuide';
import { paranoiaShareHash } from '@/utils/paranoiaQuestions';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'paranoiaQuestions';
const TOOL_PATH = '/paranoia-questions';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function ParanoiaQuestionsPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      {/* 在统计脚本执行前取走自定义题库分享片段，避免用户输入被上报 */}
      <script dangerouslySetInnerHTML={{ __html: paranoiaShareHash.captureScript }} />
      <ToolPage toolId={TOOL_ID} locale={locale} reference={<ParanoiaGuide locale={locale} />}>
        <ParanoiaQuestions locale={locale} />
      </ToolPage>
    </>
  );
}
