import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { IpGenerator } from '@/components/tools/random-ip-generator/IpGenerator';
import { IpRangesGuide } from '@/components/tools/random-ip-generator/IpRangesGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'ipGenerator';
const TOOL_PATH = '/random-ip-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomIpGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<IpRangesGuide locale={locale} />}
    >
      <IpGenerator />
    </ToolPage>
  );
}
