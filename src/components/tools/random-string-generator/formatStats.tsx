/** 统一使用 0–9 数字（阿拉伯语页面也一样），与生成结果保持一致 */
function formatter(locale: string, fractionDigits: number): Intl.NumberFormat {
  return new Intl.NumberFormat(locale, {
    numberingSystem: 'latn',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}

/** 信息熵保留一位小数，整数不带小数 */
export function formatBits(locale: string, bits: number): string {
  const rounded = Math.round(bits * 10) / 10;
  return formatter(locale, Number.isInteger(rounded) ? 0 : 1).format(rounded);
}

/** 较小的数完整显示，较大的数用科学计数法（三位有效数字） */
export function BigCount({ value, locale }: { value: bigint; locale: string }) {
  const digits = value.toString();
  if (digits.length <= 9) return <span dir="ltr">{formatter(locale, 0).format(value)}</span>;

  let exponent = digits.length - 1;
  let mantissa = Math.round(Number(digits.slice(0, 5)) / 100);
  if (mantissa === 1000) {
    mantissa = 100;
    exponent += 1;
  }
  return (
    <span dir="ltr" className="whitespace-nowrap">
      {/* 10 的整数次幂是精确值，不写约等号 */}
      {/^10*$/.test(digits) ? '' : '≈ '}
      {formatter(locale, 2).format(mantissa / 100)} × 10<sup>{exponent}</sup>
    </span>
  );
}
