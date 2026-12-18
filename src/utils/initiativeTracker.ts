import { randomInt } from '@/utils/random';

export type CombatantRole = 'pc' | 'ally' | 'monster';

export type ConditionKey =
  | 'concentrating'
  | 'prone'
  | 'poisoned'
  | 'stunned'
  | 'restrained'
  | 'invisible'
  | 'frightened'
  | 'unconscious';

export const ALL_CONDITIONS: readonly ConditionKey[] = [
  'concentrating',
  'prone',
  'poisoned',
  'stunned',
  'restrained',
  'invisible',
  'frightened',
  'unconscious',
] as const;

export interface Combatant {
  id: string;
  name: string;
  role: CombatantRole;
  dexMod: number;
  initiative: number | null;
  rollD20: number | null;
  tiebreaker: number;
  hp: number;
  maxHp: number;
  ac: number;
  conditions: ConditionKey[];
}

export interface EncounterState {
  version: 1;
  name: string;
  round: number;
  activeIndex: number;
  combatants: Combatant[];
}

export interface SavedEncounterPreset {
  id: string;
  name: string;
  savedAt: string;
  state: EncounterState;
}

export type SampleEncounterKey = 'goblinAmbush' | 'cryptBoss' | 'dragonLair';

const VALID_ROLES = new Set<CombatantRole>(['pc', 'ally', 'monster']);
const VALID_CONDITIONS = new Set<ConditionKey>(ALL_CONDITIONS);

/** 使用 CSPRNG 生成唯一 ID */
export function createUid(prefix = 'cmb'): string {
  const partA = randomInt(0x1000000).toString(36);
  const partB = randomInt(0x1000000).toString(36);
  return `${prefix}_${Date.now().toString(36)}_${partA}${partB}`;
}

/** 使用无偏 Web Crypto 拒绝采样投掷 1d20（1..20） */
export function rollD20(): number {
  return randomInt(20) + 1;
}

/** 二次安全随机检定，用于 5e 同先攻且同敏捷修正时的公平裁决 */
export function rollTiebreaker(): number {
  return randomInt(1_000_000);
}

export function clampInt(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.trunc(value)));
}

export function formatSignedMod(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

/** 提取怪物编组的基础名称（去掉末尾 #数字 后缀） */
export function extractBaseName(name: string): string {
  return name.replace(/\s+#\d+$/, '').trim();
}

export interface AddCombatantBatchInput {
  name: string;
  role: CombatantRole;
  count: number;
  dexMod: number;
  maxHp: number;
  ac: number;
  manualInitiative: number | null;
  existingNames: readonly string[];
}

/** 批量创建 1–20 名战斗者；count > 1 或已有同名编号时自动追加 #1/#2 编号 */
export function createCombatantsBatch(input: AddCombatantBatchInput): Combatant[] {
  const baseName = input.name.trim();
  if (!baseName) return [];

  const count = clampInt(input.count, 1, 20, 1);
  const dexMod = clampInt(input.dexMod, -10, 20, 0);
  const maxHp = clampInt(input.maxHp, 1, 9999, 10);
  const ac = clampInt(input.ac, 1, 40, 12);
  const manualInit =
    input.manualInitiative !== null && Number.isFinite(input.manualInitiative)
      ? clampInt(input.manualInitiative, -20, 99, 10)
      : null;

  let highestNumber = 0;
  const escaped = baseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const suffixPattern = new RegExp(`^${escaped}\\s+#(\\d+)$`, 'i');
  let exactExists = false;

  for (const existing of input.existingNames) {
    const trimmed = existing.trim();
    if (trimmed.toLowerCase() === baseName.toLowerCase()) {
      exactExists = true;
    }
    const match = suffixPattern.exec(trimmed);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (parsed > highestNumber) highestNumber = parsed;
    }
  }

  const shouldNumber = count > 1 || highestNumber > 0 || exactExists;
  const startNumber = highestNumber > 0 ? highestNumber + 1 : exactExists ? 2 : 1;

  const created: Combatant[] = [];
  for (let i = 0; i < count; i++) {
    const displayName = shouldNumber ? `${baseName} #${startNumber + i}` : baseName;
    created.push({
      id: createUid('cmb'),
      name: displayName,
      role: input.role,
      dexMod,
      initiative: manualInit,
      rollD20: null,
      tiebreaker: rollTiebreaker(),
      hp: maxHp,
      maxHp,
      ac,
      conditions: [],
    });
  }
  return created;
}

/**
 * 5e 战斗规则先攻排序：
 * 1. 已录入/已掷骰者优先于未投掷者
 * 2. 先攻总值高者优先
 * 3. 敏捷调整值（DEX Mod）高者优先
 * 4. 二次 CSPRNG 加密随机检定值高者优先
 */
export function sortCombatantsBy5e(combatants: readonly Combatant[]): Combatant[] {
  return [...combatants].sort((a, b) => {
    if (a.initiative === null && b.initiative === null) {
      if (b.dexMod !== a.dexMod) return b.dexMod - a.dexMod;
      return b.tiebreaker - a.tiebreaker;
    }
    if (a.initiative === null) return 1;
    if (b.initiative === null) return -1;
    if (b.initiative !== a.initiative) return b.initiative - a.initiative;
    if (b.dexMod !== a.dexMod) return b.dexMod - a.dexMod;
    return b.tiebreaker - a.tiebreaker;
  });
}

/** 为全员或仅怪物组投掷 1d20 + DEX Mod 并按 5e 规则排序 */
export function rollInitiativeFor(
  combatants: readonly Combatant[],
  scope: 'all' | 'monsters',
  groupIdenticalMonsters: boolean
): Combatant[] {
  const groupRolls = new Map<string, { d20: number; tiebreaker: number }>();

  const updated = combatants.map((item) => {
    const shouldRoll = scope === 'all' || item.role === 'monster';
    if (!shouldRoll) return item;

    if (groupIdenticalMonsters && item.role === 'monster') {
      const groupKey = `${extractBaseName(item.name).toLowerCase()}::${item.dexMod}`;
      let shared = groupRolls.get(groupKey);
      if (!shared) {
        shared = { d20: rollD20(), tiebreaker: rollTiebreaker() };
        groupRolls.set(groupKey, shared);
      }
      return {
        ...item,
        rollD20: shared.d20,
        initiative: shared.d20 + item.dexMod,
        tiebreaker: shared.tiebreaker,
      };
    }

    const d20 = rollD20();
    return {
      ...item,
      rollD20: d20,
      initiative: d20 + item.dexMod,
      tiebreaker: rollTiebreaker(),
    };
  });

  return sortCombatantsBy5e(updated);
}

/** 血量加减（负值为伤害，正值为治疗），严格限制在 [0, maxHp] */
export function applyHpDelta(combatant: Combatant, delta: number): Combatant {
  if (!Number.isFinite(delta) || delta === 0) return combatant;
  const nextHp = clampInt(combatant.hp + Math.trunc(delta), 0, combatant.maxHp, combatant.hp);
  return { ...combatant, hp: nextHp };
}

/** 切换下一回合 / 上一回合，并在循环首尾时自动增减 Round */
export function stepTurn(state: EncounterState, direction: 1 | -1): EncounterState {
  const total = state.combatants.length;
  if (total === 0) {
    return { ...state, round: 1, activeIndex: -1 };
  }

  if (state.activeIndex < 0 || state.activeIndex >= total) {
    return {
      ...state,
      round: Math.max(1, state.round),
      activeIndex: direction === 1 ? 0 : total - 1,
    };
  }

  if (direction === 1) {
    const nextIndex = state.activeIndex + 1;
    if (nextIndex >= total) {
      return { ...state, round: state.round + 1, activeIndex: 0 };
    }
    return { ...state, activeIndex: nextIndex };
  }

  const prevIndex = state.activeIndex - 1;
  if (prevIndex < 0) {
    return {
      ...state,
      round: Math.max(1, state.round - 1),
      activeIndex: total - 1,
    };
  }
  return { ...state, activeIndex: prevIndex };
}

/** 上下微调先攻顺位（用于 5e 延迟 / 准备动作），保持高亮跟随原角色 */
export function moveCombatantInState(
  state: EncounterState,
  index: number,
  direction: -1 | 1
): EncounterState {
  const targetIndex = index + direction;
  if (index < 0 || targetIndex < 0 || index >= state.combatants.length || targetIndex >= state.combatants.length) {
    return state;
  }

  const activeId = state.activeIndex >= 0 ? state.combatants[state.activeIndex]?.id ?? null : null;
  const nextList = [...state.combatants];
  [nextList[index], nextList[targetIndex]] = [nextList[targetIndex], nextList[index]];
  const nextActiveIndex = activeId ? nextList.findIndex((c) => c.id === activeId) : state.activeIndex;

  return {
    ...state,
    combatants: nextList,
    activeIndex: nextActiveIndex,
  };
}

export function exportEncounterJson(state: EncounterState): string {
  return JSON.stringify(state, null, 2);
}

/** 校验并还原导入的 JSON 遭遇快照，防止异常字段导致崩溃 */
export function parseEncounterJson(raw: string): EncounterState | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const record = parsed as Record<string, unknown>;
    if (!Array.isArray(record.combatants)) return null;

    const combatants: Combatant[] = [];
    for (const entry of record.combatants) {
      if (!entry || typeof entry !== 'object') continue;
      const item = entry as Record<string, unknown>;
      const name = typeof item.name === 'string' ? item.name.trim().slice(0, 80) : '';
      if (!name) continue;

      const role: CombatantRole =
        typeof item.role === 'string' && VALID_ROLES.has(item.role as CombatantRole)
          ? (item.role as CombatantRole)
          : 'monster';

      const maxHp = clampInt(Number(item.maxHp), 1, 9999, 10);
      const hp = clampInt(Number(item.hp), 0, maxHp, maxHp);
      const ac = clampInt(Number(item.ac), 1, 40, 12);
      const dexMod = clampInt(Number(item.dexMod), -10, 20, 0);
      const initiative =
        item.initiative === null || item.initiative === undefined || item.initiative === ''
          ? null
          : clampInt(Number(item.initiative), -20, 99, 10);
      const rollD20Value =
        item.rollD20 === null || item.rollD20 === undefined
          ? null
          : clampInt(Number(item.rollD20), 1, 20, 10);
      const tiebreaker =
        typeof item.tiebreaker === 'number' && Number.isFinite(item.tiebreaker)
          ? clampInt(item.tiebreaker, 0, 999_999, rollTiebreaker())
          : rollTiebreaker();

      const conditions: ConditionKey[] = Array.isArray(item.conditions)
        ? Array.from(
            new Set(
              item.conditions.filter(
                (cond): cond is ConditionKey =>
                  typeof cond === 'string' && VALID_CONDITIONS.has(cond as ConditionKey)
              )
            )
          )
        : [];

      combatants.push({
        id: typeof item.id === 'string' && item.id.trim() ? item.id.slice(0, 64) : createUid('cmb'),
        name,
        role,
        dexMod,
        initiative,
        rollD20: rollD20Value,
        tiebreaker,
        hp,
        maxHp,
        ac,
        conditions,
      });
    }

    const round = clampInt(Number(record.round), 1, 999, 1);
    const rawActive = clampInt(Number(record.activeIndex), -1, combatants.length - 1, combatants.length > 0 ? 0 : -1);

    return {
      version: 1,
      name: typeof record.name === 'string' ? record.name.trim().slice(0, 80) : '',
      round,
      activeIndex: combatants.length === 0 ? -1 : rawActive,
      combatants,
    };
  } catch {
    return null;
  }
}

interface SampleUnitSpec {
  name: string;
  role: CombatantRole;
  dexMod: number;
  maxHp: number;
  ac: number;
  count?: number;
}

const SAMPLE_UNITS: Record<SampleEncounterKey, readonly SampleUnitSpec[]> = {
  goblinAmbush: [
    { name: 'Lyra (Rogue)', role: 'pc', dexMod: 4, maxHp: 24, ac: 15 },
    { name: 'Bram (Fighter)', role: 'pc', dexMod: 1, maxHp: 32, ac: 18 },
    { name: 'Sera (Cleric)', role: 'pc', dexMod: 0, maxHp: 27, ac: 16 },
    { name: 'Caravan Scout', role: 'ally', dexMod: 2, maxHp: 16, ac: 13 },
    { name: 'Goblin Archer', role: 'monster', dexMod: 2, maxHp: 7, ac: 15, count: 3 },
    { name: 'Bugbear Chief', role: 'monster', dexMod: 2, maxHp: 27, ac: 16 },
  ],
  cryptBoss: [
    { name: 'Kael (Paladin)', role: 'pc', dexMod: 0, maxHp: 44, ac: 19 },
    { name: 'Vex (Wizard)', role: 'pc', dexMod: 3, maxHp: 28, ac: 13 },
    { name: 'Talia (Ranger)', role: 'pc', dexMod: 4, maxHp: 38, ac: 16 },
    { name: 'Crypt Necromancer', role: 'monster', dexMod: 2, maxHp: 66, ac: 14 },
    { name: 'Skeleton Guard', role: 'monster', dexMod: 2, maxHp: 13, ac: 13, count: 4 },
  ],
  dragonLair: [
    { name: 'Dorian (Barbarian)', role: 'pc', dexMod: 2, maxHp: 85, ac: 16 },
    { name: 'Nyx (Sorcerer)', role: 'pc', dexMod: 3, maxHp: 52, ac: 14 },
    { name: 'Rowan (Druid)', role: 'pc', dexMod: 2, maxHp: 64, ac: 15 },
    { name: 'Silver Knight', role: 'ally', dexMod: 1, maxHp: 58, ac: 18 },
    { name: 'Young Red Dragon', role: 'monster', dexMod: 0, maxHp: 178, ac: 18 },
    { name: 'Kobold Skirmisher', role: 'monster', dexMod: 2, maxHp: 9, ac: 12, count: 3 },
  ],
};

/** 构造内置一键示例遭遇并立刻完成 1d20 + DEX 投掷与 5e 排序 */
export function buildSampleEncounter(key: SampleEncounterKey, encounterName: string): EncounterState {
  const list: Combatant[] = [];
  for (const unit of SAMPLE_UNITS[key]) {
    const batch = createCombatantsBatch({
      name: unit.name,
      role: unit.role,
      count: unit.count ?? 1,
      dexMod: unit.dexMod,
      maxHp: unit.maxHp,
      ac: unit.ac,
      manualInitiative: null,
      existingNames: list.map((c) => c.name),
    });
    list.push(...batch);
  }
  const rolled = rollInitiativeFor(list, 'all', false);
  return {
    version: 1,
    name: encounterName,
    round: 1,
    activeIndex: rolled.length > 0 ? 0 : -1,
    combatants: rolled,
  };
}
