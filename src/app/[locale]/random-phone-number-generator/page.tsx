import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { PhoneNumberGenerator } from '@/components/tools/random-phone-number-generator/PhoneNumberGenerator';
import { RandomPhoneNumberGuide } from '@/components/tools/random-phone-number-generator/RandomPhoneNumberGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomPhoneNumberGenerator';
const TOOL_PATH = '/random-phone-number-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomPhoneNumberGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<RandomPhoneNumberGuide locale={locale} />}
    >
      <PhoneNumberGenerator />
    </ToolPage>
  );
}
