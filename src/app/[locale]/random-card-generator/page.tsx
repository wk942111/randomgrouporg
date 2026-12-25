import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { CardGenerator } from '@/components/tools/random-card-generator/CardGenerator';
import { CardDeckGuide } from '@/components/tools/random-card-generator/CardDeckGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'cardGenerator';
const TOOL_PATH = '/random-card-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomCardGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<CardDeckGuide locale={locale} />}>
      <CardGenerator />
    </ToolPage>
  );
}
