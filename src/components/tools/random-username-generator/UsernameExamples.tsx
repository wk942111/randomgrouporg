import { getTranslations } from 'next-intl/server';
import { getLocalBank } from './banks';
import { ENGLISH_BANK } from './banks/en';
import { STYLES } from './types';
import { DEFAULT_LENGTH, generateUsernames, parseKeyword } from './usernames';

const EXAMPLES_PER_STYLE = 16;

/** 固定种子的伪随机数：只用于示例，保证每次构建的页面内容一致 */
function createSeededRandom(seed: number) {
  let state = seed;
  return (max: number): number => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 0x100000000) * max);
  };
}

interface UsernameExamplesProps {
  locale: string;
}

/**
 * 按风格列出示例用户名（服务端组件）：直接用同一套生成逻辑和默认设置产出，
 * 所以示例一定是工具能生成、并且通过过滤的。
 */
export async function UsernameExamples({ locale }: UsernameExamplesProps) {
  const t = await getTranslations({ locale, namespace: 'tools.usernameGenerator.ui' });
  const localBank = getLocalBank(locale);
  const banks = localBank ? [ENGLISH_BANK, localBank] : [ENGLISH_BANK];
  const sampleName = t('sampleName');
  // 每种语言用不同的种子，避免各语言页面出现同样的英文示例
  const localeSeed = Array.from(locale).reduce((sum, letter) => sum * 31 + letter.charCodeAt(0), 7);

  return (
    <section aria-labelledby="username-examples" className="card p-6 bg-white mt-8">
      <h2 id="username-examples" className="text-2xl font-bold text-neutral-900">
        {t('examplesTitle')}
      </h2>
      <p className="mt-2 text-neutral-600" dir="auto">
        {t('examplesIntro', { length: DEFAULT_LENGTH, name: sampleName })}
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        {STYLES.map((style, index) => {
          const names = generateUsernames(
            {
              style,
              keyword: style === 'professional' ? parseKeyword(sampleName, locale) : [],
              maxLength: DEFAULT_LENGTH,
              separator: '',
              letterCase: 'camel',
              hasNumber: false,
            },
            banks,
            undefined,
            EXAMPLES_PER_STYLE,
            createSeededRandom(localeSeed * 97 + index * 7919)
          );
          return (
            <div key={style} className="min-w-0">
              <h3 className="text-lg font-semibold text-neutral-900">
                {t(`examplesHeadings.${style}`)}
              </h3>
              <ul className="mt-3 columns-2 gap-6 text-sm text-neutral-700">
                {names.map((name) => (
                  <li key={name} className="break-inside-avoid break-all py-0.5">
                    <bdi dir="ltr">{name}</bdi>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
