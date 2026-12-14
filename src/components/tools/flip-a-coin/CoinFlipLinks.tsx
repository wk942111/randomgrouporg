import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { getCoinPresetPath } from '@/config/tools';

const TOOL_PATH = '/flip-a-coin';

interface CoinFlipLinksProps {
  locale: string;
  /** 当前页面的站内路径，不显示指向自己的链接 */
  currentPath?: string;
}

/** 抛硬币主页面与固定次数子页面之间的互链（服务端组件，放在工具卡片下方） */
export async function CoinFlipLinks({ locale, currentPath = TOOL_PATH }: CoinFlipLinksProps) {
  const t = await getTranslations({ locale, namespace: 'tools.coinFlip' });
  const links = [
    { href: TOOL_PATH, label: t('name') },
    { href: getCoinPresetPath(3), label: t('threeTimes.name') },
    { href: getCoinPresetPath(5), label: t('fiveTimes.name') },
    { href: getCoinPresetPath(10), label: t('tenTimes.name') },
    { href: getCoinPresetPath(100), label: t('hundredTimes.name') },
    { href: getCoinPresetPath(1000), label: t('thousandTimes.name') },
  ].filter(({ href }) => href !== currentPath);

  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {links.map(({ href, label }) => (
        <li key={href}>
          <LocalizedLink
            href={href}
            className="inline-block rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-sm text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
          >
            {label}
          </LocalizedLink>
        </li>
      ))}
    </ul>
  );
}
