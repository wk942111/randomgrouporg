import { memo } from 'react';
import { CENTER, PALETTE, RADIUS, slicePath, type WheelSlice } from '../spin-the-wheel/wheelUtils';
import { DIGIT_WIDTH, LABEL_OUTER, planLabels } from './numberWheelUtils';

interface NumberWheelFaceProps {
  slices: WheelSlice[];
  /** 指针停在的数字 */
  winnerLabel: string | null;
  /** 抽中的数字已移除时显示为灰色 */
  isWinnerRemoved: boolean;
}

/** 抽中标签在密集盘面上的字号 */
const WINNER_FONT_SIZE = 8;

/** 数字转盘盘面：数字少时直接写在扇区上；很多时写在白色环带上并隔几个显示 */
export const NumberWheelFace = memo(function NumberWheelFace({
  slices,
  winnerLabel,
  isWinnerRemoved,
}: NumberWheelFaceProps) {
  const count = slices.length;
  const maxLength = slices.reduce((length, slice) => Math.max(length, slice.label.length), 1);
  const { fontSize, stride } = planLabels(Math.max(1, count), maxLength);
  const isDense = stride > 1;
  const winnerIndex = winnerLabel === null ? -1 : slices.findIndex((slice) => slice.label === winnerLabel);

  // 环带要能放下普通标签和放大的抽中标签
  const bandWidth = maxLength * DIGIT_WIDTH * WINNER_FONT_SIZE + 4;
  const strokeWidth = count > 100 ? 0.25 : count > 40 ? 0.4 : 1;

  const isLabelShown = (index: number) => {
    if (!isDense) return true;
    if (index === winnerIndex) return true;
    if (index % stride !== stride - 1) return false;
    if (winnerIndex < 0) return true;
    // 给放大的抽中标签让出位置
    const distance = Math.abs(index - winnerIndex);
    return Math.min(distance, count - distance) > stride;
  };

  return (
    <svg viewBox="0 0 200 200" className="block h-full w-full" aria-hidden="true">
      <circle cx={CENTER} cy={CENTER} r={RADIUS + 3} className="fill-neutral-800" />
      {count === 0 && <circle cx={CENTER} cy={CENTER} r={RADIUS} className="fill-neutral-200" />}
      {slices.map((slice, index) => {
        const fill = isWinnerRemoved && index === winnerIndex ? 'fill-neutral-300' : PALETTE[slice.color].fill;
        return count === 1 ? (
          <circle key={slice.label} cx={CENTER} cy={CENTER} r={RADIUS} className={fill} />
        ) : (
          <path
            key={slice.label}
            d={slicePath(slice)}
            className={`${fill} stroke-white`}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      })}
      {isDense && (
        <circle
          cx={CENTER}
          cy={CENTER}
          r={LABEL_OUTER + 2 - bandWidth / 2}
          strokeWidth={bandWidth}
          className="fill-none stroke-white"
        />
      )}
      {slices.map((slice, index) => {
        if (!isLabelShown(index)) return null;
        const isBadge = isDense && index === winnerIndex;
        const size = isBadge ? WINNER_FONT_SIZE : fontSize;
        const width = slice.label.length * DIGIT_WIDTH * size;
        const isGray = isWinnerRemoved && index === winnerIndex && !isBadge;
        const textClass = isGray
          ? 'fill-neutral-700'
          : isDense && !isBadge
            ? 'fill-neutral-900'
            : PALETTE[slice.color].text;
        return (
          <g
            key={slice.label}
            transform={`rotate(${(slice.start + slice.size / 2).toFixed(2)} ${CENTER} ${CENTER})`}
          >
            {isBadge && (
              <rect
                x={CENTER + LABEL_OUTER - width - 1.5}
                y={CENTER - size / 2}
                width={width + 3}
                height={size}
                rx={1.5}
                className={PALETTE[slice.color].fill}
              />
            )}
            <text
              x={(CENTER + LABEL_OUTER - width / 2).toFixed(2)}
              y={CENTER}
              textAnchor="middle"
              dominantBaseline="central"
              direction="ltr"
              fontSize={size}
              fontWeight={700}
              // 转到倒置位置时 6 和 9 容易混淆，加下划线区分
              textDecoration={/^[69]$/.test(slice.label) ? 'underline' : undefined}
              className={textClass}
            >
              {slice.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
});
