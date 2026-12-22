import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { TwoTruthsAndALie } from '@/components/tools/two-truths-and-a-lie/TwoTruthsAndALie';
import { TwoTruthsGuide } from '@/components/tools/two-truths-and-a-lie/TwoTruthsGuide';
import { twoTruthsHash } from '@/utils/twoTruthsData';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'twoTruthsAndALie';
const TOOL_PATH = '/two-truths-and-a-lie';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function TwoTruthsAndALiePage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      {/* Strip the private challenge hash before analytics scripts execute */}
      <script dangerouslySetInnerHTML={{ __html: twoTruthsHash.captureScript }} />
      <ToolPage toolId={TOOL_ID} locale={locale} reference={<TwoTruthsGuide locale={locale} />}>
        <TwoTruthsAndALie />
      </ToolPage>
    </>
  );
}
