'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NameListInput } from '../shared/NameListInput';
import { copyText } from '@/utils/download';
import { WheelFace } from './WheelFace';
import {
  buildShareUrl,
  decodeShareToken,
  encodeShareToken,
  shareHash,
} from './shareUtils';
import { useFullscreen } from './useFullscreen';
import {
  MAX_OPTIONS,
  MIN_OPTIONS,
  PALETTE,
  buildSlices,
  landingRotation,
  parseOptions,
  pickSlice,
  splitGraphemes,
  type WheelSlice,
} from './wheelUtils';

const LIST_STORAGE_KEY = 'spinWheel.list';
const REMOVE_STORAGE_KEY = 'spinWheel.removeDrawn';
const SPIN_DURATION_MS = 4000;
const SPIN_TURNS = 5;
const HISTORY_SIZE = 20;
const TEMPLATE_IDS = ['food', 'yesNo', 'numbers', 'whoFirst'] as const;

interface SpinResult {
  id: number;
  label: string;
  color: number;
}

type LinkNotice = 'shared' | 'invalid' | null;
type ShareStatus = { type: 'idle' | 'copied' | 'tooLong' } | { type: 'manual'; url: string };

const IDLE_SHARE: ShareStatus = { type: 'idle' };

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** 写入本地存储；空字符串表示删除 */
function writeStorage(key: string, value: string): void {
  try {
    if (value) window.localStorage.setItem(key, value);
    else window.localStorage.removeItem(key);
  } catch {
    // 存储不可用时忽略
  }
}

/** 结果字号随文字长度变化，特别长的文字在框内滚动 */
function resultSizeClass(label: string, isFullscreen: boolean): string {
  const length = splitGraphemes(label, 61).length;
  if (length <= 14) return isFullscreen ? 'text-5xl sm:text-7xl' : 'text-4xl sm:text-5xl';
  if (length <= 60) return isFullscreen ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-3xl';
  return 'max-h-72 overflow-y-auto text-lg sm:text-xl';
}

export function SpinWheel() {
  const t = useTranslations('tools.spinWheel.ui');
  const sampleOptions = t('sampleOptions');

  // 首次渲染显示示例，挂载后再换成分享内容或本地保存的列表，避免水合不一致
  const [text, setText] = useState(sampleOptions);
  const [undoText, setUndoText] = useState<string | null>(null);
  const [removeDrawn, setRemoveDrawn] = useState(false);
  const [drawn, setDrawn] = useState<string[]>([]);
  // 刚抽中并已移除的选项：先以灰色留在盘面上让指针有所指，下次转动时才消失
  const [lingering, setLingering] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<SpinResult | null>(null);
  const [history, setHistory] = useState<SpinResult[]>([]);
  const [linkNotice, setLinkNotice] = useState<LinkNotice>(null);
  const [shareStatus, setShareStatus] = useState<ShareStatus>(IDLE_SHARE);

  const panelRef = useRef<HTMLDivElement>(null);
  const spinTimerRef = useRef<number>();
  const copyTimerRef = useRef<number>();
  const resultIdRef = useRef(0);
  /** 正在显示的分享数据；null 表示显示的是用户自己的列表 */
  const shareTokenRef = useRef<string | null>(null);
  const focusAfterSpinRef = useRef<HTMLElement | null>(null);

  const { isFullscreen, isPseudo, toggle: toggleFullscreen } = useFullscreen(panelRef);

  const { lineCount, options } = useMemo(() => parseOptions(text), [text]);
  const activeOptions = useMemo(
    () => options.filter((option) => !drawn.includes(option.label)),
    [options, drawn]
  );
  const shownSlices = useMemo(
    () => buildSlices(options.filter((option) => !drawn.includes(option.label) || option.label === lingering)),
    [options, drawn, lingering]
  );

  const isListValid = options.length >= MIN_OPTIONS && lineCount <= MAX_OPTIONS;
  const isAllDrawn = isListValid && activeOptions.length === 0;
  const canSpin = isListValid && activeOptions.length > 0;

  /** 显示一份列表并重置本轮状态（不写入本地存储） */
  const showList = useCallback((next: string) => {
    window.clearTimeout(spinTimerRef.current);
    setIsSpinning(false);
    setText(next);
    setDrawn([]);
    setLingering(null);
    setResult(null);
    setUndoText(null);
    setShareStatus(IDLE_SHARE);
  }, []);

  const showOwnList = useCallback(() => {
    shareTokenRef.current = null;
    shareHash.forget();
    showList(readStorage(LIST_STORAGE_KEY) || sampleOptions);
  }, [sampleOptions, showList]);

  // 读取分享链接或本地保存的列表；页面打开后再粘贴分享链接、前进后退时同样处理
  useEffect(() => {
    const applyToken = (token: string) => {
      const shared = decodeShareToken(token);
      if (shared === null) {
        showOwnList();
        setLinkNotice('invalid');
        return;
      }
      shareTokenRef.current = token;
      shareHash.remember(token);
      showList(shared);
      setLinkNotice('shared');
    };

    const handleNavigation = () => {
      const token = shareHash.read();
      if (token === shareTokenRef.current) return;
      if (token !== null) applyToken(token);
      else {
        showOwnList();
        setLinkNotice(null);
      }
    };

    setRemoveDrawn(readStorage(REMOVE_STORAGE_KEY) === '1');
    const initialToken = shareHash.read();
    if (initialToken !== null) applyToken(initialToken);
    else showList(readStorage(LIST_STORAGE_KEY) || sampleOptions);

    window.addEventListener('popstate', handleNavigation);
    window.addEventListener('hashchange', handleNavigation);
    return () => {
      window.removeEventListener('popstate', handleNavigation);
      window.removeEventListener('hashchange', handleNavigation);
      window.clearTimeout(spinTimerRef.current);
      window.clearTimeout(copyTimerRef.current);
    };
  }, [sampleOptions, showList, showOwnList]);

  // 转动时按钮被禁用会丢失键盘焦点，结束后还回去
  useEffect(() => {
    if (isSpinning) return;
    const target = focusAfterSpinRef.current;
    focusAfterSpinRef.current = null;
    if (target && (document.activeElement === document.body || document.activeElement === null)) {
      target.focus({ preventScroll: true });
    }
  }, [isSpinning]);

  /** 用户编辑：此时才写入本地存储，分享内容也从这里开始变成用户自己的列表 */
  const editList = (next: string, undo: string | null = null) => {
    if (isSpinning) return;
    setText(next);
    writeStorage(LIST_STORAGE_KEY, next.trim() ? next : '');
    setUndoText(undo);
    setLingering(null);
    setResult(null);
    setShareStatus(IDLE_SHARE);
    setLinkNotice(null);
    if (shareTokenRef.current !== null) {
      shareTokenRef.current = null;
      shareHash.forget();
    }
    const labels = new Set(parseOptions(next).options.map((option) => option.label));
    setDrawn((current) => (undo === null ? current.filter((label) => labels.has(label)) : []));
  };

  /** 用模板、示例或空白替换整个列表，可撤销 */
  const replaceList = (next: string) => {
    if (next === text) return;
    editList(next, text.trim() ? text : null);
  };

  const finishSpin = (slice: WheelSlice, finalRotation: number) => {
    window.clearTimeout(spinTimerRef.current);
    setIsSpinning(false);
    // 关闭过渡后把角度归一到 0–360，视觉上没有变化
    setRotation(finalRotation);
    resultIdRef.current += 1;
    const entry = { id: resultIdRef.current, label: slice.label, color: slice.color };
    setResult(entry);
    setHistory((current) => [entry, ...current].slice(0, HISTORY_SIZE));
    if (removeDrawn) {
      setDrawn((current) => [...current, slice.label]);
      setLingering(slice.label);
    }
  };

  const handleSpin = () => {
    if (isSpinning || !canSpin) return;
    // 先决定结果，再计算转盘要停的角度
    const slice = pickSlice(buildSlices(activeOptions));
    const finalRotation = landingRotation(slice);
    setLingering(null);

    if (prefersReducedMotion()) {
      finishSpin(slice, finalRotation);
      return;
    }

    const focused = document.activeElement;
    focusAfterSpinRef.current =
      focused instanceof HTMLElement && panelRef.current?.contains(focused) ? focused : null;
    setResult(null);
    setIsSpinning(true);
    setRotation(rotation + SPIN_TURNS * 360 + ((((finalRotation - rotation) % 360) + 360) % 360));
    spinTimerRef.current = window.setTimeout(() => finishSpin(slice, finalRotation), SPIN_DURATION_MS + 50);
  };

  const handleRestore = () => {
    setDrawn([]);
    setLingering(null);
  };

  const handleRemoveToggle = (checked: boolean) => {
    setRemoveDrawn(checked);
    if (!checked) handleRestore();
    writeStorage(REMOVE_STORAGE_KEY, checked ? '1' : '');
  };

  const handleShare = async () => {
    window.clearTimeout(copyTimerRef.current);
    const token = encodeShareToken(text);
    if (token === null) {
      setShareStatus({ type: 'tooLong' });
      return;
    }
    const url = buildShareUrl(token);
    if (await copyText(url)) {
      setShareStatus({ type: 'copied' });
      copyTimerRef.current = window.setTimeout(() => setShareStatus(IDLE_SHARE), 2500);
    } else {
      setShareStatus({ type: 'manual', url });
    }
  };

  const listMessage =
    lineCount > MAX_OPTIONS
      ? t('errorMax', { max: MAX_OPTIONS, extra: lineCount - MAX_OPTIONS })
      : options.length < MIN_OPTIONS
        ? t('errorMin')
        : null;

  const linkClass =
    'text-sm text-primary-600 hover:text-primary-700 underline underline-offset-2 disabled:opacity-60';

  const panelClass = isPseudo
    ? 'fixed inset-0 z-[100] overflow-auto p-4 sm:p-6'
    : isFullscreen
      ? 'h-full w-full overflow-auto p-4 sm:p-6'
      : '';

  return (
    <div className="card p-4 sm:p-6 bg-white" style={isPseudo ? { transform: 'none' } : undefined}>
      {linkNotice && (
        <div
          role="status"
          className={`mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg border px-4 py-3 text-sm ${
            linkNotice === 'shared'
              ? 'border-primary-200 bg-primary-50 text-primary-800'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          <p className="min-w-0">{linkNotice === 'shared' ? t('sharedNotice') : t('shareInvalid')}</p>
          {linkNotice === 'shared' && (
            <button
              type="button"
              disabled={isSpinning}
              onClick={() => {
                showOwnList();
                setLinkNotice(null);
              }}
              className={linkClass}
            >
              {t('ownListButton')}
            </button>
          )}
        </div>
      )}

      {/* 手机上先显示转盘，桌面端设置在左、转盘在右 */}
      <div className="flex flex-col lg:flex-row-reverse gap-8">
        <div className="lg:w-3/5 min-w-0">
          <div ref={panelRef} className={`bg-white flex flex-col gap-4 ${panelClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-medium text-neutral-900">{t('wheelTitle')}</h2>
              <button
                type="button"
                onClick={toggleFullscreen}
                disabled={isSpinning}
                className="btn btn-secondary text-sm py-2 px-4 disabled:opacity-60"
              >
                {isFullscreen ? t('exitFullscreenButton') : t('fullscreenButton')}
              </button>
            </div>

            <div
              className={
                isFullscreen
                  ? 'm-auto flex w-full flex-col items-center gap-6 landscape:flex-row landscape:gap-10'
                  : 'flex flex-col gap-5'
              }
            >
              {/* 转盘：整个盘面都可点击 */}
              <button
                type="button"
                onClick={handleSpin}
                disabled={isSpinning || !canSpin}
                aria-label={t('wheelLabel')}
                className={`relative mx-auto block aspect-square shrink-0 rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-300 ${
                  isFullscreen
                    ? 'w-[min(88vw,55vh)] landscape:w-[min(48vw,80vh)]'
                    : 'w-full max-w-[480px]'
                } ${isSpinning ? 'cursor-wait' : canSpin ? '' : 'cursor-not-allowed'}`}
              >
                {/* 裁掉旋转时超出圆形的方角，避免手机上出现横向滚动 */}
                <span className="absolute inset-0 block overflow-hidden rounded-full shadow-md">
                  <span
                    className="block h-full w-full"
                    style={{
                      transform: `rotate(${rotation}deg)`,
                      transition: isSpinning
                        ? `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.15, 0.65, 0.1, 1)`
                        : 'none',
                      willChange: isSpinning ? 'transform' : undefined,
                    }}
                  >
                    <WheelFace slices={shownSlices} removedLabel={lingering} />
                  </span>
                </span>
                {/* 中央按钮 */}
                <span
                  className={`absolute left-1/2 top-1/2 flex h-[17%] w-[17%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-neutral-800 bg-white shadow ${
                    canSpin && !isSpinning ? 'text-primary-600' : 'text-neutral-300'
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3/5 w-3/5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 12a8 8 0 11-2.6-5.9M20 3v5h-5" />
                  </svg>
                </span>
                {/* 右侧指针，停下时结果文字正好水平 */}
                <svg
                  viewBox="0 0 34 30"
                  className="absolute -right-[2.5%] top-1/2 w-[10%] -translate-y-1/2 drop-shadow"
                  aria-hidden="true"
                >
                  <path
                    d="M31 3 V27 L3 15 Z"
                    className="fill-neutral-900 stroke-white"
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <div className={`w-full min-w-0 space-y-4 ${isFullscreen ? 'landscape:flex-1' : ''}`}>
                <div
                  className={`flex min-h-[120px] items-center justify-center rounded-xl p-4 text-center transition-none ${
                    result ? PALETTE[result.color].banner : 'bg-neutral-50'
                  }`}
                  aria-live="polite"
                  aria-atomic="true"
                  aria-busy={isSpinning}
                >
                  {result ? (
                    <div key={result.id} className="w-full min-w-0 transition-none">
                      <p className="mb-1 text-sm font-medium transition-none">{t('resultLabel')}</p>
                      <p
                        dir="auto"
                        className={`break-words text-center font-bold leading-snug transition-none ${resultSizeClass(result.label, isFullscreen)}`}
                      >
                        {result.label}
                      </p>
                    </div>
                  ) : (
                    <p className="px-2 text-neutral-500">
                      {isSpinning ? t('spinning') : (listMessage ?? (isAllDrawn ? t('allDrawn') : t('resultEmpty')))}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleSpin}
                  disabled={isSpinning || !canSpin}
                  className="btn btn-primary w-full text-lg disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSpinning ? t('spinning') : t('spinButton')}
                </button>

                {removeDrawn && isListValid && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm text-neutral-700">
                      {isAllDrawn && result
                        ? t('allDrawn')
                        : t('remainingCount', { remaining: activeOptions.length, total: options.length })}
                    </p>
                    {drawn.length > 0 && (
                      <button type="button" onClick={handleRestore} disabled={isSpinning} className={linkClass}>
                        {t('restoreButton')}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 选项与设置：转动时整体锁定 */}
        <fieldset disabled={isSpinning} className="lg:w-2/5 min-w-0 space-y-6">
          <div className="space-y-2">
            <NameListInput
              label={t('listLabel')}
              value={text}
              onChange={editList}
              placeholder={t('placeholder')}
              countLabel={`${lineCount} / ${MAX_OPTIONS}`}
            />
            {listMessage && (
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                {listMessage}
              </p>
            )}
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <button type="button" onClick={() => replaceList(sampleOptions)} className={linkClass}>
                {t('sampleButton')}
              </button>
              <button type="button" onClick={() => replaceList('')} disabled={!text} className={linkClass}>
                {t('clearButton')}
              </button>
              {undoText !== null && (
                <button type="button" onClick={() => editList(undoText)} className={linkClass}>
                  {t('undoButton')}
                </button>
              )}
            </div>
            <p className="text-sm text-neutral-500">{t('listHint')}</p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-medium text-neutral-700">{t('templatesTitle')}</h3>
            <div className="flex flex-wrap gap-2">
              {TEMPLATE_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => replaceList(t(`templates.${id}.options`))}
                  className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm text-neutral-700 hover:border-primary-300 hover:text-primary-700 disabled:opacity-60"
                >
                  {t(`templates.${id}.name`)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={removeDrawn}
                onChange={(event) => handleRemoveToggle(event.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-primary-600"
              />
              <span className="text-sm font-medium text-neutral-700">{t('removeLabel')}</span>
            </label>
            <p className="text-sm text-neutral-500 pl-8">{t('removeHint')}</p>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={handleShare}
              disabled={!isListValid}
              className="btn btn-secondary w-full disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {shareStatus.type === 'copied' ? t('shareCopied') : t('shareButton')}
            </button>
            <div role="status">
              {shareStatus.type === 'tooLong' && <p className="text-sm text-red-700">{t('shareTooLong')}</p>}
              {shareStatus.type === 'manual' && (
                <label className="block space-y-1 text-sm text-neutral-700">
                  <span>{t('shareManual')}</span>
                  <input
                    type="text"
                    readOnly
                    value={shareStatus.url}
                    onFocus={(event) => event.target.select()}
                    className="input-field text-sm"
                  />
                </label>
              )}
            </div>
            <p className="text-sm text-neutral-500">{t('shareHint')}</p>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-medium text-neutral-700">{t('historyTitle')}</h3>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setHistory([]);
                    resultIdRef.current = 0;
                  }}
                  className="text-sm text-neutral-500 hover:text-red-600 underline underline-offset-2"
                >
                  {t('clearHistory')}
                </button>
              )}
            </div>
            {history.length > 0 ? (
              <ol className="max-h-60 divide-y divide-neutral-100 overflow-y-auto rounded-lg border border-neutral-100">
                {history.map((entry) => (
                  <li key={entry.id} className="flex gap-3 px-3 py-2 text-sm text-neutral-700">
                    <span className="shrink-0 text-neutral-400">{entry.id}.</span>
                    <span dir="auto" className="line-clamp-2 min-w-0 break-words">
                      {entry.label}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-neutral-400">{t('historyEmpty', { max: HISTORY_SIZE })}</p>
            )}
          </div>
        </fieldset>
      </div>
    </div>
  );
}
