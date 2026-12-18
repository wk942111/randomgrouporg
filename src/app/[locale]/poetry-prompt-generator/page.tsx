import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { PoetryPromptGenerator } from '@/components/tools/poetry-prompt-generator/PoetryPromptGenerator';
import { PoetryPromptGuide } from '@/components/tools/poetry-prompt-generator/PoetryPromptGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'poetryPromptGenerator';
const TOOL_PATH = '/poetry-prompt-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function PoetryPromptGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<PoetryPromptGuide locale={locale} />}
    >
      <PoetryPromptGenerator />
    </ToolPage>
  );
}
