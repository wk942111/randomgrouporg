import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { NameList } from '@/components/tools/team-name-generator/NameList';
import { TeamNameGenerator } from '@/components/tools/team-name-generator/TeamNameGenerator';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'teamNameGenerator';
const TOOL_PATH = '/team-name-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function TeamNameGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 按风格列出全部现成队名：服务端渲染，便于搜索引擎收录
      reference={<NameList locale={locale} />}
    >
      <TeamNameGenerator />
    </ToolPage>
  );
}
