import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { YesNoButton } from '@/components/tools/yes-or-no-button/YesNoButton';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'yesNoButton';
const TOOL_PATH = '/yes-or-no-button';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function YesOrNoButtonPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale}>
      <YesNoButton />
    </ToolPage>
  );
}
