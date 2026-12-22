import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { MusicTrivia } from '@/components/tools/music-trivia/MusicTrivia';
import { MusicTriviaGuide } from '@/components/tools/music-trivia/MusicTriviaGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'musicTrivia';
const TOOL_PATH = '/music-trivia';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function MusicTriviaPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<MusicTriviaGuide locale={locale} />}>
      <MusicTrivia />
    </ToolPage>
  );
}
