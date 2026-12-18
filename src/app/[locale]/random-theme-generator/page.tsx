import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomThemeGenerator } from '@/components/tools/random-theme-generator/RandomThemeGenerator';
import { RandomThemeGuide } from '@/components/tools/random-theme-generator/RandomThemeGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';
import { themeShareHash } from '@/utils/themeData';

const TOOL_ID = 'randomThemeGenerator';
const TOOL_PATH = '/random-theme-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomThemeGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      {/* 在统计脚本执行前截获 #theme= 隐私分享片段，避免主题内容被上报 */}
      <script dangerouslySetInnerHTML={{ __html: themeShareHash.captureScript }} />
      <ToolPage toolId={TOOL_ID} locale={locale} reference={<RandomThemeGuide locale={locale} />}>
        <RandomThemeGenerator />
      </ToolPage>
    </>
  );
}
