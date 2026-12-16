'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  ACTION_VISUALS,
  AUTO_INTERVALS,
  LIMB_ORDER,
  SPEECH_LANG_MAP,
  buildSpinnerSlots,
  computeNextPointerAngle,
  describeAnnularSector,
  formatSlotProbability,
  pickRandomSlot,
  polarToCartesian,
  type ActionId,
  type AutoIntervalSeconds,
  type LimbId,
  type SpinRecord,
  type SpinnerSlot,
} from '@/utils/twisterSpinner';

const SPIN_DURATION_MS = 1350;
const MAX_HISTORY = 10;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** 高辨识度手掌/脚掌矢量图标，左右自动镜像区分 */
function LimbIcon({ limb, className = 'w-5 h-5' }: { limb: LimbId; className?: string }) {
  const isHand = limb === 'leftHand' || limb === 'rightHand';
  const flipX = limb === 'rightHand' || limb === 'rightFoot';

  if (isHand) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className={className}
        style={flipX ? { transform: 'scaleX(-1)' } : undefined}
      >
        <path d="M10.5 3.25a1 1 0 0 1 2 0v6.25h.75V4.25a1 1 0 0 1 2 0v5.5h.75V6.25a1 1 0 0 1 2 0v7.1c0 3.7-2.6 6.4-6.15 6.4h-.85c-2.65 0-4.95-1.6-6.05-4.15l-1.6-3.75a1.15 1.15 0 0 1 2.02-1.06l1.38 2.16V5.25a1 1 0 0 1 2 0v4.25h.75V3.25a1 1 0 0 1 1-1z" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      style={flipX ? { transform: 'scaleX(-1)' } : undefined}
    >
      <circle cx="8.2" cy="4.4" r="1.6" />
      <circle cx="11.3" cy="3.9" r="1.25" />
      <circle cx="13.9" cy="4.5" r="1.05" />
      <circle cx="16.1" cy="5.7" r="0.95" />
      <circle cx="17.6" cy="7.5" r="0.85" />
      <path d="M12.1 7.2c2.95 0 5.15 2.05 5.15 4.85 0 1.95-.95 3.65-1.5 5.45-.45 1.45-1.55 2.75-3.45 2.75-2.1 0-3.5-1.35-3.6-3.35-.1-1.6-.95-2.85-1.35-4.35-.5-1.85.1-3.75 1.5-4.75.95-.65 2.05-.6 3.25-.6z" />
    </svg>
  );
}

/** 特殊动作（悬空/自选）与经典颜色圆点标记 */
function ActionDot({ action, size = 'md' }: { action: ActionId; size?: 'sm' | 'md' | 'lg' }) {
  const vis = ACTION_VISUALS[action];
  const dim =
    size === 'lg' ? 'w-6 h-6 text-xs' : size === 'sm' ? 'w-3.5 h-3.5 text-[9px]' : 'w-4 h-4 text-[10px]';

  if (action === 'air') {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center rounded-full ${vis.dotBg} text-white ${dim}`}
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-3/4 h-3/4">
          <path
            fillRule="evenodd"
            d="M10 15a.75.75 0 0 1-.75-.75V7.612L6.29 10.77a.75.75 0 0 1-1.08-1.04l4.25-4.5a.75.75 0 0 1 1.08 0l4.25 4.5a.75.75 0 1 1-1.08 1.04l-2.96-3.158v6.638A.75.75 0 0 1 10 15Z"
            clipRule="evenodd"
          />
        </svg>
      </span>
    );
  }

  if (action === 'choice') {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center rounded-full ${vis.dotBg} text-white ${dim}`}
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-3/4 h-3/4">
          <path d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401Z" />
        </svg>
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 rounded-full ring-1 ring-black/15 ${vis.dotBg} ${dim}`}
    />
  );
}

/** 盘面内的精简肢体图形（嵌入 4 个象限标签位置） */
function SvgLimbGlyph({
  limb,
  x,
  y,
  darkMode,
}: {
  limb: LimbId;
  x: number;
  y: number;
  darkMode: boolean;
}) {
  const isHand = limb === 'leftHand' || limb === 'rightHand';
  const flipX = limb === 'rightHand' || limb === 'rightFoot';
  const fill = darkMode ? '#E2E8F0' : '#334155';

  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${flipX ? -0.95 : 0.95}, 0.95) translate(-12, -12)`}
    >
      {isHand ? (
        <path
          fill={fill}
          d="M10.5 3.25a1 1 0 0 1 2 0v6.25h.75V4.25a1 1 0 0 1 2 0v5.5h.75V6.25a1 1 0 0 1 2 0v7.1c0 3.7-2.6 6.4-6.15 6.4h-.85c-2.65 0-4.95-1.6-6.05-4.15l-1.6-3.75a1.15 1.15 0 0 1 2.02-1.06l1.38 2.16V5.25a1 1 0 0 1 2 0v4.25h.75V3.25a1 1 0 0 1 1-1z"
        />
      ) : (
        <g fill={fill}>
          <circle cx="8.2" cy="4.4" r="1.6" />
          <circle cx="11.3" cy="3.9" r="1.25" />
          <circle cx="13.9" cy="4.5" r="1.05" />
          <circle cx="16.1" cy="5.7" r="0.95" />
          <circle cx="17.6" cy="7.5" r="0.85" />
          <path d="M12.1 7.2c2.95 0 5.15 2.05 5.15 4.85 0 1.95-.95 3.65-1.5 5.45-.45 1.45-1.55 2.75-3.45 2.75-2.1 0-3.5-1.35-3.6-3.35-.1-1.6-.95-2.85-1.35-4.35-.5-1.85.1-3.75 1.5-4.75.95-.65 2.05-.6 3.25-.6z" />
        </g>
      )}
    </g>
  );
}

export function TwisterSpinner() {
  const t = useTranslations('tools.twisterSpinner.ui');
  const locale = useLocale();

  const [includeAir, setIncludeAir] = useState(false);
  const [includeChoice, setIncludeChoice] = useState(false);

  const [pointerAngle, setPointerAngle] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [currentSlot, setCurrentSlot] = useState<SpinnerSlot | null>(null);
  const [roundCount, setRoundCount] = useState(0);
  const [history, setHistory] = useState<SpinRecord[]>([]);

  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [speechSupported, setSpeechSupported] = useState(false);

  const [autoRunning, setAutoRunning] = useState(false);
  const [autoInterval, setAutoInterval] = useState<AutoIntervalSeconds>(8);
  const [countdown, setCountdown] = useState<number>(8);

  const [isFullscreen, setIsFullscreen] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const spinTimeoutRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);
  const roundCounterRef = useRef(0);
  const pointerAngleRef = useRef(0);
  const isSpinningRef = useRef(false);

  const slots = useMemo(
    () => buildSpinnerSlots(includeAir, includeChoice),
    [includeAir, includeChoice]
  );

  // 客户端初始化探测 Web Speech API 可用性
  useEffect(() => {
    const hasSpeech =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof window.SpeechSynthesisUtterance !== 'undefined';
    setSpeechSupported(hasSpeech);
  }, []);

  // 监听原生全屏退出事件
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleFsChange = () => {
      const active = Boolean(document.fullscreenElement);
      if (!active) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // 全屏覆盖层支持 Esc 键退出
  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (typeof document !== 'undefined' && document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  const getLimbLabel = useCallback(
    (limb: LimbId): string => {
      switch (limb) {
        case 'leftHand':
          return t('limbLeftHand');
        case 'rightHand':
          return t('limbRightHand');
        case 'leftFoot':
          return t('limbLeftFoot');
        case 'rightFoot':
          return t('limbRightFoot');
      }
    },
    [t]
  );

  const getActionLabel = useCallback(
    (action: ActionId): string => {
      switch (action) {
        case 'red':
          return t('actionRed');
        case 'blue':
          return t('actionBlue');
        case 'yellow':
          return t('actionYellow');
        case 'green':
          return t('actionGreen');
        case 'air':
          return t('actionAir');
        case 'choice':
          return t('actionChoice');
      }
    },
    [t]
  );

  const speakSlot = useCallback(
    (slot: SpinnerSlot, forceSpeak = false) => {
      if (!speechSupported) return;
      if (!voiceEnabled && !forceSpeak) return;
      try {
        const synth = window.speechSynthesis;
        if (!synth) return;
        synth.cancel();
        const phrase = t('speechPhrase', {
          limb: getLimbLabel(slot.limb),
          action: getActionLabel(slot.action),
        });
        const utterance = new window.SpeechSynthesisUtterance(phrase);
        utterance.lang = SPEECH_LANG_MAP[locale] ?? 'en-US';
        utterance.rate = 0.98;
        synth.speak(utterance);
      } catch {
        // 语音合成受浏览器策略限制时静默降级
      }
    },
    [speechSupported, voiceEnabled, t, getLimbLabel, getActionLabel, locale]
  );

  const clearSpinTimeout = useCallback(() => {
    if (spinTimeoutRef.current !== null) {
      window.clearTimeout(spinTimeoutRef.current);
      spinTimeoutRef.current = null;
    }
  }, []);

  const clearCountdownTimer = useCallback(() => {
    if (countdownIntervalRef.current !== null) {
      window.clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
  }, []);

  // 组件卸载清理计时器与语音队列
  useEffect(() => {
    return () => {
      clearSpinTimeout();
      clearCountdownTimer();
      try {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // 忽略清理异常
      }
    };
  }, [clearSpinTimeout, clearCountdownTimer]);

  const triggerSpin = useCallback(() => {
    if (isSpinningRef.current) return;
    clearSpinTimeout();

    const chosen = pickRandomSlot(slots);
    const nextAngle = computeNextPointerAngle(pointerAngleRef.current, chosen.centerAngle);
    pointerAngleRef.current = nextAngle;
    setPointerAngle(nextAngle);

    const finalize = () => {
      isSpinningRef.current = false;
      setIsSpinning(false);
      roundCounterRef.current += 1;
      const nextRound = roundCounterRef.current;
      setRoundCount(nextRound);
      setCurrentSlot(chosen);
      setHistory((prev) => [{ round: nextRound, slot: chosen }, ...prev].slice(0, MAX_HISTORY));
      speakSlot(chosen);
    };

    if (prefersReducedMotion()) {
      finalize();
      return;
    }

    isSpinningRef.current = true;
    setIsSpinning(true);
    spinTimeoutRef.current = window.setTimeout(finalize, SPIN_DURATION_MS);
  }, [slots, clearSpinTimeout, speakSlot]);

  // 自动轮转计时器逻辑：旋转结束后按选定间隔倒计时并自动触发下一轮
  useEffect(() => {
    clearCountdownTimer();
    if (!autoRunning) {
      setCountdown(autoInterval);
      return;
    }
    if (isSpinning) return;

    setCountdown(autoInterval);
    let remaining: number = autoInterval;

    countdownIntervalRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearCountdownTimer();
        setCountdown(autoInterval);
        triggerSpin();
      } else {
        setCountdown(remaining);
      }
    }, 1000);

    return clearCountdownTimer;
  }, [autoRunning, autoInterval, isSpinning, roundCount, clearCountdownTimer, triggerSpin]);

  const handleToggleAuto = () => {
    if (autoRunning) {
      setAutoRunning(false);
      clearCountdownTimer();
      setCountdown(autoInterval);
    } else {
      setAutoRunning(true);
      if (!isSpinningRef.current) {
        triggerSpin();
      }
    }
  };

  const handleToggleVariant = (kind: 'air' | 'choice') => {
    clearSpinTimeout();
    isSpinningRef.current = false;
    setIsSpinning(false);
    setCurrentSlot(null);
    if (kind === 'air') {
      setIncludeAir((prev) => !prev);
    } else {
      setIncludeChoice((prev) => !prev);
    }
  };

  const handleResetHistory = () => {
    clearSpinTimeout();
    isSpinningRef.current = false;
    setIsSpinning(false);
    setAutoRunning(false);
    clearCountdownTimer();
    setCountdown(autoInterval);
    roundCounterRef.current = 0;
    setRoundCount(0);
    setCurrentSlot(null);
    setHistory([]);
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // 忽略异常
    }
  };

  const handleToggleFullscreen = () => {
    if (isFullscreen) {
      if (typeof document !== 'undefined' && document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(false);
      return;
    }
    setIsFullscreen(true);
    const el = stageRef.current;
    if (el && typeof el.requestFullscreen === 'function') {
      el.requestFullscreen().catch(() => {
        // 不支持原生 Fullscreen API 时保留全视口投影覆盖层
      });
    }
  };

  const probText = formatSlotProbability(slots.length);
  const currentVisual = currentSlot ? ACTION_VISUALS[currentSlot.action] : null;
  const countdownProgress = autoRunning && !isSpinning ? ((autoInterval - countdown) / autoInterval) * 100 : 0;

  return (
    <div
      ref={stageRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex flex-col overflow-y-auto bg-neutral-950 text-white p-4 sm:p-8'
          : 'card p-4 sm:p-6 bg-white min-w-0'
      }
    >
      {/* 顶部模式状态条与全屏投影入口 */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-neutral-200/80 min-w-0">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span
            dir="ltr"
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${
              isFullscreen
                ? 'bg-white/10 text-white border border-white/20'
                : 'bg-primary-50 text-primary-700 border border-primary-200'
            }`}
          >
            {t('slotStats', { count: slots.length, prob: probText })}
          </span>
          {roundCount > 0 && (
            <span
              dir="ltr"
              className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium tabular-nums ${
                isFullscreen
                  ? 'bg-white/10 text-neutral-200'
                  : 'bg-neutral-100 text-neutral-700'
              }`}
            >
              {t('roundBadge', { round: roundCount })}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleToggleFullscreen}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
            isFullscreen
              ? 'bg-white/15 text-white hover:bg-white/25 border border-white/20'
              : 'border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
          }`}
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
            {isFullscreen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 3v3a2 2 0 0 1-2 2H3m14 0h-3a2 2 0 0 1-2-2V3m0 14v-3a2 2 0 0 1 2-2h3M3 12h3a2 2 0 0 1 2 2v3" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8V5a2 2 0 0 1 2-2h3m4 0h3a2 2 0 0 1 2 2v3m0 4v3a2 2 0 0 1-2 2h-3m-4 0H5a2 2 0 0 1-2-2v-3" />
            )}
          </svg>
          <span dir="auto">{isFullscreen ? t('exitFullscreen') : t('fullscreenButton')}</span>
        </button>
      </div>

      {/* 主体：左/上 1:1 转盘舞台 + 右/下 播报结果与控制面板 */}
      <div
        className={`flex flex-col ${
          isFullscreen ? 'lg:flex-row lg:items-center lg:justify-center max-w-6xl mx-auto w-full flex-1' : 'lg:flex-row'
        } gap-6 lg:gap-8 min-w-0`}
      >
        {/* 左侧：1:1 SVG 扭扭乐转盘 */}
        <div className="flex flex-col items-center justify-center lg:w-1/2 min-w-0">
          <div className={`relative w-full ${isFullscreen ? 'max-w-[440px]' : 'max-w-[360px]'} aspect-square`}>
            <svg
              viewBox="0 0 400 400"
              role="img"
              aria-label={t('wheelAriaLabel')}
              className="w-full h-full select-none drop-shadow-sm"
            >
              {/* 外框底盘 */}
              <circle
                cx="200"
                cy="200"
                r="194"
                fill={isFullscreen ? '#171717' : '#FFFFFF'}
                stroke={isFullscreen ? '#404040' : '#E5E7EB'}
                strokeWidth="4"
              />

              {/* 四象限柔和背景分区 */}
              {LIMB_ORDER.map((limb, qIdx) => {
                const qStart = qIdx * 90;
                const qEnd = qStart + 90;
                const d = describeAnnularSector(200, 200, 38, 188, qStart, qEnd);
                const tint = isFullscreen
                  ? qIdx % 2 === 0
                    ? '#1F2937'
                    : '#111827'
                  : qIdx % 2 === 0
                    ? '#F8FAFC'
                    : '#FFFFFF';
                return <path key={limb} d={d} fill={tint} />;
              })}

              {/* 16 / 20 / 24 格彩色外环扇区 */}
              {slots.map((slot) => {
                const vis = ACTION_VISUALS[slot.action];
                const isWinner = !isSpinning && currentSlot?.id === slot.id;
                const sectorPath = describeAnnularSector(
                  200,
                  200,
                  118,
                  184,
                  slot.startAngle + 0.5,
                  slot.endAngle - 0.5
                );
                const dotPos = polarToCartesian(200, 200, 151, slot.centerAngle);
                const dotRadius = slots.length >= 24 ? 14 : slots.length >= 20 ? 16 : 19;

                return (
                  <g key={slot.id}>
                    <path
                      d={sectorPath}
                      fill={isWinner ? vis.fill : isFullscreen ? '#262626' : '#F3F4F6'}
                      fillOpacity={isWinner ? 0.28 : 1}
                      stroke={isWinner ? vis.ring : isFullscreen ? '#404040' : '#E5E7EB'}
                      strokeWidth={isWinner ? 2.5 : 1}
                    />
                    {/* 经典圆点 / 特殊图标徽章 */}
                    <circle
                      cx={dotPos.x}
                      cy={dotPos.y}
                      r={dotRadius}
                      fill={vis.fill}
                      stroke={isWinner ? '#FFFFFF' : vis.ring}
                      strokeWidth={isWinner ? 3 : 1.5}
                    />
                    {slot.action === 'air' && (
                      <path
                        d={`M ${dotPos.x} ${dotPos.y - 6} L ${dotPos.x + 5.5} ${dotPos.y + 1.5} H ${dotPos.x + 2} V ${dotPos.y + 6.5} H ${dotPos.x - 2} V ${dotPos.y + 1.5} H ${dotPos.x - 5.5} Z`}
                        fill="#FFFFFF"
                      />
                    )}
                    {slot.action === 'choice' && (
                      <text
                        x={dotPos.x}
                        y={dotPos.y + 5}
                        textAnchor="middle"
                        fontSize="15"
                        fontWeight="800"
                        fill="#FFFFFF"
                      >
                        ?
                      </text>
                    )}
                  </g>
                );
              })}

              {/* 象限分隔十字线 */}
              <line x1="200" y1="12" x2="200" y2="388" stroke={isFullscreen ? '#525252' : '#CBD5E1'} strokeWidth="2.5" />
              <line x1="12" y1="200" x2="388" y2="200" stroke={isFullscreen ? '#525252' : '#CBD5E1'} strokeWidth="2.5" />

              {/* 内环分隔圈 */}
              <circle
                cx="200"
                cy="200"
                r="116"
                fill="none"
                stroke={isFullscreen ? '#525252' : '#CBD5E1'}
                strokeWidth="2"
              />

              {/* 四象限高辨识度手脚图标 */}
              {LIMB_ORDER.map((limb, qIdx) => {
                const pos = polarToCartesian(200, 200, 78, qIdx * 90 + 45);
                return <SvgLimbGlyph key={limb} limb={limb} x={pos.x} y={pos.y} darkMode={isFullscreen} />;
              })}

              {/* 旋转指针组件 */}
              <g
                style={{
                  transform: `rotate(${pointerAngle}deg)`,
                  transformOrigin: '200px 200px',
                  transition: isSpinning
                    ? `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.14, 0.85, 0.22, 1)`
                    : 'none',
                }}
              >
                {/* 指针尾翼 */}
                <polygon
                  points="194,200 206,200 203,242 197,242"
                  fill={isFullscreen ? '#94A3B8' : '#475569'}
                />
                {/* 指针主箭身（指向 12 点钟方向） */}
                <polygon
                  points="200,44 212,92 205,90 205,200 195,200 195,90 188,92"
                  fill={isFullscreen ? '#F8FAFC' : '#0F172A'}
                  stroke={isFullscreen ? '#0F172A' : '#FFFFFF'}
                  strokeWidth="1.5"
                />
              </g>

              {/* 中心轴承按钮（可点击直接旋转） */}
              <g
                role="button"
                tabIndex={0}
                aria-label={t('spinButton')}
                onClick={triggerSpin}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerSpin();
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <circle
                  cx="200"
                  cy="200"
                  r="30"
                  fill={isSpinning ? '#4F46E5' : '#2563EB'}
                  stroke="#FFFFFF"
                  strokeWidth="4"
                />
                <circle cx="200" cy="200" r="10" fill="#FFFFFF" fillOpacity="0.92" />
              </g>
            </svg>
          </div>

          {/* 象限图例（方便 320px 小屏与多人围观快速对照四个象限） */}
          <div className="mt-3 grid grid-cols-2 gap-2 w-full max-w-[360px] text-xs">
            {(['leftHand', 'rightHand', 'leftFoot', 'rightFoot'] as const).map((limb) => {
              const active = !isSpinning && currentSlot?.limb === limb;
              return (
                <div
                  key={limb}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 min-w-0 transition-colors ${
                    active
                      ? isFullscreen
                        ? 'border-primary-400 bg-primary-500/20 text-white font-semibold'
                        : 'border-primary-300 bg-primary-50 text-primary-900 font-semibold'
                      : isFullscreen
                        ? 'border-white/15 bg-white/5 text-neutral-300'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-600'
                  }`}
                >
                  <LimbIcon limb={limb} className="w-4 h-4 shrink-0" />
                  <span dir="auto" className="truncate">
                    {getLimbLabel(limb)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 右侧：当前播报结果卡 + 主按钮 + 语音/自动计时 + 变体规则 + 历史记录 */}
        <div className="flex flex-col gap-4 lg:w-1/2 min-w-0">
          {/* 当前指令播报卡 */}
          <div
            aria-live="polite"
            className={`rounded-2xl border p-4 sm:p-5 min-w-0 transition-colors ${
              isFullscreen
                ? 'border-white/15 bg-white/5'
                : currentVisual
                  ? `${currentVisual.badgeBorder} bg-neutral-50/80`
                  : 'border-neutral-200 bg-neutral-50/70'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2 min-w-0">
              <span
                dir="auto"
                className={`text-xs font-semibold uppercase tracking-wide ${
                  isFullscreen ? 'text-neutral-300' : 'text-neutral-500'
                }`}
              >
                {isSpinning ? t('spinningLabel') : t('currentMoveLabel')}
              </span>
              {currentSlot && speechSupported && !isSpinning && (
                <button
                  type="button"
                  onClick={() => speakSlot(currentSlot, true)}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                    isFullscreen
                      ? 'bg-white/10 text-white hover:bg-white/20'
                      : 'bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path d="M10.5 3.75a.75.75 0 0 0-1.264-.546L5.203 7H2.667a.75.75 0 0 0-.7.48A6.985 6.985 0 0 0 1.5 10c0 .887.165 1.737.468 2.52.111.29.39.48.7.48h2.535l4.033 3.796a.75.75 0 0 0 1.264-.546V3.75ZM16.45 5.05a.75.75 0 0 0-1.06 1.061 5.5 5.5 0 0 1 0 7.778.75.75 0 0 0 1.06 1.06 7 7 0 0 0 0-9.899Z" />
                    <path d="M14.329 7.172a.75.75 0 0 0-1.061 1.06 2.5 2.5 0 0 1 0 3.536.75.75 0 0 0 1.06 1.06 4 4 0 0 0 0-5.656Z" />
                  </svg>
                  <span dir="auto">{t('speakAgainButton')}</span>
                </button>
              )}
            </div>

            {currentSlot && !isSpinning ? (
              <div className="flex flex-wrap items-center gap-3 min-w-0">
                <div
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-lg sm:text-xl font-bold min-w-0 ${
                    isFullscreen
                      ? 'bg-white/10 text-white'
                      : 'bg-white text-neutral-900 border border-neutral-200 shadow-sm'
                  }`}
                >
                  <LimbIcon limb={currentSlot.limb} className="w-6 h-6 shrink-0 text-primary-600" />
                  <span dir="auto" className="break-words">
                    {getLimbLabel(currentSlot.limb)}
                  </span>
                </div>

                <div
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-lg sm:text-xl font-bold min-w-0 ${
                    currentVisual
                      ? `${currentVisual.badgeBg} ${currentVisual.badgeText} ${currentVisual.badgeBorder}`
                      : ''
                  }`}
                >
                  <ActionDot action={currentSlot.action} size="lg" />
                  <span dir="auto" className="break-words">
                    {getActionLabel(currentSlot.action)}
                  </span>
                </div>
              </div>
            ) : (
              <p
                dir="auto"
                className={`text-sm sm:text-base py-2 break-words ${
                  isFullscreen ? 'text-neutral-300' : 'text-neutral-600'
                }`}
              >
                {isSpinning ? t('spinningHint') : t('readyPrompt')}
              </p>
            )}

            {/* 自动轮转倒计时条 */}
            {autoRunning && (
              <div className="mt-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs min-w-0">
                  <span dir="auto" className={isFullscreen ? 'text-neutral-300' : 'text-neutral-600'}>
                    {t('nextSpinIn', { seconds: countdown })}
                  </span>
                  <span dir="ltr" className="font-mono font-semibold tabular-nums text-primary-600">
                    {countdown}s / {autoInterval}s
                  </span>
                </div>
                <div
                  className={`h-1.5 w-full overflow-hidden rounded-full ${
                    isFullscreen ? 'bg-white/15' : 'bg-neutral-200'
                  }`}
                >
                  <div
                    className="h-full rounded-full bg-primary-600 transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(0, countdownProgress))}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 主操作按钮行：手动旋转 + 自动轮转开关 */}
          <div className="flex flex-wrap gap-2.5 min-w-0">
            <button
              type="button"
              onClick={triggerSpin}
              disabled={isSpinning}
              className="btn btn-primary flex-1 min-w-[140px] py-3 text-base font-semibold disabled:opacity-60"
            >
              {isSpinning ? t('spinningLabel') : t('spinButton')}
            </button>
            <button
              type="button"
              onClick={handleToggleAuto}
              aria-pressed={autoRunning}
              className={`btn flex-1 min-w-[140px] py-3 text-sm sm:text-base font-semibold ${
                autoRunning
                  ? 'bg-amber-500 text-white hover:bg-amber-600 border border-amber-500'
                  : isFullscreen
                    ? 'bg-white/15 text-white hover:bg-white/25 border border-white/20'
                    : 'btn-secondary'
              }`}
            >
              {autoRunning ? t('stopAutoButton') : t('startAutoButton')}
            </button>
          </div>

          {/* 语音播报与自动间隔设置 */}
          <div
            className={`rounded-xl border p-3.5 space-y-3.5 min-w-0 ${
              isFullscreen ? 'border-white/15 bg-white/5' : 'border-neutral-200 bg-neutral-50/70'
            }`}
          >
            {/* 自动计时器间隔 */}
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <span
                dir="auto"
                className={`text-xs sm:text-sm font-medium ${
                  isFullscreen ? 'text-neutral-200' : 'text-neutral-700'
                }`}
              >
                {t('autoIntervalLabel')}
              </span>
              <div className="inline-flex flex-wrap gap-1.5" role="group" aria-label={t('autoIntervalLabel')}>
                {AUTO_INTERVALS.map((sec) => {
                  const selected = autoInterval === sec;
                  return (
                    <button
                      key={sec}
                      type="button"
                      dir="ltr"
                      aria-pressed={selected}
                      onClick={() => {
                        setAutoInterval(sec);
                        setCountdown(sec);
                      }}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors ${
                        selected
                          ? 'bg-primary-600 text-white shadow-sm'
                          : isFullscreen
                            ? 'bg-white/10 text-neutral-200 hover:bg-white/20'
                            : 'bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      {sec}s
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 语音播报开关 */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-200/70 min-w-0">
              <div className="min-w-0">
                <span
                  dir="auto"
                  className={`block text-xs sm:text-sm font-medium ${
                    isFullscreen ? 'text-neutral-200' : 'text-neutral-700'
                  }`}
                >
                  {t('voiceLabel')}
                </span>
                {!speechSupported && (
                  <span dir="auto" className="block text-xs text-neutral-500">
                    {t('voiceUnavailable')}
                  </span>
                )}
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={speechSupported && voiceEnabled}
                disabled={!speechSupported}
                onClick={() => setVoiceEnabled((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                  speechSupported && voiceEnabled
                    ? 'bg-emerald-600 text-white'
                    : isFullscreen
                      ? 'bg-white/10 text-neutral-300'
                      : 'bg-white border border-neutral-200 text-neutral-600'
                }`}
              >
                <span dir="auto">
                  {speechSupported && voiceEnabled ? t('voiceOn') : t('voiceOff')}
                </span>
              </button>
            </div>

            {/* 进阶变体规则开关：悬空 (+4) & 自选颜色 (+4) */}
            <div className="pt-2 border-t border-neutral-200/70 space-y-2 min-w-0">
              <span
                dir="auto"
                className={`block text-xs sm:text-sm font-medium ${
                  isFullscreen ? 'text-neutral-200' : 'text-neutral-700'
                }`}
              >
                {t('variantsLabel')}
              </span>
              <div className="flex flex-wrap gap-2 min-w-0">
                <button
                  type="button"
                  aria-pressed={includeAir}
                  onClick={() => handleToggleVariant('air')}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    includeAir
                      ? 'border-sky-500 bg-sky-50 text-sky-900'
                      : isFullscreen
                        ? 'border-white/20 bg-white/5 text-neutral-200 hover:bg-white/15'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <ActionDot action="air" size="sm" />
                  <span dir="auto">{t('toggleAir')}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={includeChoice}
                  onClick={() => handleToggleVariant('choice')}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    includeChoice
                      ? 'border-purple-500 bg-purple-50 text-purple-900'
                      : isFullscreen
                        ? 'border-white/20 bg-white/5 text-neutral-200 hover:bg-white/15'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <ActionDot action="choice" size="sm" />
                  <span dir="auto">{t('toggleChoice')}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 最近 10 轮历史动作日志 */}
          <div
            className={`rounded-xl border p-3.5 min-w-0 ${
              isFullscreen ? 'border-white/15 bg-white/5' : 'border-neutral-200 bg-white'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2.5 min-w-0">
              <h3
                dir="auto"
                className={`text-xs sm:text-sm font-semibold ${
                  isFullscreen ? 'text-neutral-200' : 'text-neutral-800'
                }`}
              >
                {t('historyTitle')}
              </h3>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetHistory}
                  className={`text-xs font-medium underline underline-offset-2 ${
                    isFullscreen
                      ? 'text-neutral-300 hover:text-white'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  {t('clearHistoryButton')}
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p
                dir="auto"
                className={`text-xs py-1 ${isFullscreen ? 'text-neutral-400' : 'text-neutral-500'}`}
              >
                {t('historyEmpty')}
              </p>
            ) : (
              <ol className="space-y-1.5 max-h-48 overflow-y-auto pe-0.5">
                {history.map((item) => {
                  const vis = ACTION_VISUALS[item.slot.action];
                  return (
                    <li
                      key={item.round}
                      className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs min-w-0 ${
                        isFullscreen ? 'bg-white/10 text-neutral-100' : 'bg-neutral-50 text-neutral-800'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          dir="ltr"
                          className={`font-mono font-semibold tabular-nums shrink-0 ${
                            isFullscreen ? 'text-neutral-400' : 'text-neutral-400'
                          }`}
                        >
                          #{item.round}
                        </span>
                        <LimbIcon limb={item.slot.limb} className="w-3.5 h-3.5 shrink-0 text-primary-600" />
                        <span dir="auto" className="font-medium truncate">
                          {getLimbLabel(item.slot.limb)}
                        </span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-semibold shrink-0 ${vis.badgeBg} ${vis.badgeText} ${vis.badgeBorder}`}
                      >
                        <ActionDot action={item.slot.action} size="sm" />
                        <span dir="auto">{getActionLabel(item.slot.action)}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
