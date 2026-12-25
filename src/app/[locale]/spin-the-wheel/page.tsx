import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { SpinWheel } from '@/components/tools/spin-the-wheel/SpinWheel';
import { SpinWheelGuide } from '@/components/tools/spin-the-wheel/SpinWheelGuide';
import { shareHash } from '@/components/tools/spin-the-wheel/shareUtils';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'spinWheel';
const TOOL_PATH = '/spin-the-wheel';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function SpinTheWheelPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      {/* 在统计脚本执行前把分享链接的片段从地址栏取走，避免选项内容被上报 */}
      <script dangerouslySetInnerHTML={{ __html: shareHash.captureScript }} />
      <ToolPage toolId={TOOL_ID} locale={locale} reference={<SpinWheelGuide locale={locale} />}>
        <SpinWheel />
      </ToolPage>
    </>
  );
}
