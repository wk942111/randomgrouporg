import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { TruthOrDare } from '@/components/tools/truth-or-dare-questions/TruthOrDare';
import { QuestionList } from '@/components/tools/truth-or-dare-questions/QuestionList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'truthOrDare';
const TOOL_PATH = '/truth-or-dare-questions';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function TruthOrDareQuestionsPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<QuestionList locale={locale} />}>
      <TruthOrDare />
    </ToolPage>
  );
}
