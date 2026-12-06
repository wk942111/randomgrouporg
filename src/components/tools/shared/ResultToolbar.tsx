'use client';

import { useState } from 'react';
import { copyText, downloadText } from '@/utils/download';

interface ResultToolbarProps {
  /** 复制和导出 TXT 使用的纯文本 */
  getText: () => string;
  /** 导出 CSV 的内容；不传则不显示 CSV 按钮 */
  getCsv?: () => string;
  /** 下载文件名（不含扩展名），如 random_pairs */
  fileName: string;
  labels: {
    copy: string;
    copied: string;
    exportTxt: string;
    exportCsv?: string;
  };
}

/** 结果区右上角的“复制 / 导出 TXT / 导出 CSV”按钮组 */
export function ResultToolbar({ getText, getCsv, fileName, labels }: ResultToolbarProps) {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    setIsCopied(await copyText(getText()));
    window.setTimeout(() => setIsCopied(false), 2000);
  };

  const buttonClass = 'btn btn-secondary text-sm py-2 px-4';

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={handleCopy} className={buttonClass}>
        {isCopied ? labels.copied : labels.copy}
      </button>
      <button
        type="button"
        onClick={() => downloadText(`${fileName}.txt`, getText())}
        className={buttonClass}
      >
        {labels.exportTxt}
      </button>
      {getCsv && labels.exportCsv && (
        <button
          type="button"
          onClick={() => downloadText(`${fileName}.csv`, getCsv(), 'text/csv')}
          className={buttonClass}
        >
          {labels.exportCsv}
        </button>
      )}
    </div>
  );
}
