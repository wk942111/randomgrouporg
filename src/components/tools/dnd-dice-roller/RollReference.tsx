import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { D20_PATH } from '@/config/tools';
import { abilityModifier, signed } from './d20Rules';
import { formulaStats, parseFormula } from './diceFormula';
import { formatNumber } from './formatNumber';

/** 常见掷骰：文案 key → 可直接粘贴到公式输入框的公式 */
const COMMON_ROLLS = [
  ['check', '1d20+4'],
  ['save', '1d20+3'],
  ['attack', '1d20+5'],
  ['initiative', '1d20+2'],
  ['advantage', '2d20kh1'],
  ['disadvantage', '2d20kl1'],
  ['abilityScore', '4d6dl1'],
  ['greatsword', '2d6+3'],
  ['greatswordCrit', '4d6+3'],
  ['potion', '2d4+2'],
  ['fireball', '8d6'],
  ['percentile', '1d100'],
] as const;

/** 属性值 1–30，修正值相同的合并为一行 */
const ABILITY_ROWS = [
  '1',
  ...Array.from({ length: 14 }, (_, index) => `${index * 2 + 2}–${index * 2 + 3}`),
  '30',
].map((range) => ({ range, modifier: abilityModifier(parseInt(range, 10)) }));

function statsOf(text: string) {
  const parsed = parseFormula(text);
  if (!parsed.ok) throw new Error(`Invalid formula: ${text}`);
  return formulaStats(parsed.formula);
}

/** 掷骰速查表与属性修正值对照表（服务端组件） */
export async function RollReference({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.dndDiceRoller.ui.reference' });
  const headCell = 'px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2 sm:px-3 py-2 align-top';
  const linkClass = 'font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800';

  return (
    <section aria-labelledby="dnd-roll-reference" className="card p-4 sm:p-6 bg-white mt-8">
      <h2 id="dnd-roll-reference" className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto">
        {t('title')}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600 break-words">{t('intro')}</p>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 min-w-0 overflow-x-auto">
          <table className="w-full text-sm text-neutral-700">
            <thead>
              <tr className="border-b border-neutral-200">
                <th scope="col" className={headCell}>{t('colRoll')}</th>
                <th scope="col" className={headCell}>{t('colFormula')}</th>
                <th scope="col" className={headCell}>{t('colRange')}</th>
                <th scope="col" className={headCell}>{t('colAverage')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {COMMON_ROLLS.map(([key, formula]) => {
                const { min, max, average } = statsOf(formula);
                return (
                  <tr key={key}>
                    <td dir="auto" className={`${cell} break-words hyphens-auto`}>{t(`rows.${key}`)}</td>
                    <td className={cell}>
                      <code dir="ltr" className="font-mono font-semibold text-neutral-900">{formula}</code>
                    </td>
                    <td className={`${cell} whitespace-nowrap tabular-nums`}>
                      <span dir="ltr">{`${min}–${max}`}</span>
                    </td>
                    <td className={`${cell} tabular-nums`}>{formatNumber(locale, average)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-neutral-900 break-words hyphens-auto">{t('modifierTitle')}</h3>
          <p className="mt-1 text-sm text-neutral-600 break-words">{t('modifierIntro')}</p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm text-neutral-700">
              <thead>
                <tr className="border-b border-neutral-200">
                  <th scope="col" className={headCell}>{t('colScore')}</th>
                  <th scope="col" className={headCell}>{t('colModifier')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {ABILITY_ROWS.map(({ range, modifier }) => (
                  <tr key={range}>
                    <td className="px-2 sm:px-3 py-1 tabular-nums whitespace-nowrap"><span dir="ltr">{range}</span></td>
                    <td className="px-2 sm:px-3 py-1 font-semibold tabular-nums whitespace-nowrap text-neutral-900">
                      <span dir="ltr">{signed(modifier)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-neutral-600">
        <span>{t('moreDice')}</span>
        <LocalizedLink href={D20_PATH} className={linkClass}>{t('linkD20')}</LocalizedLink>
        <LocalizedLink href="/dice-roller" className={linkClass}>{t('linkDice')}</LocalizedLink>
      </p>
    </section>
  );
}
