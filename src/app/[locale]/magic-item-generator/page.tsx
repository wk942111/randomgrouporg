import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { MagicItemGenerator } from '@/components/tools/magic-item-generator/MagicItemGenerator';
import { MagicItemGuide } from '@/components/tools/magic-item-generator/MagicItemGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'magicItemGenerator';
const TOOL_PATH = '/magic-item-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function MagicItemGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<MagicItemGuide locale={locale} />}>
      <MagicItemGenerator />
    </ToolPage>
  );
}
