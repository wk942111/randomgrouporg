import { memo } from 'react';
import {
  CENTER,
  PALETTE,
  RADIUS,
  labelLayout,
  slicePath,
  type WheelSlice,
} from '../spin-the-wheel/wheelUtils';

/** 盘面：题型转盘里有多个同名扇区，所以用下标作 key（spin-the-wheel 的 WheelFace 以文字作 key） */
export const DareWheelFace = memo(function DareWheelFace({ slices }: { slices: WheelSlice[] }) {
  return (
    <svg viewBox="0 0 200 200" className="block h-full w-full" aria-hidden="true">
      <circle cx={CENTER} cy={CENTER} r={RADIUS + 3} className="fill-neutral-800" />
      {slices.map((slice, index) =>
        slices.length === 1 ? (
          <circle
            key={index}
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            className={`${PALETTE[slice.color].fill} transition-none`}
          />
        ) : (
          <path
            key={index}
            d={slicePath(slice)}
            className={`${PALETTE[slice.color].fill} stroke-white transition-none`}
            strokeWidth={slices.length > 40 ? 0.4 : 1}
            strokeLinejoin="round"
          />
        )
      )}
      {slices.map((slice, index) => {
        const layout = labelLayout(slice);
        return (
          <text
            key={index}
            transform={`rotate(${layout.angle} ${CENTER} ${CENTER})`}
            x={layout.x}
            y={CENTER}
            textAnchor="middle"
            dominantBaseline="central"
            direction={layout.isRtl ? 'rtl' : 'ltr'}
            fontSize={layout.fontSize}
            fontWeight={700}
            className={`${PALETTE[slice.color].text} transition-none`}
          >
            {layout.text}
          </text>
        );
      })}
    </svg>
  );
});
