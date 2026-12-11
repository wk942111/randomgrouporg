'use client';

import { useId } from 'react';
import type { PlanetProfile, PlanetType, RingStyle, StarClass } from './planetEngine';

interface Palette {
  baseLight: string;
  baseMid: string;
  baseDark: string;
  accent: string;
  accentAlt: string;
  halo: string;
  cloud: string;
}

const PALETTES: Record<PlanetType, readonly Palette[]> = {
  terrestrial: [
    {
      baseLight: '#38bdf8',
      baseMid: '#1d4ed8',
      baseDark: '#0f172a',
      accent: '#22c55e',
      accentAlt: '#84cc16',
      halo: '#7dd3fc',
      cloud: '#f8fafc',
    },
    {
      baseLight: '#2dd4bf',
      baseMid: '#0f766e',
      baseDark: '#042f2e',
      accent: '#d97706',
      accentAlt: '#65a30d',
      halo: '#99f6e4',
      cloud: '#f0fdfa',
    },
    {
      baseLight: '#60a5fa',
      baseMid: '#1e40af',
      baseDark: '#0b1120',
      accent: '#10b981',
      accentAlt: '#a3e635',
      halo: '#93c5fd',
      cloud: '#ffffff',
    },
  ],
  ocean: [
    {
      baseLight: '#22d3ee',
      baseMid: '#0369a1',
      baseDark: '#082f49',
      accent: '#67e8f9',
      accentAlt: '#0284c7',
      halo: '#67e8f9',
      cloud: '#ecfeff',
    },
    {
      baseLight: '#34d399',
      baseMid: '#0e7490',
      baseDark: '#083344',
      accent: '#a7f3d0',
      accentAlt: '#06b6d4',
      halo: '#5eead4',
      cloud: '#f0fdfa',
    },
    {
      baseLight: '#38bdf8',
      baseMid: '#1d4ed8',
      baseDark: '#172554',
      accent: '#bae6fd',
      accentAlt: '#0ea5e9',
      halo: '#7dd3fc',
      cloud: '#f8fafc',
    },
  ],
  desert: [
    {
      baseLight: '#fbbf24',
      baseMid: '#c2410c',
      baseDark: '#431407',
      accent: '#f59e0b',
      accentAlt: '#9a3412',
      halo: '#fdba74',
      cloud: '#fef3c7',
    },
    {
      baseLight: '#f97316',
      baseMid: '#9a3412',
      baseDark: '#3b1106',
      accent: '#fdba74',
      accentAlt: '#7c2d12',
      halo: '#fed7aa',
      cloud: '#ffedd5',
    },
    {
      baseLight: '#eab308',
      baseMid: '#a16207',
      baseDark: '#422006',
      accent: '#fde047',
      accentAlt: '#854d0e',
      halo: '#fde68a',
      cloud: '#fef9c3',
    },
  ],
  ice: [
    {
      baseLight: '#e0f2fe',
      baseMid: '#38bdf8',
      baseDark: '#0c4a6e',
      accent: '#bae6fd',
      accentAlt: '#7dd3fc',
      halo: '#bae6fd',
      cloud: '#ffffff',
    },
    {
      baseLight: '#f1f5f9',
      baseMid: '#64748b',
      baseDark: '#1e293b',
      accent: '#cbd5e1',
      accentAlt: '#94a3b8',
      halo: '#cbd5e1',
      cloud: '#f8fafc',
    },
    {
      baseLight: '#cffafe',
      baseMid: '#0891b2',
      baseDark: '#164e63',
      accent: '#a5f3fc',
      accentAlt: '#22d3ee',
      halo: '#a5f3fc',
      cloud: '#ecfeff',
    },
  ],
  volcanic: [
    {
      baseLight: '#57534e',
      baseMid: '#292524',
      baseDark: '#0c0a09',
      accent: '#f97316',
      accentAlt: '#ef4444',
      halo: '#fb923c',
      cloud: '#fca5a5',
    },
    {
      baseLight: '#78716c',
      baseMid: '#3f1d1d',
      baseDark: '#140808',
      accent: '#fb923c',
      accentAlt: '#facc15',
      halo: '#f87171',
      cloud: '#fed7aa',
    },
    {
      baseLight: '#44403c',
      baseMid: '#1c1917',
      baseDark: '#09090b',
      accent: '#eab308',
      accentAlt: '#ea580c',
      halo: '#fbbf24',
      cloud: '#fde68a',
    },
  ],
  gasGiant: [
    {
      baseLight: '#fed7aa',
      baseMid: '#c2410c',
      baseDark: '#431407',
      accent: '#f59e0b',
      accentAlt: '#ea580c',
      halo: '#fdba74',
      cloud: '#fff7ed',
    },
    {
      baseLight: '#fef08a',
      baseMid: '#ca8a04',
      baseDark: '#422006',
      accent: '#fde047',
      accentAlt: '#a16207',
      halo: '#fef08a',
      cloud: '#fefce8',
    },
    {
      baseLight: '#93c5fd',
      baseMid: '#2563eb',
      baseDark: '#172554',
      accent: '#38bdf8',
      accentAlt: '#1d4ed8',
      halo: '#60a5fa',
      cloud: '#eff6ff',
    },
  ],
  exotic: [
    {
      baseLight: '#e879f9',
      baseMid: '#7e22ce',
      baseDark: '#2e1065',
      accent: '#22d3ee',
      accentAlt: '#c084fc',
      halo: '#d8b4fe',
      cloud: '#fae8ff',
    },
    {
      baseLight: '#5eead4',
      baseMid: '#0f766e',
      baseDark: '#134e4a',
      accent: '#f472b6',
      accentAlt: '#a855f7',
      halo: '#99f6e4',
      cloud: '#ccfbf1',
    },
    {
      baseLight: '#fbbf24',
      baseMid: '#6d28d9',
      baseDark: '#1e1b4b',
      accent: '#34d399',
      accentAlt: '#f43f5e',
      halo: '#c4b5fd',
      cloud: '#ede9fe',
    },
  ],
};

const STAR_RIM_COLORS: Record<StarClass, string> = {
  M: '#fca5a5',
  K: '#fdba74',
  G: '#fef08a',
  F: '#f8fafc',
  A: '#bae6fd',
  binary: '#ddd6fe',
};

const RING_COLORS: Record<Exclude<RingStyle, 'none'>, { outer: string; inner: string; opacity: number; width: number }> = {
  faint: { outer: '#cbd5e1', inner: '#94a3b8', opacity: 0.48, width: 6 },
  dust: { outer: '#d97706', inner: '#b45309', opacity: 0.56, width: 8 },
  icy: { outer: '#e0f2fe', inner: '#7dd3fc', opacity: 0.72, width: 10 },
  broad: { outer: '#fde68a', inner: '#d97706', opacity: 0.76, width: 13 },
  luminous: { outer: '#e879f9', inner: '#22d3ee', opacity: 0.82, width: 12 },
};

interface PlanetSvgProps {
  planet: PlanetProfile;
  label: string;
  sizeClassName?: string;
}

/**
 * 程序化 SVG 星球球体渲染器：
 * 根据行星类型、大气光晕、云带、熔岩/陆地特征、行星环样式与轨道卫星数动态渲染。
 */
export function PlanetSvg({
  planet,
  label,
  sizeClassName = 'w-24 h-24 sm:w-28 sm:h-28',
}: PlanetSvgProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');

  const paletteSet = PALETTES[planet.type];
  const palette = paletteSet[planet.visual.paletteIndex % paletteSet.length];
  const starRim = STAR_RIM_COLORS[planet.star];
  const seed = planet.visual.featureSeed;
  const tilt = planet.visual.tiltDeg;
  const ringCfg = planet.ring === 'none' ? null : RING_COLORS[planet.ring];

  // 从 featureSeed 派生稳定偏移，保证同一星球视觉唯一且不闪烁
  const offsetX = ((seed % 19) - 9) * 1.4;
  const offsetY = (((seed >> 4) % 15) - 7) * 1.4;
  const cloudAlpha = Math.max(0.2, Math.min(0.85, planet.visual.cloudOpacity / 100));

  // 显示最多 3 颗近景轨道卫星点
  const displayedMoons = Math.min(3, planet.moons);
  const moonDots = Array.from({ length: displayedMoons }, (_, idx) => {
    const angleRad = (((planet.visual.moonAngleDeg + idx * 115) % 360) * Math.PI) / 180;
    const orbitR = 57 + idx * 7;
    return {
      cx: 80 + Math.cos(angleRad) * orbitR,
      cy: 80 + Math.sin(angleRad) * (orbitR * 0.62),
      r: idx === 0 ? 3.2 : 2.2,
    };
  });

  // 气体巨行星 / 奇异星 / 沙漠风带条纹
  const bands = Array.from({ length: planet.visual.bandCount }, (_, idx) => {
    const y = 44 + ((idx + 0.5) * 72) / planet.visual.bandCount;
    const h = planet.type === 'gasGiant' ? 7 + (idx % 2) * 3 : 4 + (idx % 2) * 2;
    return { y, h, alt: idx % 2 === 1 };
  });

  const cx = 80;
  const cy = 80;
  const r = 42;

  return (
    <svg
      viewBox="0 0 160 160"
      role="img"
      aria-label={label}
      className={`${sizeClassName} shrink-0 rounded-2xl bg-slate-950 shadow-inner`}
    >
      <defs>
        <radialGradient id={`${uid}-halo`} cx="50%" cy="50%" r="50%">
          <stop offset="68%" stopColor={palette.halo} stopOpacity="0.45" />
          <stop offset="86%" stopColor={palette.halo} stopOpacity="0.16" />
          <stop offset="100%" stopColor={palette.halo} stopOpacity="0" />
        </radialGradient>

        <radialGradient id={`${uid}-body`} cx="34%" cy="30%" r="72%">
          <stop offset="0%" stopColor={palette.baseLight} />
          <stop offset="56%" stopColor={palette.baseMid} />
          <stop offset="100%" stopColor={palette.baseDark} />
        </radialGradient>

        <radialGradient id={`${uid}-shade`} cx="28%" cy="26%" r="75%">
          <stop offset="0%" stopColor={starRim} stopOpacity="0.22" />
          <stop offset="52%" stopColor="#020617" stopOpacity="0" />
          <stop offset="84%" stopColor="#020617" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0.82" />
        </radialGradient>

        <clipPath id={`${uid}-clip`}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>

        {ringCfg && (
          <linearGradient id={`${uid}-ring`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={ringCfg.outer} stopOpacity="0.25" />
            <stop offset="30%" stopColor={ringCfg.outer} stopOpacity={ringCfg.opacity} />
            <stop offset="50%" stopColor={ringCfg.inner} stopOpacity={ringCfg.opacity * 0.95} />
            <stop offset="72%" stopColor={ringCfg.outer} stopOpacity={ringCfg.opacity} />
            <stop offset="100%" stopColor={ringCfg.outer} stopOpacity="0.2" />
          </linearGradient>
        )}
      </defs>

      {/* 深空背景微星 */}
      <g fill="#e2e8f0" opacity="0.65">
        <circle cx={18 + (seed % 11)} cy={20 + (seed % 9)} r="1.1" />
        <circle cx={142 - (seed % 13)} cy={24 + (seed % 12)} r="1.3" />
        <circle cx={24 + ((seed >> 2) % 14)} cy={136 - (seed % 10)} r="0.9" />
        <circle cx={136 - ((seed >> 3) % 12)} cy={132 - (seed % 11)} r="1.1" />
        <circle cx={80 + offsetX * 3.5} cy={14} r="0.8" />
        <circle cx={16} cy={82 + offsetY * 2} r="0.9" />
      </g>

      {/* 行星环后半段（被星球主体遮挡的上弧） */}
      {ringCfg && (
        <g transform={`rotate(${tilt} ${cx} ${cy})`}>
          <path
            d="M 10 80 A 70 19 0 0 1 150 80"
            fill="none"
            stroke={`url(#${uid}-ring)`}
            strokeWidth={ringCfg.width}
            strokeLinecap="round"
          />
          <path
            d="M 20 80 A 60 15 0 0 1 140 80"
            fill="none"
            stroke={ringCfg.inner}
            strokeOpacity={ringCfg.opacity * 0.55}
            strokeWidth={Math.max(2, ringCfg.width * 0.32)}
          />
        </g>
      )}

      {/* 大气外缘光晕 */}
      <circle cx={cx} cy={cy} r={r + 12} fill={`url(#${uid}-halo)`} />

      {/* 星球主体 */}
      <circle cx={cx} cy={cy} r={r} fill={`url(#${uid}-body)`} />

      {/* 类型专属表面纹理（裁剪在球体内） */}
      <g clipPath={`url(#${uid}-clip)`}>
        {planet.type === 'terrestrial' && (
          <>
            <path
              d={`M ${48 + offsetX} ${64 + offsetY} Q ${68 + offsetX} ${48 + offsetY} ${86 + offsetX} ${62 + offsetY} T ${104 + offsetX} ${86 + offsetY} Q ${82 + offsetX} ${96 + offsetY} ${62 + offsetX} ${84 + offsetY} Z`}
              fill={palette.accent}
              opacity="0.72"
            />
            <ellipse
              cx={96 - offsetX * 0.6}
              cy={102 + offsetY * 0.5}
              rx="18"
              ry="11"
              fill={palette.accentAlt}
              opacity="0.65"
            />
            <ellipse cx={cx} cy={39} rx="22" ry="6" fill={palette.cloud} opacity="0.55" />
            <ellipse
              cx={72 + offsetX * 0.5}
              cy={74 - offsetY * 0.4}
              rx="28"
              ry="5"
              fill={palette.cloud}
              opacity={cloudAlpha * 0.5}
            />
          </>
        )}

        {planet.type === 'ocean' && (
          <>
            <ellipse cx={cx} cy={38} rx="24" ry="7" fill={palette.cloud} opacity="0.62" />
            <ellipse cx={cx} cy={121} rx="20" ry="6" fill={palette.cloud} opacity="0.45" />
            <path
              d={`M 36 ${72 + offsetY} Q 80 ${60 + offsetY} 124 ${76 + offsetY}`}
              fill="none"
              stroke={palette.cloud}
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity={cloudAlpha * 0.55}
            />
            <circle
              cx={68 + offsetX}
              cy={92 + offsetY * 0.5}
              r="9"
              fill="none"
              stroke={palette.cloud}
              strokeWidth="2.5"
              strokeDasharray="16 8"
              opacity={cloudAlpha * 0.72}
            />
          </>
        )}

        {planet.type === 'desert' && (
          <>
            {bands.map((band, idx) => (
              <rect
                key={idx}
                x={32}
                y={band.y}
                width={96}
                height={band.h}
                rx={3}
                fill={band.alt ? palette.accent : palette.accentAlt}
                opacity="0.34"
                transform={`rotate(${tilt * 0.35} ${cx} ${cy})`}
              />
            ))}
            <path
              d={`M ${46 + offsetX} ${86 + offsetY} Q 80 ${74 + offsetY} ${112 + offsetX} ${92 + offsetY}`}
              fill="none"
              stroke={palette.baseDark}
              strokeWidth="3"
              opacity="0.5"
            />
          </>
        )}

        {planet.type === 'ice' && (
          <>
            <path
              d={`M 42 ${66 + offsetY} L ${76 + offsetX} ${78 + offsetY} L 116 ${64 + offsetY}`}
              fill="none"
              stroke={palette.baseDark}
              strokeWidth="1.8"
              opacity="0.45"
            />
            <path
              d={`M 50 ${98 + offsetY} L ${84 + offsetX} ${88 + offsetY} L 118 ${104 + offsetY}`}
              fill="none"
              stroke={palette.accent}
              strokeWidth="2.2"
              opacity="0.7"
            />
            <ellipse
              cx={68 + offsetX * 0.4}
              cy={62}
              rx="22"
              ry="10"
              fill={palette.cloud}
              opacity="0.38"
            />
          </>
        )}

        {planet.type === 'volcanic' && (
          <>
            <path
              d={`M 44 ${70 + offsetY} Q ${70 + offsetX} ${60 + offsetY} 92 ${82 + offsetY} T 122 ${74 + offsetY}`}
              fill="none"
              stroke={palette.accent}
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity="0.9"
            />
            <path
              d={`M 52 ${98 + offsetY} Q ${78 + offsetX} ${90 + offsetY} 106 ${108 + offsetY}`}
              fill="none"
              stroke={palette.accentAlt}
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.85"
            />
            <circle cx={70 + offsetX} cy={76 + offsetY} r="4.5" fill={palette.accent} opacity="0.8" />
            <ellipse
              cx={86}
              cy={64 - offsetY * 0.4}
              rx="26"
              ry="5"
              fill={palette.cloud}
              opacity="0.22"
            />
          </>
        )}

        {(planet.type === 'gasGiant' || planet.type === 'exotic') && (
          <g transform={`rotate(${tilt * 0.45} ${cx} ${cy})`}>
            {bands.map((band, idx) => (
              <rect
                key={idx}
                x={28}
                y={band.y}
                width={104}
                height={band.h}
                rx={band.h / 2}
                fill={band.alt ? palette.accent : palette.cloud}
                opacity={band.alt ? 0.48 : cloudAlpha * 0.55}
              />
            ))}
            <ellipse
              cx={72 + offsetX}
              cy={88 + offsetY * 0.5}
              rx="12"
              ry="6.5"
              fill={palette.accentAlt}
              opacity="0.72"
            />
          </g>
        )}

        {/* 昼夜晨昏线立体阴影 */}
        <circle cx={cx} cy={cy} r={r} fill={`url(#${uid}-shade)`} />
      </g>

      {/* 球体迎光侧大气边缘高光 */}
      <circle
        cx={cx}
        cy={cy}
        r={r - 0.5}
        fill="none"
        stroke={starRim}
        strokeOpacity="0.32"
        strokeWidth="1.2"
      />

      {/* 行星环前半段（跨越球体前方的下弧） */}
      {ringCfg && (
        <g transform={`rotate(${tilt} ${cx} ${cy})`}>
          <path
            d="M 10 80 A 70 19 0 0 0 150 80"
            fill="none"
            stroke={`url(#${uid}-ring)`}
            strokeWidth={ringCfg.width}
            strokeLinecap="round"
          />
          <path
            d="M 20 80 A 60 15 0 0 0 140 80"
            fill="none"
            stroke={ringCfg.inner}
            strokeOpacity={ringCfg.opacity * 0.7}
            strokeWidth={Math.max(2, ringCfg.width * 0.34)}
          />
        </g>
      )}

      {/* 轨道卫星微点 */}
      {moonDots.map((dot, idx) => (
        <g key={idx}>
          <circle cx={dot.cx} cy={dot.cy} r={dot.r + 1.4} fill={palette.halo} opacity="0.22" />
          <circle cx={dot.cx} cy={dot.cy} r={dot.r} fill="#e2e8f0" />
        </g>
      ))}
    </svg>
  );
}
