import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { BiologyQuiz } from '@/components/tools/biology-quiz/BiologyQuiz';
import { BiologyGuide } from '@/components/tools/biology-quiz/BiologyGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'biologyQuiz';
const TOOL_PATH = '/biology-quiz';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function BiologyQuizPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<BiologyGuide locale={locale} />}>
      <BiologyQuiz />
    </ToolPage>
  );
}
