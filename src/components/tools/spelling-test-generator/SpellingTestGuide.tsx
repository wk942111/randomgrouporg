import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface GradeGuideRow {
  key: 'k2' | 'g35' | 'g68' | 'enrichment';
  wordCount: string;
  speechRate: string;
}

const GRADE_GUIDE_ROWS: GradeGuideRow[] = [
  { key: 'k2', wordCount: '8–10', speechRate: '0.75×–0.85×' },
  { key: 'g35', wordCount: '12–15', speechRate: '0.85×–0.95×' },
  { key: 'g68', wordCount: '15–20', speechRate: '0.95×–1.05×' },
  { key: 'enrichment', wordCount: '20–25', speechRate: '1.00×–1.15×' },
];

const COMPARE_ROWS = ['memoryCue', 'validity', 'errorFeedback', 'bestUse'] as const;

/**
 * Server-rendered deep reference module for Spelling Test Generator:
 * 1. K-8 spelling test word count, speech rate, pitfalls & spaced-review reference table
 * 2. Random-order dictation vs. fixed-order recitation assessment validity comparison
 * 3. Fisher-Yates CSPRNG + Levenshtein diff + zero-upload child privacy boundary
 * 4. Internal cluster links to classroom and word tools
 */
export async function SpellingTestGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.spellingTestGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="spelling-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8 print:hidden"
    >
      <div className="min-w-0">
        <h2
          id="spelling-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. K-8 Grade Level Practice Reference Table */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('gradeTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colStage')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colWordCount')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSpeechRate')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colChallenges')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colReviewCycle')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {GRADE_GUIDE_ROWS.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`stages.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums">
                      {row.wordCount}
                    </span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="rounded bg-primary-50 px-1.5 py-0.5 text-xs font-mono text-primary-800 tabular-nums">
                      {row.speechRate}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`stages.${row.key}.challenges`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`stages.${row.key}.reviewCycle`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Random-Order Dictation vs. Fixed-Order Recitation Comparison */}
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
                  {t('compareColRandom')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColFixed')}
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
                    {t(`compareRows.${rowKey}.random`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.fixed`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Underlying Algorithms & Child-Privacy Zero-Upload Boundary */}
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
            Fisher-Yates (crypto.getRandomValues) + Levenshtein d(i, j)
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('privacyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
            {t('privacyBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            window.speechSynthesis · 100% browser-local · 0 server uploads
          </p>
        </div>
      </div>

      {/* 4. Internal Classroom Tool Links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-word-generator" className={linkClass}>
          {t('linkRandomWord')}
        </LocalizedLink>
        <LocalizedLink href="/5-letter-word-generator" className={linkClass}>
          {t('linkFiveLetter')}
        </LocalizedLink>
        <LocalizedLink href="/random-sentence-generator" className={linkClass}>
          {t('linkRandomSentence')}
        </LocalizedLink>
        <LocalizedLink href="/classroom-timer" className={linkClass}>
          {t('linkClassroomTimer')}
        </LocalizedLink>
      </div>
    </section>
  );
}
