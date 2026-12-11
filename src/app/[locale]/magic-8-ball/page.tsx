import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { AnswerList } from '@/components/tools/magic-8-ball/AnswerList';
import { Magic8Ball } from '@/components/tools/magic-8-ball/Magic8Ball';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'magic8Ball';
const TOOL_PATH = '/magic-8-ball';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function Magic8BallPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<AnswerList locale={locale} />}>
      <Magic8Ball />
    </ToolPage>
  );
}
