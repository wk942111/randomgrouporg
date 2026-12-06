import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { SecretSantaGenerator } from '@/components/tools/secret-santa-generator/SecretSantaGenerator';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'secretSanta';
const TOOL_PATH = '/secret-santa-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function SecretSantaGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale}>
      <SecretSantaGenerator />
    </ToolPage>
  );
}
