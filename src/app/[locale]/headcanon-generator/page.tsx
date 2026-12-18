import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { HeadcanonGenerator } from '@/components/tools/headcanon-generator/HeadcanonGenerator';
import { HeadcanonGuide } from '@/components/tools/headcanon-generator/HeadcanonGuide';
import { headcanonShareHash } from '@/components/tools/headcanon-generator/shareUtils';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'headcanonGenerator';
const TOOL_PATH = '/headcanon-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function HeadcanonGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      {/* 在统计脚本执行前把角色档案分享片段从地址栏取走，避免角色名与脑洞内容被上报 */}
      <script dangerouslySetInnerHTML={{ __html: headcanonShareHash.captureScript }} />
      <ToolPage toolId={TOOL_ID} locale={locale} reference={<HeadcanonGuide locale={locale} />}>
        <HeadcanonGenerator />
      </ToolPage>
    </>
  );
}
