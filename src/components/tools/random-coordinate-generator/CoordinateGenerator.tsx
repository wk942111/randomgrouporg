'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '@/components/tools/shared/NumberStepper';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import { randomInt } from '@/utils/random';

type RegionId =
  | 'global'
  | 'northAmerica'
  | 'southAmerica'
  | 'europe'
  | 'asia'
  | 'africa'
  | 'oceania'
  | 'custom';

type CoordFormat = 'dd' | 'dms' | 'geojson';
type PrecisionOption = '2' | '3' | '4' | '5' | '6';

interface BoundingBox {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

interface GeneratedCoordinate {
  id: number;
  lat: number;
  lng: number;
}

interface CustomBoxDraft {
  minLat: string;
  maxLat: string;
  minLng: string;
  maxLng: string;
}

const REGION_ORDER: RegionId[] = [
  'global',
  'northAmerica',
  'southAmerica',
  'europe',
  'asia',
  'africa',
  'oceania',
  'custom',
];

const REGION_BOXES: Record<Exclude<RegionId, 'custom'>, BoundingBox> = {
  global: { minLat: -90, maxLat: 90, minLng: -180, maxLng: 180 },
  northAmerica: { minLat: 7, maxLat: 72, minLng: -168, maxLng: -52 },
  southAmerica: { minLat: -56, maxLat: 13, minLng: -82, maxLng: -34 },
  europe: { minLat: 35, maxLat: 71, minLng: -25, maxLng: 45 },
  asia: { minLat: -10, maxLat: 78, minLng: 26, maxLng: 180 },
  africa: { minLat: -35, maxLat: 38, minLng: -18, maxLng: 52 },
  oceania: { minLat: -48, maxLat: 0, minLng: 110, maxLng: 180 },
};

const FORMAT_OPTIONS: CoordFormat[] = ['dd', 'dms', 'geojson'];
const PRECISION_OPTIONS: PrecisionOption[] = ['2', '3', '4', '5', '6'];

const MIN_COUNT = 1;
const MAX_COUNT = 50;
const DEFAULT_COUNT = 5;
const DEFAULT_PRECISION: PrecisionOption = '5';

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

const SVG_W = 720;
const SVG_H = 360;

const projectLng = (lng: number): number => ((lng + 180) / 360) * SVG_W;
const projectLat = (lat: number): number => ((90 - lat) / 180) * SVG_H;

/** Build an SVG path string in Equirectangular projection from [lng, lat] polygon points. */
function polygonToPath(coords: readonly [number, number][]): string {
  if (coords.length === 0) return '';
  return (
    coords
      .map(([lng, lat], idx) => {
        const x = projectLng(lng).toFixed(1);
        const y = projectLat(lat).toFixed(1);
        return `${idx === 0 ? 'M' : 'L'}${x},${y}`;
      })
      .join(' ') + ' Z'
  );
}

// Simplified lightweight Equirectangular continental polygons (zero external assets)
const WORLD_LAND_PATHS: string[] = [
  // North & Central America
  polygonToPath([
    [-168, 66], [-162, 70], [-140, 70], [-125, 71], [-95, 70], [-82, 64],
    [-78, 53], [-64, 60], [-53, 47], [-67, 45], [-75, 35], [-81, 25],
    [-83, 30], [-90, 29], [-97, 26], [-96, 19], [-87, 21], [-83, 15],
    [-78, 8], [-82, 9], [-92, 14], [-105, 20], [-110, 24], [-117, 32],
    [-124, 41], [-125, 49], [-136, 58], [-152, 60], [-164, 55], [-166, 61],
  ]),
  // Greenland
  polygonToPath([
    [-54, 60], [-42, 60], [-20, 70], [-18, 81], [-45, 83], [-70, 77], [-56, 68],
  ]),
  // South America
  polygonToPath([
    [-78, 9], [-72, 12], [-62, 10], [-50, 1], [-35, -6], [-38, -14],
    [-41, -22], [-48, -28], [-54, -34], [-63, -41], [-68, -55], [-74, -52],
    [-73, -42], [-71, -30], [-70, -18], [-77, -12], [-81, -5], [-79, 2],
  ]),
  // Europe (mainland + Scandinavia)
  polygonToPath([
    [-9, 37], [-9, 43], [-2, 43], [-5, 48], [2, 51], [8, 54], [8, 57],
    [12, 56], [10, 59], [5, 61], [14, 68], [27, 71], [41, 67], [58, 69],
    [60, 56], [48, 46], [39, 45], [30, 46], [28, 41], [23, 37], [19, 40],
    [16, 38], [12, 44], [8, 44], [3, 42], [-5, 36],
  ]),
  // Great Britain & Ireland
  polygonToPath([
    [-6, 50], [1, 51], [1, 53], [-2, 58], [-6, 58], [-5, 54],
  ]),
  polygonToPath([
    [-10, 52], [-6, 52], [-6, 55], [-9, 54],
  ]),
  // Africa
  polygonToPath([
    [-6, 36], [10, 37], [12, 33], [25, 32], [32, 31], [35, 27], [43, 12],
    [51, 12], [47, 4], [41, -2], [40, -11], [35, -20], [31, -30], [20, -35],
    [17, -33], [14, -22], [12, -12], [9, 4], [2, 6], [-8, 5], [-17, 15],
    [-16, 23], [-10, 31],
  ]),
  // Madagascar
  polygonToPath([
    [49, -12], [50, -18], [47, -25], [44, -25], [44, -17],
  ]),
  // Asia (mainland + Arabia + India + SE Asia + Kamchatka)
  polygonToPath([
    [27, 41], [36, 37], [35, 31], [40, 21], [44, 13], [59, 22], [56, 26],
    [49, 30], [57, 25], [68, 24], [73, 18], [77, 8], [81, 16], [89, 22],
    [97, 16], [100, 13], [104, 2], [104, 10], [109, 13], [108, 21],
    [117, 24], [122, 31], [119, 39], [125, 40], [127, 35], [130, 42],
    [141, 53], [139, 59], [156, 51], [163, 59], [178, 66], [170, 70],
    [138, 72], [104, 77], [73, 73], [60, 69], [58, 55], [52, 46],
    [44, 42], [39, 41],
  ]),
  // Japan & Maritime SE Asia accents
  polygonToPath([
    [130, 32], [135, 34], [141, 38], [145, 44], [140, 42], [136, 37],
  ]),
  polygonToPath([
    [96, 5], [105, -6], [114, -8], [105, -2], [99, 2],
  ]),
  polygonToPath([
    [109, -3], [117, -3], [118, 6], [112, 3],
  ]),
  // Australia
  polygonToPath([
    [114, -22], [122, -17], [131, -12], [137, -15], [142, -11], [146, -18],
    [153, -27], [150, -37], [141, -38], [134, -33], [124, -34], [115, -34],
    [114, -28],
  ]),
  // New Zealand
  polygonToPath([
    [167, -46], [173, -41], [178, -37], [174, -35], [171, -42],
  ]),
  // Antarctica rim
  polygonToPath([
    [-180, -72], [-120, -73], [-60, -64], [-40, -75], [20, -70], [80, -67],
    [140, -67], [170, -72], [180, -72], [180, -90], [-180, -90],
  ]),
];

/** Generate 53-bit cryptographically uniform float in [0, 1) via @/utils/random. */
function randomUniform53(): number {
  const high27 = randomInt(0x8000000);
  const low26 = randomInt(0x4000000);
  return (high27 * 0x4000000 + low26) / 0x20000000000000;
}

/** Sample a point uniformly by true spherical surface area inside [minLat, maxLat] × [minLng, maxLng]. */
function sampleSphericalBox(box: BoundingBox): { lat: number; lng: number } {
  const sinMin = Math.sin(box.minLat * DEG_TO_RAD);
  const sinMax = Math.sin(box.maxLat * DEG_TO_RAD);
  const uLat = randomUniform53();
  const uLng = randomUniform53();
  const sinPhi = Math.max(-1, Math.min(1, uLat * (sinMax - sinMin) + sinMin));
  const lat = Math.asin(sinPhi) * RAD_TO_DEG;
  const lng = box.minLng + uLng * (box.maxLng - box.minLng);
  return { lat, lng };
}

function formatDD(lat: number, lng: number, precision: number): string {
  return `${lat.toFixed(precision)}, ${lng.toFixed(precision)}`;
}

function toDmsComponent(
  value: number,
  posHem: string,
  negHem: string,
  secDecimals: number
): string {
  const hemi = value >= 0 ? posHem : negHem;
  const abs = Math.abs(value);
  let deg = Math.floor(abs);
  const minFloat = (abs - deg) * 60;
  let min = Math.floor(minFloat);
  const secRaw = (minFloat - min) * 60;
  const factor = 10 ** secDecimals;
  let sec = Math.round(secRaw * factor) / factor;

  if (sec >= 60) {
    sec = 0;
    min += 1;
  }
  if (min >= 60) {
    min = 0;
    deg += 1;
  }

  const minStr = String(min).padStart(2, '0');
  const secFixed = sec.toFixed(secDecimals);
  const secStr = sec < 10 ? `0${secFixed}` : secFixed;
  return `${deg}°${minStr}'${secStr}"${hemi}`;
}

function formatDMS(lat: number, lng: number, precision: number): string {
  const secDecimals = precision <= 2 ? 0 : precision <= 5 ? 1 : 2;
  return `${toDmsComponent(lat, 'N', 'S', secDecimals)}, ${toDmsComponent(lng, 'E', 'W', secDecimals)}`;
}

function formatGeoJson(lat: number, lng: number, precision: number): string {
  return `[${lng.toFixed(precision)}, ${lat.toFixed(precision)}]`;
}

function formatByMode(
  lat: number,
  lng: number,
  format: CoordFormat,
  precision: number
): string {
  if (format === 'dms') return formatDMS(lat, lng, precision);
  if (format === 'geojson') return formatGeoJson(lat, lng, precision);
  return formatDD(lat, lng, precision);
}

function boxToDraft(box: BoundingBox): CustomBoxDraft {
  return {
    minLat: String(box.minLat),
    maxLat: String(box.maxLat),
    minLng: String(box.minLng),
    maxLng: String(box.maxLng),
  };
}

export function CoordinateGenerator() {
  const t = useTranslations('tools.coordinateGenerator.ui');

  const minLatId = useId();
  const maxLatId = useId();
  const minLngId = useId();
  const maxLngId = useId();

  const [region, setRegion] = useState<RegionId>('global');
  const [customDraft, setCustomDraft] = useState<CustomBoxDraft>(() =>
    boxToDraft(REGION_BOXES.global)
  );
  const [format, setFormat] = useState<CoordFormat>('dd');
  const [precision, setPrecision] = useState<PrecisionOption>(DEFAULT_PRECISION);
  const [count, setCount] = useState<number>(DEFAULT_COUNT);

  const [coordinates, setCoordinates] = useState<GeneratedCoordinate[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);

  const nextIdRef = useRef(0);
  const precisionNum = Number(precision);

  const parsedCustomBox = useMemo<{
    box: BoundingBox | null;
    error: string | null;
  }>(() => {
    const rawValues = [
      customDraft.minLat.trim(),
      customDraft.maxLat.trim(),
      customDraft.minLng.trim(),
      customDraft.maxLng.trim(),
    ];
    if (rawValues.some((v) => v === '')) {
      return { box: null, error: 'errorInvalidNumber' };
    }
    const minLat = Number(rawValues[0]);
    const maxLat = Number(rawValues[1]);
    const minLng = Number(rawValues[2]);
    const maxLng = Number(rawValues[3]);
    if (
      !Number.isFinite(minLat) ||
      !Number.isFinite(maxLat) ||
      !Number.isFinite(minLng) ||
      !Number.isFinite(maxLng)
    ) {
      return { box: null, error: 'errorInvalidNumber' };
    }
    if (minLat < -90 || maxLat > 90) {
      return { box: null, error: 'errorLatRange' };
    }
    if (minLng < -180 || maxLng > 180) {
      return { box: null, error: 'errorLngRange' };
    }
    if (minLat >= maxLat) {
      return { box: null, error: 'errorLatOrder' };
    }
    if (minLng >= maxLng) {
      return { box: null, error: 'errorLngOrder' };
    }
    return { box: { minLat, maxLat, minLng, maxLng }, error: null };
  }, [customDraft]);

  const activeBox: BoundingBox = useMemo(() => {
    if (region !== 'custom') return REGION_BOXES[region];
    return parsedCustomBox.box ?? REGION_BOXES.global;
  }, [region, parsedCustomBox.box]);

  const generateBatch = (box: BoundingBox, batchCount: number) => {
    const items: GeneratedCoordinate[] = Array.from({ length: batchCount }, () => {
      nextIdRef.current += 1;
      const point = sampleSphericalBox(box);
      return { id: nextIdRef.current, lat: point.lat, lng: point.lng };
    });
    setCoordinates(items);
    setSelectedId(items[0]?.id ?? null);
    setCopiedId(null);
  };

  // 客户端挂载后再生成初始坐标，避免 SSR/CSR 随机水合不一致
  useEffect(() => {
    generateBatch(REGION_BOXES.global, DEFAULT_COUNT);
    // 仅挂载时运行一次
  }, []);

  const handleRegionChange = (nextRegion: RegionId) => {
    setRegion(nextRegion);
    setErrorKey(null);
    if (nextRegion !== 'custom') {
      const box = REGION_BOXES[nextRegion];
      setCustomDraft(boxToDraft(box));
      generateBatch(box, count);
    }
  };

  const handleCustomInputChange = (field: keyof CustomBoxDraft, value: string) => {
    setErrorKey(null);
    setCustomDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleGenerate = () => {
    if (region === 'custom') {
      if (!parsedCustomBox.box) {
        setErrorKey(parsedCustomBox.error ?? 'errorInvalidNumber');
        return;
      }
      setErrorKey(null);
      generateBatch(parsedCustomBox.box, count);
      return;
    }
    setErrorKey(null);
    generateBatch(REGION_BOXES[region], count);
  };

  const handleClear = () => {
    setCoordinates([]);
    setSelectedId(null);
    setCopiedId(null);
    setErrorKey(null);
  };

  const handleCopyPoint = async (item: GeneratedCoordinate) => {
    setSelectedId(item.id);
    const text = formatByMode(item.lat, item.lng, format, precisionNum);
    const ok = await copyText(text);
    if (ok) {
      setCopiedId(item.id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === item.id ? null : curr));
      }, 1800);
    }
  };

  const toPlainText = (): string =>
    coordinates
      .map((item) => formatByMode(item.lat, item.lng, format, precisionNum))
      .join('\n');

  const toCsv = (): string => {
    const header = [
      '#',
      t('csvLatitude'),
      t('csvLongitude'),
      t('csvDms'),
      t('csvGeoJson'),
      t('csvRegion'),
    ]
      .map(csvCell)
      .join(',');
    const regionText = t(`regions.${region}`);
    const rows = coordinates.map((item, idx) =>
      [
        String(idx + 1),
        item.lat.toFixed(precisionNum),
        item.lng.toFixed(precisionNum),
        formatDMS(item.lat, item.lng, precisionNum),
        formatGeoJson(item.lat, item.lng, precisionNum),
        regionText,
      ]
        .map(csvCell)
        .join(',')
    );
    return [header, ...rows].join('\n');
  };

  const toolbarLabels = {
    copy: t('copyAll'),
    copied: t('copied'),
    exportTxt: t('exportTxt'),
    exportCsv: t('exportCsv'),
  };

  const selectedCoord =
    coordinates.find((c) => c.id === selectedId) ?? coordinates[0] ?? null;

  // SVG active bounding box rect coordinates
  const boxX = projectLng(activeBox.minLng);
  const boxY = projectLat(activeBox.maxLat);
  const boxW = Math.max(2, projectLng(activeBox.maxLng) - boxX);
  const boxH = Math.max(2, projectLat(activeBox.minLat) - boxY);

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧参数控制面板 */}
        <div className="w-full lg:w-2/5 space-y-5 min-w-0">
          <fieldset className="space-y-2 min-w-0">
            <legend className="block text-sm font-medium text-neutral-700 break-words">
              {t('regionLabel')}
            </legend>
            <div className="grid grid-cols-2 gap-1.5 min-w-0">
              {REGION_ORDER.map((item) => {
                const isActive = item === region;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleRegionChange(item)}
                    className={`min-w-0 px-2.5 py-2 text-xs sm:text-sm text-start rounded-lg border transition-colors break-words ${
                      isActive
                        ? 'border-primary-600 bg-primary-50 text-primary-700 font-medium'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                    }`}
                  >
                    {t(`regions.${item}`)}
                  </button>
                );
              })}
            </div>

            {region !== 'custom' && (
              <p dir="auto" className="text-xs text-neutral-500 pt-0.5 break-words">
                {t('activeBoundsLabel')}{' '}
                <bdi dir="ltr" className="font-mono text-neutral-700">
                  [{activeBox.minLat}°, {activeBox.maxLat}°] × [{activeBox.minLng}°, {activeBox.maxLng}°]
                </bdi>
              </p>
            )}
          </fieldset>

          {/* 自定义包围盒经纬度输入 */}
          {region === 'custom' && (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-3 min-w-0">
              <p dir="auto" className="text-xs font-medium text-neutral-700 break-words">
                {t('customBoundsHint')}
              </p>
              <div className="grid grid-cols-2 gap-2.5 min-w-0">
                <div className="min-w-0 space-y-1">
                  <label
                    htmlFor={minLatId}
                    className="block text-xs font-medium text-neutral-600 break-words"
                  >
                    {t('minLatLabel')}
                  </label>
                  <input
                    id={minLatId}
                    type="number"
                    inputMode="decimal"
                    step="any"
                    min={-90}
                    max={90}
                    dir="ltr"
                    value={customDraft.minLat}
                    onChange={(e) => handleCustomInputChange('minLat', e.target.value)}
                    className="w-full px-2.5 py-1.5 text-sm font-mono rounded-lg border border-neutral-200 bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <label
                    htmlFor={maxLatId}
                    className="block text-xs font-medium text-neutral-600 break-words"
                  >
                    {t('maxLatLabel')}
                  </label>
                  <input
                    id={maxLatId}
                    type="number"
                    inputMode="decimal"
                    step="any"
                    min={-90}
                    max={90}
                    dir="ltr"
                    value={customDraft.maxLat}
                    onChange={(e) => handleCustomInputChange('maxLat', e.target.value)}
                    className="w-full px-2.5 py-1.5 text-sm font-mono rounded-lg border border-neutral-200 bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <label
                    htmlFor={minLngId}
                    className="block text-xs font-medium text-neutral-600 break-words"
                  >
                    {t('minLngLabel')}
                  </label>
                  <input
                    id={minLngId}
                    type="number"
                    inputMode="decimal"
                    step="any"
                    min={-180}
                    max={180}
                    dir="ltr"
                    value={customDraft.minLng}
                    onChange={(e) => handleCustomInputChange('minLng', e.target.value)}
                    className="w-full px-2.5 py-1.5 text-sm font-mono rounded-lg border border-neutral-200 bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <label
                    htmlFor={maxLngId}
                    className="block text-xs font-medium text-neutral-600 break-words"
                  >
                    {t('maxLngLabel')}
                  </label>
                  <input
                    id={maxLngId}
                    type="number"
                    inputMode="decimal"
                    step="any"
                    min={-180}
                    max={180}
                    dir="ltr"
                    value={customDraft.maxLng}
                    onChange={(e) => handleCustomInputChange('maxLng', e.target.value)}
                    className="w-full px-2.5 py-1.5 text-sm font-mono rounded-lg border border-neutral-200 bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none"
                  />
                </div>
              </div>
              {parsedCustomBox.error && (
                <p
                  role="alert"
                  dir="auto"
                  className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-2 break-words"
                >
                  {t(parsedCustomBox.error)}
                </p>
              )}
            </div>
          )}

          <OptionToggle
            label={t('formatLabel')}
            value={format}
            options={FORMAT_OPTIONS.map((f) => ({
              value: f,
              label: t(`formats.${f}`),
            }))}
            onChange={setFormat}
          />

          <OptionToggle
            label={t('precisionLabel')}
            value={precision}
            options={PRECISION_OPTIONS.map((p) => ({
              value: p,
              label: p,
            }))}
            onChange={setPrecision}
          />

          <NumberStepper
            label={t('countLabel', { max: MAX_COUNT })}
            value={count}
            onChange={setCount}
            min={MIN_COUNT}
            max={MAX_COUNT}
            hint={t('countHint', { max: MAX_COUNT })}
          />

          {errorKey && region !== 'custom' && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700 break-words"
            >
              {t(errorKey)}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary flex-1 sm:flex-none"
            >
              {coordinates.length > 0 ? t('regenerateButton') : t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-secondary flex-1 sm:flex-none hover:text-red-600"
            >
              {t('clearButton')}
            </button>
          </div>
        </div>

        {/* 右侧等距圆柱散点图与坐标结果区 */}
        <div className="w-full lg:w-3/5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900">
              {t('resultsTitle')}
              {coordinates.length > 0 && (
                <span className="ms-2 text-sm font-normal text-neutral-500" dir="ltr">
                  ({coordinates.length})
                </span>
              )}
            </h2>
            {coordinates.length > 0 && (
              <ResultToolbar
                getText={toPlainText}
                getCsv={toCsv}
                fileName="random_coordinates"
                labels={toolbarLabels}
              />
            )}
          </div>

          {/* 轻量纯 SVG Equirectangular 散点分布预览（零外部瓦片/API） */}
          <div className="rounded-xl border border-neutral-200 bg-slate-50/80 p-2.5 sm:p-3 space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
              <span dir="auto" className="font-medium text-neutral-700">
                {t('mapPreviewTitle')}
              </span>
              <span dir="auto" className="text-neutral-500">
                {t('mapProjectionNote')}
              </span>
            </div>

            <div dir="ltr" className="w-full overflow-hidden rounded-lg border border-slate-200 bg-[#f0f7ff]">
              <svg
                viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                className="w-full h-auto block select-none"
                role="img"
                aria-label={t('mapAriaLabel', { count: coordinates.length })}
              >
                {/* Ocean canvas */}
                <rect x={0} y={0} width={SVG_W} height={SVG_H} fill="#f0f7ff" />

                {/* Graticule lines (every 30 deg lat / 60 deg lng) */}
                {[-60, -30, 30, 60].map((lat) => {
                  const y = projectLat(lat);
                  return (
                    <line
                      key={`lat-${lat}`}
                      x1={0}
                      y1={y}
                      x2={SVG_W}
                      y2={y}
                      stroke="#dbeafe"
                      strokeWidth={1}
                      strokeDasharray="3 3"
                    />
                  );
                })}
                {[-120, -60, 60, 120].map((lng) => {
                  const x = projectLng(lng);
                  return (
                    <line
                      key={`lng-${lng}`}
                      x1={x}
                      y1={0}
                      x2={x}
                      y2={SVG_H}
                      stroke="#dbeafe"
                      strokeWidth={1}
                      strokeDasharray="3 3"
                    />
                  );
                })}

                {/* Stylized simplified continent silhouettes */}
                <g fill="#e2e8f0" stroke="#cbd5e1" strokeWidth={0.8} strokeLinejoin="round">
                  {WORLD_LAND_PATHS.map((d, idx) => (
                    <path key={idx} d={d} />
                  ))}
                </g>

                {/* Equator (0° Lat) & Prime Meridian (0° Lng) */}
                <line
                  x1={0}
                  y1={projectLat(0)}
                  x2={SVG_W}
                  y2={projectLat(0)}
                  stroke="#94a3b8"
                  strokeWidth={1.1}
                />
                <line
                  x1={projectLng(0)}
                  y1={0}
                  x2={projectLng(0)}
                  y2={SVG_H}
                  stroke="#94a3b8"
                  strokeWidth={1.1}
                />

                {/* Active bounding box overlay */}
                {region !== 'global' && (
                  <rect
                    x={boxX}
                    y={boxY}
                    width={boxW}
                    height={boxH}
                    fill="rgba(37, 99, 235, 0.10)"
                    stroke="#2563eb"
                    strokeWidth={1.5}
                    strokeDasharray="5 3"
                    rx={2}
                  />
                )}

                {/* Axis labels (LTR fixed) */}
                <g fill="#64748b" fontSize={10} fontFamily="ui-monospace, monospace">
                  <text x={6} y={projectLat(0) - 4}>
                    0° Eq
                  </text>
                  <text x={projectLng(0) + 4} y={13}>
                    0° PM
                  </text>
                  <text x={6} y={projectLat(60) - 3}>
                    60°N
                  </text>
                  <text x={6} y={projectLat(-60) - 3}>
                    60°S
                  </text>
                </g>

                {/* Plotted coordinate markers */}
                {coordinates.map((item, index) => {
                  const cx = projectLng(item.lng);
                  const cy = projectLat(item.lat);
                  const isSelected = selectedCoord?.id === item.id;
                  const formatted = formatByMode(item.lat, item.lng, format, precisionNum);
                  return (
                    <g
                      key={item.id}
                      onClick={() => handleCopyPoint(item)}
                      className="cursor-pointer"
                    >
                      <title>{`#${index + 1}: ${formatted}`}</title>
                      {isSelected && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={9}
                          fill="rgba(37, 99, 235, 0.18)"
                          stroke="#2563eb"
                          strokeWidth={1.2}
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isSelected ? 4.8 : 3.6}
                        fill={isSelected ? '#1d4ed8' : '#2563eb'}
                        stroke="#ffffff"
                        strokeWidth={1.3}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            {selectedCoord && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white border border-neutral-200 px-3 py-2 text-xs min-w-0">
                <span dir="auto" className="text-neutral-500">
                  {t('selectedPointLabel')}
                </span>
                <bdi dir="ltr" className="font-mono font-medium text-neutral-900 break-all">
                  {formatDD(selectedCoord.lat, selectedCoord.lng, precisionNum)} ·{' '}
                  {formatDMS(selectedCoord.lat, selectedCoord.lng, precisionNum)}
                </bdi>
              </div>
            )}
          </div>

          {/* 坐标列表（单击单条即复制） */}
          <div aria-live="polite" className="min-w-0">
            {coordinates.length === 0 ? (
              <p
                dir="auto"
                className="min-h-[160px] flex items-center justify-center rounded-xl border border-dashed border-neutral-200 p-6 text-center text-sm text-neutral-500"
              >
                {t('empty')}
              </p>
            ) : (
              <div className="space-y-2 min-w-0">
                <p dir="auto" className="text-xs text-neutral-500">
                  {t('clickToCopyHint')}
                </p>
                <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[340px] overflow-y-auto pe-0.5 min-w-0">
                  {coordinates.map((item, idx) => {
                    const valueStr = formatByMode(item.lat, item.lng, format, precisionNum);
                    const isCopied = copiedId === item.id;
                    const isSelected = selectedCoord?.id === item.id;
                    return (
                      <li key={item.id} className="min-w-0">
                        <button
                          type="button"
                          onClick={() => handleCopyPoint(item)}
                          className={`w-full text-start rounded-lg border px-3 py-2.5 transition-colors flex items-center justify-between gap-2 min-w-0 ${
                            isSelected
                              ? 'border-primary-400 bg-primary-50/50'
                              : 'border-neutral-200 bg-white hover:border-primary-300 hover:bg-neutral-50'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span
                              dir="ltr"
                              className="text-xs font-medium text-neutral-400 tabular-nums shrink-0"
                            >
                              #{idx + 1}
                            </span>
                            <bdi
                              dir="ltr"
                              className="font-mono text-xs sm:text-sm font-medium text-neutral-900 break-all"
                            >
                              {valueStr}
                            </bdi>
                          </span>
                          <span
                            dir="auto"
                            className={`text-[11px] font-medium shrink-0 px-2 py-0.5 rounded-full ${
                              isCopied
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-neutral-100 text-neutral-600'
                            }`}
                          >
                            {isCopied ? t('copied') : t('copySingle')}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
