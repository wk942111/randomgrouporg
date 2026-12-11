import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { CityGenerator } from '@/components/tools/random-city-generator/CityGenerator';
import { CityTable } from '@/components/tools/random-city-generator/CityTable';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'cityGenerator';
const TOOL_PATH = '/random-city-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomCityGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 按大洲分组的全球城市一览表：服务端渲染，利于搜索引擎收录
      reference={<CityTable locale={locale} />}
    >
      <CityGenerator />
    </ToolPage>
  );
}
