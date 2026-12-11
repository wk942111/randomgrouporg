import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { UsernameExamples } from '@/components/tools/random-username-generator/UsernameExamples';
import { UsernameGenerator } from '@/components/tools/random-username-generator/UsernameGenerator';
import { getLocalBank } from '@/components/tools/random-username-generator/banks';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'usernameGenerator';
const TOOL_PATH = '/random-username-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomUsernameGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 各风格的示例用户名：服务端渲染，便于搜索引擎收录
      reference={<UsernameExamples locale={locale} />}
    >
      <UsernameGenerator localBank={getLocalBank(locale)} />
    </ToolPage>
  );
}
