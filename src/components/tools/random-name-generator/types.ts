/** 支持的名字来源 */
export const SOURCE_IDS = [
  'en',
  'es',
  'pt',
  'fr',
  'de',
  'it',
  'nl',
  'pl',
  'sv',
  'hu',
  'vi',
  'th',
  'ar',
  'zh',
  'ja',
  'ko',
] as const;

export type SourceId = (typeof SOURCE_IDS)[number];
export type SourceChoice = SourceId | 'mixed';
export type Gender = 'female' | 'male';
export type GenderChoice = Gender | 'any';
export type OutputMode = 'full' | 'given' | 'surname';

/**
 * 数据文件里的原始格式：条目用逗号分隔，单个条目写作
 *   原文            拉丁字母来源
 *   原文=罗马字      非拉丁文字来源
 *   甲/乙           两种写法：波兰语姓氏为“男/女”，中文为“简体/繁体”
 */
export interface RawNameData {
  female: string;
  male: string;
  surnames: string;
}

export interface NameEntry {
  text: string;
  /** 第二种写法：波兰语姓氏的女性形式，或中文的繁体 */
  alt?: string;
  /** 罗马字，仅非拉丁文字来源有 */
  roman?: string;
}

export interface NameSource {
  id: SourceId;
  female: NameEntry[];
  male: NameEntry[];
  surnames: NameEntry[];
}

/** 一条生成结果（也是收藏的存储格式） */
export interface GeneratedName {
  source: SourceId;
  /** 完整显示文本（按来源的姓名顺序） */
  text: string;
  /** 完整罗马字；拉丁字母来源为空字符串 */
  roman: string;
  given: string;
  surname: string;
  /** 仅姓时为 null */
  gender: Gender | null;
}
