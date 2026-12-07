'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { copyText } from '@/utils/download';
import { randomInt } from '@/utils/random';
import { OptionToggle } from '../shared/OptionToggle';
import { useFullscreen } from '../spin-the-wheel/useFullscreen';
import { capitalizeFirst } from '../would-you-rather-questions/questions';
import {
  AGE_FILTERS,
  CATEGORIES,
  CATEGORY_FILTERS,
  ageOf,
  buildPool,
  buildPrintHtml,
  shuffleDeck,
  toSentenceArgs,
  type AgeFilter,
  type CategoryFilter,
  type QuestionBank,
  type QuestionRef,
} from './kidsQuestions';

type Choice = 'a' | 'b';
type Mode = 'pick' | 'vote';
type Votes = Record<Choice, number>;

const NO_VOTES: Votes = { a: 0, b: 0 };
const OPTION_LETTER: Record<Choice, string> = { a: 'A', b: 'B' };

const chipClass = (isActive: boolean) =>
  `px-3 py-1.5 text-sm rounded-full border transition-colors ${
    isActive
      ? 'bg-primary-600 border-primary-600 text-white'
      : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
  }`;

export function KidsWouldYouRather() {
  const t = useTranslations('tools.wouldYouRatherKids.ui');
  const locale = useLocale();
  const bank = t.raw('questions') as QuestionBank;
  const followUps = t.raw('followUps') as string[];

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [age, setAge] = useState<AgeFilter>('all');
  const [mode, setMode] = useState<Mode>('pick');

  // 服务端与首次水合时使用未洗牌的顺序（第一题作为占位），挂载后再随机
  const [deck, setDeck] = useState<QuestionRef[]>(() => buildPool(bank, 'all', 'all'));
  const [position, setPosition] = useState(0);
  const [reshuffled, setReshuffled] = useState(false);

  const [choice, setChoice] = useState<Choice | null>(null);
  const [votes, setVotes] = useState<Votes>(NO_VOTES);
  const [followUp, setFollowUp] = useState<number | null>(null);

  const [isCopied, setIsCopied] = useState(false);
  const [isPopupBlocked, setIsPopupBlocked] = useState(false);
  const copyTimerRef = useRef<number>();

  const panelRef = useRef<HTMLDivElement>(null);
  const { isFullscreen, isPseudo, toggle: toggleFullscreen } = useFullscreen(panelRef);

  useEffect(() => {
    setDeck(shuffleDeck(buildPool(bank, 'all', 'all')));
    // 只在挂载时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);

  const current = deck[position];
  const question = bank[current.category][current.index];
  const totalVotes = votes.a + votes.b;
  const percentA = totalVotes > 0 ? Math.round((votes.a / totalVotes) * 100) : 0;
  const percent: Votes = { a: percentA, b: totalVotes > 0 ? 100 - percentA : 0 };

  // ---------- 出题 ----------

  const clearAnswers = () => {
    setChoice(null);
    setVotes(NO_VOTES);
    setFollowUp(null);
    setIsCopied(false);
  };

  const applyFilters = (nextCategory: CategoryFilter, nextAge: AgeFilter) => {
    if (nextCategory === category && nextAge === age) return;
    setCategory(nextCategory);
    setAge(nextAge);
    setDeck(shuffleDeck(buildPool(bank, nextCategory, nextAge), current));
    setPosition(0);
    setReshuffled(false);
    clearAnswers();
  };

  const handleNext = () => {
    clearAnswers();
    if (position + 1 < deck.length) {
      setPosition(position + 1);
      setReshuffled(false);
      return;
    }
    // 这一组题用完：重新洗牌并提示
    setDeck(shuffleDeck(deck, current));
    setPosition(0);
    setReshuffled(true);
  };

  // ---------- 选择、计票与追问 ----------

  const handleMode = (next: Mode) => {
    if (next === mode) return;
    setMode(next);
    clearAnswers();
  };

  /** 随机换一条追问，不与当前这条相同 */
  const nextFollowUp = () =>
    setFollowUp((previous) =>
      previous === null
        ? randomInt(followUps.length)
        : (previous + 1 + randomInt(followUps.length - 1)) % followUps.length
    );

  const addVote = (option: Choice, delta: 1 | -1) => {
    setVotes((previous) => ({ ...previous, [option]: Math.max(0, previous[option] + delta) }));
    if (followUp === null) nextFollowUp();
  };

  const handleCard = (option: Choice) => {
    if (mode === 'vote') {
      addVote(option, 1);
      return;
    }
    setChoice(option);
    if (followUp === null) nextFollowUp();
  };

  const handleResetVotes = () => {
    setVotes(NO_VOTES);
    setFollowUp(null);
  };

  // ---------- 复制与打印 ----------

  const handleCopy = async () => {
    const ok = await copyText(t('copyFormat', toSentenceArgs(question, locale)));
    setIsCopied(ok);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setIsCopied(false), 2000);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    setIsPopupBlocked(!printWindow);
    if (!printWindow) return;

    const pool = buildPool(bank, category, age);
    const sections = CATEGORIES.map((item) => ({
      title: t(`listHeadings.${item}`),
      questions: pool
        .filter((ref) => ref.category === item)
        .map(({ index }) => ({
          a: capitalizeFirst(bank[item][index].a, locale),
          b: capitalizeFirst(bank[item][index].b, locale),
        })),
    })).filter((section) => section.questions.length > 0);

    printWindow.document.open();
    printWindow.document.write(
      buildPrintHtml(
        t('listTitle'),
        t('prompt'),
        sections,
        document.documentElement.lang || locale,
        document.documentElement.dir || 'ltr'
      )
    );
    printWindow.document.close();
  };

  // ---------- 渲染 ----------

  const renderOption = (option: Choice) => {
    const letter = OPTION_LETTER[option];
    const isChosen = choice === option;
    const isOther = choice !== null && !isChosen;
    return (
      <div className="min-w-0 flex flex-1 flex-col gap-2">
        <button
          type="button"
          aria-pressed={mode === 'pick' ? isChosen : undefined}
          onClick={() => handleCard(option)}
          className={`w-full flex-1 rounded-2xl border-2 p-4 sm:p-5 text-start flex flex-col gap-2 transition motion-reduce:transition-none focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200 ${
            isFullscreen ? 'min-h-[22vh]' : 'min-h-[130px] md:min-h-[200px]'
          } ${
            isChosen
              ? 'border-primary-600 bg-primary-50 shadow-md'
              : isOther
                ? 'border-neutral-200 bg-white opacity-60 hover:opacity-100'
                : 'border-neutral-200 bg-white hover:border-primary-300 hover:shadow-sm'
          }`}
        >
          <span className="flex min-h-[2.25rem] items-center justify-between gap-2">
            <span
              aria-hidden="true"
              className={`h-9 w-9 shrink-0 rounded-full flex items-center justify-center text-base font-bold ${
                isChosen ? 'bg-primary-600 text-white' : 'bg-primary-100 text-primary-700'
              }`}
            >
              {letter}
            </span>
            {isChosen && (
              <span className="rounded-full bg-primary-600 px-3 py-1 text-xs font-medium text-white">
                {t('yourChoice')}
              </span>
            )}
          </span>
          <span
            className={`w-full min-w-0 flex-1 flex items-center font-semibold text-neutral-900 ${
              isFullscreen ? 'leading-tight' : 'text-xl'
            }`}
            style={isFullscreen ? { fontSize: 'max(1.5rem, min(4vw, 7.5vh))' } : undefined}
          >
            <span className="min-w-0 break-words hyphens-auto">
              {capitalizeFirst(question[option], locale)}
            </span>
          </span>
        </button>

        {mode === 'vote' && (
          <div className="flex items-center justify-between gap-2 rounded-xl bg-neutral-50 p-1.5">
            <button
              type="button"
              onClick={() => addVote(option, -1)}
              disabled={votes[option] === 0}
              aria-label={t('removeVote', { option: letter })}
              className="h-10 w-10 shrink-0 rounded-full border border-neutral-200 bg-white text-xl text-neutral-700 hover:border-primary-300 disabled:opacity-40"
            >
              −
            </button>
            <span
              className={`font-bold tabular-nums text-neutral-900 ${isFullscreen ? 'text-4xl' : 'text-2xl'}`}
            >
              {votes[option]}
            </span>
            <button
              type="button"
              onClick={() => addVote(option, 1)}
              aria-label={t('addVote', { option: letter })}
              dir="ltr"
              className="h-10 shrink-0 rounded-full bg-primary-600 px-4 font-bold text-white hover:bg-primary-700"
            >
              +1
            </button>
          </div>
        )}
      </div>
    );
  };

  const panelClass = isPseudo
    ? 'fixed inset-0 z-[100] overflow-auto p-4 sm:p-6'
    : isFullscreen
      ? 'h-full w-full overflow-auto p-4 sm:p-6'
      : '';

  return (
    <div className="card p-4 sm:p-6 bg-white" style={isPseudo ? { transform: 'none' } : undefined}>
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 题目与计票（可全屏投影） */}
        <div className="lg:w-2/3 min-w-0">
          <div ref={panelRef} className={`bg-white flex flex-col gap-4 ${panelClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                className={`text-neutral-900 ${
                  isFullscreen ? 'text-3xl sm:text-4xl font-bold' : 'text-lg font-medium'
                }`}
              >
                {t('prompt')}
              </h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-neutral-500">
                <span>{t('counter', { current: position + 1, total: deck.length })}</span>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="btn btn-secondary text-sm py-1.5 px-3"
                >
                  {isFullscreen ? t('exitFullscreenButton') : t('fullscreenButton')}
                </button>
              </div>
            </div>

            <div
              aria-live="polite"
              className={`flex flex-col md:flex-row items-stretch gap-2 md:gap-3 ${isFullscreen ? 'flex-1' : ''}`}
            >
              {renderOption('a')}
              <div className="flex items-center justify-center shrink-0">
                <span className="h-10 min-w-[2.5rem] px-2.5 rounded-full bg-neutral-900 text-white text-sm font-bold flex items-center justify-center whitespace-nowrap">
                  {t('or')}
                </span>
              </div>
              {renderOption('b')}
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleNext}
                className={`btn btn-primary flex-1 sm:flex-none sm:min-w-[200px] ${isFullscreen ? 'text-lg py-4' : ''}`}
              >
                {t('nextButton')}
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className={`btn btn-secondary flex-1 sm:flex-none ${isFullscreen ? 'text-lg py-4' : ''}`}
              >
                {isCopied ? t('copied') : t('copyButton')}
              </button>
            </div>

            {mode === 'vote' && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm text-neutral-600">
                  <span>{t('votesTotal', { count: totalVotes })}</span>
                  <button
                    type="button"
                    onClick={handleResetVotes}
                    disabled={totalVotes === 0}
                    className="underline underline-offset-2 hover:text-primary-600 disabled:opacity-50"
                  >
                    {t('resetVotes')}
                  </button>
                </div>
                <div className="flex h-4 overflow-hidden rounded-full bg-neutral-100" aria-hidden="true">
                  <div className="bg-primary-600" style={{ width: `${percent.a}%` }} />
                  <div className="bg-accent-500" style={{ width: `${percent.b}%` }} />
                </div>
                <div
                  className={`flex justify-between gap-4 font-bold tabular-nums ${isFullscreen ? 'text-3xl' : 'text-lg'}`}
                >
                  <span className="text-primary-700">
                    A <bdi>{percent.a}%</bdi>
                  </span>
                  <span className="text-accent-700">
                    B <bdi>{percent.b}%</bdi>
                  </span>
                </div>
              </div>
            )}

            {/* 追问：固定最小高度，避免选择后下方内容跳动 */}
            <div
              aria-live="polite"
              className="min-h-[104px] rounded-xl bg-primary-50 px-4 py-3 flex flex-col items-center justify-center gap-1 text-center"
            >
              {followUp === null ? (
                <p dir="auto" className="text-sm text-neutral-600">
                  {mode === 'vote' ? t('voteHint') : t('pickHint')}
                </p>
              ) : (
                <>
                  <p className="text-xs font-medium text-primary-700">{t('followUpLabel')}</p>
                  <p
                    className={`font-semibold text-neutral-900 ${isFullscreen ? 'text-2xl sm:text-3xl' : 'text-lg'}`}
                  >
                    {followUps[followUp]}
                  </p>
                  <button
                    type="button"
                    onClick={nextFollowUp}
                    className="text-sm text-primary-600 underline underline-offset-2 hover:text-primary-700"
                  >
                    {t('anotherFollowUp')}
                  </button>
                </>
              )}
            </div>

            {reshuffled && (
              <p
                role="status"
                className="rounded-lg border border-primary-200 px-4 py-3 text-sm text-primary-700"
              >
                {t('reshuffled')}
              </p>
            )}
          </div>
        </div>

        {/* 设置 */}
        <div className="lg:w-1/3 min-w-0 space-y-6">
          <OptionToggle<Mode>
            label={t('modeLabel')}
            value={mode}
            options={[
              { value: 'pick', label: t('modes.pick') },
              { value: 'vote', label: t('modes.vote') },
            ]}
            onChange={handleMode}
          />

          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">{t('categoryLabel')}</legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_FILTERS.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={value === category}
                  onClick={() => applyFilters(value, age)}
                  className={chipClass(value === category)}
                >
                  {t(`categories.${value}`)}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">{t('ageLabel')}</legend>
            <div className="flex flex-wrap gap-2">
              {AGE_FILTERS.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={value === age}
                  onClick={() => applyFilters(category, value)}
                  className={chipClass(value === age)}
                >
                  {t(`ages.${value}`)}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="space-y-2 border-t border-neutral-200 pt-4">
            <p className="text-sm text-neutral-500">{t('printHint', { count: deck.length })}</p>
            <button type="button" onClick={handlePrint} className="btn btn-secondary text-sm py-2 px-4">
              {t('printButton')}
            </button>
            {isPopupBlocked && (
              <p role="alert" className="text-sm text-red-600">
                {t('popupBlocked')}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
