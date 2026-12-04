/** 在浏览器中下载文本文件 */
export function downloadText(filename: string, content: string, mimeType = 'text/plain'): void {
  // CSV 加 BOM，保证 Excel 正确识别 UTF-8（中文、日文等）
  const prefix = mimeType === 'text/csv' ? '﻿' : '';
  const blob = new Blob([prefix + content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/** CSV 单元格转义 */
export function csvCell(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** 复制文本到剪贴板，返回是否成功 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
