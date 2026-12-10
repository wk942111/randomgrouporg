import { LocalizedLink } from '@/components/common/LocalizedLink';
import { getToolPath, type ToolConfig } from '@/config/tools';
import { ToolIcon } from './ToolIcon';

interface ToolCardProps {
  tool: ToolConfig;
  name: string;
  summary: string;
  actionLabel: string;
}

export function ToolCard({ tool, name, summary, actionLabel }: ToolCardProps) {
  return (
    <LocalizedLink
      href={getToolPath(tool)}
      className="feature-card group h-full min-w-0 hover:border-primary-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
    >
      <div className="w-10 h-10 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center mb-4 shrink-0">
        <ToolIcon name={tool.icon} />
      </div>
      <h3 className="feature-title group-hover:text-primary-600 transition-colors">{name}</h3>
      <p className="feature-description flex-grow">{summary}</p>
      <span className="mt-4 max-w-full break-words text-sm font-medium text-primary-600">{actionLabel} →</span>
    </LocalizedLink>
  );
}
