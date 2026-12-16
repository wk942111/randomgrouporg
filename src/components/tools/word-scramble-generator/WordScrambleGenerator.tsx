'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { copyText } from '@/utils/download';
import {
  buildWorksheetCsv,
  buildWorksheetText,
  CaseMode,
  decodeSharePayload,
  DEFAULT_INITIAL_ITEMS,
  DEFAULT_INITIAL_WORDS,
  encodeSharePayload,
  formatElapsedTime,
  generateScrambleList,
  isAnswerCorrect,
  MAX_WORDS,
  parseWordList,
  SCRAMBLE_HASH_PREFIX,
  ScrambleItem,
  WORD_BANK_IDS,
  WORD_BANKS,
  WordBankId,
  wordScrambleShareHash,
} from '@/utils/wordScramble';

type ToolMode = 'worksheet' | 'challenge';
type ChallengeLayout = 'single' | 'list';

export function WordScrambleGenerator() {
  const t = useTranslations('tools.wordScrambleGenerator.ui');

  const [rawInput, setRawInput] = useState<string>(() => DEFAULT_INITIAL_WORDS.join('\n'));
  const [worksheetTitle, setWorksheetTitle] = useState<string>('');
  const [mode, setMode] = useState<ToolMode>('worksheet');
  const [challengeLayout, setChallengeLayout] = useState<ChallengeLayout>('single');
  const [caseMode, setCaseMode] = useState<CaseMode>('upper');
  const [keepFirstLetter, setKeepFirstLetter] = useState<boolean>(false);
  const [shuffleOrder, setShuffleOrder] = useState<boolean>(true);
  const [items, setItems] = useState<ScrambleItem[]>(() => [...DEFAULT_INITIAL_ITEMS]);
  const [showAnswerKey, setShowAnswerKey] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [shareCopied, setShareCopied] = useState<boolean>(false);
  const [loadedFromShare, setLoadedFromShare] = useState<boolean>(false);

  // 在线互动拼词挑战状态
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [guesses, setGuesses] = useState<Record<number, string>>({});
  const [solvedMap, setSolvedMap] = useState<Record<number, boolean>>({});
  const [wrongMap, setWrongMap] = useState<Record<number, boolean>>({});
  const [hintRevealed, setHintRevealed] = useState<Record<number, boolean>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  const parsedInput = useMemo(() => parseWordList(rawInput, MAX_WORDS), [rawInput]);

  const resetChallengeProgress = () => {
    setActiveIndex(0);
    setGuesses({});
    setSolvedMap({});
    setWrongMap({});
    setHintRevealed({});
    setElapsedSeconds(0);
    setTimerRunning(false);
  };

  // 客户端读取隐私 Hash 分享题单（避免 SSR 水合不一致）
  useEffect(() => {
    const token = wordScrambleShareHash.read();
    if (!token) return;
    const payload = decodeSharePayload(token);
    if (!payload) return;

    wordScrambleShareHash.remember(token);
    setRawInput(payload.words.join('\n'));
    setKeepFirstLetter(payload.keepFirstLetter);
    setCaseMode(payload.caseMode);
    if (payload.title) setWorksheetTitle(payload.title);
    setItems(
      generateScrambleList(payload.words, {
        keepFirstLetter: payload.keepFirstLetter,
        caseMode: payload.caseMode,
        shuffleOrder: false,
      }),
    );
    setLoadedFromShare(true);
    setErrorMessage('');
  }, []);

  const solvedCount = useMemo(
    () => items.reduce((acc, _item, idx) => acc + (solvedMap[idx] ? 1 : 0), 0),
    [items, solvedMap],
  );
  const allSolved = items.length > 0 && solvedCount === items.length;

  // 挑战计时器
  useEffect(() => {
    if (!timerRunning || mode !== 'challenge' || allSolved) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, mode, allSolved]);

  const runGenerate = (
    sourceWords: readonly string[],
    nextKeepFirst = keepFirstLetter,
    nextCaseMode = caseMode,
    nextShuffle = shuffleOrder,
  ) => {
    if (sourceWords.length === 0) {
      setErrorMessage(t('errorEmptyList'));
      return;
    }
    setErrorMessage('');
    setLoadedFromShare(false);
    const nextItems = generateScrambleList(sourceWords, {
      keepFirstLetter: nextKeepFirst,
      caseMode: nextCaseMode,
      shuffleOrder: nextShuffle,
    });
    setItems(nextItems);
    resetChallengeProgress();
  };

  const handleLoadBank = (bankId: WordBankId) => {
    const words = WORD_BANKS[bankId];
    setRawInput(words.join('\n'));
    runGenerate(words);
  };

  const handleCaseModeChange = (nextCase: CaseMode) => {
    setCaseMode(nextCase);
    if (parsedInput.words.length > 0) {
      runGenerate(parsedInput.words, keepFirstLetter, nextCase, shuffleOrder);
    }
  };

  const handleKeepFirstChange = (checked: boolean) => {
    setKeepFirstLetter(checked);
    if (parsedInput.words.length > 0) {
      runGenerate(parsedInput.words, checked, caseMode, shuffleOrder);
    }
  };

  const handleClear = () => {
    setRawInput('');
    setWorksheetTitle('');
    setItems([]);
    setErrorMessage('');
    setLoadedFromShare(false);
    wordScrambleShareHash.forget();
    resetChallengeProgress();
  };

  const handleShareLink = async () => {
    const words = parsedInput.words.length > 0 ? parsedInput.words : items.map((i) => i.original);
    if (words.length === 0) {
      setErrorMessage(t('errorEmptyList'));
      return;
    }
    const token = encodeSharePayload({
      words,
      keepFirstLetter,
      caseMode,
      title: worksheetTitle,
    });
    if (!token) return;

    wordScrambleShareHash.remember(token);
    const shareUrl = `${window.location.origin}${window.location.pathname}${SCRAMBLE_HASH_PREFIX}${token}`;
    const ok = await copyText(shareUrl);
    if (ok) {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2500);
    }
  };

  const handleGuessChange = (index: number, value: string) => {
    if (!timerRunning && !allSolved) {
      setTimerRunning(true);
    }
    setGuesses((prev) => ({ ...prev, [index]: value }));
    setWrongMap((prev) => ({ ...prev, [index]: false }));

    const item = items[index];
    if (item && isAnswerCorrect(value, item.original)) {
      setSolvedMap((prev) => ({ ...prev, [index]: true }));
    }
  };

  const handleCheckSingle = (index: number) => {
    const item = items[index];
    if (!item) return;
    if (!timerRunning && !allSolved) setTimerRunning(true);

    const guess = guesses[index] ?? '';
    if (isAnswerCorrect(guess, item.original)) {
      setSolvedMap((prev) => ({ ...prev, [index]: true }));
      setWrongMap((prev) => ({ ...prev, [index]: false }));
      if (challengeLayout === 'single' && index < items.length - 1) {
        window.setTimeout(() => {
          setActiveIndex((prev) => (prev === index ? Math.min(items.length - 1, prev + 1) : prev));
        }, 350);
      }
    } else {
      setWrongMap((prev) => ({ ...prev, [index]: true }));
    }
  };

  const handleRevealHint = (index: number) => {
    if (!timerRunning && !allSolved) setTimerRunning(true);
    setHintRevealed((prev) => ({ ...prev, [index]: true }));
  };

  const handlePrint = () => {
    window.print();
  };

  const effectiveWorksheetTitle = worksheetTitle.trim() || t('defaultWorksheetTitle');

  const getExportText = () =>
    buildWorksheetText(items, {
      title: effectiveWorksheetTitle,
      answerKeyHeading: t('answerKeyTitle'),
      includeAnswers: showAnswerKey,
    });

  const getExportCsv = () =>
    buildWorksheetCsv(items, {
      index: t('csvIndex'),
      scrambled: t('csvScrambled'),
      answer: t('csvAnswer'),
      hint: t('csvHint'),
      letters: t('csvLetters'),
    });

  const currentItem = items[activeIndex];

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 min-w-0">
        {/* 左侧配置区（打印时隐藏） */}
        <div className="w-full lg:w-2/5 min-w-0 space-y-5 print:hidden">
          {/* 内置学科/节日词库快选 */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('wordBanksLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {WORD_BANK_IDS.map((bankId) => (
                <button
                  key={bankId}
                  type="button"
                  onClick={() => handleLoadBank(bankId)}
                  className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 transition-colors"
                >
                  {t(`bank_${bankId}`)}
                </button>
              ))}
            </div>
          </div>

          {/* 自定义词表输入框 */}
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="scramble-word-input"
                dir="auto"
                className="text-sm font-medium text-neutral-700 break-words"
              >
                {t('wordListLabel')}
              </label>
              <span dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                {t('wordCountBadge', { count: parsedInput.words.length, max: MAX_WORDS })}
              </span>
            </div>
            <textarea
              id="scramble-word-input"
              rows={7}
              dir="auto"
              value={rawInput}
              onChange={(e) => {
                setRawInput(e.target.value);
                if (errorMessage) setErrorMessage('');
              }}
              placeholder={t('wordListPlaceholder')}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t('wordListHint', { max: MAX_WORDS })}
            </p>
            {parsedInput.truncated && (
              <p dir="auto" className="text-xs font-medium text-amber-700 break-words">
                {t('truncatedNotice', { max: MAX_WORDS })}
              </p>
            )}
          </div>

          {/* 作业卷标题（可选） */}
          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="scramble-worksheet-title"
              dir="auto"
              className="block text-sm font-medium text-neutral-700 break-words"
            >
              {t('worksheetTitleLabel')}
            </label>
            <input
              id="scramble-worksheet-title"
              type="text"
              dir="auto"
              maxLength={80}
              value={worksheetTitle}
              onChange={(e) => setWorksheetTitle(e.target.value)}
              placeholder={t('worksheetTitlePlaceholder')}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          {/* 字母大小写排版 */}
          <OptionToggle<CaseMode>
            label={t('caseModeLabel')}
            value={caseMode}
            onChange={handleCaseModeChange}
            options={[
              { value: 'upper', label: t('caseUpper') },
              { value: 'lower', label: t('caseLower') },
              { value: 'preserve', label: t('casePreserve') },
            ]}
          />

          {/* 难度与排序选项 */}
          <div className="space-y-2.5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 min-w-0">
            <label className="flex items-start gap-2.5 cursor-pointer min-w-0">
              <input
                type="checkbox"
                checked={keepFirstLetter}
                onChange={(e) => handleKeepFirstChange(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span dir="auto" className="text-sm text-neutral-800 break-words">
                {t('keepFirstLetterLabel')}
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer min-w-0">
              <input
                type="checkbox"
                checked={shuffleOrder}
                onChange={(e) => setShuffleOrder(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span dir="auto" className="text-sm text-neutral-800 break-words">
                {t('shuffleOrderLabel')}
              </span>
            </label>
          </div>

          {errorMessage && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 break-words"
            >
              {errorMessage}
            </p>
          )}

          {/* 主操作按钮组 */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => runGenerate(parsedInput.words)}
              className="btn btn-primary flex-1 min-w-[140px]"
            >
              {t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleShareLink}
              className="btn btn-secondary text-sm py-2 px-3.5"
            >
              {shareCopied ? t('shareCopied') : t('shareButton')}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-secondary text-sm py-2 px-3.5"
            >
              {t('clearButton')}
            </button>
          </div>
        </div>

        {/* 右侧结果与双模式展示区 */}
        <div className="w-full lg:w-3/5 min-w-0 space-y-4">
          {/* 模式切换与导出栏（打印时隐藏） */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4 print:hidden">
            <OptionToggle<ToolMode>
              label={t('modeLabel')}
              value={mode}
              onChange={(nextMode) => setMode(nextMode)}
              options={[
                { value: 'worksheet', label: t('modeWorksheet') },
                { value: 'challenge', label: t('modeChallenge') },
              ]}
            />
          </div>

          {loadedFromShare && (
            <div
              dir="auto"
              className="rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-2 text-xs text-primary-900 break-words print:hidden"
            >
              {t('sharedLoadedBanner')}
            </div>
          )}

          {/* 顶部工具栏 */}
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {mode === 'worksheet' ? t('resultsWorksheetTitle') : t('resultsChallengeTitle')}
            </h2>

            {items.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <ResultToolbar
                  getText={getExportText}
                  getCsv={getExportCsv}
                  fileName="word-scramble-worksheet"
                  labels={{
                    copy: t('copyButton'),
                    copied: t('copied'),
                    exportTxt: t('exportTxt'),
                    exportCsv: t('exportCsv'),
                  }}
                />
                {mode === 'worksheet' && (
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="btn btn-secondary text-sm py-2 px-4"
                  >
                    {t('printButton')}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* 实时播报结果容器 */}
          <div aria-live="polite" className="min-w-0">
            {items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/70 p-8 text-center">
                <p dir="auto" className="text-sm text-neutral-600 break-words">
                  {t('emptyState')}
                </p>
              </div>
            ) : mode === 'worksheet' ? (
              /* ==================== 模式 1：可打印作业卷模式 ==================== */
              <div className="space-y-5 min-w-0">
                <div className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5 print:border-0 print:p-0">
                  {/* 作业卷抬头文件头 */}
                  <div className="border-b border-neutral-200 pb-3 mb-4 space-y-2">
                    <h3
                      dir="auto"
                      className="text-base sm:text-lg font-bold text-neutral-900 break-words"
                    >
                      {effectiveWorksheetTitle}
                    </h3>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-neutral-600">
                      <span dir="auto">{t('worksheetNameLine')}</span>
                      <span dir="auto">{t('worksheetDateLine')}</span>
                    </div>
                  </div>

                  {/* 编号打乱词 + 书写横线列表 */}
                  <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {items.map((item, idx) => (
                      <li
                        key={item.id}
                        className="rounded-lg border border-neutral-200 bg-neutral-50/40 p-3 min-w-0 print:break-inside-avoid print:border-neutral-300 print:bg-white"
                      >
                        <div className="flex items-baseline justify-between gap-2 min-w-0">
                          <div className="flex items-baseline gap-2 min-w-0">
                            <span
                              dir="ltr"
                              className="text-xs font-semibold text-neutral-500 tabular-nums shrink-0"
                            >
                              {idx + 1}.
                            </span>
                            <span
                              dir="auto"
                              className="text-base font-bold tracking-wider text-neutral-900 break-all"
                            >
                              {item.scrambled}
                            </span>
                          </div>
                          <span
                            dir="ltr"
                            className="text-[11px] text-neutral-500 tabular-nums shrink-0"
                          >
                            {t('letterCountShort', { count: item.charCount })}
                          </span>
                        </div>
                        <div
                          aria-hidden="true"
                          className="mt-4 border-b-2 border-dashed border-neutral-300 h-3"
                        />
                      </li>
                    ))}
                  </ol>
                </div>

                {/* 独立可折叠答案页 */}
                <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 min-w-0 print:bg-white print:border-neutral-300">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                      {t('answerKeyTitle')}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowAnswerKey((prev) => !prev)}
                      aria-expanded={showAnswerKey}
                      className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2 print:hidden"
                    >
                      {showAnswerKey ? t('hideAnswerKey') : t('showAnswerKey')}
                    </button>
                  </div>

                  {showAnswerKey ? (
                    <ol className="mt-3 grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-3 gap-2 text-sm">
                      {items.map((item, idx) => (
                        <li
                          key={`ans-${item.id}`}
                          className="flex items-baseline gap-1.5 rounded-md bg-white px-2.5 py-1.5 border border-neutral-200/80 min-w-0"
                        >
                          <span
                            dir="ltr"
                            className="text-xs font-medium text-neutral-500 tabular-nums shrink-0"
                          >
                            {idx + 1}.
                          </span>
                          <span dir="auto" className="font-medium text-neutral-900 break-words">
                            {item.original}
                          </span>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p dir="auto" className="mt-1.5 text-xs text-neutral-500 break-words print:hidden">
                      {t('answerKeyCollapsedHint')}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              /* ==================== 模式 2：在线互动拼词挑战 ==================== */
              <div className="space-y-4 min-w-0">
                {/* 计分、计时与布局切换栏 */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="rounded-lg bg-white border border-neutral-200 px-3 py-1.5">
                      <span dir="auto" className="text-xs text-neutral-500 me-1.5">
                        {t('scoreLabel')}
                      </span>
                      <span
                        dir="ltr"
                        className="text-sm font-bold text-primary-700 tabular-nums"
                      >
                        {solvedCount} / {items.length}
                      </span>
                    </div>
                    <div className="rounded-lg bg-white border border-neutral-200 px-3 py-1.5">
                      <span dir="auto" className="text-xs text-neutral-500 me-1.5">
                        {t('timerLabel')}
                      </span>
                      <span
                        dir="ltr"
                        className="text-sm font-bold text-neutral-900 tabular-nums"
                      >
                        {formatElapsedTime(elapsedSeconds)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => setChallengeLayout('single')}
                        aria-pressed={challengeLayout === 'single'}
                        className={`px-2.5 py-1 text-xs rounded-md transition-colors ${
                          challengeLayout === 'single'
                            ? 'bg-primary-600 text-white font-medium'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        {t('layoutSingle')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setChallengeLayout('list')}
                        aria-pressed={challengeLayout === 'list'}
                        className={`px-2.5 py-1 text-xs rounded-md transition-colors ${
                          challengeLayout === 'list'
                            ? 'bg-primary-600 text-white font-medium'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        {t('layoutList')}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={resetChallengeProgress}
                      className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                    >
                      {t('resetChallengeButton')}
                    </button>
                  </div>
                </div>

                {/* 通关完成提示 */}
                {allSolved && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center space-y-2">
                    <p dir="auto" className="text-base font-bold text-emerald-900 break-words">
                      {t('challengeCompleteTitle')}
                    </p>
                    <p dir="auto" className="text-sm text-emerald-800 break-words">
                      {t('challengeCompleteSummary', {
                        score: `${solvedCount}/${items.length}`,
                        time: formatElapsedTime(elapsedSeconds),
                      })}
                    </p>
                  </div>
                )}

                {challengeLayout === 'single' && currentItem ? (
                  /* 逐题作答卡片 */
                  <div className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5 space-y-4 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
                      <span dir="ltr" className="font-semibold tabular-nums">
                        {t('questionProgress', {
                          current: activeIndex + 1,
                          total: items.length,
                        })}
                      </span>
                      <span dir="ltr" className="tabular-nums">
                        {t('letterCountShort', { count: currentItem.charCount })}
                      </span>
                    </div>

                    <div className="rounded-xl bg-primary-50/60 border border-primary-100 py-5 px-3 text-center">
                      <p
                        dir="auto"
                        className="text-2xl sm:text-3xl font-extrabold tracking-widest text-primary-900 break-all"
                      >
                        {currentItem.scrambled}
                      </p>
                      {hintRevealed[activeIndex] && (
                        <p
                          dir="auto"
                          className="mt-2 text-sm font-mono font-medium text-primary-700 break-all"
                        >
                          {t('hintValue', { hint: currentItem.hint })}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 min-w-0">
                      <input
                        type="text"
                        dir="auto"
                        value={guesses[activeIndex] ?? ''}
                        disabled={Boolean(solvedMap[activeIndex])}
                        onChange={(e) => handleGuessChange(activeIndex, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCheckSingle(activeIndex);
                        }}
                        placeholder={t('guessPlaceholder')}
                        aria-label={t('guessInputAria')}
                        className={`flex-1 min-w-0 rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                          solvedMap[activeIndex]
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                            : wrongMap[activeIndex]
                              ? 'border-red-300 bg-red-50 text-red-900 focus:ring-red-200'
                              : 'border-neutral-300 bg-white text-neutral-900 focus:border-primary-500 focus:ring-primary-500/20'
                        }`}
                      />
                      <button
                        type="button"
                        disabled={Boolean(solvedMap[activeIndex])}
                        onClick={() => handleCheckSingle(activeIndex)}
                        className="btn btn-primary py-2 px-4 text-sm disabled:opacity-50"
                      >
                        {t('checkButton')}
                      </button>
                    </div>

                    {solvedMap[activeIndex] && (
                      <p dir="auto" className="text-sm font-medium text-emerald-700 break-words">
                        {t('correctFeedback', { word: currentItem.original })}
                      </p>
                    )}
                    {wrongMap[activeIndex] && !solvedMap[activeIndex] && (
                      <p dir="auto" className="text-sm font-medium text-red-700 break-words">
                        {t('incorrectFeedback')}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-100">
                      <button
                        type="button"
                        onClick={() => handleRevealHint(activeIndex)}
                        disabled={Boolean(hintRevealed[activeIndex] || solvedMap[activeIndex])}
                        className="rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-50"
                      >
                        {t('hintButton')}
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={activeIndex === 0}
                          onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                          className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-40"
                        >
                          {t('prevButton')}
                        </button>
                        <button
                          type="button"
                          disabled={activeIndex >= items.length - 1}
                          onClick={() =>
                            setActiveIndex((prev) => Math.min(items.length - 1, prev + 1))
                          }
                          className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-40"
                        >
                          {t('nextButton')}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* 全部列表作答视图 */
                  <ol className="space-y-2.5 min-w-0">
                    {items.map((item, idx) => {
                      const solved = Boolean(solvedMap[idx]);
                      const wrong = Boolean(wrongMap[idx]);
                      return (
                        <li
                          key={`chal-${item.id}`}
                          className={`rounded-xl border p-3 min-w-0 space-y-2 ${
                            solved
                              ? 'border-emerald-200 bg-emerald-50/50'
                              : 'border-neutral-200 bg-white'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                            <div className="flex items-baseline gap-2 min-w-0">
                              <span
                                dir="ltr"
                                className="text-xs font-semibold text-neutral-500 tabular-nums shrink-0"
                              >
                                {idx + 1}.
                              </span>
                              <span
                                dir="auto"
                                className="text-base font-bold tracking-wider text-neutral-900 break-all"
                              >
                                {item.scrambled}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              {solved ? (
                                <span
                                  dir="auto"
                                  className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800"
                                >
                                  {t('statusSolved')}
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleRevealHint(idx)}
                                  disabled={Boolean(hintRevealed[idx])}
                                  className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2 disabled:opacity-50"
                                >
                                  {t('hintButton')}
                                </button>
                              )}
                            </div>
                          </div>

                          {hintRevealed[idx] && !solved && (
                            <p dir="auto" className="text-xs font-mono text-primary-700 break-all">
                              {t('hintValue', { hint: item.hint })}
                            </p>
                          )}

                          <div className="flex flex-wrap sm:flex-nowrap gap-2 min-w-0">
                            <input
                              type="text"
                              dir="auto"
                              value={guesses[idx] ?? ''}
                              disabled={solved}
                              onChange={(e) => handleGuessChange(idx, e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleCheckSingle(idx);
                              }}
                              placeholder={t('guessPlaceholder')}
                              aria-label={`${t('guessInputAria')} ${idx + 1}`}
                              className={`flex-1 min-w-0 rounded-lg border px-3 py-1.5 text-sm focus:outline-none focus:ring-2 ${
                                solved
                                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                                  : wrong
                                    ? 'border-red-300 bg-red-50 text-red-900 focus:ring-red-200'
                                    : 'border-neutral-300 bg-white text-neutral-900 focus:border-primary-500 focus:ring-primary-500/20'
                              }`}
                            />
                            {!solved && (
                              <button
                                type="button"
                                onClick={() => handleCheckSingle(idx)}
                                className="btn btn-secondary py-1.5 px-3 text-xs shrink-0"
                              >
                                {t('checkButton')}
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
