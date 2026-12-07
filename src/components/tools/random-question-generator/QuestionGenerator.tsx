'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { parseLines } from '@/utils/random';
import { formatTime, getTimerColor } from '../classroom-timer/timerUtils';
import { useRoundTimer } from '../pictionary-word-generator/useRoundTimer';
import { NameListInput } from '../shared/NameListInput';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { useFullscreen } from '../spin-the-wheel/useFullscreen';
import {
  CATEGORIES,
  buildPool,
  buildPrintHtml,
  drawPeople,
  drawQuestions,
  peopleLeft,
  type Filter,
  type PrintSection,
  type Question,
  type QuestionBank,
} from './questions';

type CountOption = '1' | '3' | '5' | '10';
type TimerOption = '0' | '30' | '60' | '120';

/** 正在显示的一道题，person 为被点到回答的人 */
interface Item extends Question {
  person?: string;
}

const COUNT_OPTIONS: CountOption[] = ['1', '3', '5', '10'];
const TIMER_OPTIONS: TimerOption[] = ['0', '30', '60', '120'];
const NAMES_STORAGE_KEY = 'questionGenerator.names';
const CUSTOM_STORAGE_KEY = 'questionGenerator.custom';

const smallButtonClass = 'btn btn-secondary text-sm py-2 px-4';

function readStorage(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

function writeStorage(key: string, value: string): void {
  try {
    if (value.trim()) window.localStorage.setItem(key, value);
    else window.localStorage.removeItem(key);
  } catch {
    // 隐私模式等无法写入时忽略，只是下次打开不会保留
  }
}

/** 单题大字：题目越长字号越小 */
function questionSizeClass(text: string, isFullscreen: boolean): string {
  const isLong = text.length > 80;
  if (isFullscreen) return isLong ? 'text-3xl sm:text-5xl' : 'text-4xl sm:text-6xl';
  return isLong ? 'text-xl sm:text-3xl' : 'text-2xl sm:text-4xl';
}

/** 可折叠的次要设置 */
function SettingsPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="min-w-0 rounded-lg border border-neutral-200 bg-white">
      <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-neutral-700 hover:text-primary-700">
        {title}
      </summary>
      <div className="space-y-4 border-t border-neutral-200 p-4">{children}</div>
    </details>
  );
}

export function QuestionGenerator() {
  const t = useTranslations('tools.questionGenerator.ui');
  const bank = t.raw('questions') as QuestionBank;

  const [filter, setFilter] = useState<Filter>('all');
  const [count, setCount] = useState<CountOption>('1');
  // 首屏为空，挂载后再随机抽第一题，避免水合不一致
  const [items, setItems] = useState<Item[]>([]);
  const [used, setUsed] = useState<Set<string>>(() => new Set());
  const [reshuffled, setReshuffled] = useState(false);

  const [namesText, setNamesText] = useState('');
  const [answered, setAnswered] = useState<string[]>([]);
  const [customText, setCustomText] = useState('');
  const [isPopupBlocked, setIsPopupBlocked] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const { isFullscreen, isPseudo, toggle: toggleFullscreen } = useFullscreen(panelRef);
  const timer = useRoundTimer(0);

  const names = useMemo(() => parseLines(namesText), [namesText]);
  const customQuestions = useMemo(
    () => Array.from(new Set(parseLines(customText))),
    [customText]
  );
  // 自己的问题被清空后，“我的问题”自动回到“全部”
  const activeFilter: Filter = filter === 'custom' && customQuestions.length === 0 ? 'all' : filter;
  const pool = useMemo(
    () => buildPool(bank, activeFilter, customQuestions),
    [bank, activeFilter, customQuestions]
  );
  const filters: Filter[] = ['all', ...CATEGORIES];
  if (customQuestions.length > 0) filters.push('custom');

  const remaining = pool.filter(({ key }) => !used.has(key)).length;
  const shownKeys = new Set(items.map(({ key }) => key));
  const canSwap = pool.some(({ key }) => !shownKeys.has(key));
  const isSingle = count === '1';
  const isTimerOn = timer.durationMs > 0;
  const isTimeUp = timer.status === 'finished';

  // 挂载后读取本地保存的名单和问题，并抽第一题
  useEffect(() => {
    const savedNames = readStorage(NAMES_STORAGE_KEY);
    const savedCustom = readStorage(CUSTOM_STORAGE_KEY);
    setNamesText(savedNames);
    setCustomText(savedCustom);

    const draw = drawQuestions(buildPool(bank, 'all', parseLines(savedCustom)), new Set(), 1, []);
    const turn = drawPeople(parseLines(savedNames), [], 1);
    setItems(draw.questions.map((question, index) => ({ ...question, person: turn.people[index] })));
    setUsed(draw.used);
    setAnswered(turn.answered);
    // 只在挂载时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- 抽题与点名 ----------

  /** 显示这些题目；keptPeople 中已有的人不变，缺的从名单里补点 */
  const showQuestions = (questions: Question[], keptPeople: (string | undefined)[]) => {
    const missing = questions.filter((_, index) => !keptPeople[index]).length;
    const turn = drawPeople(names, answered, missing, items[items.length - 1]?.person);
    const queue = [...turn.people];
    setItems(
      questions.map((question, index) => ({
        ...question,
        person: keptPeople[index] ?? queue.shift(),
      }))
    );
    setAnswered(turn.answered);
    timer.reset();
  };

  const handleDraw = () => {
    const draw = drawQuestions(pool, used, Number(count), items);
    setUsed(draw.used);
    setReshuffled(draw.reshuffled);
    showQuestions(draw.questions, []);
  };

  const handleFilter = (next: Filter) => {
    if (next === activeFilter) return;
    setFilter(next);
    const draw = drawQuestions(buildPool(bank, next, customQuestions), used, Number(count), items);
    setUsed(draw.used);
    setReshuffled(draw.reshuffled);
    // 换分类只换题，不换人
    showQuestions(draw.questions, items.map(({ person }) => person));
  };

  const handleCount = (next: CountOption) => {
    if (next === count) return;
    setCount(next);
    const target = Number(next);
    const kept = items.slice(0, target);
    const others = pool.filter(({ key }) => !kept.some((item) => item.key === key));
    const draw = drawQuestions(others, used, target - kept.length, items);
    const nextUsed = new Set(Array.from(draw.used));
    kept.forEach(({ key }) => nextUsed.add(key));
    setUsed(nextUsed);
    setReshuffled(draw.reshuffled);
    showQuestions([...kept, ...draw.questions], kept.map(({ person }) => person));
  };

  /** 只换其中一题，回答的人不变 */
  const handleSwap = (index: number) => {
    const others = pool.filter(({ key }) => !shownKeys.has(key));
    const draw = drawQuestions(others, used, 1, items);
    const [question] = draw.questions;
    if (!question) return;
    setUsed(draw.used);
    setReshuffled(draw.reshuffled);
    setItems(
      items.map((item, position) =>
        position === index ? { ...question, person: item.person } : item
      )
    );
    timer.reset();
  };

  /** 题目不变，重新点人 */
  const handleChangePeople = () => showQuestions(items, []);

  const handleNames = (value: string) => {
    setNamesText(value);
    writeStorage(NAMES_STORAGE_KEY, value);
    // 已从名单里删掉的人不再显示
    const nextNames = parseLines(value);
    setItems(
      items.map((item) =>
        item.person && !nextNames.includes(item.person) ? { ...item, person: undefined } : item
      )
    );
  };

  const handleCustom = (value: string) => {
    setCustomText(value);
    writeStorage(CUSTOM_STORAGE_KEY, value);
  };

  // ---------- 复制、导出与打印 ----------

  const itemLine = ({ text, person }: Item) => (person ? `${text} (${person})` : text);

  const getShownText = () =>
    items.length === 1
      ? itemLine(items[0])
      : items.map((item, index) => `${index + 1}. ${itemLine(item)}`).join('\n');

  const getFullSections = (): PrintSection[] =>
    [...CATEGORIES, 'custom' as const]
      .map((category) => ({
        title: category === 'custom' ? t('categories.custom') : t(`listHeadings.${category}`),
        lines: pool.filter((question) => question.category === category).map(({ text }) => text),
      }))
      .filter(({ lines }) => lines.length > 0);

  const getFullText = () =>
    getFullSections()
      .map(({ title, lines }) =>
        [title, ...lines.map((line, index) => `${index + 1}. ${line}`)].join('\n')
      )
      .join('\n\n');

  const print = (sections: PrintSection[]) => {
    const printWindow = window.open('', '_blank');
    setIsPopupBlocked(!printWindow);
    if (!printWindow) return;
    printWindow.document.open();
    printWindow.document.write(
      buildPrintHtml(
        sections,
        document.documentElement.lang || 'en',
        document.documentElement.dir || 'ltr'
      )
    );
    printWindow.document.close();
  };

  const exportLabels = {
    copy: t('copyButton'),
    copied: t('copied'),
    exportTxt: t('exportTxt'),
  };

  // ---------- 渲染 ----------

  const resultTitle = isSingle ? t('resultTitleOne') : t('resultTitleMany');
  const drawLabel = isSingle ? t('drawOne') : t('drawMany');
  const fraction = isTimerOn ? Math.min(1, Math.max(0, timer.remainingMs / timer.durationMs)) : 0;
  const timerColor = getTimerColor(isTimeUp ? 0 : fraction);
  const panelClass = isPseudo
    ? 'fixed inset-0 z-[100] overflow-auto p-4 sm:p-8'
    : isFullscreen
      ? 'h-full w-full overflow-auto p-4 sm:p-8'
      : '';

  const renderPerson = (person: string, isLarge: boolean) => (
    <p
      dir="auto"
      className={`inline-block max-w-full rounded-full bg-primary-600 font-semibold text-white break-words ${
        isLarge
          ? isFullscreen
            ? 'px-6 py-3 text-2xl sm:text-4xl'
            : 'px-5 py-2 text-lg sm:text-xl'
          : isFullscreen
            ? 'px-4 py-1 text-base sm:text-xl'
            : 'px-3 py-1 text-sm'
      }`}
    >
      {t('answering', { name: person })}
    </p>
  );

  const renderSingle = (item: Item) => (
    <div className="m-auto w-full max-w-5xl space-y-5 text-center">
      <p className="text-sm font-medium text-primary-700">{t(`categories.${item.category}`)}</p>
      <p
        dir="auto"
        className={`font-bold leading-snug text-neutral-900 break-words ${questionSizeClass(item.text, isFullscreen)}`}
      >
        {item.text}
      </p>
      {item.person && renderPerson(item.person, true)}
    </div>
  );

  const renderList = () => (
    <ol className="w-full space-y-3">
      {items.map((item, index) => (
        <li
          key={index}
          className="flex flex-wrap items-start gap-x-3 gap-y-1 rounded-xl border border-primary-100 bg-white p-3 sm:flex-nowrap sm:p-4"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700"
          >
            {index + 1}
          </span>
          <div className="min-w-0 flex-1 basis-[calc(100%-2.75rem)] space-y-2 sm:basis-0">
            <p
              dir="auto"
              className={`font-semibold text-neutral-900 break-words ${
                isFullscreen ? 'text-xl sm:text-3xl' : 'text-base sm:text-lg'
              }`}
            >
              {item.text}
            </p>
            {item.person && renderPerson(item.person, false)}
          </div>
          <button
            type="button"
            onClick={() => handleSwap(index)}
            disabled={!canSwap}
            aria-label={t('swapLabel', { number: index + 1 })}
            className="ml-auto shrink-0 rounded-md px-2 py-1 text-sm font-medium text-primary-700 hover:bg-primary-50 disabled:opacity-40"
          >
            {t('swapButton')}
          </button>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="card p-4 sm:p-6 bg-white" style={isPseudo ? { transform: 'none' } : undefined}>
      <div className="space-y-5">
        <fieldset className="space-y-2">
          <legend className="block text-sm font-medium text-neutral-700">{t('categoryLabel')}</legend>
          <div className="flex flex-wrap gap-2">
            {filters.map((value) => {
              const isActive = value === activeFilter;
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

        {/* 主按钮放在结果上方：题目数量变化时位置不会跳动 */}
        <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
          <OptionToggle
            label={t('countLabel')}
            value={count}
            options={COUNT_OPTIONS.map((value) => ({ value, label: value }))}
            onChange={handleCount}
          />
          <button
            type="button"
            onClick={handleDraw}
            className="btn btn-primary w-full sm:w-auto sm:min-w-[220px] text-base"
          >
            {drawLabel}
          </button>
        </div>

        {/* 题目区（可全屏投影） */}
        <div ref={panelRef} className={`bg-white flex flex-col gap-4 ${panelClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="text-lg font-medium text-neutral-900">{resultTitle}</h2>
              <span className="text-sm text-neutral-500">{t('remaining', { count: remaining })}</span>
            </div>
            <button type="button" onClick={toggleFullscreen} className={smallButtonClass}>
              {isFullscreen ? t('exitFullscreenButton') : t('fullscreenButton')}
            </button>
          </div>

          <div
            aria-live="polite"
            className={`flex min-h-[260px] rounded-2xl border-2 p-4 sm:p-6 ${
              isFullscreen ? 'flex-1 shrink-0' : ''
            } ${isTimeUp ? 'border-red-500 bg-red-50' : 'border-primary-200 bg-primary-50'}`}
          >
            {items.length === 0 ? (
              <p className="m-auto text-center text-neutral-500">{t('empty')}</p>
            ) : isSingle ? (
              renderSingle(items[0])
            ) : (
              renderList()
            )}
          </div>

          {reshuffled && (
            <p role="status" className="text-sm text-primary-700">
              {t('reshuffled')}
            </p>
          )}

          {isTimerOn && (
            <div
              className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
                isTimeUp ? 'border-red-500 bg-red-50' : 'border-neutral-200 bg-white'
              }`}
            >
              <div className="flex flex-wrap items-baseline gap-x-3">
                <span
                  role="timer"
                  aria-label={t('timeLeftLabel')}
                  dir="ltr"
                  className={`font-bold tabular-nums ${isFullscreen ? 'text-5xl' : 'text-3xl'} ${timerColor.textClass}`}
                >
                  {formatTime(timer.remainingMs)}
                </span>
                <span role="status" className="text-lg font-bold text-red-600">
                  {isTimeUp ? t('timesUp') : ''}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {timer.status === 'running' && (
                  <button type="button" onClick={timer.pause} className={smallButtonClass}>
                    {t('pauseButton')}
                  </button>
                )}
                {(timer.status === 'idle' || timer.status === 'paused') && (
                  <button
                    type="button"
                    onClick={timer.start}
                    className="btn btn-primary text-sm py-2 px-4"
                  >
                    {timer.status === 'paused' ? t('resumeButton') : t('startTimerButton')}
                  </button>
                )}
                {timer.status !== 'idle' && (
                  <button type="button" onClick={() => timer.reset()} className={smallButtonClass}>
                    {t('resetTimerButton')}
                  </button>
                )}
              </div>
            </div>
          )}

          {(isFullscreen || names.length > 0) && (
            <div className="flex flex-wrap items-center gap-2">
              {isFullscreen && (
                <button
                  type="button"
                  onClick={handleDraw}
                  className="btn btn-primary w-full sm:w-auto sm:min-w-[220px] text-base"
                >
                  {drawLabel}
                </button>
              )}
              {names.length > 0 && (
                <>
                  <button type="button" onClick={handleChangePeople} className={smallButtonClass}>
                    {t('changePersonButton')}
                  </button>
                  {isSingle && (
                    <button
                      type="button"
                      onClick={() => handleSwap(0)}
                      disabled={!canSwap}
                      className={`${smallButtonClass} disabled:opacity-40`}
                    >
                      {t('swapOnlyButton')}
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <ResultToolbar
              getText={getShownText}
              fileName="random_questions"
              labels={exportLabels}
            />
            <button
              type="button"
              onClick={() => print([{ title: resultTitle, lines: items.map(itemLine) }])}
              className={smallButtonClass}
            >
              {t('printButton')}
            </button>
          </div>
        )}

        {isPopupBlocked && (
          <p role="alert" className="text-sm text-red-600">
            {t('popupBlocked')}
          </p>
        )}

        {/* 次要设置 */}
        <div className="grid items-start gap-3 lg:grid-cols-2">
          <SettingsPanel title={t('namesToggle')}>
            <NameListInput
              label={t('namesLabel')}
              value={namesText}
              onChange={handleNames}
              placeholder={t('namesPlaceholder')}
              countLabel={t('nameCount', { count: names.length })}
              minHeightClass="min-h-[140px]"
            />
            <p className="text-sm text-neutral-500">{t('namesHint')}</p>
            {names.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 text-sm text-neutral-700">
                <span>
                  {t('roundProgress', {
                    done: names.length - peopleLeft(names, answered).length,
                    total: names.length,
                  })}
                </span>
                <button type="button" onClick={() => setAnswered([])} className={smallButtonClass}>
                  {t('newRoundButton')}
                </button>
              </div>
            )}
          </SettingsPanel>

          <SettingsPanel title={t('customToggle')}>
            <NameListInput
              label={t('customLabel')}
              value={customText}
              onChange={handleCustom}
              placeholder={t('customPlaceholder')}
              countLabel={t('customCount', { count: customQuestions.length })}
              minHeightClass="min-h-[140px]"
            />
            <p className="text-sm text-neutral-500">{t('customHint')}</p>
          </SettingsPanel>

          <SettingsPanel title={t('timerToggle')}>
            <OptionToggle
              label={t('timerLabel')}
              value={String(timer.durationMs / 1000) as TimerOption}
              options={TIMER_OPTIONS.map((value) => ({ value, label: t(`timerOptions.${value}`) }))}
              onChange={(next) => timer.reset(Number(next) * 1000)}
            />
            <label className="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={timer.isSoundOn}
                onChange={(event) => timer.setSound(event.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 accent-primary-600"
              />
              <span>{t('soundLabel')}</span>
            </label>
          </SettingsPanel>

          <SettingsPanel title={t('fullListToggle')}>
            <p className="text-sm text-neutral-700">
              {t('fullListHint', {
                category: t(`categories.${activeFilter}`),
                count: pool.length,
              })}
            </p>
            <div className="flex flex-wrap gap-2">
              <ResultToolbar
                getText={getFullText}
                fileName="question_list"
                labels={exportLabels}
              />
              <button type="button" onClick={() => print(getFullSections())} className={smallButtonClass}>
                {t('printButton')}
              </button>
            </div>
          </SettingsPanel>
        </div>
      </div>
    </div>
  );
}
