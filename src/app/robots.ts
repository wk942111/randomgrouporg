import type { MetadataRoute } from 'next';
import { getBaseUrl } from '@/lib/site';

// Cloudflare 会把它托管的内容信号说明合并到这份 robots.txt 前面
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${getBaseUrl()}/sitemap.xml`,
  };
}
