import { getLocale, getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { ALL_TOOLS, getToolPath } from '@/config/tools';
import { ToolIcon } from './ToolIcon';

interface MoreToolsStripProps {
  /** 当前页面对应的工具，不在列表中重复显示 */
  excludeId?: string;
}

/** 紧凑的“更多工具”入口条，用于首页工具区下方 */
export async function MoreToolsStrip({ excludeId }: MoreToolsStripProps) {
  const locale = await getLocale();
  const tPage = await getTranslations({ locale, namespace: 'toolPage' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });
  const tools = ALL_TOOLS.filter((tool) => tool.id !== excludeId);

  if (tools.length === 0) return null;

  return (
    <nav
      aria-label={tPage('relatedTitle')}
      className="mt-6 flex flex-col gap-3 rounded-xl border border-primary-100 bg-primary-50/60 p-4 sm:flex-row sm:items-center sm:gap-4"
    >
      <p className="shrink-0 text-sm font-semibold text-primary-800">{tPage('relatedTitle')}</p>
      <ul className="flex flex-wrap gap-2">
        {tools.map((tool) => (
          <li key={tool.id}>
            <LocalizedLink
              href={getToolPath(tool)}
              className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-white px-4 py-2 text-sm font-medium text-neutral-800 shadow-sm hover:border-primary-400 hover:text-primary-700 transition-colors"
            >
              <ToolIcon name={tool.icon} className="h-4 w-4 text-primary-600" />
              {tCommon(`toolNames.${tool.id}`)}
            </LocalizedLink>
          </li>
        ))}
      </ul>
      <LocalizedLink
        href="/tools"
        className="text-sm font-semibold text-primary-600 hover:text-primary-700 sm:ml-auto"
      >
        {tCommon('nav.allTools')} →
      </LocalizedLink>
    </nav>
  );
}
