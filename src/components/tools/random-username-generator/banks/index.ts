import type { WordBank } from '../types';
import { AR_BANK } from './ar';
import { DE_BANK } from './de';
import { ES_BANK } from './es';
import { FR_BANK } from './fr';
import { HU_BANK } from './hu';
import { IT_BANK } from './it';
import { JA_BANK } from './ja';
import { KO_BANK } from './ko';
import { NL_BANK } from './nl';
import { PL_BANK } from './pl';
import { PT_BANK } from './pt';
import { SV_BANK } from './sv';
import { TH_BANK } from './th';
import { VI_BANK } from './vi';
import { ZH_BANK } from './zh';
import { ZH_HANT_BANK } from './zh-Hant';

const LOCAL_BANKS: Record<string, WordBank> = {
  ar: AR_BANK,
  de: DE_BANK,
  es: ES_BANK,
  fr: FR_BANK,
  hu: HU_BANK,
  it: IT_BANK,
  ja: JA_BANK,
  ko: KO_BANK,
  nl: NL_BANK,
  pl: PL_BANK,
  pt: PT_BANK,
  sv: SV_BANK,
  th: TH_BANK,
  vi: VI_BANK,
  zh: ZH_BANK,
  'zh-Hant': ZH_HANT_BANK,
};

/**
 * 当前语言的本地词库；英语页面没有。
 * 只在服务端调用并作为 props 传给客户端，避免把全部语言的词库打进浏览器代码。
 */
export const getLocalBank = (locale: string): WordBank | undefined => LOCAL_BANKS[locale];
