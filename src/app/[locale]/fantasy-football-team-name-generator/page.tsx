import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FantasyNameGenerator } from '@/components/tools/fantasy-football-team-name-generator/FantasyNameGenerator';
import { FantasyNameList } from '@/components/tools/fantasy-football-team-name-generator/FantasyNameList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'fantasyTeamName';
const TOOL_PATH = '/fantasy-football-team-name-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function FantasyTeamNamePage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 按风格列出全部现成队名：服务端渲染，便于搜索引擎收录
      reference={<FantasyNameList locale={locale} />}
    >
      <FantasyNameGenerator />
    </ToolPage>
  );
}
