'use client';

import { BINGO_75_COLUMNS, type BingoMode } from './bingoLogic';

interface BingoBoardProps {
  mode: BingoMode;
  /** 已叫号码集合，用于 O(1) 高亮判断 */
  calledSet: ReadonlySet<number>;
  /** 最新刚叫出的号码，用于强调高亮 */
  latestBall: number | null;
  /** 是否在全屏投影模式下紧凑渲染 */
  compact?: boolean;
}

/**
 * 完整宾果已叫号码总表：
 * - 75 球：桌面端按 B-I-N-G-O 5 行 × 15 列展示；移动端（含 320px/375px）按 5 列竖排紧凑展示，绝不横向溢出
 * - 90 球：平板/桌面端按 9 × 10 网格展示；极窄手机屏按 5 列整齐展示，绝不横向溢出
 */
export function BingoBoard({ mode, calledSet, latestBall, compact = false }: BingoBoardProps) {
  if (mode === '75') {
    return (
      <div dir="ltr" className="w-full">
        {/* 桌面端：经典 B-I-N-G-O 5 行 × 15 列 */}
        <div className="hidden md:flex md:flex-col md:gap-2">
          {BINGO_75_COLUMNS.map((col) => {
            const numbers = Array.from({ length: 15 }, (_, idx) => col.min + idx);
            return (
              <div key={col.letter} className="flex items-center gap-2">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-base font-extrabold shadow-sm ${col.headerBg}`}
                >
                  {col.letter}
                </span>
                <div
                  className="grid min-w-0 flex-1 gap-1.5"
                  style={{ gridTemplateColumns: 'repeat(15, minmax(0, 1fr))' }}
                >
                  {numbers.map((num) => {
                    const isLatest = latestBall === num;
                    const isCalled = calledSet.has(num);
                    return (
                      <div
                        key={num}
                        aria-current={isLatest ? 'true' : undefined}
                        className={`flex h-9 min-w-0 items-center justify-center rounded-md border text-sm font-semibold tabular-nums transition-colors ${
                          isLatest
                            ? `${col.calledCell} ring-2 ring-neutral-900 ring-offset-1 font-extrabold`
                            : isCalled
                              ? col.calledCell
                              : 'border-neutral-200 bg-neutral-50 text-neutral-400'
                        }`}
                      >
                        {num}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* 移动端（320px / 375px 无横向溢出）：B-I-N-G-O 5 列网格 */}
        <div className="grid grid-cols-5 gap-1.5 md:hidden">
          {BINGO_75_COLUMNS.map((col) => {
            const numbers = Array.from({ length: 15 }, (_, idx) => col.min + idx);
            return (
              <div key={col.letter} className="flex min-w-0 flex-col gap-1">
                <div
                  className={`flex h-8 items-center justify-center rounded-md text-sm font-extrabold ${col.headerBg}`}
                >
                  {col.letter}
                </div>
                {numbers.map((num) => {
                  const isLatest = latestBall === num;
                  const isCalled = calledSet.has(num);
                  return (
                    <div
                      key={num}
                      aria-current={isLatest ? 'true' : undefined}
                      className={`flex h-7 min-w-0 items-center justify-center rounded border text-xs font-semibold tabular-nums transition-colors ${
                        isLatest
                          ? `${col.calledCell} ring-2 ring-neutral-900 font-extrabold`
                          : isCalled
                            ? col.calledCell
                            : 'border-neutral-200 bg-neutral-50 text-neutral-400'
                      }`}
                    >
                      {num}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 90 球模式：极窄屏 5 列，sm 及以上为标准 9 × 10 网格
  const numbers90 = Array.from({ length: 90 }, (_, idx) => idx + 1);
  return (
    <div
      dir="ltr"
      className={`grid w-full grid-cols-5 gap-1 sm:grid-cols-10 ${
        compact ? 'sm:gap-1' : 'sm:gap-1.5'
      }`}
    >
      {numbers90.map((num) => {
        const isLatest = latestBall === num;
        const isCalled = calledSet.has(num);
        return (
          <div
            key={num}
            aria-current={isLatest ? 'true' : undefined}
            className={`flex min-w-0 items-center justify-center rounded-md border font-semibold tabular-nums transition-colors ${
              compact ? 'h-7 text-xs sm:h-8 sm:text-sm' : 'h-8 text-xs sm:h-9 sm:text-sm'
            } ${
              isLatest
                ? 'border-primary-700 bg-primary-700 font-extrabold text-white ring-2 ring-neutral-900 ring-offset-1'
                : isCalled
                  ? 'border-primary-600 bg-primary-600 text-white'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-400'
            }`}
          >
            {num}
          </div>
        );
      })}
    </div>
  );
}
