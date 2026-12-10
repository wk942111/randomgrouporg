import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { EmojiGenerator } from '@/components/tools/random-emoji-generator/EmojiGenerator';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'emojiGenerator';
const TOOL_PATH = '/random-emoji-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomEmojiGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale}>
      <EmojiGenerator />
    </ToolPage>
  );
}
