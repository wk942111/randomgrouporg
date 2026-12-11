import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FoodGenerator } from '@/components/tools/random-food-generator/FoodGenerator';
import { FoodList } from '@/components/tools/random-food-generator/FoodList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'foodGenerator';
const TOOL_PATH = '/random-food-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomFoodGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 完整食物列表：服务端渲染，便于搜索引擎收录
      reference={<FoodList locale={locale} />}
    >
      <FoodGenerator />
    </ToolPage>
  );
}
