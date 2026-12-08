import { ADSENSE_CLIENT } from '@/config/ads';

/** 授权卖方声明，内容由 ADSENSE_CLIENT 生成；f08c47fec0942fa0 是 Google 的固定认证 ID */
export function GET() {
  if (!ADSENSE_CLIENT) return new Response('Not Found', { status: 404 });

  const publisherId = ADSENSE_CLIENT.replace(/^ca-/, '');
  return new Response(`google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
