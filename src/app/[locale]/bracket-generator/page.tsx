import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { BracketGenerator } from '@/components/tools/bracket-generator/BracketGenerator';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'bracketGenerator';
const TOOL_PATH = '/bracket-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function BracketGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale}>
      <BracketGenerator />
    </ToolPage>
  );
}
