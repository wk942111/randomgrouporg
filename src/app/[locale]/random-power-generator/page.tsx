import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { PowerGenerator } from '@/components/tools/random-power-generator/PowerGenerator';
import { PowerList } from '@/components/tools/random-power-generator/PowerList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'powerGenerator';
const TOOL_PATH = '/random-power-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomPowerGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 按类型列出全部超能力和弱点：服务端渲染，便于搜索引擎收录
      reference={<PowerList locale={locale} />}
    >
      <PowerGenerator />
    </ToolPage>
  );
}
