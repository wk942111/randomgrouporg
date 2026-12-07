'use client';

import { useEffect, useRef, useState } from 'react';
import { copyText } from '@/utils/download';

interface CopyButtonProps {
  getText: () => string;
  label: string;
  copiedLabel: string;
}

/** 单个复制按钮，复制成功后短暂显示提示 */
export function CopyButton({ getText, label, copiedLabel }: CopyButtonProps) {
  const [isCopied, setIsCopied] = useState(false);
  const timerRef = useRef<number>();

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleCopy = async () => {
    setIsCopied(await copyText(getText()));
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <button type="button" onClick={handleCopy} className="btn btn-secondary text-sm py-2 px-4">
      {isCopied ? copiedLabel : label}
    </button>
  );
}
