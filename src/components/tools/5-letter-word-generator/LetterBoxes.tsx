'use client';

import { useRef, useState, type KeyboardEvent, type MutableRefObject } from 'react';
import { WORD_LENGTH, getWordDir, toLetters, toUpper, type WordLang } from './words';

interface LetterBoxesProps {
  value: string[];
  onChange: (value: string[]) => void;
  lang: WordLang;
  /** 每个格子的读屏名称 */
  getBoxLabel: (number: number) => string;
  /** 供“清空”后把焦点放回第一个格子 */
  firstBoxRef: MutableRefObject<HTMLInputElement | null>;
}

/** 5 个单字母输入框：输入后自动跳到下一格，退格回到上一格，支持方向键和粘贴 */
export function LetterBoxes({ value, onChange, lang, getBoxLabel, firstBoxRef }: LetterBoxesProps) {
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  /** 输入法组字过程中的临时文本（如日语罗马字），确定后才写入 */
  const [draft, setDraft] = useState<{ index: number; text: string } | null>(null);
  const dir = getWordDir(lang);

  const focusBox = (index: number) => {
    const box = boxes.current[Math.min(WORD_LENGTH - 1, Math.max(0, index))];
    box?.focus();
    box?.select();
  };

  const setLetter = (index: number, letter: string) =>
    onChange(value.map((item, i) => (i === index ? letter : item)));

  /** 从 index 开始依次填入，返回填完后应聚焦的位置 */
  const fill = (index: number, letters: string[]) => {
    onChange(value.map((item, i) => letters[i - index] ?? item));
    return index + letters.length;
  };

  /** 返回下一个应聚焦的位置；没有写入字母时返回 null */
  const commit = (index: number, text: string, isComposing: boolean): number | null => {
    // 日语要等组字确定；其他语言组字时也立即写入，这样安卓键盘和拼音输入法也能自动跳格
    const letters = isComposing && lang === 'ja' ? [] : toLetters(text, lang);
    if (letters.length === 0) {
      setDraft(isComposing && text ? { index, text } : null);
      if (!text) setLetter(index, '');
      return null;
    }
    setDraft(null);
    // 格子里原有一个字母、又输入一个：保留新输入的
    const current = value[index];
    if (current && letters.length === 2 && letters.includes(current)) {
      return fill(index, [letters[0] === current ? letters[1] : letters[0]]);
    }
    return fill(index, letters);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (event.nativeEvent.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    const forward = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const backward = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';

    switch (event.key) {
      case 'Backspace':
        if (value[index]) {
          setLetter(index, '');
        } else if (index > 0) {
          setLetter(index - 1, '');
          focusBox(index - 1);
        }
        break;
      case 'Delete':
        setLetter(index, '');
        break;
      case forward:
      case ' ':
        focusBox(index + 1);
        break;
      case backward:
        focusBox(index - 1);
        break;
      case 'Home':
        focusBox(0);
        break;
      case 'End':
        focusBox(WORD_LENGTH - 1);
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  return (
    <div dir={dir} className="flex max-w-sm gap-2">
      {value.map((letter, index) => (
        <input
          key={index}
          ref={(element) => {
            boxes.current[index] = element;
            if (index === 0) firstBoxRef.current = element;
          }}
          type="text"
          value={draft?.index === index ? draft.text : toUpper(letter)}
          onChange={(event) => {
            const { isComposing } = event.nativeEvent as InputEvent;
            const next = commit(index, event.target.value, Boolean(isComposing));
            if (next !== null) focusBox(next);
          }}
          onCompositionEnd={(event) => {
            const box = event.currentTarget;
            const next = commit(index, box.value, false);
            // 点到别处也会结束组字，这时不要把焦点抢回来
            window.setTimeout(() => {
              if (next !== null && document.activeElement === box) focusBox(next);
            });
          }}
          onPaste={(event) => {
            event.preventDefault();
            const letters = toLetters(event.clipboardData.getData('text'), lang);
            if (letters.length > 0) focusBox(fill(index, letters));
          }}
          onKeyDown={(event) => handleKeyDown(event, index)}
          onFocus={(event) => event.target.select()}
          aria-label={getBoxLabel(index + 1)}
          lang={lang}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          className={`h-14 w-0 min-w-0 flex-1 rounded-lg border-2 text-center text-2xl font-bold text-neutral-900 outline-none focus:border-primary-500 focus:bg-primary-50 ${
            letter ? 'border-primary-300 bg-white' : 'border-neutral-200 bg-neutral-50'
          }`}
        />
      ))}
    </div>
  );
}
