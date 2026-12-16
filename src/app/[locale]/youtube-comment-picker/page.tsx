import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { YoutubeCommentPicker } from '@/components/tools/youtube-comment-picker/YoutubeCommentPicker';
import { YoutubeCommentGuide } from '@/components/tools/youtube-comment-picker/YoutubeCommentGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'youtubeCommentPicker';
const TOOL_PATH = '/youtube-comment-picker';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function YoutubeCommentPickerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<YoutubeCommentGuide locale={locale} />}
    >
      <YoutubeCommentPicker />
    </ToolPage>
  );
}
