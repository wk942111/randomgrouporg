'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { useTranslations } from 'next-intl';
import { MAP_COLUMNS, MAP_TILES, neighborTile, type StateTexts, type UsState } from './states';

interface TileMapProps {
  texts: StateTexts;
  /** 当前抽取范围内的州，其余显示为浅色 */
  activeCodes: ReadonlySet<string>;
  /** 高亮的州（抽中或动画经过） */
  highlighted: ReadonlySet<string>;
  /** 已抽过、不会再出现的州 */
  drawn: ReadonlySet<string>;
  /** 正在查看信息的州 */
  inspected: string | null;
  onInspect: (code: string) => void;
}

const ARROW_KEYS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** 图块地图：每个州一个方格；Tab 进入地图后用方向键移动，避免 51 个 Tab 停靠点 */
export function TileMap({ texts, activeCodes, highlighted, drawn, inspected, onInspect }: TileMapProps) {
  const t = useTranslations('tools.stateGenerator.ui');
  const [focusCode, setFocusCode] = useState(MAP_TILES[0].code);
  const tileRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, tile: UsState) => {
    const direction = ARROW_KEYS[event.key];
    if (!direction) return;
    event.preventDefault();
    const next = neighborTile(tile, ...direction);
    if (next) tileRefs.current[next.code]?.focus();
  };

  const tileColor = (code: string) => {
    if (highlighted.has(code)) return 'bg-primary-600 text-white';
    if (drawn.has(code)) return 'bg-primary-100 text-primary-700 line-through';
    if (activeCodes.has(code)) return 'bg-neutral-200 text-neutral-700 hover:bg-primary-200';
    return 'bg-neutral-50 text-neutral-400 hover:bg-neutral-100';
  };

  const tileLabel = (code: string) => {
    const name = texts[code].name;
    if (highlighted.has(code)) return t('tilePicked', { name, code });
    if (drawn.has(code)) return t('tileDrawn', { name, code });
    return `${name} (${code})`;
  };

  return (
    // 地图方位固定，阿拉伯语界面下也从左到右排列
    <div
      dir="ltr"
      role="group"
      aria-label={t('mapTitle')}
      className="grid gap-0.5 sm:gap-1 w-full max-w-lg mx-auto"
      style={{ gridTemplateColumns: `repeat(${MAP_COLUMNS}, minmax(0, 1fr))` }}
    >
      {MAP_TILES.map((tile) => (
        <button
          key={tile.code}
          ref={(element) => {
            tileRefs.current[tile.code] = element;
          }}
          type="button"
          tabIndex={tile.code === focusCode ? 0 : -1}
          aria-label={tileLabel(tile.code)}
          aria-pressed={inspected === tile.code}
          title={texts[tile.code].name}
          onFocus={() => setFocusCode(tile.code)}
          onKeyDown={(event) => handleKeyDown(event, tile)}
          onClick={() => onInspect(tile.code)}
          style={{ gridColumn: tile.col + 1, gridRow: tile.row + 1 }}
          className={`aspect-square flex items-center justify-center rounded text-[10px] sm:text-xs font-semibold transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-1 ${tileColor(
            tile.code
          )} ${inspected === tile.code ? 'ring-2 ring-primary-800' : ''}`}
        >
          {tile.code}
        </button>
      ))}
    </div>
  );
}
