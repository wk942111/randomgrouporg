import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FootballSquaresGenerator } from '@/components/tools/football-squares-generator/FootballSquaresGenerator';
import { FootballSquaresGuide } from '@/components/tools/football-squares-generator/FootballSquaresGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';
import { squaresShareHash } from '@/utils/footballSquares';

const TOOL_ID = 'footballSquaresGenerator';
const TOOL_PATH = '/football-squares-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function FootballSquaresGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      {/* 在统计脚本执行前把隐私分享链接的片段从地址栏取走，避免参与者名单被上报 */}
      <script dangerouslySetInnerHTML={{ __html: squaresShareHash.captureScript }} />
      <ToolPage toolId={TOOL_ID} locale={locale} reference={<FootballSquaresGuide locale={locale} />}>
        <FootballSquaresGenerator />
      </ToolPage>
    </>
  );
}
