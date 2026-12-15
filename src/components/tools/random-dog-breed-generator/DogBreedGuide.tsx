import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const AKC_GROUP_KEYS = [
  'sporting',
  'hound',
  'working',
  'terrier',
  'toy',
  'nonSporting',
  'herding',
] as const;

const COMPARE_ROW_KEYS = ['space', 'exercise', 'grooming', 'bestFit'] as const;

/**
 * 服务端深度参考模块：
 * 1. AKC 7 大犬种分组核心历史职能、典型代表与活动量需求参考表
 * 2. 高能量工作/牧羊犬 vs 低运动量伴侣/玩具犬选型对比表
 * 3. Web Crypto 无偏 Fisher-Yates 采样机制与 100% 本地零上传隐私边界
 * 4. 相关工具集群互链（LocalizedLink）
 */
export async function DogBreedGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomDogBreedGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="dog-breed-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="dog-breed-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. AKC 7 大犬种分组参考表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('akcTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>{t('colGroup')}</th>
                <th scope="col" className={headCell}>{t('colPurpose')}</th>
                <th scope="col" className={headCell}>{t('colExamples')}</th>
                <th scope="col" className={headCell}>{t('colExercise')}</th>
                <th scope="col" className={headCell}>{t('colFamilyNote')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {AKC_GROUP_KEYS.map((key) => (
                <tr key={key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`akcRows.${key}.group`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`akcRows.${key}.purpose`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`akcRows.${key}.examples`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`akcRows.${key}.exercise`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`akcRows.${key}.familyNote`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 高能量工作/牧羊犬 vs 低运动量伴侣/玩具犬选型对比 */}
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
                <th scope="col" className={headCell}>{t('compareColFactor')}</th>
                <th scope="col" className={headCell}>{t('compareColHighEnergy')}</th>
                <th scope="col" className={headCell}>{t('compareColCompanion')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {COMPARE_ROW_KEYS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`compareRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.highEnergy`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.companion`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 无偏随机算法与 100% 本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            P(breed) = 1 / N_filtered · Fisher-Yates(crypto.getRandomValues)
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

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-animal-generator" className={linkClass}>
          {t('linkAnimalGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-name-generator" className={linkClass}>
          {t('linkNameGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-drawing-generator" className={linkClass}>
          {t('linkDrawingGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-fact-generator" className={linkClass}>
          {t('linkFactGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
