import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { PromptList } from '@/components/tools/truth-or-dare-wheel/PromptList';
import { TruthOrDareWheel } from '@/components/tools/truth-or-dare-wheel/TruthOrDareWheel';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'truthOrDareWheel';
const TOOL_PATH = '/truth-or-dare-wheel';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function TruthOrDareWheelPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<PromptList locale={locale} />}>
      <TruthOrDareWheel />
    </ToolPage>
  );
}
