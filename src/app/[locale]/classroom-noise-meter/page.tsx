import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ClassroomNoiseMeter } from '@/components/tools/classroom-noise-meter/ClassroomNoiseMeter';
import { NoiseMeterGuide } from '@/components/tools/classroom-noise-meter/NoiseMeterGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'classroomNoiseMeter';
const TOOL_PATH = '/classroom-noise-meter';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function ClassroomNoiseMeterPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<NoiseMeterGuide locale={locale} />}>
      <ClassroomNoiseMeter />
    </ToolPage>
  );
}
