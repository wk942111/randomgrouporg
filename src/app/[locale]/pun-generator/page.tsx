import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { PunGenerator } from '@/components/tools/pun-generator/PunGenerator';
import { PunGuide } from '@/components/tools/pun-generator/PunGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'punGenerator';
const TOOL_PATH = '/pun-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function PunGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<PunGuide locale={locale} />}>
      <PunGenerator />
    </ToolPage>
  );
}
