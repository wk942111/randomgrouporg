'use client';

import { useEffect, useRef, useState } from 'react';
import { copyText } from '@/utils/download';

/** 点击单词复制，copiedWord 在 2 秒后清空 */
export function useCopyWord() {
  const [copiedWord, setCopiedWord] = useState<string | null>(null);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copyWord = async (word: string) => {
    if (!(await copyText(word))) return;
    setCopiedWord(word);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopiedWord(null), 2000);
  };

  return { copiedWord, copyWord };
}
