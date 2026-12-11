'use client';

import { SIX_DIGIT_PATH } from '@/config/tools';
import { DigitNumberGenerator } from './DigitNumberGenerator';

/** 6 位随机数字生成器：复用通用 DigitNumberGenerator，支持 3+3 分组显示 */
export function SixDigitGenerator() {
  return (
    <DigitNumberGenerator
      digits={6}
      currentPath={SIX_DIGIT_PATH}
      uiNamespace="tools.numberGenerator.sixDigit.ui"
      fileName="random_6_digit_numbers"
      enableGrouping
    />
  );
}
