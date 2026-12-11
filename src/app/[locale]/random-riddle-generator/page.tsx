import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RiddleGenerator } from '@/components/tools/random-riddle-generator/RiddleGenerator';
import { RiddleGuide } from '@/components/tools/random-riddle-generator/RiddleGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'riddleGenerator';
const TOOL_PATH = '/random-riddle-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomRiddleGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<RiddleGuide locale={locale} />}>
      <RiddleGenerator />
    </ToolPage>
  );
}
