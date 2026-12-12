import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RaffleWinnerPicker } from '@/components/tools/raffle-winner-picker/RaffleWinnerPicker';
import { RaffleGuide } from '@/components/tools/raffle-winner-picker/RaffleGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'raffleWinnerPicker';
const TOOL_PATH = '/raffle-winner-picker';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RaffleWinnerPickerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<RaffleGuide locale={locale} />}>
      <RaffleWinnerPicker />
    </ToolPage>
  );
}
