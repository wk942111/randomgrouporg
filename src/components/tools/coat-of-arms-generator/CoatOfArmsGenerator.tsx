'use client';

import { useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  CHARGES,
  FIELD_DIVISIONS,
  MOTTO_PRESETS,
  SHIELD_SHAPES,
  TINCTURES,
  buildCoatOfArmsSvg,
  checkRuleOfTincture,
  createCryptoSeed,
  enforceRuleOfTincture,
  generateBlazon,
  generateCoatOfArmsFromSeed,
  normalizeSeed,
  type ChargeId,
  type CoatOfArmsConfig,
  type CoatOfArmsLocks,
  type FieldDivisionId,
  type ShieldShapeId,
  type TinctureId,
} from '@/utils/coatOfArms';

const INITIAL_SEED = 'HERA-2026';

const INITIAL_LOCKS: CoatOfArmsLocks = {
  shape: false,
  division: false,
  tinctures: false,
  charge: false,
  motto: false,
};

function LockIcon({ locked }: { locked: boolean }) {
  if (locked) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="currentColor"
        className="h-3.5 w-3.5 shrink-0"
      >
        <path
          fillRule="evenodd"
          d="M10 2a4 4 0 0 0-4 4v2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1V6a4 4 0 0 0-4-4Zm2 6V6a2 2 0 1 0-4 0v2h4Z"
          clipRule="evenodd"
        />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className="h-3.5 w-3.5 shrink-0"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 8V6a3 3 0 0 1 5.657-1.414M5 9h10a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 15 17H5a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 5 9Z"
      />
    </svg>
  );
}

export function CoatOfArmsGenerator() {
  const t = useTranslations('tools.coatOfArmsGenerator.ui');

  const [config, setConfig] = useState<CoatOfArmsConfig>(() =>
    generateCoatOfArmsFromSeed(INITIAL_SEED, { ruleOfTincture: true, showMotto: true })
  );
  const [locks, setLocks] = useState<CoatOfArmsLocks>(INITIAL_LOCKS);
  const [seedInput, setSeedInput] = useState<string>(INITIAL_SEED);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [exportingPng, setExportingPng] = useState<boolean>(false);

  const blazon = useMemo(() => generateBlazon(config), [config]);
  const compliance = useMemo(() => checkRuleOfTincture(config), [config]);
  const previewSvg = useMemo(
    () => buildCoatOfArmsSvg(config, { width: 400, height: 460, idPrefix: 'preview' }),
    [config]
  );
  const previewDataUri = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(previewSvg)}`,
    [previewSvg]
  );

  const lockedCount = useMemo(
    () => Object.values(locks).filter(Boolean).length,
    [locks]
  );

  const flashStatus = useCallback((message: string) => {
    setStatusMessage(message);
  }, []);

  const handleGenerateRandom = useCallback(() => {
    const freshSeed = createCryptoSeed();
    const nextConfig = generateCoatOfArmsFromSeed(freshSeed, {
      ruleOfTincture: config.ruleOfTincture,
      showMotto: config.showMotto,
      previous: config,
      locks,
    });
    setConfig(nextConfig);
    setSeedInput(nextConfig.seed);
    flashStatus(t('statusGenerated', { seed: nextConfig.seed }));
  }, [config, locks, flashStatus, t]);

  const handleApplySeed = useCallback(() => {
    const normalized = normalizeSeed(seedInput) || createCryptoSeed();
    const nextConfig = generateCoatOfArmsFromSeed(normalized, {
      ruleOfTincture: config.ruleOfTincture,
      showMotto: config.showMotto,
    });
    setConfig(nextConfig);
    setSeedInput(nextConfig.seed);
    flashStatus(t('statusSeedApplied', { seed: nextConfig.seed }));
  }, [seedInput, config.ruleOfTincture, config.showMotto, flashStatus, t]);

  const handleToggleLock = useCallback((layer: keyof CoatOfArmsLocks) => {
    setLocks((prev) => ({ ...prev, [layer]: !prev[layer] }));
  }, []);

  const handleUnlockAll = useCallback(() => {
    setLocks(INITIAL_LOCKS);
  }, []);

  const handleToggleRuleOfTincture = useCallback(() => {
    setConfig((prev) => {
      const nextEnabled = !prev.ruleOfTincture;
      if (nextEnabled) {
        return enforceRuleOfTincture({ ...prev, ruleOfTincture: true });
      }
      return { ...prev, ruleOfTincture: false };
    });
  }, []);

  const handleAutoFixTincture = useCallback(() => {
    setConfig((prev) => enforceRuleOfTincture(prev));
    flashStatus(t('statusTinctureFixed'));
  }, [flashStatus, t]);

  const handleShapeChange = useCallback((shape: ShieldShapeId) => {
    setConfig((prev) => ({ ...prev, shape }));
  }, []);

  const handleDivisionChange = useCallback((division: FieldDivisionId) => {
    setConfig((prev) => {
      const updated = { ...prev, division };
      return prev.ruleOfTincture ? enforceRuleOfTincture(updated) : updated;
    });
  }, []);

  const handlePrimaryTinctureChange = useCallback((primaryTincture: TinctureId) => {
    setConfig((prev) => {
      const updated = { ...prev, primaryTincture };
      return prev.ruleOfTincture ? enforceRuleOfTincture(updated) : updated;
    });
  }, []);

  const handleSecondaryTinctureChange = useCallback((secondaryTincture: TinctureId) => {
    setConfig((prev) => ({ ...prev, secondaryTincture }));
  }, []);

  const handleChargeTinctureChange = useCallback((chargeTincture: TinctureId) => {
    setConfig((prev) => ({ ...prev, chargeTincture }));
  }, []);

  const handleChargeChange = useCallback((charge: ChargeId) => {
    setConfig((prev) => ({ ...prev, charge }));
  }, []);

  const handleToggleMotto = useCallback(() => {
    setConfig((prev) => ({ ...prev, showMotto: !prev.showMotto }));
  }, []);

  const handleMottoChange = useCallback((motto: string) => {
    setConfig((prev) => ({ ...prev, motto: motto.slice(0, 36) }));
  }, []);

  const handleCopyBlazon = useCallback(async () => {
    const ok = await copyText(blazon);
    if (ok) flashStatus(t('statusBlazonCopied'));
  }, [blazon, flashStatus, t]);

  const handleCopySeed = useCallback(async () => {
    const ok = await copyText(config.seed);
    if (ok) flashStatus(t('statusSeedCopied'));
  }, [config.seed, flashStatus, t]);

  const handleCopySvg = useCallback(async () => {
    const exportSvg = buildCoatOfArmsSvg(config, {
      width: 1200,
      height: 1380,
      idPrefix: 'crest',
    });
    const ok = await copyText(exportSvg);
    if (ok) flashStatus(t('statusSvgCopied'));
  }, [config, flashStatus, t]);

  const handleDownloadSvg = useCallback(() => {
    const exportSvg = buildCoatOfArmsSvg(config, {
      width: 1200,
      height: 1380,
      idPrefix: 'crest',
    });
    const slugSeed = config.seed.toLowerCase().replace(/[^a-z0-9-]+/g, '');
    downloadText(`coat-of-arms-${slugSeed || 'crest'}.svg`, exportSvg, 'image/svg+xml');
    flashStatus(t('statusSvgDownloaded'));
  }, [config, flashStatus, t]);

  const handleDownloadPng = useCallback(() => {
    if (exportingPng) return;
    setExportingPng(true);

    const exportWidth = 1200;
    const exportHeight = 1380;
    const exportSvg = buildCoatOfArmsSvg(config, {
      width: exportWidth,
      height: exportHeight,
      idPrefix: 'crest-png',
    });

    const svgBlob = new Blob([exportSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = exportWidth;
        canvas.height = exportHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, exportWidth, exportHeight);
          ctx.drawImage(img, 0, 0, exportWidth, exportHeight);
          canvas.toBlob((pngBlob) => {
            if (pngBlob) {
              const pngUrl = URL.createObjectURL(pngBlob);
              const link = document.createElement('a');
              const slugSeed = config.seed.toLowerCase().replace(/[^a-z0-9-]+/g, '');
              link.href = pngUrl;
              link.download = `coat-of-arms-${slugSeed || 'crest'}.png`;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              URL.revokeObjectURL(pngUrl);
              flashStatus(t('statusPngDownloaded'));
            }
            setExportingPng(false);
          }, 'image/png');
        } else {
          setExportingPng(false);
        }
      } finally {
        URL.revokeObjectURL(url);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      setExportingPng(false);
      flashStatus(t('statusExportError'));
    };

    img.src = url;
  }, [config, exportingPng, flashStatus, t]);

  const lockBtnClass = (locked: boolean) =>
    `inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
      locked
        ? 'border-amber-300 bg-amber-50 text-amber-800'
        : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
    }`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 min-w-0">
      {/* 左侧：矢量纹章实时预览、合规校验、Blazon、种子与高清导出 */}
      <div className="lg:col-span-5 space-y-4 min-w-0">
        <div className="card p-4 sm:p-5 bg-white space-y-4 min-w-0">
          {/* 顶部状态栏：Rule of Tincture 实时合规提示 */}
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <span
              dir="auto"
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                compliance.compliant
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-amber-50 text-amber-900 border border-amber-200'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  compliance.compliant ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {compliance.compliant ? t('tinctureValid') : t('tinctureWarning')}
            </span>

            {!compliance.compliant && (
              <button
                type="button"
                onClick={handleAutoFixTincture}
                className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
              >
                {t('fixContrastButton')}
              </button>
            )}
          </div>

          {/* 盾徽矢量画布 */}
          <div className="flex items-center justify-center rounded-xl border border-neutral-200 bg-gradient-to-b from-neutral-50 to-neutral-100/80 p-3 sm:p-5 min-w-0">
            <img
              src={previewDataUri}
              alt={blazon}
              width={400}
              height={460}
              className="w-full max-w-[270px] sm:max-w-[300px] h-auto drop-shadow-md select-none"
            />
          </div>

          {/* 主生成按钮 */}
          <button
            type="button"
            onClick={handleGenerateRandom}
            className="w-full rounded-xl bg-primary-600 px-4 py-3 text-sm sm:text-base font-semibold text-white shadow-sm hover:bg-primary-700 active:bg-primary-800 transition-colors"
          >
            {lockedCount > 0
              ? t('generateUnlockedButton', { locked: lockedCount })
              : t('generateButton')}
          </button>

          {/* 高清 SVG / PNG 导出按钮组 */}
          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2 min-w-0">
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-800 hover:bg-neutral-50 transition-colors break-words"
            >
              {t('downloadSvgButton')}
            </button>
            <button
              type="button"
              disabled={exportingPng}
              onClick={handleDownloadPng}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-800 hover:bg-neutral-50 disabled:opacity-60 transition-colors break-words"
            >
              {exportingPng ? t('exportingPng') : t('downloadPngButton')}
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopySvg}
            className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
          >
            {t('copySvgButton')}
          </button>

          {/* 标准英文 Blazon 纹章描述语 */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3 space-y-1.5 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {t('blazonLabel')}
              </span>
              <button
                type="button"
                onClick={handleCopyBlazon}
                className="text-xs font-medium text-primary-700 hover:text-primary-800"
              >
                {t('copyButton')}
              </button>
            </div>
            <p dir="ltr" className="text-sm italic font-serif text-neutral-800 break-words">
              {blazon}
            </p>
          </div>

          {/* 可复现随机种子（Seed） */}
          <div className="rounded-xl border border-neutral-200 bg-white p-3 space-y-2 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <label
                htmlFor="coa-seed-input"
                dir="auto"
                className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
              >
                {t('seedLabel')}
              </label>
              <button
                type="button"
                onClick={handleCopySeed}
                className="text-xs font-medium text-primary-700 hover:text-primary-800"
              >
                {t('copySeedButton')}
              </button>
            </div>
            <div className="flex flex-wrap sm:flex-nowrap gap-2 min-w-0">
              <input
                id="coa-seed-input"
                type="text"
                dir="ltr"
                value={seedInput}
                onChange={(e) => setSeedInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleApplySeed();
                }}
                maxLength={32}
                placeholder="HERA-2026"
                className="min-w-0 flex-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-mono text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
              <button
                type="button"
                onClick={handleApplySeed}
                className="shrink-0 rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs sm:text-sm font-medium text-primary-700 hover:bg-primary-100 transition-colors"
              >
                {t('applySeedButton')}
              </button>
            </div>
          </div>

          {/* 无障碍实时操作播报 */}
          <p
            role="status"
            aria-live="polite"
            dir="auto"
            className="min-h-[1.25rem] text-xs font-medium text-primary-700 break-words"
          >
            {statusMessage}
          </p>
        </div>
      </div>

      {/* 右侧：逐层锁定与精细纹章定制面板 */}
      <div className="lg:col-span-7 space-y-4 min-w-0">
        {/* Rule of Tincture 总开关 */}
        <div className="card p-4 bg-white flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="min-w-0 flex-1 space-y-0.5">
            <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('ruleOfTinctureLabel')}
            </p>
            <p dir="auto" className="text-xs text-neutral-600 break-words">
              {t('ruleOfTinctureHint')}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={config.ruleOfTincture}
            onClick={handleToggleRuleOfTincture}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              config.ruleOfTincture ? 'bg-primary-600' : 'bg-neutral-300'
            }`}
          >
            <span className="sr-only">{t('ruleOfTinctureLabel')}</span>
            <span
              aria-hidden="true"
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                config.ruleOfTincture ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* 1. 盾形轮廓 */}
        <div className="card p-4 bg-white space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('shapeHeading')}
            </h3>
            <button
              type="button"
              aria-pressed={locks.shape}
              onClick={() => handleToggleLock('shape')}
              className={lockBtnClass(locks.shape)}
            >
              <LockIcon locked={locks.shape} />
              <span>{locks.shape ? t('lockedLabel') : t('lockLabel')}</span>
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 min-w-0">
            {SHIELD_SHAPES.map((item) => {
              const active = config.shape === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleShapeChange(item.id)}
                  className={`rounded-lg border px-2.5 py-2 text-xs sm:text-sm font-medium transition-colors break-words ${
                    active
                      ? 'border-primary-500 bg-primary-50 text-primary-800'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {t(`shapes.${item.id}`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. 盾面分割 */}
        <div className="card p-4 bg-white space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('divisionHeading')}
            </h3>
            <button
              type="button"
              aria-pressed={locks.division}
              onClick={() => handleToggleLock('division')}
              className={lockBtnClass(locks.division)}
            >
              <LockIcon locked={locks.division} />
              <span>{locks.division ? t('lockedLabel') : t('lockLabel')}</span>
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 min-w-0">
            {FIELD_DIVISIONS.map((division) => {
              const active = config.division === division;
              return (
                <button
                  key={division}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleDivisionChange(division)}
                  className={`rounded-lg border px-2.5 py-2 text-xs sm:text-sm font-medium transition-colors break-words ${
                    active
                      ? 'border-primary-500 bg-primary-50 text-primary-800'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {t(`divisions.${division}`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. 传统纹章 7 大配色（主底色 / 辅色 / 图腾色） */}
        <div className="card p-4 bg-white space-y-4 min-w-0">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('tincturesHeading')}
            </h3>
            <button
              type="button"
              aria-pressed={locks.tinctures}
              onClick={() => handleToggleLock('tinctures')}
              className={lockBtnClass(locks.tinctures)}
            >
              <LockIcon locked={locks.tinctures} />
              <span>{locks.tinctures ? t('lockedLabel') : t('lockLabel')}</span>
            </button>
          </div>

          {/* 主底色 */}
          <div className="space-y-2 min-w-0">
            <p dir="auto" className="text-xs font-medium text-neutral-600">
              {t('primaryTinctureLabel')}
            </p>
            <div className="flex flex-wrap gap-1.5 min-w-0">
              {TINCTURES.map((item) => {
                const active = config.primaryTincture === item.id;
                return (
                  <button
                    key={`p-${item.id}`}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handlePrimaryTinctureChange(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-primary-600 bg-primary-50 text-primary-900 ring-1 ring-primary-500'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-neutral-400/60"
                      style={{ backgroundColor: item.hex }}
                    />
                    <span>{t(`tinctures.${item.id}`)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 辅色（非纯底分割时启用） */}
          {config.division !== 'plain' && (
            <div className="space-y-2 min-w-0">
              <p dir="auto" className="text-xs font-medium text-neutral-600">
                {t('secondaryTinctureLabel')}
              </p>
              <div className="flex flex-wrap gap-1.5 min-w-0">
                {TINCTURES.map((item) => {
                  const active = config.secondaryTincture === item.id;
                  return (
                    <button
                      key={`s-${item.id}`}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSecondaryTinctureChange(item.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-primary-600 bg-primary-50 text-primary-900 ring-1 ring-primary-500'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-neutral-400/60"
                        style={{ backgroundColor: item.hex }}
                      />
                      <span>{t(`tinctures.${item.id}`)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 中央图腾色 */}
          <div className="space-y-2 min-w-0">
            <p dir="auto" className="text-xs font-medium text-neutral-600">
              {t('chargeTinctureLabel')}
            </p>
            <div className="flex flex-wrap gap-1.5 min-w-0">
              {TINCTURES.map((item) => {
                const active = config.chargeTincture === item.id;
                return (
                  <button
                    key={`c-${item.id}`}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleChargeTinctureChange(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-primary-600 bg-primary-50 text-primary-900 ring-1 ring-primary-500'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-neutral-400/60"
                      style={{ backgroundColor: item.hex }}
                    />
                    <span>{t(`tinctures.${item.id}`)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4. 中央图腾（Charge） */}
        <div className="card p-4 bg-white space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('chargeHeading')}
            </h3>
            <button
              type="button"
              aria-pressed={locks.charge}
              onClick={() => handleToggleLock('charge')}
              className={lockBtnClass(locks.charge)}
            >
              <LockIcon locked={locks.charge} />
              <span>{locks.charge ? t('lockedLabel') : t('lockLabel')}</span>
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 min-w-0">
            {CHARGES.map((charge) => {
              const active = config.charge === charge;
              return (
                <button
                  key={charge}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleChargeChange(charge)}
                  className={`rounded-lg border px-2 py-2 text-xs font-medium transition-colors break-words ${
                    active
                      ? 'border-primary-500 bg-primary-50 text-primary-800'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {t(`charges.${charge}`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. 家族格言绶带 */}
        <div className="card p-4 bg-white space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('mottoHeading')}
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-pressed={config.showMotto}
                onClick={handleToggleMotto}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  config.showMotto
                    ? 'border-primary-300 bg-primary-50 text-primary-800'
                    : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                }`}
              >
                {config.showMotto ? t('mottoVisible') : t('mottoHidden')}
              </button>
              <button
                type="button"
                aria-pressed={locks.motto}
                onClick={() => handleToggleLock('motto')}
                className={lockBtnClass(locks.motto)}
              >
                <LockIcon locked={locks.motto} />
                <span>{locks.motto ? t('lockedLabel') : t('lockLabel')}</span>
              </button>
            </div>
          </div>

          {config.showMotto && (
            <div className="space-y-2.5 min-w-0">
              <input
                type="text"
                dir="auto"
                value={config.motto}
                onChange={(e) => handleMottoChange(e.target.value)}
                maxLength={36}
                placeholder={t('mottoPlaceholder')}
                aria-label={t('mottoHeading')}
                className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
              <div className="flex flex-wrap gap-1.5 min-w-0">
                {MOTTO_PRESETS.slice(0, 6).map((preset) => {
                  const active = config.motto.toUpperCase() === preset.latin;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleMottoChange(preset.latin)}
                      dir="ltr"
                      className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
                        active
                          ? 'border-primary-400 bg-primary-50 text-primary-800'
                          : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      {preset.latin}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {lockedCount > 0 && (
            <div className="pt-2 border-t border-neutral-100 flex justify-end">
              <button
                type="button"
                onClick={handleUnlockAll}
                className="text-xs font-medium text-neutral-600 hover:text-neutral-900 underline underline-offset-2"
              >
                {t('unlockAllButton')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
