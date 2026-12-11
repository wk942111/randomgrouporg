import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { WeightedPicker } from '@/components/tools/weighted-random-picker/WeightedPicker';
import { WeightedSamplingGuide } from '@/components/tools/weighted-random-picker/WeightedSamplingGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'weightedPicker';
const TOOL_PATH = '/weighted-random-picker';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function WeightedRandomPickerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<WeightedSamplingGuide locale={locale} />}>
      <WeightedPicker />
    </ToolPage>
  );
}
