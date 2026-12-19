'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  ATTITUDE_META_MAP,
  ATTITUDE_TIERS,
  DEFAULT_LOCKS,
  SCENE_PRESETS,
  SRD_RACES,
  generateRosterNpcs,
  generateSingleNpc,
  rerollNpcField,
  type AttitudeFilter,
  type AttitudeTierId,
  type GeneratedNpc,
  type LockableField,
  type NpcLocks,
  type RaceFilter,
  type ScenePresetId,
} from './dndNpcData';

type ViewMode = 'single' | 'roster';

const ROSTER_SIZE = 5;

function LockIcon({ locked }: { locked: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      className="h-3.5 w-3.5 shrink-0"
    >
      {locked ? (
        <>
          <rect x="4" y="9" width="12" height="8" rx="2" />
          <path d="M7 9V6a3 3 0 0 1 6 0v3" />
        </>
      ) : (
        <>
          <rect x="4" y="9" width="12" height="8" rx="2" />
          <path d="M7 9V6a3 3 0 0 1 5.6-1.5" />
        </>
      )}
    </svg>
  );
}

function RerollIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      className="h-3.5 w-3.5 shrink-0"
    >
      <path d="M16 10a6 6 0 1 1-1.76-4.24" strokeLinecap="round" />
      <path d="M16 4v4h-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function DndNpcGenerator() {
  const t = useTranslations('tools.dndNpcGenerator.ui');

  const [mode, setMode] = useState<ViewMode>('single');
  const [scene, setScene] = useState<ScenePresetId>('tavern');
  const [raceFilter, setRaceFilter] = useState<RaceFilter>('any');
  const [attitudeFilter, setAttitudeFilter] = useState<AttitudeFilter>('any');
  const [locks, setLocks] = useState<NpcLocks>(DEFAULT_LOCKS);
  const [hideSecret, setHideSecret] = useState<boolean>(false);
  const [copiedState, setCopiedState] = useState<'none' | 'md' | 'txt'>('none');

  const [npc, setNpc] = useState<GeneratedNpc>(() =>
    generateSingleNpc({
      raceFilter: 'any',
      scene: 'tavern',
      attitudeFilter: 'any',
    })
  );

  const [roster, setRoster] = useState<GeneratedNpc[]>(() =>
    generateRosterNpcs(ROSTER_SIZE, 'tavern', 'any', 'any')
  );

  const [liveStatus, setLiveStatus] = useState<string>('');

  const handleGenerateSingle = () => {
    const next = generateSingleNpc({
      raceFilter,
      scene,
      attitudeFilter,
      previous: npc,
      locks,
    });
    setNpc(next);
    setMode('single');
    setLiveStatus(t('liveSingleGenerated', { name: next.name }));
  };

  const handleGenerateTavernRoster = (targetScene?: ScenePresetId) => {
    const activeScene = targetScene ?? scene;
    if (targetScene) {
      setScene(targetScene);
    }
    const nextRoster = generateRosterNpcs(ROSTER_SIZE, activeScene, raceFilter, attitudeFilter);
    setRoster(nextRoster);
    setMode('roster');
    setLiveStatus(
      t('liveRosterGenerated', {
        count: ROSTER_SIZE,
        scene: t(`scenes.${activeScene}`),
      })
    );
  };

  const handleToggleLock = (field: LockableField) => {
    setLocks((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleUnlockAll = () => {
    setLocks(DEFAULT_LOCKS);
  };

  const handleRerollField = (field: LockableField) => {
    const updated = rerollNpcField(npc, field, raceFilter);
    setNpc(updated);
    setLiveStatus(t('liveFieldRerolled', { name: updated.name }));
  };

  const handleSelectAttitudeOnCard = (tier: AttitudeTierId) => {
    setNpc((prev) => ({ ...prev, attitude: tier }));
  };

  const handleOpenRosterNpc = (selected: GeneratedNpc) => {
    setNpc(selected);
    setScene(selected.scene);
    setLocks(DEFAULT_LOCKS);
    setMode('single');
    setLiveStatus(t('liveSingleGenerated', { name: selected.name }));
  };

  const formatSingleMarkdown = (item: GeneratedNpc): string => {
    const attMeta = ATTITUDE_META_MAP[item.attitude];
    const lines = [
      `# ${item.name}`,
      '',
      `- **${t('fieldRaceAge')}**: ${t(`races.${item.race}`)} · ${t(`ages.${item.ageGroup}`)} (${item.ageYears})`,
      `- **${t('fieldScene')}**: ${t(`scenes.${item.scene}`)}`,
      `- **${t('fieldOccupation')}**: ${item.occupation} (${item.socialTier})`,
      `- **${t('fieldAttitude')}**: ${t(`attitudes.${item.attitude}`)} (${attMeta.dcLabel})`,
      `- **${t('fieldTrait')}**: ${item.trait}`,
      `- **${t('fieldVoice')}**: ${item.voice}`,
      `- **${t('fieldGoal')}**: ${item.goal}`,
      `- **${t('fieldSecret')}**: ${item.secret}`,
    ];
    if (item.notes.trim()) {
      lines.push('', `## ${t('notesLabel')}`, item.notes.trim());
    }
    return lines.join('\n');
  };

  const formatSingleText = (item: GeneratedNpc): string => {
    const attMeta = ATTITUDE_META_MAP[item.attitude];
    const lines = [
      `${item.name}`,
      `${t('fieldRaceAge')}: ${t(`races.${item.race}`)} | ${t(`ages.${item.ageGroup}`)} (${item.ageYears})`,
      `${t('fieldScene')}: ${t(`scenes.${item.scene}`)}`,
      `${t('fieldOccupation')}: ${item.occupation} (${item.socialTier})`,
      `${t('fieldAttitude')}: ${t(`attitudes.${item.attitude}`)} (${attMeta.dcLabel})`,
      `${t('fieldTrait')}: ${item.trait}`,
      `${t('fieldVoice')}: ${item.voice}`,
      `${t('fieldGoal')}: ${item.goal}`,
      `${t('fieldSecret')}: ${item.secret}`,
    ];
    if (item.notes.trim()) {
      lines.push(`${t('notesLabel')}: ${item.notes.trim()}`);
    }
    return lines.join('\n');
  };

  const formatRosterMarkdown = (): string => {
    const header = `# ${t('rosterExportHeading', { count: roster.length, scene: t(`scenes.${scene}`) })}\n`;
    const body = roster
      .map((item, idx) => {
        const attMeta = ATTITUDE_META_MAP[item.attitude];
        return [
          `## ${idx + 1}. ${item.name}`,
          `- **${t('fieldRaceAge')}**: ${t(`races.${item.race}`)} · ${t(`ages.${item.ageGroup}`)} (${item.ageYears})`,
          `- **${t('fieldOccupation')}**: ${item.occupation} (${item.socialTier})`,
          `- **${t('fieldAttitude')}**: ${t(`attitudes.${item.attitude}`)} (${attMeta.dcLabel})`,
          `- **${t('fieldTrait')}**: ${item.trait}`,
          `- **${t('fieldVoice')}**: ${item.voice}`,
          `- **${t('fieldGoal')}**: ${item.goal}`,
          `- **${t('fieldSecret')}**: ${item.secret}`,
        ].join('\n');
      })
      .join('\n\n');
    return `${header}\n${body}`;
  };

  const formatRosterText = (): string => {
    const header = `${t('rosterExportHeading', { count: roster.length, scene: t(`scenes.${scene}`) })}\n${'='.repeat(40)}\n`;
    const body = roster
      .map((item, idx) => `[${idx + 1}] ${formatSingleText(item)}`)
      .join('\n\n---\n\n');
    return `${header}\n${body}`;
  };

  const getCurrentMarkdown = (): string =>
    mode === 'single' ? formatSingleMarkdown(npc) : formatRosterMarkdown();

  const getCurrentText = (): string =>
    mode === 'single' ? formatSingleText(npc) : formatRosterText();

  const handleCopy = async (format: 'md' | 'txt') => {
    const payload = format === 'md' ? getCurrentMarkdown() : getCurrentText();
    const ok = await copyText(payload);
    if (ok) {
      setCopiedState(format);
      window.setTimeout(() => setCopiedState('none'), 2000);
    }
  };

  const handleExportMd = () => {
    const slug = mode === 'single' ? `dnd-npc-${npc.name.toLowerCase().replace(/\s+/g, '-')}` : `dnd-npc-roster-${scene}`;
    downloadText(`${slug}.md`, getCurrentMarkdown(), 'text/markdown');
  };

  const handleExportTxt = () => {
    const slug = mode === 'single' ? `dnd-npc-${npc.name.toLowerCase().replace(/\s+/g, '-')}` : `dnd-npc-roster-${scene}`;
    downloadText(`${slug}.txt`, getCurrentText(), 'text/plain');
  };

  const lockedCount = Object.values(locks).filter(Boolean).length;
  const activeAttitudeMeta = ATTITUDE_META_MAP[npc.attitude];

  const renderFieldActionButtons = (field: LockableField) => {
    const isLocked = locks[field];
    return (
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => handleToggleLock(field)}
          aria-pressed={isLocked}
          title={isLocked ? t('unlockField') : t('lockField')}
          className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
            isLocked
              ? 'border-primary-300 bg-primary-50 text-primary-700'
              : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
          }`}
        >
          <LockIcon locked={isLocked} />
          <span className="hidden sm:inline">{isLocked ? t('lockedShort') : t('lockShort')}</span>
        </button>
        <button
          type="button"
          onClick={() => handleRerollField(field)}
          disabled={isLocked}
          title={t('rerollField')}
          className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
        >
          <RerollIcon />
          <span className="sr-only">{t('rerollField')}</span>
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* 顶部控制面板：模式切换 + 5 大偶遇场景预设 + 种族/态度筛选 */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {/* 模式切换与一键动作 */}
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div
            role="tablist"
            aria-label={t('modeLabel')}
            className="inline-flex max-w-full flex-wrap rounded-lg border border-neutral-200 bg-neutral-50 p-1 gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'single'}
              onClick={() => setMode('single')}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                mode === 'single'
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {t('modeSingle')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'roster'}
              onClick={() => setMode('roster')}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                mode === 'roster'
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {t('modeRoster', { count: ROSTER_SIZE })}
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleGenerateTavernRoster('tavern')}
            className="inline-flex items-center justify-center rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
          >
            {t('quickTavernRosterButton')}
          </button>
        </div>

        {/* 5 大偶遇场景预设（带权影响职业与秘密） */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span dir="auto" className="text-sm font-semibold text-neutral-800">
              {t('scenePresetLabel')}
            </span>
            <span dir="auto" className="text-xs text-neutral-500">
              {t('scenePresetHint')}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SCENE_PRESETS.map((presetId) => {
              const active = scene === presetId;
              return (
                <button
                  key={presetId}
                  type="button"
                  onClick={() => setScene(presetId)}
                  aria-pressed={active}
                  className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                    active
                      ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-primary-50/40'
                  }`}
                >
                  {t(`scenes.${presetId}`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* SRD 种族与初始态度筛选 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="dnd-npc-race"
              dir="auto"
              className="block text-sm font-medium text-neutral-700"
            >
              {t('raceFilterLabel')}
            </label>
            <select
              id="dnd-npc-race"
              value={raceFilter}
              onChange={(e) => setRaceFilter(e.target.value as RaceFilter)}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            >
              <option value="any">{t('raceAny')}</option>
              {SRD_RACES.map((r) => (
                <option key={r} value={r}>
                  {t(`races.${r}`)}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="dnd-npc-attitude"
              dir="auto"
              className="block text-sm font-medium text-neutral-700"
            >
              {t('attitudeFilterLabel')}
            </label>
            <select
              id="dnd-npc-attitude"
              value={attitudeFilter}
              onChange={(e) => setAttitudeFilter(e.target.value as AttitudeFilter)}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            >
              <option value="any">{t('attitudeAny')}</option>
              {ATTITUDE_TIERS.map((tier) => (
                <option key={tier.id} value={tier.id}>
                  {t(`attitudes.${tier.id}`)} ({tier.dcLabel})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 主操作按钮栏 */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {mode === 'single' ? (
            <>
              <button
                type="button"
                onClick={handleGenerateSingle}
                className="btn btn-primary flex-1 sm:flex-none text-sm py-2.5 px-5"
              >
                {t('generateNpcButton')}
              </button>
              {lockedCount > 0 && (
                <button
                  type="button"
                  onClick={handleUnlockAll}
                  className="rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  {t('unlockAllButton', { count: lockedCount })}
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={() => handleGenerateTavernRoster()}
              className="btn btn-primary flex-1 sm:flex-none text-sm py-2.5 px-5"
            >
              {t('generateRosterButton', { count: ROSTER_SIZE })}
            </button>
          )}
        </div>
      </div>

      {/* 无障碍实时播报区 */}
      <div aria-live="polite" className="sr-only">
        {liveStatus}
      </div>

      {/* 结果导出栏 */}
      <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
            {mode === 'single'
              ? t('singleResultHeading')
              : t('rosterResultHeading', {
                  count: roster.length,
                  scene: t(`scenes.${scene}`),
                })}
          </h2>
          {mode === 'single' && (
            <button
              type="button"
              onClick={() => setHideSecret((prev) => !prev)}
              className="rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
            >
              {hideSecret ? t('showSecretButton') : t('hideSecretButton')}
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleCopy('md')}
            className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
          >
            {copiedState === 'md' ? t('copied') : t('copyMarkdown')}
          </button>
          <button
            type="button"
            onClick={() => handleCopy('txt')}
            className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
          >
            {copiedState === 'txt' ? t('copied') : t('copyText')}
          </button>
          <button
            type="button"
            onClick={handleExportMd}
            className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs sm:text-sm font-medium text-primary-700 hover:bg-primary-100 transition-colors"
          >
            {t('exportMarkdown')}
          </button>
          <button
            type="button"
            onClick={handleExportTxt}
            className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
          >
            {t('exportTxt')}
          </button>
        </div>
      </div>

      {/* 单人精修角色卡视图 */}
      {mode === 'single' ? (
        <article className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
          {/* 角色姓名 + 种族年龄 + 场景徽章 */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-neutral-100 pb-4 min-w-0">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <h3 dir="auto" className="text-xl sm:text-2xl font-bold text-neutral-900 break-words">
                  {npc.name}
                </h3>
                <span className="inline-flex items-center rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700">
                  {t(`scenes.${npc.scene}`)}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm text-neutral-600">
                <span className="font-medium text-neutral-800">{t(`races.${npc.race}`)}</span>
                <span aria-hidden="true">·</span>
                <span>{t(`ages.${npc.ageGroup}`)}</span>
                <span
                  dir="ltr"
                  className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-700"
                >
                  {t('ageYearsBadge', { years: npc.ageYears })}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-2 py-1">
                <span className="text-xs text-neutral-500">{t('fieldNameShort')}</span>
                {renderFieldActionButtons('name')}
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-2 py-1">
                <span className="text-xs text-neutral-500">{t('fieldRaceShort')}</span>
                {renderFieldActionButtons('raceAndAge')}
              </div>
            </div>
          </div>

          {/* 5 档声望态度标尺（支持跑团临场点击切换 + 劝说 DC 提示） */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 sm:p-4 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span dir="auto" className="text-sm font-semibold text-neutral-900">
                  {t('attitudeScaleHeading')}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${activeAttitudeMeta.badgeClass}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${activeAttitudeMeta.dotClass}`} />
                  <span>{t(`attitudes.${npc.attitude}`)}</span>
                  <span dir="ltr" className="font-mono">
                    {activeAttitudeMeta.dcLabel}
                  </span>
                </span>
              </div>
              {renderFieldActionButtons('attitude')}
            </div>

            <div className="grid grid-cols-2 min-[420px]:grid-cols-5 gap-1.5">
              {ATTITUDE_TIERS.map((tier) => {
                const isSelected = npc.attitude === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => handleSelectAttitudeOnCard(tier.id)}
                    aria-pressed={isSelected}
                    className={`flex flex-col items-center justify-center rounded-lg border px-2 py-2 text-center transition-colors min-w-0 ${
                      isSelected
                        ? tier.activeSegmentClass
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    <span dir="auto" className="text-xs font-semibold leading-tight break-words">
                      {t(`attitudes.${tier.id}`)}
                    </span>
                    <span
                      dir="ltr"
                      className={`mt-0.5 text-[11px] font-mono ${
                        isSelected ? 'text-white/90' : 'text-neutral-500'
                      }`}
                    >
                      {tier.dcLabel}
                    </span>
                  </button>
                );
              })}
            </div>
            <p dir="auto" className="text-xs text-neutral-600 break-words">
              {t(`attitudeHints.${npc.attitude}`)}
            </p>
          </div>

          {/* 核心扮演 5 字段网格：职业、外貌记忆点、声音口癖、表面目标、隐藏秘密 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
            {/* 职业与社会阶层 */}
            <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  {t('fieldOccupation')}
                </span>
                {renderFieldActionButtons('occupation')}
              </div>
              <p dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900 break-words">
                {npc.occupation}
              </p>
              <p dir="auto" className="text-xs text-neutral-500">
                {t('socialTierLabel')}: <span className="font-medium text-neutral-700">{npc.socialTier}</span>
              </p>
            </div>

            {/* 外貌记忆点 */}
            <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  {t('fieldTrait')}
                </span>
                {renderFieldActionButtons('trait')}
              </div>
              <p dir="auto" className="text-sm text-neutral-800 leading-relaxed break-words">
                {npc.trait}
              </p>
            </div>

            {/* 说话口癖与声音表演提示 */}
            <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  {t('fieldVoice')}
                </span>
                {renderFieldActionButtons('voice')}
              </div>
              <p dir="auto" className="text-sm text-neutral-800 leading-relaxed break-words">
                {npc.voice}
              </p>
            </div>

            {/* 表面目标 */}
            <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  {t('fieldGoal')}
                </span>
                {renderFieldActionButtons('goal')}
              </div>
              <p dir="auto" className="text-sm text-neutral-800 leading-relaxed break-words">
                {npc.goal}
              </p>
            </div>

            {/* 隐藏秘密（通栏强调） */}
            <div className="md:col-span-2 rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-amber-900">
                  {t('fieldSecret')}
                </span>
                {renderFieldActionButtons('secret')}
              </div>
              {hideSecret ? (
                <p dir="auto" className="text-sm italic text-amber-900/70">
                  {t('secretHiddenPlaceholder')}
                </p>
              ) : (
                <p dir="auto" className="text-sm text-amber-950 leading-relaxed break-words">
                  {npc.secret}
                </p>
              )}
            </div>
          </div>

          {/* DM 临场备注输入框 */}
          <div className="space-y-1.5 pt-1 min-w-0">
            <label
              htmlFor="dnd-npc-dm-notes"
              dir="auto"
              className="block text-sm font-semibold text-neutral-800"
            >
              {t('notesLabel')}
            </label>
            <textarea
              id="dnd-npc-dm-notes"
              rows={3}
              dir="auto"
              value={npc.notes}
              onChange={(e) => setNpc((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder={t('notesPlaceholder')}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            />
          </div>
        </article>
      ) : (
        /* 5 名酒馆/场景宾客名单批量视图 */
        <div className="grid grid-cols-1 gap-4 min-w-0">
          {roster.map((guest, index) => {
            const attMeta = ATTITUDE_META_MAP[guest.attitude];
            return (
              <article
                key={guest.id}
                className="card p-4 sm:p-5 bg-white space-y-3 min-w-0"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-neutral-100 pb-3 min-w-0">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span
                        dir="ltr"
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-50 text-xs font-bold text-primary-700"
                      >
                        {index + 1}
                      </span>
                      <h3 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
                        {guest.name}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${attMeta.badgeClass}`}
                      >
                        <span>{t(`attitudes.${guest.attitude}`)}</span>
                        <span dir="ltr" className="font-mono">
                          {attMeta.dcLabel}
                        </span>
                      </span>
                    </div>
                    <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
                      <span className="font-medium text-neutral-800">{t(`races.${guest.race}`)}</span>
                      {' · '}
                      <span>{t(`ages.${guest.ageGroup}`)}</span>{' '}
                      <span dir="ltr" className="font-mono text-xs text-neutral-500">
                        ({guest.ageYears})
                      </span>
                      {' · '}
                      <span className="font-medium text-neutral-800">{guest.occupation}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenRosterNpc(guest)}
                    className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100 transition-colors shrink-0"
                  >
                    {t('editInSingleButton')}
                  </button>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm min-w-0">
                  <div className="min-w-0">
                    <dt dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t('fieldTrait')}
                    </dt>
                    <dd dir="auto" className="mt-0.5 text-neutral-800 break-words">
                      {guest.trait}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t('fieldVoice')}
                    </dt>
                    <dd dir="auto" className="mt-0.5 text-neutral-800 break-words">
                      {guest.voice}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t('fieldGoal')}
                    </dt>
                    <dd dir="auto" className="mt-0.5 text-neutral-800 break-words">
                      {guest.goal}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt dir="auto" className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                      {t('fieldSecret')}
                    </dt>
                    <dd dir="auto" className="mt-0.5 text-amber-950 break-words">
                      {guest.secret}
                    </dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
