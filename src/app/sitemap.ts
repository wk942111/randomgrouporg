import { MetadataRoute } from 'next';
import { locales } from '@/i18n/locales';
import { EXTRA_TOOL_PATHS, TOOLS } from '@/config/tools';
import { localizedUrl } from '@/lib/site';

// 稳定的站点维护基线日期（避免每次发版或请求动态重写全站 lastmod）
const SITE_LAST_MODIFIED = new Date('2026-12-25T00:00:00.000Z');

// 定义所有路由
const toolRoutes = [...TOOLS.map((tool) => `/${tool.slug}`), ...EXTRA_TOOL_PATHS];
const routes = ['/', '/tools', ...toolRoutes, '/about', '/legal', '/legal/terms', '/legal/privacy'];

// 定义更新频率类型
type ChangeFrequency =
  | 'always'
  | 'hourly'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'never';

// 定义路由配置
const routeConfigs: Record<string, { priority: number; changeFrequency: ChangeFrequency }> = {
  '/': { priority: 1.0, changeFrequency: 'daily' },
  '/tools': { priority: 0.9, changeFrequency: 'weekly' },
  ...Object.fromEntries(
    toolRoutes.map((route) => [route, { priority: 0.9, changeFrequency: 'weekly' as const }])
  ),
  '/about': { priority: 0.8, changeFrequency: 'monthly' },
  '/legal': { priority: 0.7, changeFrequency: 'monthly' },
  '/legal/terms': { priority: 0.6, changeFrequency: 'monthly' },
  '/legal/privacy': { priority: 0.6, changeFrequency: 'monthly' },
};

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.flatMap((route) => {
    const { priority, changeFrequency } = routeConfigs[route];

    return Object.keys(locales).map((locale) => ({
      // 统一经由 localizedUrl 生成，保证英文首页（含尾斜杠）与全站 <link rel="canonical"> 100% 一致
      url: localizedUrl(locale, route),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency,
      priority: locale === 'en' ? priority : Number((priority - 0.1).toFixed(1)),
    }));
  });
}
