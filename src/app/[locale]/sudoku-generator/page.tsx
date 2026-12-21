import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { SudokuGenerator } from '@/components/tools/sudoku-generator/SudokuGenerator';
import { SudokuGuide } from '@/components/tools/sudoku-generator/SudokuGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'sudokuGenerator';
const TOOL_PATH = '/sudoku-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function SudokuGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<SudokuGuide locale={locale} />}>
      <SudokuGenerator />
    </ToolPage>
  );
}
