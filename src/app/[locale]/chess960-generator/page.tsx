import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { Chess960Generator } from '@/components/tools/chess960-generator/Chess960Generator';
import { Chess960Guide } from '@/components/tools/chess960-generator/Chess960Guide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'chess960Generator';
const TOOL_PATH = '/chess960-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function Chess960GeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<Chess960Guide locale={locale} />}>
      <Chess960Generator />
    </ToolPage>
  );
}
