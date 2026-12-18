import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { DND_RACE_IDS } from '@/utils/dndNameEngine';

const COMPARE_ROWS = ['uniqueness', 'consistency', 'campaignBatch'] as const;

const RACE_EXAMPLES: Record<(typeof DND_RACE_IDS)[number], string> = {
  elf: 'Aelindor Moonwhisper',
  dwarf: 'Thordrak Ironforge',
  tiefling: 'Malkor Embercreed',
  dragonborn: 'Krazesh Cinderscale',
  halfOrc: 'Grukash Tuskcleaver',
  halfling: 'Milo Greenbrook',
  gnome: 'Fizzin Coppergear',
  human: 'Aldric Brightward',
  drow: "Driz'or Shadowveil",
};

/**
 * 服务端深度参考模块：
 * D&D 5e SRD 九大经典种族音位与词根构词对照表、动态音素引擎 vs 静态名字表选型对比、
 * Web Crypto 加权音节状态机与零上传隐私边界说明，以及 D&D 工具集群互链。
 */
export async function DndNameGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.dndNameGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="dnd-name-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="dnd-name-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. D&D 9 Classic SRD Races Phonotactic & Morphological Table */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('raceTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colRace')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPhonemes')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStructure')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStyle')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRoles')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {DND_RACE_IDS.map((raceKey) => (
                <tr key={raceKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    <div>{t(`races.${raceKey}.name`)}</div>
                    <div
                      dir="ltr"
                      className="mt-0.5 text-xs font-normal font-mono text-primary-700 break-words"
                    >
                      {RACE_EXAMPLES[raceKey]}
                    </div>
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`races.${raceKey}.phonemes`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`races.${raceKey}.structure`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`races.${raceKey}.style`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`races.${raceKey}.roles`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Dynamic Phoneme Engine vs Static Name Array Comparison */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('compareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('compareColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColEngine')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColStatic')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {COMPARE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`compareRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start bg-primary-50/30`}>
                    {t(`compareRows.${rowKey}.engine`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.static`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Weighted Phoneme State Machine & Zero-Upload Privacy Boundary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algoTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algoBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-primary-900 break-words"
          >
            Onset(w) &rarr; Nucleus(w) &rarr; [Bridge &rarr; Nucleus]ₙ &rarr; Coda(gender) + Morpheme
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('privacyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
            {t('privacyBody')}
          </p>
        </div>
      </div>

      {/* 4. Related D&D & Fantasy Tool Cluster Links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/fantasy-name-generator" className={linkClass}>
          {t('linkFantasyName')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-dice-roller" className={linkClass}>
          {t('linkDndDice')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-stat-roller" className={linkClass}>
          {t('linkDndStat')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-shop-generator" className={linkClass}>
          {t('linkDndShop')}
        </LocalizedLink>
        <LocalizedLink href="/kingdom-name-generator" className={linkClass}>
          {t('linkKingdomName')}
        </LocalizedLink>
      </div>
    </section>
  );
}
