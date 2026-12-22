import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomRestaurantGenerator } from '@/components/tools/random-restaurant-generator/RandomRestaurantGenerator';
import { RestaurantDecisionGuide } from '@/components/tools/random-restaurant-generator/RestaurantDecisionGuide';
import { restaurantShareHash } from '@/utils/restaurantGenerator';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomRestaurantGenerator';
const TOOL_PATH = '/random-restaurant-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomRestaurantGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      {/* 在统计脚本执行前提取隐私餐单 Hash 片段，避免个人常去餐厅列表被上报 */}
      <script dangerouslySetInnerHTML={{ __html: restaurantShareHash.captureScript }} />
      <ToolPage
        toolId={TOOL_ID}
        locale={locale}
        reference={<RestaurantDecisionGuide locale={locale} />}
      >
        <RandomRestaurantGenerator />
      </ToolPage>
    </>
  );
}
