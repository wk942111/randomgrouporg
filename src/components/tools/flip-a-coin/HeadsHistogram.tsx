import { sumRange } from './coinExperiment';

/** 横轴只画 30–70；更极端的结果极少见，并入两端 */
const FROM = 30;
const TO = 70;
const BAR = 10;
const HEIGHT = 150;
const TICKS = [30, 40, 50, 60, 70];

interface HeadsHistogramProps {
  /** sets[k]：正面正好为 k 次的实验组数 */
  sets: number[];
  probabilities: number[];
  label: string;
  axisLabel: string;
  describeBar: (range: string, count: number) => string;
}

function tickLabel(heads: number): string {
  if (heads === FROM) return `≤${heads}`;
  if (heads === TO) return `≥${heads}`;
  return String(heads);
}

/** 重复多组“抛 100 次”后正面次数的分布：柱子为实际占比，折线为理论概率 */
export function HeadsHistogram({ sets, probabilities, label, axisLabel, describeBar }: HeadsHistogramProps) {
  const total = sumRange(sets, 0, sets.length - 1);
  const bins = Array.from({ length: TO - FROM + 1 }, (_, index) => {
    const heads = FROM + index;
    const from = heads === FROM ? 0 : heads;
    const to = heads === TO ? sets.length - 1 : heads;
    const count = sumRange(sets, from, to);
    return { heads, count, share: total ? count / total : 0, theory: sumRange(probabilities, from, to) };
  });
  const max = Math.max(...bins.map(({ share, theory }) => Math.max(share, theory))) * 1.05;
  const width = bins.length * BAR;
  const y = (value: number) => HEIGHT - (value / max) * HEIGHT;

  return (
    <div className="px-3">
      {/* 数轴始终从左到右 */}
      <div dir="ltr">
        <svg
          role="img"
          aria-label={label}
          viewBox={`0 0 ${width} ${HEIGHT}`}
          preserveAspectRatio="none"
          className="block h-44 w-full border-b border-neutral-300"
        >
          {bins.map(({ heads, count, share }, index) => (
            <g key={heads} className="group">
              <rect
                x={index * BAR + 1}
                y={y(share)}
                width={BAR - 2}
                height={HEIGHT - y(share)}
                className="fill-primary-500 group-hover:fill-primary-700"
              />
              {/* 整列都可以悬停查看数值 */}
              <rect x={index * BAR} y={0} width={BAR} height={HEIGHT} fill="transparent">
                <title>{describeBar(tickLabel(heads), count)}</title>
              </rect>
            </g>
          ))}
          <polyline
            points={bins.map(({ theory }, index) => `${(index + 0.5) * BAR},${y(theory)}`).join(' ')}
            fill="none"
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
            className="pointer-events-none stroke-neutral-800"
          />
        </svg>
        <div aria-hidden="true" className="relative mt-1 h-5 text-xs tabular-nums text-neutral-500">
          {TICKS.map((tick) => (
            <span
              key={tick}
              className="absolute -translate-x-1/2"
              style={{ left: `${((tick - FROM + 0.5) / bins.length) * 100}%` }}
            >
              {tickLabel(tick)}
            </span>
          ))}
        </div>
      </div>
      <p dir="auto" className="text-center text-xs text-neutral-500">{axisLabel}</p>
    </div>
  );
}
