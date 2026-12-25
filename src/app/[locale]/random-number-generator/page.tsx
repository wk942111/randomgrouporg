import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { NumberGenerator } from '@/components/tools/random-number-generator/NumberGenerator';
import { NumberGeneratorGuide } from '@/components/tools/random-number-generator/NumberGeneratorGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'numberGenerator';
const TOOL_PATH = '/random-number-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomNumberGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<NumberGeneratorGuide locale={locale} />}
    >
      <NumberGenerator />
    </ToolPage>
  );
}
