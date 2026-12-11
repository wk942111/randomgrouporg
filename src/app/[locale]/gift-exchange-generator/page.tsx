import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { GiftExchangeGenerator } from '@/components/tools/gift-exchange-generator/GiftExchangeGenerator';
import { GiftExchangeGuide } from '@/components/tools/gift-exchange-generator/GiftExchangeGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'giftExchange';
const TOOL_PATH = '/gift-exchange-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function GiftExchangeGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<GiftExchangeGuide locale={locale} />}
    >
      <GiftExchangeGenerator />
    </ToolPage>
  );
}
