import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { CelebrityGenerator } from '@/components/tools/random-celebrity-generator/CelebrityGenerator';
import { CelebrityList } from '@/components/tools/random-celebrity-generator/CelebrityList';
import { getRegionLabels } from '@/components/tools/random-celebrity-generator/people';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'celebrityGenerator';
const TOOL_PATH = '/random-celebrity-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomCelebrityGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  // 地区名在服务端生成：部分浏览器的 Intl 数据不全（尤其是“南欧”这类大区代码）
  const regions = getRegionLabels(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 完整名单：服务端渲染，便于搜索引擎收录
      reference={<CelebrityList locale={locale} regions={regions} />}
    >
      <CelebrityGenerator regions={regions} />
    </ToolPage>
  );
}
