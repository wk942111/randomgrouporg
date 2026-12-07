/** 最多三位小数，按语言使用逗号或点；统一用西文数字，与骰子点数保持一致 */
export function formatNumber(locale: string, value: number): string {
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: 3,
    useGrouping: false,
    numberingSystem: 'latn',
  }).format(value);
}
