import { getLocale, getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { ALL_TOOLS, getRelatedTools, getToolPath } from '@/config/tools';
import { ToolIcon } from './ToolIcon';

interface MoreToolsStripProps {
  /** 当前页面对应的工具，不在列表中重复显示 */
  excludeId?: string;
}

/** 最多显示的工具数量，其余通过“全部工具”进入 */
const MAX_TOOLS = 8;

/** 紧凑的“更多工具”入口条，用于首页工具区和各工具页的工具下方 */
export async function MoreToolsStrip({ excludeId }: MoreToolsStripProps) {
  const locale = await getLocale();
  const tPage = await getTranslations({ locale, namespace: 'toolPage' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });
  // 优先显示相关工具（配置的 related → 同分类 → 其他）
  const tools = excludeId
    ? getRelatedTools(excludeId, MAX_TOOLS)
    : ALL_TOOLS.slice(0, MAX_TOOLS);

  if (tools.length === 0) return null;

  return (
    <nav
      aria-label={tPage('relatedTitle')}
      className="mt-6 flex min-w-0 flex-col gap-3 rounded-xl border border-primary-100 bg-primary-50/60 p-4 sm:flex-row sm:items-center sm:gap-4"
    >
      <p className="shrink-0 text-sm font-semibold text-primary-800 break-words">{tPage('relatedTitle')}</p>
      <ul className="flex min-w-0 max-w-full flex-wrap gap-2">
        {tools.map((tool) => (
          <li key={tool.id} className="min-w-0 max-w-full">
            <LocalizedLink
              href={getToolPath(tool)}
              className="inline-flex max-w-full min-w-0 items-center gap-2 rounded-full border border-primary-200 bg-white px-3 sm:px-4 py-2 text-sm font-medium text-neutral-800 shadow-sm hover:border-primary-400 hover:text-primary-700 transition-colors"
            >
              <ToolIcon name={tool.icon} className="h-4 w-4 shrink-0 text-primary-600" />
              <span className="min-w-0 break-words">{tCommon(`toolNames.${tool.id}`)}</span>
            </LocalizedLink>
          </li>
        ))}
      </ul>
      <LocalizedLink
        href="/tools"
        className="shrink-0 max-w-full whitespace-nowrap text-sm font-semibold text-primary-600 hover:text-primary-700 sm:ml-auto"
      >
        {tCommon('nav.allTools')} →
      </LocalizedLink>
    </nav>
  );
}
