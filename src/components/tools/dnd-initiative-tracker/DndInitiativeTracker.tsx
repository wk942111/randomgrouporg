'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  ALL_CONDITIONS,
  applyHpDelta,
  buildSampleEncounter,
  clampInt,
  createCombatantsBatch,
  createUid,
  exportEncounterJson,
  formatSignedMod,
  moveCombatantInState,
  parseEncounterJson,
  rollInitiativeFor,
  sortCombatantsBy5e,
  stepTurn,
  type Combatant,
  type CombatantRole,
  type ConditionKey,
  type EncounterState,
  type SampleEncounterKey,
  type SavedEncounterPreset,
} from '@/utils/initiativeTracker';

const CURRENT_STORAGE_KEY = 'dndInitiativeTracker.current.v1';
const PRESETS_STORAGE_KEY = 'dndInitiativeTracker.presets.v1';
const MAX_PRESETS = 12;

const EMPTY_STATE: EncounterState = {
  version: 1,
  name: '',
  round: 1,
  activeIndex: -1,
  combatants: [],
};

const CONDITION_TRANSLATION_KEY: Record<ConditionKey, string> = {
  concentrating: 'condConcentrating',
  prone: 'condProne',
  poisoned: 'condPoisoned',
  stunned: 'condStunned',
  restrained: 'condRestrained',
  invisible: 'condInvisible',
  frightened: 'condFrightened',
  unconscious: 'condUnconscious',
};

const ROLE_STYLES: Record<CombatantRole, string> = {
  pc: 'bg-primary-50 text-primary-700 border-primary-200',
  ally: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  monster: 'bg-rose-50 text-rose-700 border-rose-200',
};

function readStoredCurrent(): EncounterState | null {
  try {
    const raw = window.localStorage.getItem(CURRENT_STORAGE_KEY);
    if (!raw) return null;
    return parseEncounterJson(raw);
  } catch {
    return null;
  }
}

function writeStoredCurrent(state: EncounterState): void {
  try {
    window.localStorage.setItem(CURRENT_STORAGE_KEY, exportEncounterJson(state));
  } catch {
    // 隐私模式或存储配额不足时静默忽略
  }
}

function readStoredPresets(): SavedEncounterPreset[] {
  try {
    const raw = window.localStorage.getItem(PRESETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const presets: SavedEncounterPreset[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Record<string, unknown>;
      const state = parseEncounterJson(JSON.stringify(rec.state));
      if (!state) continue;
      const name = typeof rec.name === 'string' && rec.name.trim() ? rec.name.trim().slice(0, 60) : 'Encounter';
      presets.push({
        id: typeof rec.id === 'string' && rec.id ? rec.id : createUid('prs'),
        name,
        savedAt: typeof rec.savedAt === 'string' ? rec.savedAt : '',
        state,
      });
    }
    return presets.slice(0, MAX_PRESETS);
  } catch {
    return [];
  }
}

function writeStoredPresets(presets: readonly SavedEncounterPreset[]): void {
  try {
    window.localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(presets.slice(0, MAX_PRESETS)));
  } catch {
    // 隐私模式或存储配额不足时静默忽略
  }
}

export function DndInitiativeTracker() {
  const t = useTranslations('tools.dndInitiativeTracker.ui');

  const [encounter, setEncounter] = useState<EncounterState>(EMPTY_STATE);
  const [hydrated, setHydrated] = useState(false);

  // 新增战斗者表单状态
  const [role, setRole] = useState<CombatantRole>('monster');
  const [nameInput, setNameInput] = useState('');
  const [dexModInput, setDexModInput] = useState('2');
  const [maxHpInput, setMaxHpInput] = useState('15');
  const [acInput, setAcInput] = useState('14');
  const [countInput, setCountInput] = useState('1');
  const [manualInitInput, setManualInitInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // 投掷选项
  const [groupMonsters, setGroupMonsters] = useState(false);

  // 每张卡片的临时血量增减输入与状态标签展开状态
  const [hpDeltas, setHpDeltas] = useState<Record<string, string>>({});
  const [openCondId, setOpenCondId] = useState<string | null>(null);

  // 本地遭遇预设与导出/导入反馈
  const [presets, setPresets] = useState<SavedEncounterPreset[]>([]);
  const [presetName, setPresetName] = useState('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const saved = readStoredCurrent();
    if (saved && saved.combatants.length > 0) {
      setEncounter(saved);
    } else {
      setEncounter(buildSampleEncounter('goblinAmbush', t('sampleGoblinName')));
    }
    setPresets(readStoredPresets());
    setHydrated(true);
    // 仅在首次挂载时初始化本地状态或加载默认示例遭遇
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeStoredCurrent(encounter);
  }, [encounter, hydrated]);

  function flashNotice(message: string) {
    setStatusNotice(message);
  }

  function handleAddCombatant(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setFormError(t('errorNameRequired'));
      return;
    }
    setFormError(null);

    const parsedManual = manualInitInput.trim() === '' ? null : Number.parseInt(manualInitInput, 10);
    const created = createCombatantsBatch({
      name: trimmed,
      role,
      count: Number.parseInt(countInput, 10) || 1,
      dexMod: Number.parseInt(dexModInput, 10) || 0,
      maxHp: Number.parseInt(maxHpInput, 10) || 10,
      ac: Number.parseInt(acInput, 10) || 12,
      manualInitiative: Number.isNaN(parsedManual as number) ? null : parsedManual,
      existingNames: encounter.combatants.map((c) => c.name),
    });

    setEncounter((prev) => {
      const activeId = prev.activeIndex >= 0 ? prev.combatants[prev.activeIndex]?.id ?? null : null;
      const merged = sortCombatantsBy5e([...prev.combatants, ...created]);
      const nextActive = activeId ? merged.findIndex((c) => c.id === activeId) : merged.length > 0 ? 0 : -1;
      return {
        ...prev,
        combatants: merged,
        activeIndex: nextActive,
      };
    });

    setNameInput('');
    setCountInput('1');
    setManualInitInput('');
  }

  function handleRoll(scope: 'all' | 'monsters') {
    setEncounter((prev) => {
      if (prev.combatants.length === 0) return prev;
      const rolled = rollInitiativeFor(prev.combatants, scope, groupMonsters);
      return {
        ...prev,
        round: scope === 'all' ? 1 : prev.round,
        activeIndex: rolled.length > 0 ? 0 : -1,
        combatants: rolled,
      };
    });
  }

  function handleSort5e() {
    setEncounter((prev) => {
      const activeId = prev.activeIndex >= 0 ? prev.combatants[prev.activeIndex]?.id ?? null : null;
      const sorted = sortCombatantsBy5e(prev.combatants);
      const nextActive = activeId ? sorted.findIndex((c) => c.id === activeId) : sorted.length > 0 ? 0 : -1;
      return {
        ...prev,
        combatants: sorted,
        activeIndex: nextActive,
      };
    });
  }

  function handleLoadSample(key: SampleEncounterKey) {
    const labelMap: Record<SampleEncounterKey, string> = {
      goblinAmbush: t('sampleGoblinName'),
      cryptBoss: t('sampleCryptName'),
      dragonLair: t('sampleDragonName'),
    };
    setEncounter(buildSampleEncounter(key, labelMap[key]));
    setOpenCondId(null);
    setStatusNotice(null);
  }

  function handleClearAll() {
    setEncounter(EMPTY_STATE);
    setOpenCondId(null);
    setStatusNotice(null);
  }

  function handleUpdateInitiative(id: string, rawValue: string) {
    setEncounter((prev) => ({
      ...prev,
      combatants: prev.combatants.map((c) => {
        if (c.id !== id) return c;
        if (rawValue.trim() === '') {
          return { ...c, initiative: null, rollD20: null };
        }
        const parsed = Number.parseInt(rawValue, 10);
        if (Number.isNaN(parsed)) return c;
        return {
          ...c,
          initiative: clampInt(parsed, -20, 99, c.initiative ?? 10),
          rollD20: null,
        };
      }),
    }));
  }

  function handleAdjustHp(id: string, sign: -1 | 1, fixedAmount?: number) {
    const amount = fixedAmount ?? Math.abs(Number.parseInt(hpDeltas[id] ?? '5', 10) || 0);
    if (amount <= 0) return;
    setEncounter((prev) => ({
      ...prev,
      combatants: prev.combatants.map((c) => (c.id === id ? applyHpDelta(c, sign * amount) : c)),
    }));
  }

  function handleToggleCondition(id: string, condition: ConditionKey) {
    setEncounter((prev) => ({
      ...prev,
      combatants: prev.combatants.map((c) => {
        if (c.id !== id) return c;
        const exists = c.conditions.includes(condition);
        return {
          ...c,
          conditions: exists ? c.conditions.filter((item) => item !== condition) : [...c.conditions, condition],
        };
      }),
    }));
  }

  function handleRemoveCombatant(id: string) {
    setEncounter((prev) => {
      const idx = prev.combatants.findIndex((c) => c.id === id);
      if (idx < 0) return prev;
      const nextList = prev.combatants.filter((c) => c.id !== id);
      let nextActive = prev.activeIndex;
      if (nextList.length === 0) {
        nextActive = -1;
      } else if (idx < prev.activeIndex) {
        nextActive = prev.activeIndex - 1;
      } else if (idx === prev.activeIndex) {
        nextActive = Math.min(prev.activeIndex, nextList.length - 1);
      }
      return { ...prev, combatants: nextList, activeIndex: nextActive };
    });
  }

  function handleSavePreset() {
    if (encounter.combatants.length === 0) return;
    const cleanName = (presetName.trim() || encounter.name || t('sampleGoblinName')).slice(0, 60);
    const nextPreset: SavedEncounterPreset = {
      id: createUid('prs'),
      name: cleanName,
      savedAt: new Date().toISOString().slice(0, 10),
      state: { ...encounter, name: cleanName },
    };
    const nextPresets = [nextPreset, ...presets.filter((p) => p.name !== cleanName)].slice(0, MAX_PRESETS);
    setPresets(nextPresets);
    writeStoredPresets(nextPresets);
    setPresetName('');
    flashNotice(t('presetSaved', { name: cleanName }));
  }

  function handleLoadPreset(preset: SavedEncounterPreset) {
    setEncounter(preset.state);
    setOpenCondId(null);
    setStatusNotice(null);
  }

  function handleDeletePreset(id: string) {
    const nextPresets = presets.filter((p) => p.id !== id);
    setPresets(nextPresets);
    writeStoredPresets(nextPresets);
  }

  function handleExportJson() {
    const safeSlug = (encounter.name || 'dnd-encounter')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    downloadText(`${safeSlug || 'dnd-encounter'}.json`, exportEncounterJson(encounter), 'application/json');
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const imported = parseEncounterJson(content);
      if (!imported) {
        flashNotice(t('importError'));
        return;
      }
      setEncounter(imported);
      setOpenCondId(null);
      flashNotice(t('importSuccess', { count: imported.combatants.length }));
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  async function handleCopyOrder() {
    if (encounter.combatants.length === 0) return;
    const lines = [
      t('copyHeader', { round: encounter.round }),
      ...encounter.combatants.map((c, index) => {
        const marker = index === encounter.activeIndex ? '▶ ' : '  ';
        const initText = c.initiative !== null ? String(c.initiative) : '--';
        const conds =
          c.conditions.length > 0
            ? ` [${c.conditions.map((k) => t(CONDITION_TRANSLATION_KEY[k])).join(', ')}]`
            : '';
        return `${marker}${initText} | ${c.name} (${t('hpShort')} ${c.hp}/${c.maxHp}, ${t('acShort')} ${c.ac}, ${t('dexShort')} ${formatSignedMod(c.dexMod)})${conds}`;
      }),
    ];
    const ok = await copyText(lines.join('\n'));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  const activeCombatant: Combatant | null =
    encounter.activeIndex >= 0 ? encounter.combatants[encounter.activeIndex] ?? null : null;

  const roleLabel = (r: CombatantRole) => {
    if (r === 'pc') return t('rolePc');
    if (r === 'ally') return t('roleAlly');
    return t('roleMonster');
  };

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 min-w-0">
        {/* 左侧：战斗者录入、示例遭遇与本地预设 */}
        <div className="w-full lg:w-2/5 min-w-0 space-y-5">
          <form onSubmit={handleAddCombatant} className="space-y-3.5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 sm:p-4 min-w-0">
            <h2 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {t('setupHeading')}
            </h2>

            {/* 角色身份切换 */}
            <div className="space-y-1.5 min-w-0">
              <span dir="auto" className="block text-xs font-medium text-neutral-600">
                {t('roleLabel')}
              </span>
              <div className="grid grid-cols-3 gap-1.5 min-w-0">
                {(['pc', 'ally', 'monster'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors truncate ${
                      role === r
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {roleLabel(r)}
                  </button>
                ))}
              </div>
            </div>

            {/* 名称 */}
            <div className="space-y-1 min-w-0">
              <label htmlFor="cmb-name" dir="auto" className="block text-xs font-medium text-neutral-700">
                {t('nameLabel')}
              </label>
              <input
                id="cmb-name"
                type="text"
                dir="auto"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder={t('namePlaceholder')}
                maxLength={60}
                className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
              />
            </div>

            {/* 敏捷 / 血量 / AC / 批量数量 */}
            <div className="grid grid-cols-2 gap-2.5 min-w-0">
              <div className="space-y-1 min-w-0">
                <label htmlFor="cmb-dex" dir="auto" className="block text-xs font-medium text-neutral-700 truncate">
                  {t('dexModLabel')}
                </label>
                <input
                  id="cmb-dex"
                  type="number"
                  dir="ltr"
                  min={-10}
                  max={20}
                  value={dexModInput}
                  onChange={(e) => setDexModInput(e.target.value)}
                  className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-sm text-neutral-900 tabular-nums focus:border-primary-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1 min-w-0">
                <label htmlFor="cmb-hp" dir="auto" className="block text-xs font-medium text-neutral-700 truncate">
                  {t('maxHpLabel')}
                </label>
                <input
                  id="cmb-hp"
                  type="number"
                  dir="ltr"
                  min={1}
                  max={9999}
                  value={maxHpInput}
                  onChange={(e) => setMaxHpInput(e.target.value)}
                  className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-sm text-neutral-900 tabular-nums focus:border-primary-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1 min-w-0">
                <label htmlFor="cmb-ac" dir="auto" className="block text-xs font-medium text-neutral-700 truncate">
                  {t('acLabel')}
                </label>
                <input
                  id="cmb-ac"
                  type="number"
                  dir="ltr"
                  min={1}
                  max={40}
                  value={acInput}
                  onChange={(e) => setAcInput(e.target.value)}
                  className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-sm text-neutral-900 tabular-nums focus:border-primary-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1 min-w-0">
                <label htmlFor="cmb-count" dir="auto" className="block text-xs font-medium text-neutral-700 truncate">
                  {t('countLabel')}
                </label>
                <input
                  id="cmb-count"
                  type="number"
                  dir="ltr"
                  min={1}
                  max={20}
                  value={countInput}
                  onChange={(e) => setCountInput(e.target.value)}
                  className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-sm text-neutral-900 tabular-nums focus:border-primary-500 focus:outline-none"
                />
              </div>
            </div>

            {/* 可选手工先攻录入 */}
            <div className="space-y-1 min-w-0">
              <label htmlFor="cmb-init" dir="auto" className="block text-xs font-medium text-neutral-700">
                {t('manualInitLabel')}
              </label>
              <input
                id="cmb-init"
                type="number"
                dir="ltr"
                min={-20}
                max={99}
                value={manualInitInput}
                onChange={(e) => setManualInitInput(e.target.value)}
                placeholder={t('manualInitPlaceholder')}
                className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-sm text-neutral-900 tabular-nums focus:border-primary-500 focus:outline-none"
              />
            </div>

            {formError && (
              <p role="alert" dir="auto" className="text-xs font-medium text-rose-600 break-words">
                {formError}
              </p>
            )}

            <button type="submit" className="btn btn-primary w-full py-2.5 text-sm">
              {t('addButton')}
            </button>
          </form>

          {/* 内置示例遭遇 */}
          <div className="rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 space-y-2.5 min-w-0">
            <h3 dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('samplesHeading')}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleLoadSample('goblinAmbush')}
                className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
              >
                {t('sampleGoblin')}
              </button>
              <button
                type="button"
                onClick={() => handleLoadSample('cryptBoss')}
                className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
              >
                {t('sampleCrypt')}
              </button>
              <button
                type="button"
                onClick={() => handleLoadSample('dragonLair')}
                className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
              >
                {t('sampleDragon')}
              </button>
            </div>
          </div>

          {/* 本地保存预设与 JSON 导出导入 */}
          <div className="rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 space-y-3 min-w-0">
            <h3 dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('presetsHeading')}
            </h3>

            <div className="flex gap-1.5 min-w-0">
              <input
                type="text"
                dir="auto"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder={t('presetNamePlaceholder')}
                maxLength={60}
                className="flex-1 min-w-0 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-900 focus:border-primary-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSavePreset}
                disabled={encounter.combatants.length === 0}
                className="shrink-0 rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs font-medium text-primary-700 hover:bg-primary-100 disabled:opacity-50"
              >
                {t('savePresetButton')}
              </button>
            </div>

            {presets.length === 0 ? (
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('noPresetsHint')}
              </p>
            ) : (
              <ul className="space-y-1.5 max-h-40 overflow-y-auto min-w-0">
                {presets.map((preset) => (
                  <li
                    key={preset.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-neutral-100 bg-neutral-50 px-2.5 py-1.5 text-xs min-w-0"
                  >
                    <span dir="auto" className="font-medium text-neutral-800 truncate min-w-0">
                      {preset.name}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleLoadPreset(preset)}
                        className="rounded border border-neutral-200 bg-white px-2 py-0.5 text-xs font-medium text-primary-700 hover:bg-primary-50"
                      >
                        {t('loadPresetButton')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePreset(preset.id)}
                        aria-label={t('deletePresetAria', { name: preset.name })}
                        className="rounded border border-neutral-200 bg-white px-1.5 py-0.5 text-xs text-neutral-500 hover:border-rose-200 hover:text-rose-600"
                      >
                        ×
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap gap-1.5 pt-1 border-t border-neutral-100">
              <button
                type="button"
                onClick={handleExportJson}
                disabled={encounter.combatants.length === 0}
                className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
              >
                {t('exportJsonButton')}
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
              >
                {t('importJsonButton')}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={handleCopyOrder}
                disabled={encounter.combatants.length === 0}
                className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
              >
                {copied ? t('copiedLabel') : t('copyOrderButton')}
              </button>
              <button
                type="button"
                onClick={handleClearAll}
                disabled={encounter.combatants.length === 0}
                className="rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50"
              >
                {t('clearAllButton')}
              </button>
            </div>

            {statusNotice && (
              <p dir="auto" className="text-xs text-primary-700 font-medium break-words">
                {statusNotice}
              </p>
            )}
          </div>
        </div>

        {/* 右侧：实时先攻顺位与战斗控制台 */}
        <div className="w-full lg:w-3/5 min-w-0 space-y-4">
          {/* 顶部回合控制栏 */}
          <div
            aria-live="polite"
            className="rounded-xl border border-primary-200 bg-primary-50/60 p-3.5 sm:p-4 space-y-3 min-w-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span
                  dir="ltr"
                  className="inline-flex items-center rounded-full bg-primary-600 px-3 py-1 text-xs font-bold text-white tabular-nums"
                >
                  {t('roundBadge', { round: encounter.round })}
                </span>
                <span dir="auto" className="text-xs font-medium text-neutral-600">
                  {t('combatantCount', { count: encounter.combatants.length })}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEncounter((prev) => stepTurn(prev, -1))}
                  disabled={encounter.combatants.length === 0}
                  className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
                >
                  {t('prevTurnButton')}
                </button>
                <button
                  type="button"
                  onClick={() => setEncounter((prev) => stepTurn(prev, 1))}
                  disabled={encounter.combatants.length === 0}
                  className="btn btn-primary px-3.5 py-1.5 text-xs"
                >
                  {t('nextTurnButton')}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEncounter((prev) => ({
                      ...prev,
                      round: 1,
                      activeIndex: prev.combatants.length > 0 ? 0 : -1,
                    }))
                  }
                  disabled={encounter.combatants.length === 0}
                  className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50 disabled:opacity-50"
                >
                  {t('resetRoundButton')}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-baseline gap-2 border-t border-primary-200/70 pt-2.5 min-w-0">
              <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700 shrink-0">
                {t('activeTurnLabel')}:
              </span>
              {activeCombatant ? (
                <span dir="auto" className="text-sm sm:text-base font-bold text-neutral-900 break-words min-w-0">
                  {activeCombatant.name}
                </span>
              ) : (
                <span dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
                  {t('noActiveTurn')}
                </span>
              )}
            </div>
          </div>

          {/* 掷骰与排序工具条 */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-neutral-50/70 px-3 py-2.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleRoll('all')}
                disabled={encounter.combatants.length === 0}
                className="rounded-lg border border-primary-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-50 disabled:opacity-50"
              >
                {t('rollAllButton')}
              </button>
              <button
                type="button"
                onClick={() => handleRoll('monsters')}
                disabled={encounter.combatants.length === 0}
                className="rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50"
              >
                {t('rollMonstersButton')}
              </button>
              <button
                type="button"
                onClick={handleSort5e}
                disabled={encounter.combatants.length === 0}
                className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-50"
              >
                {t('sortButton')}
              </button>
            </div>

            <label className="inline-flex items-center gap-1.5 text-xs text-neutral-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={groupMonsters}
                onChange={(e) => setGroupMonsters(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span dir="auto">{t('groupMonstersToggle')}</span>
            </label>
          </div>

          {/* 先攻顺位列表 */}
          {encounter.combatants.length === 0 ? (
            <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/50 p-6 text-center space-y-1.5">
              <p dir="auto" className="text-sm font-semibold text-neutral-800">
                {t('emptyBoardTitle')}
              </p>
              <p dir="auto" className="text-xs text-neutral-500">
                {t('emptyBoardHint')}
              </p>
            </div>
          ) : (
            <ol className="space-y-2.5 min-w-0">
              {encounter.combatants.map((combatant, index) => {
                const isActive = index === encounter.activeIndex;
                const isDown = combatant.hp <= 0;
                const hpPct = Math.max(0, Math.min(100, Math.round((combatant.hp / combatant.maxHp) * 100)));
                const hpBarColor =
                  hpPct > 50 ? 'bg-emerald-500' : hpPct > 25 ? 'bg-amber-500' : 'bg-rose-500';
                const deltaVal = hpDeltas[combatant.id] ?? '5';
                const isCondOpen = openCondId === combatant.id;

                return (
                  <li
                    key={combatant.id}
                    className={`rounded-xl border p-3 transition-colors min-w-0 space-y-2.5 ${
                      isActive
                        ? 'border-primary-500 bg-primary-50/40 ring-1 ring-primary-200'
                        : isDown
                          ? 'border-neutral-200 bg-neutral-50/80 opacity-75'
                          : 'border-neutral-200 bg-white'
                    }`}
                  >
                    {/* 第一行：先攻值 + 姓名角色 + 顺位微调与删除 */}
                    <div className="flex flex-wrap items-start justify-between gap-2 min-w-0">
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        {/* 可编辑先攻框 */}
                        <div className="flex flex-col items-center shrink-0">
                          <label className="text-[10px] font-semibold uppercase text-neutral-500">
                            {t('initLabel')}
                          </label>
                          <input
                            type="number"
                            dir="ltr"
                            min={-20}
                            max={99}
                            value={combatant.initiative === null ? '' : combatant.initiative}
                            onChange={(e) => handleUpdateInitiative(combatant.id, e.target.value)}
                            aria-label={`${combatant.name} ${t('initLabel')}`}
                            className={`mt-0.5 w-12 rounded-lg border px-1 py-1 text-center text-sm font-bold tabular-nums focus:border-primary-500 focus:outline-none ${
                              isActive
                                ? 'border-primary-400 bg-white text-primary-700'
                                : 'border-neutral-300 bg-neutral-50 text-neutral-900'
                            }`}
                          />
                          <span dir="ltr" className="mt-0.5 text-[10px] text-neutral-500 tabular-nums">
                            {combatant.rollD20 !== null
                              ? t('initRollTooltip', {
                                  roll: combatant.rollD20,
                                  mod: formatSignedMod(combatant.dexMod),
                                })
                              : t('initManualTag')}
                          </span>
                        </div>

                        {/* 角色名与关键属性徽章 */}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                            <span
                              dir="auto"
                              className={`text-sm font-semibold break-words ${
                                isDown ? 'line-through text-neutral-500' : 'text-neutral-900'
                              }`}
                            >
                              {combatant.name}
                            </span>
                            {isActive && (
                              <span className="rounded-full bg-primary-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                                {t('activeBadge')}
                              </span>
                            )}
                            {isDown && (
                              <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                                {t('downedBadge')}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 text-xs">
                            <span
                              className={`rounded border px-1.5 py-0.5 text-[11px] font-medium ${ROLE_STYLES[combatant.role]}`}
                            >
                              {roleLabel(combatant.role)}
                            </span>
                            <span
                              dir="ltr"
                              className="rounded border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-[11px] font-medium text-neutral-700 tabular-nums"
                            >
                              {t('acShort')} {combatant.ac}
                            </span>
                            <span
                              dir="ltr"
                              className="rounded border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-[11px] font-medium text-neutral-700 tabular-nums"
                            >
                              {t('dexShort')} {formatSignedMod(combatant.dexMod)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* 顺位微调与删除按钮 */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEncounter((prev) => moveCombatantInState(prev, index, -1))}
                          disabled={index === 0}
                          aria-label={t('moveUpAria', { name: combatant.name })}
                          className="rounded border border-neutral-200 bg-white px-1.5 py-1 text-xs text-neutral-600 hover:bg-neutral-50 disabled:opacity-35"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => setEncounter((prev) => moveCombatantInState(prev, index, 1))}
                          disabled={index === encounter.combatants.length - 1}
                          aria-label={t('moveDownAria', { name: combatant.name })}
                          className="rounded border border-neutral-200 bg-white px-1.5 py-1 text-xs text-neutral-600 hover:bg-neutral-50 disabled:opacity-35"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveCombatant(combatant.id)}
                          aria-label={t('removeAria', { name: combatant.name })}
                          className="rounded border border-neutral-200 bg-white px-1.5 py-1 text-xs text-neutral-500 hover:border-rose-200 hover:text-rose-600"
                        >
                          ×
                        </button>
                      </div>
                    </div>

                    {/* 第二行：HP 进度条与快速加减血 */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-neutral-100 pt-2 min-w-0">
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span dir="auto" className="font-medium text-neutral-600">
                            {t('hpShort')}
                          </span>
                          <span dir="ltr" className="font-bold text-neutral-900 tabular-nums">
                            {combatant.hp} / {combatant.maxHp}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200">
                          <div
                            className={`h-full transition-all ${hpBarColor}`}
                            style={{ width: `${hpPct}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleAdjustHp(combatant.id, -1, 1)}
                          className="rounded border border-neutral-200 bg-neutral-50 px-1.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 tabular-nums"
                          dir="ltr"
                        >
                          -1
                        </button>
                        <input
                          type="number"
                          dir="ltr"
                          min={1}
                          max={999}
                          value={deltaVal}
                          onChange={(e) =>
                            setHpDeltas((prev) => ({ ...prev, [combatant.id]: e.target.value }))
                          }
                          aria-label={t('hpAmountAria', { name: combatant.name })}
                          className="w-12 rounded border border-neutral-300 bg-white px-1.5 py-1 text-center text-xs tabular-nums focus:border-primary-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleAdjustHp(combatant.id, -1)}
                          className="rounded border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          {t('damageButton')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustHp(combatant.id, 1)}
                          className="rounded border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          {t('healButton')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustHp(combatant.id, 1, 1)}
                          className="rounded border border-neutral-200 bg-neutral-50 px-1.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 tabular-nums"
                          dir="ltr"
                        >
                          +1
                        </button>
                      </div>
                    </div>

                    {/* 第三行：状态标签栏 */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => setOpenCondId(isCondOpen ? null : combatant.id)}
                        className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100"
                      >
                        {t('conditionsToggle')} {isCondOpen ? '▴' : '▾'}
                      </button>

                      {combatant.conditions.map((cond) => (
                        <button
                          key={cond}
                          type="button"
                          onClick={() => handleToggleCondition(combatant.id, cond)}
                          className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 hover:bg-amber-100"
                        >
                          <span dir="auto">{t(CONDITION_TRANSLATION_KEY[cond])}</span>
                          <span aria-hidden="true">×</span>
                        </button>
                      ))}
                    </div>

                    {isCondOpen && (
                      <div className="flex flex-wrap gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 p-2">
                        {ALL_CONDITIONS.map((cond) => {
                          const active = combatant.conditions.includes(cond);
                          return (
                            <button
                              key={cond}
                              type="button"
                              onClick={() => handleToggleCondition(combatant.id, cond)}
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                                active
                                  ? 'border-amber-500 bg-amber-500 text-white'
                                  : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                              }`}
                            >
                              {t(CONDITION_TRANSLATION_KEY[cond])}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
