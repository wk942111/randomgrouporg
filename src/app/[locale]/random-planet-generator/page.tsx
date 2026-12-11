import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { PlanetGenerator } from '@/components/tools/random-planet-generator/PlanetGenerator';
import { PlanetTypesGuide } from '@/components/tools/random-planet-generator/PlanetTypesGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'planetGenerator';
const TOOL_PATH = '/random-planet-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomPlanetGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 7 大行星类型物理特征速查表与主序星光谱分类对照（服务端渲染 GEO 信息增益）
      reference={<PlanetTypesGuide locale={locale} />}
    >
      <PlanetGenerator />
    </ToolPage>
  );
}
