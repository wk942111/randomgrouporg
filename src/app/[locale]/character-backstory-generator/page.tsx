import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { CharacterBackstoryGenerator } from '@/components/tools/character-backstory-generator/CharacterBackstoryGenerator';
import { CharacterBackstoryGuide } from '@/components/tools/character-backstory-generator/CharacterBackstoryGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'characterBackstoryGenerator';
const TOOL_PATH = '/character-backstory-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function CharacterBackstoryGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<CharacterBackstoryGuide locale={locale} />}
    >
      <CharacterBackstoryGenerator />
    </ToolPage>
  );
}
