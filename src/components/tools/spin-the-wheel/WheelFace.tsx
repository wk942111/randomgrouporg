import { memo } from 'react';
import { CENTER, PALETTE, RADIUS, labelLayout, slicePath, type WheelSlice } from './wheelUtils';

interface WheelFaceProps {
  slices: WheelSlice[];
  /** 已抽中、下次转动时移除的选项，显示为灰色 */
  removedLabel: string | null;
}

/** 转盘盘面（不含指针和中央按钮） */
export const WheelFace = memo(function WheelFace({ slices, removedLabel }: WheelFaceProps) {
  const strokeWidth = slices.length > 40 ? 0.4 : 1;

  return (
    <svg viewBox="0 0 200 200" className="block h-full w-full" aria-hidden="true">
      <circle cx={CENTER} cy={CENTER} r={RADIUS + 3} className="fill-neutral-800" />
      {slices.length === 0 && <circle cx={CENTER} cy={CENTER} r={RADIUS} className="fill-neutral-200" />}
      {slices.map((slice) => {
        const isRemoved = slice.label === removedLabel;
        const fill = isRemoved ? 'fill-neutral-300' : PALETTE[slice.color].fill;
        return slices.length === 1 ? (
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
      {slices.map((slice) => {
        const isRemoved = slice.label === removedLabel;
        const layout = labelLayout(slice);
        return (
          <text
            key={slice.label}
            transform={`rotate(${layout.angle} ${CENTER} ${CENTER})`}
            x={layout.x}
            y={CENTER}
            textAnchor="middle"
            dominantBaseline="central"
            direction={layout.isRtl ? 'rtl' : 'ltr'}
            fontSize={layout.fontSize}
            fontWeight={700}
            className={isRemoved ? 'fill-neutral-700' : PALETTE[slice.color].text}
          >
            {layout.text}
          </text>
        );
      })}
    </svg>
  );
});
