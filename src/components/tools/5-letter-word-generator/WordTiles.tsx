import { WORD_LENGTH, getWordDir, toUpper, type WordLang } from './words';

interface WordTilesProps {
  /** 5 个位置上的字母，空字符串显示为空格子 */
  letters: string[];
  lang: WordLang;
  isLarge?: boolean;
  isHighlighted?: boolean;
}

/** 一行 5 个字母格子，仅用于显示 */
export function WordTiles({ letters, lang, isLarge = false, isHighlighted = false }: WordTilesProps) {
  return (
    <span aria-hidden="true" dir={getWordDir(lang)} className="inline-flex gap-1.5">
      {Array.from({ length: WORD_LENGTH }, (_, index) => {
        const letter = letters[index] ?? '';
        return (
          <span
            key={index}
            className={`flex items-center justify-center rounded-md border-2 font-bold ${
              isLarge ? 'h-12 w-10 text-2xl sm:h-16 sm:w-16 sm:text-3xl' : 'h-11 w-10 text-xl sm:w-11'
            } ${
              !letter
                ? 'border-dashed border-neutral-300 bg-white'
                : isHighlighted
                  ? 'border-primary-600 bg-primary-600 text-white'
                  : 'border-neutral-300 bg-white text-neutral-900'
            }`}
          >
            {toUpper(letter)}
          </span>
        );
      })}
    </span>
  );
}
