'use client';

interface SurnameCardProps {
  surname: string;
  roman: string;
  /** 姓氏原文所属语言，帮助浏览器选择正确的字形 */
  lang: string;
  /** 与用户输入的名字搭配后的全名；没有输入时为空 */
  fullName: string;
  /** 姓氏下方的小字，如 “德语 · 职业” */
  caption: string;
  /** 含义、词根、同义姓氏、波兰语女性形式等说明行，没有的项不传 */
  meaning?: string;
  notes: string[];
  isFavorite: boolean;
  favoriteLabel: string;
  onToggleFavorite: () => void;
}

/** 单个姓氏：原文、罗马字、搭配预览、含义和收藏星标 */
export function SurnameCard({
  surname,
  roman,
  lang,
  fullName,
  caption,
  meaning,
  notes,
  isFavorite,
  favoriteLabel,
  onToggleFavorite,
}: SurnameCardProps) {
  return (
    <li className="flex items-start gap-2 rounded-lg bg-white p-3 shadow-sm min-w-0">
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-lg font-semibold text-neutral-900 break-words">
          <bdi lang={lang}>{surname}</bdi>
          {roman && (
            <>
              {' '}
              <bdi className="text-sm font-normal text-neutral-600">{roman}</bdi>
            </>
          )}
        </p>
        {fullName && (
          <p className="font-medium text-primary-700 break-words">
            <bdi>{fullName}</bdi>
          </p>
        )}
        <p dir="auto" className="text-xs text-neutral-500">
          {caption}
        </p>
        {meaning && (
          <p dir="auto" className="text-sm text-neutral-700 break-words">
            {meaning}
          </p>
        )}
        {notes.map((note) => (
          <p key={note} dir="auto" className="text-xs text-neutral-500 break-words">
            {note}
          </p>
        ))}
      </div>
      <button
        type="button"
        aria-pressed={isFavorite}
        aria-label={favoriteLabel}
        title={favoriteLabel}
        onClick={onToggleFavorite}
        className={`shrink-0 rounded-full p-2 transition-colors hover:bg-neutral-100 ${
          isFavorite ? 'text-amber-500' : 'text-neutral-400 hover:text-amber-500'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill={isFavorite ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth={2}
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z" />
        </svg>
      </button>
    </li>
  );
}
