import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DoubleEliminationBracket } from '@/components/tools/double-elimination-bracket-generator/DoubleEliminationBracket';
import { DoubleEliminationGuide } from '@/components/tools/double-elimination-bracket-generator/DoubleEliminationGuide';
import { doubleElimShareHash } from '@/components/tools/double-elimination-bracket-generator/doubleElimination';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'doubleEliminationBracket';
const TOOL_PATH = '/double-elimination-bracket-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function DoubleEliminationBracketPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: doubleElimShareHash.captureScript }} />
      <ToolPage
        toolId={TOOL_ID}
        locale={locale}
        reference={<DoubleEliminationGuide locale={locale} />}
      >
        <DoubleEliminationBracket />
      </ToolPage>
    </>
  );
}
