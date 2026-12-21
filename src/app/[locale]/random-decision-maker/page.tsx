import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomDecisionMaker } from '@/components/tools/random-decision-maker/RandomDecisionMaker';
import { DecisionGuide } from '@/components/tools/random-decision-maker/DecisionGuide';
import { decisionShareHash } from '@/utils/decisionMaker';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomDecisionMaker';
const TOOL_PATH = '/random-decision-maker';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomDecisionMakerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      {/* 在统计脚本执行前把隐私分享片段从地址栏取走，避免决策选项内容被上报 */}
      <script dangerouslySetInnerHTML={{ __html: decisionShareHash.captureScript }} />
      <ToolPage toolId={TOOL_ID} locale={locale} reference={<DecisionGuide locale={locale} />}>
        <RandomDecisionMaker />
      </ToolPage>
    </>
  );
}
