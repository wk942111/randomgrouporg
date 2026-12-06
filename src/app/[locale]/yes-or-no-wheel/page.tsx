import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { YesNoWheel } from '@/components/tools/yes-or-no-wheel/YesNoWheel';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'yesNoWheel';
const TOOL_PATH = '/yes-or-no-wheel';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function YesOrNoWheelPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale}>
      <YesNoWheel />
    </ToolPage>
  );
}
