'use client';

import { forwardRef, type CSSProperties, type ReactNode } from 'react';

export type PushButtonTone = 'primary' | 'yes' | 'no';

/** 按钮帽的颜色，以及抬起时露出的侧面颜色（用实色阴影模拟厚度） */
const TONE_CLASS: Record<PushButtonTone, string> = {
  primary: 'from-primary-500 to-primary-700 [--side:#1E3A8A]',
  yes: 'from-accent-600 to-accent-700 [--side:#064E3B]',
  no: 'from-red-500 to-red-700 [--side:#7F1D1D]',
};

const UP_CLASS =
  '-translate-y-[10px] shadow-[inset_0_6px_12px_rgba(255,255,255,0.35),0_14px_0_var(--side),0_22px_20px_rgba(0,0,0,0.3)]';
const DOWN_CLASS =
  'translate-y-0 shadow-[inset_0_4px_10px_rgba(0,0,0,0.25),0_3px_0_var(--side),0_5px_6px_rgba(0,0,0,0.3)]';
const ACTIVE_CLASS =
  'group-active:translate-y-0 group-active:shadow-[inset_0_4px_10px_rgba(0,0,0,0.25),0_3px_0_var(--side),0_5px_6px_rgba(0,0,0,0.3)]';

interface PushButtonProps {
  tone: PushButtonTone;
  onPress: () => void;
  /** 保持按下状态，期间不响应点击 */
  isDown?: boolean;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** 像实体按钮一样的 3D 圆形按钮：底座 + 会下沉的按钮帽 */
export const PushButton = forwardRef<HTMLButtonElement, PushButtonProps>(function PushButton(
  { tone, onPress, isDown = false, ariaLabel, className = '', style, children },
  ref
) {
  return (
    <button
      ref={ref}
      type="button"
      // 用 aria-disabled 而不是 disabled：禁用会丢失键盘焦点，无法连续按空格
      aria-disabled={isDown}
      aria-label={ariaLabel}
      onClick={() => {
        if (!isDown) onPress();
      }}
      onKeyDown={(event) => {
        // 按住回车不放时不重复触发
        if (event.repeat && event.key === 'Enter') event.preventDefault();
      }}
      className={`group relative block aspect-square shrink-0 touch-manipulation select-none rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-300 focus-visible:ring-offset-4 ${
        isDown ? 'cursor-wait' : 'cursor-pointer'
      } ${className}`}
      style={style}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full bg-gradient-to-b from-neutral-200 to-neutral-400 shadow-md"
      />
      <span
        className={`absolute inset-[8%] flex flex-col items-center justify-center gap-1 rounded-full bg-gradient-to-b px-2 text-center font-bold leading-tight text-white transition-all duration-100 motion-reduce:transition-none ${
          TONE_CLASS[tone]
        } ${isDown ? DOWN_CLASS : `${UP_CLASS} ${ACTIVE_CLASS}`}`}
      >
        {children}
      </span>
    </button>
  );
});
