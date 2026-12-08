'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { OrderPractice } from './OrderPractice';
import { ListenIcon, SentenceRow } from './SentenceRow';
import { TypingPractice } from './TypingPractice';
import {
  CATEGORIES,
  buildPool,
  drawSentences,
  type Filter,
  type Sentence,
  type SentenceBank,
} from './sentences';
import { useSpeech } from './useSpeech';

type CountOption = '1' | '3' | '5' | '10';
type Mode = 'read' | 'typing' | 'order';
type SpeechRate = 'normal' | 'slow';

interface Item extends Sentence {
  isLocked: boolean;
}

const FILTERS: Filter[] = ['all', ...CATEGORIES];
const COUNT_OPTIONS: CountOption[] = ['1', '3', '5', '10'];
const MODES: Mode[] = ['read', 'typing', 'order'];
const SPEECH_RATES: Record<SpeechRate, number> = { normal: 1, slow: 0.7 };

const smallButtonClass = 'btn btn-secondary text-sm py-2 px-4 disabled:opacity-40';

const toItem = (sentence: Sentence): Item => ({ ...sentence, isLocked: false });

/** 单句大字：句子越长字号越小 */
function sentenceSizeClass(text: string): string {
  return text.length > 90 ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl';
}

export function SentenceGenerator() {
  const t = useTranslations('tools.sentenceGenerator.ui');
  const locale = useLocale();
  const bank = t.raw('sentences') as SentenceBank;

  const [filter, setFilter] = useState<Filter>('all');
  const [count, setCount] = useState<CountOption>('1');
  const [mode, setMode] = useState<Mode>('read');
  // 首屏为空，挂载后再随机抽第一句，避免水合不一致
  const [items, setItems] = useState<Item[]>([]);
  const [used, setUsed] = useState<Set<string>>(() => new Set());
  const [reshuffled, setReshuffled] = useState(false);
  // 练习中的是第几句；round 用来在重新抽取后重置练习
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [round, setRound] = useState(0);
  const [speechRate, setSpeechRate] = useState<SpeechRate>('normal');
  const speech = useSpeech(locale);

  const pool = useMemo(() => buildPool(bank, filter), [bank, filter]);
  const remaining = pool.filter(({ key }) => !used.has(key)).length;
  const shownKeys = new Set(items.map(({ key }) => key));
  const canSwap = pool.some(({ key }) => !shownKeys.has(key));
  const isSingle = count === '1';
  const allLocked = items.length > 0 && items.every(({ isLocked }) => isLocked);
  const practiceItem = items[practiceIndex];

  useEffect(() => {
    const draw = drawSentences(buildPool(bank, 'all'), new Set(), 1, [], []);
    setItems(draw.sentences.map(toItem));
    setUsed(draw.used);
    // 只在挂载时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- 抽取 ----------

  /** 保留锁定的句子，其余位置换成新句子 */
  const redraw = (fromPool: Sentence[]) => {
    if (allLocked) return;
    const kept = items.filter(({ isLocked }) => isLocked);
    const draw = drawSentences(fromPool, used, Number(count) - kept.length, kept, items);
    const queue = draw.sentences.map(toItem);
    const next = items
      .map((item) => (item.isLocked ? item : queue.shift()))
      .filter((item): item is Item => item !== undefined)
      .concat(queue);
    speech.stop();
    setItems(next);
    setUsed(draw.used);
    setReshuffled(draw.reshuffled);
    setPracticeIndex(
      Math.max(
        0,
        next.findIndex(({ isLocked }) => !isLocked)
      )
    );
    setRound(round + 1);
  };

  const handleFilter = (next: Filter) => {
    if (next === filter) return;
    setFilter(next);
    redraw(buildPool(bank, next));
  };

  const handleCount = (next: CountOption) => {
    if (next === count) return;
    const target = Number(next);
    // 减少数量时优先留下锁定的句子
    const keptKeys = new Set(
      [...items.filter(({ isLocked }) => isLocked), ...items.filter(({ isLocked }) => !isLocked)]
        .slice(0, target)
        .map(({ key }) => key)
    );
    const kept = items.filter(({ key }) => keptKeys.has(key));
    const draw = drawSentences(pool, used, target - kept.length, kept, items);
    const nextItems = [...kept, ...draw.sentences.map(toItem)];
    speech.stop();
    setCount(next);
    // 只有一句时没有锁定按钮
    setItems(target === 1 ? nextItems.map(toItem) : nextItems);
    setUsed(draw.used);
    setReshuffled(draw.reshuffled);
    setPracticeIndex(0);
  };

  const handleSwap = (index: number) => {
    const others = items.filter((_, position) => position !== index);
    const draw = drawSentences(
      pool.filter(({ key }) => key !== items[index].key),
      used,
      1,
      others,
      items
    );
    const [sentence] = draw.sentences;
    if (!sentence) return;
    speech.stop();
    setUsed(draw.used);
    setReshuffled(draw.reshuffled);
    setItems(items.map((item, position) => (position === index ? toItem(sentence) : item)));
  };

  const handleToggleLock = (index: number) =>
    setItems(
      items.map((item, position) =>
        position === index ? { ...item, isLocked: !item.isLocked } : item
      )
    );

  // ---------- 练习 ----------

  const goTo = (index: number) => {
    speech.stop();
    setPracticeIndex(index);
    setRound(round + 1);
  };

  /** 下一句：练完当前这组后自动换一组 */
  const handleNext = () => {
    if (practiceIndex < items.length - 1) goTo(practiceIndex + 1);
    else if (allLocked) goTo(0);
    else redraw(pool);
  };

  const listen = (item: Item) => speech.toggle(item.key, item.text, SPEECH_RATES[speechRate]);

  const renderListenButton = (item: Item) => {
    if (speech.status !== 'ready') return null;
    const isSpeaking = speech.speakingKey === item.key;
    return (
      <button type="button" onClick={() => listen(item)} className={`${smallButtonClass} gap-2`}>
        <ListenIcon isSpeaking={isSpeaking} />
        {isSpeaking ? t('stopButton') : t('listenButton')}
      </button>
    );
  };

  // ---------- 复制与导出 ----------

  const getText = () =>
    items.length === 1
      ? items[0].text
      : items.map(({ text }, index) => `${index + 1}. ${text}`).join('\n');

  // ---------- 渲染 ----------

  const renderSentences = () => {
    if (items.length === 0) {
      return (
        <p dir="auto" className="m-auto text-center text-neutral-500">
          {t('empty')}
        </p>
      );
    }
    if (isSingle) {
      return (
        <div className="m-auto w-full max-w-3xl space-y-5 text-center">
          <p className="text-sm font-medium text-primary-700">
            {t(`categories.${items[0].category}`)}
          </p>
          <p
            dir="auto"
            className={`font-bold leading-snug text-neutral-900 break-words ${sentenceSizeClass(items[0].text)}`}
          >
            {items[0].text}
          </p>
          {renderListenButton(items[0])}
        </div>
      );
    }
    return (
      <ol className="w-full space-y-3">
        {items.map((item, index) => (
          <SentenceRow
            key={index}
            number={index + 1}
            text={item.text}
            isLocked={item.isLocked}
            canSwap={canSwap}
            canListen={speech.status === 'ready'}
            isSpeaking={speech.speakingKey === item.key}
            labels={{
              listen: t('listenButton'),
              stop: t('stopButton'),
              copy: t('copySentence'),
              copied: t('copied'),
              swap: t('swapSentence'),
              lock: t('lockSentence'),
              unlock: t('unlockSentence'),
            }}
            onListen={() => listen(item)}
            onSwap={() => handleSwap(index)}
            onToggleLock={() => handleToggleLock(index)}
          />
        ))}
      </ol>
    );
  };

  const renderPractice = (item: Item) => {
    const Practice = mode === 'typing' ? TypingPractice : OrderPractice;
    return (
      <div className="w-full space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p dir="auto" className="text-sm font-medium text-primary-700">
            {t('position', { number: practiceIndex + 1, total: items.length })}
          </p>
          <div className="flex flex-wrap gap-2">
            {renderListenButton(item)}
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => goTo(practiceIndex - 1)}
                disabled={practiceIndex === 0}
                className={smallButtonClass}
              >
                {t('previousButton')}
              </button>
            )}
            <button type="button" onClick={handleNext} className={smallButtonClass}>
              {t('nextButton')}
            </button>
          </div>
        </div>
        <Practice key={`${mode}:${round}:${item.key}`} sentence={item.text} />
      </div>
    );
  };

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="space-y-5">
        <fieldset className="space-y-2">
          <legend className="block text-sm font-medium text-neutral-700">
            {t('categoryLabel')}
          </legend>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((value) => {
              const isActive = value === filter;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleFilter(value)}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                    isActive
                      ? 'bg-primary-600 border-primary-600 text-white'
                      : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                  }`}
                >
                  {t(`categories.${value}`)}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 主按钮放在结果和练习上方：句子数量、练习内容变化时位置不变 */}
        <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
          <OptionToggle
            label={t('countLabel')}
            value={count}
            options={COUNT_OPTIONS.map((value) => ({ value, label: value }))}
            onChange={handleCount}
          />
          <button
            type="button"
            onClick={() => redraw(pool)}
            disabled={allLocked}
            className="btn btn-primary w-full sm:w-auto sm:min-w-[220px] text-base disabled:opacity-50"
          >
            {isSingle ? t('generateOne') : t('generateMany')}
          </button>
        </div>
        {allLocked && (
          <p role="status" dir="auto" className="text-sm text-primary-700">
            {t('allLocked')}
          </p>
        )}

        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-lg font-medium text-neutral-900">
              {isSingle ? t('resultTitleOne') : t('resultTitleMany')}
            </h2>
            <span dir="auto" className="text-sm text-neutral-500">
              {t('remaining', { count: remaining })}
            </span>
          </div>
          <OptionToggle
            label={t('modeLabel')}
            value={mode}
            options={MODES.map((value) => ({ value, label: t(`modes.${value}`) }))}
            onChange={(next) => {
              speech.stop();
              setMode(next);
            }}
          />
        </div>

        <div
          aria-live={mode === 'read' ? 'polite' : 'off'}
          className="flex min-h-[260px] rounded-2xl border-2 border-primary-200 bg-primary-50 p-3 sm:p-6"
        >
          {mode === 'read' || !practiceItem ? renderSentences() : renderPractice(practiceItem)}
        </div>

        {reshuffled && (
          <p role="status" dir="auto" className="text-sm text-primary-700">
            {t('reshuffled')}
          </p>
        )}
        {speech.hasFailed && (
          <p role="alert" dir="auto" className="text-sm text-red-600">
            {t('speechFailed')}
          </p>
        )}

        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          {/* 复制和导出只在句子列表下显示，练习时界面更简单 */}
          {items.length > 0 && mode === 'read' && (
            <ResultToolbar
              getText={getText}
              fileName="random_sentences"
              labels={{
                copy: isSingle ? t('copyButton') : t('copyAllButton'),
                copied: t('copied'),
                exportTxt: t('exportTxt'),
              }}
            />
          )}
          {speech.status === 'ready' && (
            <OptionToggle
              label={t('speechRateLabel')}
              value={speechRate}
              options={(Object.keys(SPEECH_RATES) as SpeechRate[]).map((value) => ({
                value,
                label: t(`speechRates.${value}`),
              }))}
              onChange={setSpeechRate}
            />
          )}
        </div>

        {mode === 'read' && !isSingle && (
          <p dir="auto" className="text-sm text-neutral-500">
            {t('actionsHint')}
          </p>
        )}
        {speech.status === 'unavailable' && (
          <p dir="auto" className="text-sm text-neutral-500">
            {t('noVoice')}
          </p>
        )}
      </div>
    </div>
  );
}
