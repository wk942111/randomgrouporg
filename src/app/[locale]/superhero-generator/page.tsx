import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { SuperheroGenerator } from '@/components/tools/superhero-generator/SuperheroGenerator';
import { SuperheroGuide } from '@/components/tools/superhero-generator/SuperheroGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'superheroGenerator';
const TOOL_PATH = '/superhero-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function SuperheroGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<SuperheroGuide locale={locale} />}>
      <SuperheroGenerator />
    </ToolPage>
  );
}
