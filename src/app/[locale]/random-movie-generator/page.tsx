import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { MovieGenerator } from '@/components/tools/random-movie-generator/MovieGenerator';
import { MovieList } from '@/components/tools/random-movie-generator/MovieList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'movieGenerator';
const TOOL_PATH = '/random-movie-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomMovieGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 完整片单：服务端渲染，便于搜索引擎收录
      reference={<MovieList locale={locale} />}
    >
      <MovieGenerator />
    </ToolPage>
  );
}
