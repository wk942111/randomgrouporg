import type { ToolIconName } from '@/config/tools';

const ICON_PATHS: Record<ToolIconName, string[]> = {
  group: [
    'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z',
  ],
  pair: [
    'M8 11a3 3 0 100-6 3 3 0 000 6zM16 11a3 3 0 100-6 3 3 0 000 6z',
    'M2 20v-1a5 5 0 015-5h2a5 5 0 015 5v1M14.5 14H17a5 5 0 015 5v1',
  ],
  team: [
    'M12 11a3 3 0 100-6 3 3 0 000 6zM5 13a2 2 0 100-4 2 2 0 000 4zM19 13a2 2 0 100-4 2 2 0 000 4z',
    'M6 20v-1a6 6 0 0112 0v1M2 20v-.5A3.5 3.5 0 015.5 16M22 20v-.5a3.5 3.5 0 00-3.5-3.5',
  ],
  number: ['M5 9h15M4 15h15M10.5 3l-2 18M15.5 3l-2 18'],
  letter: ['M4 20L10 4h4l6 16M7 14h10'],
  globe: [
    'M12 21a9 9 0 100-18 9 9 0 000 18z',
    'M3.6 9h16.8M3.6 15h16.8M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9s1.3-6.5 3.8-9z',
  ],
  paw: [
    'M6.5 11a2 2 0 100-4 2 2 0 000 4zM17.5 11a2 2 0 100-4 2 2 0 000 4zM10 7a2 2 0 100-4 2 2 0 000 4zM14 7a2 2 0 100-4 2 2 0 000 4z',
    'M12 12c-3 0-6 3.5-6 6a3 3 0 003 3c1.2 0 2-.6 3-.6s1.8.6 3 .6a3 3 0 003-3c0-2.5-3-6-6-6z',
  ],
  cube: ['M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9'],
  timer: ['M12 22a8 8 0 100-16 8 8 0 000 16z', 'M12 10v4l2.5 1.5M10 2h4M19 6l-1.5 1.5'],
  seat: ['M4 4h4v4H4zM10 4h4v4h-4zM16 4h4v4h-4zM4 12h4v4H4zM10 12h4v4h-4zM16 12h4v4h-4zM8 21h8'],
  ball: [
    'M12 21a9 9 0 100-18 9 9 0 000 18z',
    'M3 12h18M12 3v18M5.6 5.6c2.2 1.8 3.4 4 3.4 6.4s-1.2 4.6-3.4 6.4M18.4 5.6C16.2 7.4 15 9.6 15 12s1.2 4.6 3.4 6.4',
  ],
};

interface ToolIconProps {
  name: ToolIconName;
  className?: string;
}

export function ToolIcon({ name, className = 'w-6 h-6' }: ToolIconProps) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      {ICON_PATHS[name].map((d) => (
        <path key={d} strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} />
      ))}
    </svg>
  );
}
