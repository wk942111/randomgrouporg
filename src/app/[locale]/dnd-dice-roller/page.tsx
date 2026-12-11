import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DndDiceRoller } from '@/components/tools/dnd-dice-roller/DndDiceRoller';
import { RollReference } from '@/components/tools/dnd-dice-roller/RollReference';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'dndDiceRoller';
const TOOL_PATH = '/dnd-dice-roller';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function DndDiceRollerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 常见掷骰速查与属性修正值表：服务端渲染，便于搜索引擎收录
      reference={<RollReference locale={locale} />}
    >
      <DndDiceRoller />
    </ToolPage>
  );
}
