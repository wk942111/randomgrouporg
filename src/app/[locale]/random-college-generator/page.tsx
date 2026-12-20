import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomCollegeGenerator } from '@/components/tools/random-college-generator/RandomCollegeGenerator';
import { RandomCollegeGuide } from '@/components/tools/random-college-generator/RandomCollegeGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomCollegeGenerator';
const TOOL_PATH = '/random-college-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomCollegeGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<RandomCollegeGuide locale={locale} />}>
      <RandomCollegeGenerator />
    </ToolPage>
  );
}
