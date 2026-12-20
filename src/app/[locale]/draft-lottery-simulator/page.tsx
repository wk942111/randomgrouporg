import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DraftLotterySimulator } from '@/components/tools/draft-lottery-simulator/DraftLotterySimulator';
import { DraftLotteryGuide } from '@/components/tools/draft-lottery-simulator/DraftLotteryGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';
import { draftLotteryShareHash } from '@/utils/draftLottery';

const TOOL_ID = 'draftLotterySimulator';
const TOOL_PATH = '/draft-lottery-simulator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function DraftLotterySimulatorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: draftLotteryShareHash.captureScript }} />
      <ToolPage
        toolId={TOOL_ID}
        locale={locale}
        reference={<DraftLotteryGuide locale={locale} />}
      >
        <DraftLotterySimulator />
      </ToolPage>
    </>
  );
}
