import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { UkPostcodeGenerator } from '@/components/tools/random-uk-postcode/UkPostcodeGenerator';
import { UkPostcodeGuide } from '@/components/tools/random-uk-postcode/UkPostcodeGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomUkPostcode';
const TOOL_PATH = '/random-uk-postcode';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomUkPostcodePage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<UkPostcodeGuide locale={locale} />}>
      <UkPostcodeGenerator />
    </ToolPage>
  );
}
