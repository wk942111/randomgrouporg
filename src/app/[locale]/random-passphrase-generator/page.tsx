import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { PassphraseGenerator } from '@/components/tools/random-passphrase-generator/PassphraseGenerator';
import { PassphraseGuide } from '@/components/tools/random-passphrase-generator/PassphraseGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'passphraseGenerator';
const TOOL_PATH = '/random-passphrase-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomPassphraseGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<PassphraseGuide locale={locale} />}>
      <PassphraseGenerator />
    </ToolPage>
  );
}
