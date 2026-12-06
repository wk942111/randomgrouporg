import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { NamePicker } from '@/components/tools/random-name-picker/NamePicker';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'namePicker';
const TOOL_PATH = '/random-name-picker';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomNamePickerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale}>
      <NamePicker />
    </ToolPage>
  );
}
