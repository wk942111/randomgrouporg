'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { locales, type Locale } from '@/i18n/locales';
import { copyText } from '@/utils/download';
import { randomInt } from '@/utils/random';
import { useFullscreen } from '../spin-the-wheel/useFullscreen';
import { capitalizeFirst } from '../would-you-rather-questions/questions';
import { toSentenceArgs } from '../would-you-rather-questions-for-kids/kidsQuestions';
import { RoundResult } from './RoundResult';
import { RoundSetup, type RoundLength } from './RoundSetup';
import {
  buildPool,
  drawQuestion,
  isMatch,
  loadSaved,
  otherPlayer,
  refKey,
  saveData,
  type Answer,
  type Category,
  type CategoryFilter,
  type Choice,
  type Mode,
  type Player,
  type QuestionBank,
  type QuestionRef,
} from './couplesQuestions';

type Screen = 'setup' | 'play' | 'result';

/**
 * 一道题的步骤：第一人选 → 换手 → 第二人选（或猜） → 一起看 → 揭晓。
 * 换手和揭晓前的画面会移除选项卡，不留下第一人的选择痕迹。
 */
type Step = 'first' | 'handoff' | 'second' | 'gate' | 'reveal';

const OPTION_LETTER: Record<Choice, string> = { a: 'A', b: 'B' };

/** 双向文本隔离：昵称与页面语言书写方向不同时，不打乱句子语序 */
const isolate = (text: string) => `⁨${text}⁩`;

export function CouplesWouldYouRather() {
  const t = useTranslations('tools.wouldYouRatherCouples.ui');
  const locale = useLocale();
  const bank = t.raw('questions') as QuestionBank;
  const followUps = t.raw('followUps') as Record<Category, string[]>;

  const [mode, setMode] = useState<Mode>('secret');
  const [names, setNames] = useState<[string, string]>(['', '']);
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [roundLength, setRoundLength] = useState<RoundLength>(10);
  const [seen, setSeen] = useState<string[]>([]);

  const [screen, setScreen] = useState<Screen>('setup');
  const [step, setStep] = useState<Step>('first');
  const [current, setCurrent] = useState<QuestionRef | null>(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  /** 本轮出现过的题（含跳过的），按出现顺序 */
  const [roundKeys, setRoundKeys] = useState<string[]>([]);
  const [starter, setStarter] = useState<Player>(0);
  const [firstChoice, setFirstChoice] = useState<Choice | null>(null);
  const [secondChoice, setSecondChoice] = useState<Choice | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [followUp, setFollowUp] = useState(0);
  const [isRestarted, setIsRestarted] = useState(false);

  const [isCopied, setIsCopied] = useState(false);
  const copyTimerRef = useRef<number>();

  // 画面切换后把焦点移到新画面的标题，键盘和读屏用户不会丢失位置
  const [focusRequest, setFocusRequest] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const { isFullscreen, isPseudo, toggle: toggleFullscreen } = useFullscreen(panelRef);

  useEffect(() => {
    const saved = loadSaved();
    setNames(saved.names);
    setSeen(saved.seen);
  }, []);

  useEffect(() => {
    if (focusRequest > 0) headingRef.current?.focus();
  }, [focusRequest]);

  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);

  const plainNames: [string, string] = [
    names[0].trim() || t('defaultNames.first'),
    names[1].trim() || t('defaultNames.second'),
  ];
  const displayNames: [string, string] = [isolate(plainNames[0]), isolate(plainNames[1])];
  const responder = otherPlayer(starter);

  const pool = buildPool(bank, category);
  const seenSet = new Set(seen);
  const newCount = pool.filter((ref) => !seenSet.has(refKey(ref))).length;

  const isDiscuss = mode === 'discuss';
  const isGuess = mode === 'guess';
  const score = answers.filter(isMatch).length;
  const isLastQuestion = !isDiscuss && answers.length >= roundLength;
  const isPicking = step === 'first' || step === 'second';

  // ---------- 设置 ----------

  const handleNameChange = (player: Player, name: string) => {
    const next: [string, string] = player === 0 ? [name, names[1]] : [names[0], name];
    setNames(next);
    saveData({ names: next, seen });
  };

  const handleResetSeen = () => {
    const poolKeys = new Set(pool.map(refKey));
    const next = seen.filter((key) => !poolKeys.has(key));
    setSeen(next);
    saveData({ names, seen: next });
  };

  // ---------- 出题 ----------

  const requestFocus = () => setFocusRequest((value) => value + 1);

  const clearCopied = () => {
    window.clearTimeout(copyTimerRef.current);
    setIsCopied(false);
  };

  const showQuestion = (shownKeys: string[]) => {
    // 题目看完要重用时：聊天模式只避开上一题；计分模式先用跳过的，再用答过的
    const answeredKeys = answers.map((answer) => refKey(answer.ref));
    const skippedKeys = shownKeys.filter((key) => !answeredKeys.includes(key));
    const avoidKeys = isDiscuss
      ? shownKeys.slice(-1)
      : [...skippedKeys, ...answeredKeys].filter((key) => shownKeys.includes(key));
    const drawn = drawQuestion(pool, seen, avoidKeys);
    setCurrent(drawn.ref);
    setSeen(drawn.seen);
    saveData({ names, seen: drawn.seen });
    setRoundKeys([...shownKeys, refKey(drawn.ref)]);
    setIsRestarted(drawn.isRestarted);
    setFirstChoice(null);
    setSecondChoice(null);
    setFollowUp(randomInt(followUps[drawn.ref.category].length));
    setStep('first');
    clearCopied();
  };

  const startRound = () => {
    setAnswers([]);
    setStarter(0);
    setQuestionNumber(1);
    setScreen('play');
    showQuestion([]);
    requestFocus();
  };

  const handleNext = () => {
    if (isLastQuestion) {
      finishRound();
      return;
    }
    // 设备此时在第二人手里，下一题由第二人先选，不用再传回去
    setStarter(responder);
    setQuestionNumber(questionNumber + 1);
    showQuestion(roundKeys);
    if (!isDiscuss) requestFocus();
  };

  /** 换一道题，不计分；由当前拿着设备的人先选 */
  const handleSkip = () => {
    if (step === 'second') setStarter(responder);
    showQuestion(roundKeys);
    requestFocus();
  };

  const finishRound = () => {
    clearCopied();
    setScreen(answers.length > 0 ? 'result' : 'setup');
    requestFocus();
  };

  const backToSetup = () => {
    clearCopied();
    setScreen('setup');
    requestFocus();
  };

  // ---------- 选择与揭晓 ----------

  const goToStep = (next: Step) => {
    setStep(next);
    clearCopied();
    requestFocus();
  };

  const handlePick = (choice: Choice) => {
    if (step === 'first') {
      setFirstChoice(choice);
      goToStep('handoff');
    } else if (step === 'second') {
      setSecondChoice(choice);
      goToStep('gate');
    }
  };

  const handleReveal = () => {
    if (!current || !firstChoice || !secondChoice) return;
    setAnswers([...answers, { ref: current, starter, first: firstChoice, second: secondChoice }]);
    goToStep('reveal');
  };

  /** 换一条追问，不与当前这条相同 */
  const nextFollowUp = () => {
    if (!current) return;
    const { length } = followUps[current.category];
    setFollowUp((followUp + 1 + randomInt(length - 1)) % length);
  };

  // ---------- 复制 ----------

  const copy = async (text: string) => {
    const ok = await copyText(text);
    setIsCopied(ok);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setIsCopied(false), 2000);
  };

  const questionText = (ref: QuestionRef) =>
    t('copyFormat', toSentenceArgs(bank[ref.category][ref.index], locale));

  const resultText = () => {
    const pickLine = (answer: Answer, player: Player) => {
      const isStarter = player === answer.starter;
      const option = bank[answer.ref.category][answer.ref.index][isStarter ? answer.first : answer.second];
      const label = !isGuess
        ? plainNames[player]
        : t(isStarter ? 'badgePick' : 'badgeGuess', { name: plainNames[player] });
      return `- ${label} → ${option}`;
    };
    const differences = answers.filter((answer) => !isMatch(answer));
    return [
      `${plainNames[0]} & ${plainNames[1]}`,
      `${t(isGuess ? 'scoreTitle.guess' : 'scoreTitle.secret')}: ${score} / ${answers.length}`,
      ...differences.map((answer) =>
        ['', questionText(answer.ref), pickLine(answer, 0), pickLine(answer, 1)].join('\n')
      ),
    ].join('\n');
  };

  // ---------- 渲染 ----------

  const heading = () => {
    if (screen === 'setup') return t('setupTitle');
    if (screen === 'result') return t('resultTitle');
    if (isDiscuss) return t('prompt');
    const starterName = displayNames[starter];
    const responderName = displayNames[responder];
    if (step === 'first') return t('turnPick', { name: starterName });
    if (step === 'second') {
      return isGuess
        ? t('turnGuess', { name: responderName, other: starterName })
        : t('turnPick', { name: responderName });
    }
    if (step === 'handoff') return t('handoffTitle', { name: responderName });
    if (step === 'gate') return t('gateTitle');
    const isSame = firstChoice === secondChoice;
    if (isGuess) return isSame ? t('reveal.guessRight') : t('reveal.guessWrong');
    return isSame ? t('reveal.match') : t('reveal.different');
  };

  /** 揭晓时某个选项卡上要显示的标签 */
  const badgesFor = (option: Choice): string[] => {
    if (step !== 'reveal') return [];
    const badges: string[] = [];
    if (firstChoice === option) {
      badges.push(isGuess ? t('badgePick', { name: displayNames[starter] }) : displayNames[starter]);
    }
    if (secondChoice === option) {
      badges.push(
        isGuess ? t('badgeGuess', { name: displayNames[responder] }) : displayNames[responder]
      );
    }
    return badges;
  };

  const renderOption = (ref: QuestionRef, option: Choice) => {
    const badges = badgesFor(option);
    const isRevealed = step === 'reveal';
    const isInteractive = !isDiscuss && isPicking;
    const className = `w-full min-w-0 flex-1 rounded-2xl border-2 p-4 sm:p-5 text-start flex flex-col gap-2 transition motion-reduce:transition-none focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200 ${
      isFullscreen ? 'min-h-[22vh]' : 'min-h-[130px] md:min-h-[200px]'
    } ${
      badges.length > 0
        ? 'border-primary-600 bg-primary-50 shadow-md'
        : `border-neutral-200 bg-white ${isRevealed ? 'opacity-60' : ''} ${
            isInteractive ? 'hover:border-primary-300 hover:shadow-sm' : ''
          }`
    }`;
    const content = (
      <>
        <span className="flex min-h-[2.25rem] w-full flex-wrap items-center gap-2">
          <span
            aria-hidden="true"
            className={`h-9 w-9 shrink-0 rounded-full flex items-center justify-center text-base font-bold ${
              badges.length > 0 ? 'bg-primary-600 text-white' : 'bg-primary-100 text-primary-700'
            }`}
          >
            {OPTION_LETTER[option]}
          </span>
          {badges.map((badge, index) => (
            <span
              key={index}
              className="min-w-0 max-w-full truncate rounded-full bg-primary-600 px-3 py-1 text-xs font-medium text-white"
            >
              {badge}
            </span>
          ))}
        </span>
        <span
          className={`w-full min-w-0 flex-1 flex items-center font-semibold text-neutral-900 ${
            isFullscreen ? 'leading-tight' : 'text-lg sm:text-xl'
          }`}
          style={isFullscreen ? { fontSize: 'max(1.25rem, min(3.5vw, 6.5vh))' } : undefined}
        >
          <span className="min-w-0 break-words hyphens-auto">
            {capitalizeFirst(bank[ref.category][ref.index][option], locale)}
          </span>
        </span>
      </>
    );
    return isInteractive ? (
      <button type="button" onClick={() => handlePick(option)} className={className}>
        {content}
      </button>
    ) : (
      <div className={className}>{content}</div>
    );
  };

  /** 换手、揭晓前的遮挡画面，高度与选项卡区域接近 */
  const renderCover = () => {
    const isHandoff = step === 'handoff';
    return (
      <div
        className={`rounded-2xl bg-primary-50 px-4 py-6 flex flex-col items-center justify-center gap-4 text-center ${
          isFullscreen ? 'flex-1' : 'min-h-[316px] md:min-h-[200px]'
        }`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-10 w-10 text-primary-600"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            d={
              isHandoff
                ? 'M6 11h12a1 1 0 011 1v8a1 1 0 01-1 1H6a1 1 0 01-1-1v-8a1 1 0 011-1zM8 11V7a4 4 0 018 0v4'
                : 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 100-6 3 3 0 000 6z'
            }
          />
        </svg>
        <p className={`max-w-md text-neutral-700 ${isFullscreen ? 'text-2xl' : ''}`}>
          {isHandoff ? t('handoffText') : t('gateText')}
        </p>
        <button
          type="button"
          onClick={isHandoff ? () => goToStep('second') : handleReveal}
          className={`btn btn-primary ${isFullscreen ? 'text-lg py-4' : ''}`}
        >
          {isHandoff ? t('handoffButton') : t('revealButton')}
        </button>
        <button
          type="button"
          onClick={() => goToStep(isHandoff ? 'first' : 'second')}
          className="text-sm text-primary-600 underline underline-offset-2 hover:text-primary-700"
        >
          {t('changePick')}
        </button>
      </div>
    );
  };

  const renderPlay = (ref: QuestionRef) => {
    const showFollowUp = isDiscuss || step === 'reveal';
    const isCovered = step === 'handoff' || step === 'gate';
    const buttonClass = isFullscreen ? 'text-lg py-4' : '';
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm text-neutral-500">
          <span>
            {isDiscuss
              ? t('counterOpen', { current: questionNumber })
              : t('counter', { current: questionNumber, total: roundLength })}
          </span>
          {!isDiscuss && (
            <span aria-live="polite" className="font-medium text-primary-700">
              {t(isGuess ? 'runningScore.guess' : 'runningScore.secret', {
                score,
                total: answers.length,
              })}
            </span>
          )}
        </div>

        {/* 聊天模式的标题就是这句；遮挡画面保留占位，避免按钮位置跳动 */}
        {!isDiscuss && (
          <p
            className={`text-center font-medium text-neutral-700 ${isFullscreen ? 'text-2xl' : ''} ${
              isCovered ? 'invisible' : ''
            }`}
          >
            {t('prompt')}
          </p>
        )}

        {isCovered ? (
          renderCover()
        ) : (
          <div
            aria-live={isDiscuss ? 'polite' : undefined}
            className={`flex flex-col md:flex-row items-stretch gap-2 md:gap-3 ${isFullscreen ? 'flex-1' : ''}`}
          >
            {renderOption(ref, 'a')}
            <div className="flex items-center justify-center shrink-0">
              <span className="h-10 min-w-[2.5rem] px-2.5 rounded-full bg-neutral-900 text-white text-sm font-bold flex items-center justify-center whitespace-nowrap">
                {t('or')}
              </span>
            </div>
            {renderOption(ref, 'b')}
          </div>
        )}

        <div className="flex min-h-[3rem] flex-wrap justify-center gap-3">
          {showFollowUp && (
            <button
              type="button"
              onClick={handleNext}
              className={`btn btn-primary flex-1 sm:flex-none sm:min-w-[200px] ${buttonClass}`}
            >
              {isLastQuestion ? t('resultButton') : t('nextButton')}
            </button>
          )}
          {!isDiscuss && isPicking && (
            <button
              type="button"
              onClick={handleSkip}
              className={`btn btn-secondary flex-1 sm:flex-none ${buttonClass}`}
            >
              {t('skipButton')}
            </button>
          )}
          {!isCovered && (
            <button
              type="button"
              onClick={() => copy(questionText(ref))}
              className={`btn btn-secondary flex-1 sm:flex-none ${buttonClass}`}
            >
              {isCopied ? t('copied') : t('copyButton')}
            </button>
          )}
        </div>

        {/* 追问：固定最小高度，避免揭晓后下方内容跳动 */}
        <div
          aria-live="polite"
          className="min-h-[104px] rounded-xl bg-neutral-50 px-4 py-3 flex flex-col items-center justify-center gap-1 text-center"
        >
          {showFollowUp ? (
            <>
              <p className="text-xs font-medium text-primary-700">{t('followUpLabel')}</p>
              <p
                className={`font-semibold text-neutral-900 ${isFullscreen ? 'text-2xl sm:text-3xl' : 'text-lg'}`}
              >
                {followUps[ref.category][followUp]}
              </p>
              <button
                type="button"
                onClick={nextFollowUp}
                className="text-sm text-primary-600 underline underline-offset-2 hover:text-primary-700"
              >
                {t('anotherFollowUp')}
              </button>
            </>
          ) : (
            <p className="text-sm text-neutral-600">{isGuess ? t('guessHint') : t('secretHint')}</p>
          )}
        </div>

        {isRestarted && (
          <p
            role="status"
            className="rounded-lg border border-primary-200 px-4 py-3 text-sm text-primary-700"
          >
            {t('reshuffled')}
          </p>
        )}

        <div className="text-center">
          <button
            type="button"
            onClick={finishRound}
            className="text-sm text-neutral-600 underline underline-offset-2 hover:text-primary-600"
          >
            {t('endButton')}
          </button>
        </div>
      </>
    );
  };

  const panelClass = isPseudo
    ? 'fixed inset-0 z-[100] overflow-auto p-4 sm:p-6'
    : isFullscreen
      ? 'h-full w-full overflow-auto p-4 sm:p-6'
      : '';

  return (
    <div
      dir={locales[locale as Locale].dir}
      className="card p-4 sm:p-6 bg-white"
      style={isPseudo ? { transform: 'none' } : undefined}
    >
      <div ref={panelRef} className={`bg-white ${panelClass}`}>
        <div
          className={`mx-auto flex flex-col gap-4 ${
            isFullscreen ? 'min-h-full max-w-6xl' : screen === 'setup' ? '' : 'max-w-4xl'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <h2
              ref={headingRef}
              tabIndex={-1}
              className={`min-w-0 scroll-mt-28 break-words text-neutral-900 focus:outline-none ${
                screen === 'setup' ? 'text-lg font-medium' : 'text-xl font-bold sm:text-2xl'
              }`}
            >
              {heading()}
            </h2>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="btn btn-secondary shrink-0 text-sm py-1.5 px-3"
            >
              {isFullscreen ? t('exitFullscreenButton') : t('fullscreenButton')}
            </button>
          </div>

          {screen === 'setup' && (
            <RoundSetup
              mode={mode}
              names={names}
              category={category}
              roundLength={roundLength}
              newCount={newCount}
              totalCount={pool.length}
              onModeChange={setMode}
              onNameChange={handleNameChange}
              onCategoryChange={setCategory}
              onRoundLengthChange={setRoundLength}
              onResetSeen={handleResetSeen}
              onStart={startRound}
            />
          )}
          {screen === 'play' && current && renderPlay(current)}
          {screen === 'result' && (
            <RoundResult
              bank={bank}
              mode={mode}
              answers={answers}
              names={displayNames}
              isCopied={isCopied}
              onCopy={() => copy(resultText())}
              onAgain={startRound}
              onSettings={backToSetup}
            />
          )}
        </div>
      </div>
    </div>
  );
}
