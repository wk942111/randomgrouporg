import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { HangmanGameOnline } from '@/components/tools/hangman-game-online/HangmanGameOnline';
import { HangmanGuide } from '@/components/tools/hangman-game-online/HangmanGuide';
import { hangmanChallengeHash } from '@/utils/hangmanWords';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'hangmanGameOnline';
const TOOL_PATH = '/hangman-game-online';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function HangmanGameOnlinePage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: hangmanChallengeHash.captureScript }} />
      <ToolPage toolId={TOOL_ID} locale={locale} reference={<HangmanGuide locale={locale} />}>
        <HangmanGameOnline />
      </ToolPage>
    </>
  );
}
