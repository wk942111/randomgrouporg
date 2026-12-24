import { randomInt } from '@/utils/random';

export type CardRarity = 'legendary' | 'epic' | 'rare' | 'common';

export type CardGlyph =
  | 'crown'
  | 'flame'
  | 'star'
  | 'bolt'
  | 'crystal'
  | 'moon'
  | 'shield'
  | 'sword'
  | 'flask'
  | 'leaf'
  | 'helm'
  | 'feather';

export type PresetId = 'standard' | 'bernoulli' | 'generous';

export interface FantasyCard {
  id:
    | 'starforgedDragon'
    | 'dawnlightPhoenix'
    | 'chronicleSovereign'
    | 'stormweaverKnight'
    | 'frostspireMage'
    | 'shadowveilRanger'
    | 'emeraldGuardian'
    | 'sunbladePaladin'
    | 'cinderAlchemist'
    | 'oakwoodScout'
    | 'stonewallSquire'
    | 'brookstoneHerbalist';
  code: string;
  rarity: CardRarity;
  glyph: CardGlyph;
  power: number;
}

export interface PackRates {
  legendary: number;
  epic: number;
  rare: number;
  common: number;
}

export interface PackSimulatorConfig {
  rates: PackRates;
  tenPullGuarantee: boolean;
  hardPityEnabled: boolean;
  hardPityLimit: number;
  softPityEnabled: boolean;
  softPityStart: number;
  softPityStep: number;
}

export interface PityState {
  legendaryPity: number;
  epicPity: number;
  totalPulls: number;
}

export interface PullRecord {
  pullNumber: number;
  card: FantasyCard;
  pityAtPull: number;
  wasSoftPity: boolean;
  wasHardPity: boolean;
  wasTenPullGuarantee: boolean;
  isNewDiscovery: boolean;
}

export interface NextPullOdds {
  legendary: number;
  epic: number;
  rare: number;
  common: number;
  isHardPityNext: boolean;
  isSoftPityNext: boolean;
  isTenPullGuaranteeNext: boolean;
}

export interface LegendaryDistribution {
  expectedPulls: number;
  effectiveRate: number;
  standardDeviation: number;
  worstCaseBound: number | null;
  quantile99: number;
}

export interface RarityRowAnalytics {
  rarity: CardRarity;
  baseRate: number;
  effectiveRate: number;
  observedCount: number;
  observedRate: number;
  expectedCount: number;
  ciLow: number;
  ciHigh: number;
  withinCi: boolean;
}

export interface SessionAnalytics {
  legendaryDist: LegendaryDistribution;
  rows: RarityRowAnalytics[];
  observedAvgPullsPerLegendary: number | null;
  totalPulls: number;
}

export interface PityCurvePoint {
  pull: number;
  rate: number;
}

export const RARITY_ORDER: readonly CardRarity[] = ['legendary', 'epic', 'rare', 'common'] as const;

export const FANTASY_CARDS: readonly FantasyCard[] = [
  { id: 'starforgedDragon', code: 'L-01', rarity: 'legendary', glyph: 'crown', power: 980 },
  { id: 'dawnlightPhoenix', code: 'L-02', rarity: 'legendary', glyph: 'flame', power: 960 },
  { id: 'chronicleSovereign', code: 'L-03', rarity: 'legendary', glyph: 'star', power: 950 },
  { id: 'stormweaverKnight', code: 'E-01', rarity: 'epic', glyph: 'bolt', power: 780 },
  { id: 'frostspireMage', code: 'E-02', rarity: 'epic', glyph: 'crystal', power: 760 },
  { id: 'shadowveilRanger', code: 'E-03', rarity: 'epic', glyph: 'moon', power: 740 },
  { id: 'emeraldGuardian', code: 'R-01', rarity: 'rare', glyph: 'shield', power: 540 },
  { id: 'sunbladePaladin', code: 'R-02', rarity: 'rare', glyph: 'sword', power: 520 },
  { id: 'cinderAlchemist', code: 'R-03', rarity: 'rare', glyph: 'flask', power: 500 },
  { id: 'oakwoodScout', code: 'C-01', rarity: 'common', glyph: 'leaf', power: 320 },
  { id: 'stonewallSquire', code: 'C-02', rarity: 'common', glyph: 'helm', power: 300 },
  { id: 'brookstoneHerbalist', code: 'C-03', rarity: 'common', glyph: 'feather', power: 280 },
] as const;

const CARDS_BY_RARITY: Record<CardRarity, readonly FantasyCard[]> = {
  legendary: FANTASY_CARDS.filter((c) => c.rarity === 'legendary'),
  epic: FANTASY_CARDS.filter((c) => c.rarity === 'epic'),
  rare: FANTASY_CARDS.filter((c) => c.rarity === 'rare'),
  common: FANTASY_CARDS.filter((c) => c.rarity === 'common'),
};

export const PACK_PRESETS: Record<PresetId, PackSimulatorConfig> = {
  standard: {
    rates: { legendary: 1.0, epic: 5.0, rare: 14.0, common: 80.0 },
    tenPullGuarantee: true,
    hardPityEnabled: true,
    hardPityLimit: 80,
    softPityEnabled: true,
    softPityStart: 65,
    softPityStep: 6.0,
  },
  bernoulli: {
    rates: { legendary: 1.0, epic: 5.0, rare: 14.0, common: 80.0 },
    tenPullGuarantee: false,
    hardPityEnabled: false,
    hardPityLimit: 80,
    softPityEnabled: false,
    softPityStart: 65,
    softPityStep: 6.0,
  },
  generous: {
    rates: { legendary: 3.0, epic: 10.0, rare: 22.0, common: 65.0 },
    tenPullGuarantee: true,
    hardPityEnabled: true,
    hardPityLimit: 50,
    softPityEnabled: true,
    softPityStart: 36,
    softPityStep: 6.0,
  },
};

export const DEFAULT_PACK_CONFIG: PackSimulatorConfig = PACK_PRESETS.standard;

const POW2_21 = 0x200000;
const POW2_32 = 0x100000000;
const POW2_53 = 0x20000000000000;
const Z_95 = 1.959963984540054;

/** 使用安全随机源构造 53-bit [0, 1) 均匀随机浮点值 */
export function randomUnitFloat53(): number {
  const high = randomInt(POW2_21);
  const low = randomInt(POW2_32);
  return (high * POW2_32 + low) / POW2_53;
}

/** 归一化掉率，确保四档之和精确为 100% 且均为非负数 */
export function normalizeRates(rates: PackRates): PackRates {
  const leg = Math.max(0, Math.min(100, Number.isFinite(rates.legendary) ? rates.legendary : 0));
  const epic = Math.max(0, Math.min(100 - leg, Number.isFinite(rates.epic) ? rates.epic : 0));
  const rare = Math.max(0, Math.min(100 - leg - epic, Number.isFinite(rates.rare) ? rates.rare : 0));
  const common = Math.max(0, Number((100 - leg - epic - rare).toFixed(4)));
  return {
    legendary: Number(leg.toFixed(4)),
    epic: Number(epic.toFixed(4)),
    rare: Number(rare.toFixed(4)),
    common,
  };
}

/** 计算在当前保底状态下第 k 抽（k >= 1）的传说单抽概率（小数 [0, 1]） */
export function getLegendaryProbabilityAtPull(config: PackSimulatorConfig, pullIndex: number): number {
  const baseL = Math.max(0, Math.min(1, config.rates.legendary / 100));
  if (config.hardPityEnabled && pullIndex >= config.hardPityLimit) {
    return 1;
  }
  if (config.softPityEnabled && pullIndex >= config.softPityStart) {
    const steps = pullIndex - config.softPityStart + 1;
    const stepProb = Math.max(0, config.softPityStep / 100);
    return Math.min(1, baseL + steps * stepProb);
  }
  return baseL;
}

/** 计算下一抽各稀有度的精确概率分布（小数 [0, 1]） */
export function getCurrentPullOdds(config: PackSimulatorConfig, state: PityState): NextPullOdds {
  const nextLegPull = state.legendaryPity + 1;
  const nextEpicPull = state.epicPity + 1;

  const pL = getLegendaryProbabilityAtPull(config, nextLegPull);
  const isHardPityNext = config.hardPityEnabled && nextLegPull >= config.hardPityLimit;
  const isSoftPityNext =
    !isHardPityNext && config.softPityEnabled && nextLegPull >= config.softPityStart && pL > config.rates.legendary / 100;
  const isTenPullGuaranteeNext = config.tenPullGuarantee && nextEpicPull >= 10 && pL < 1;

  const remaining = Math.max(0, 1 - pL);
  if (remaining <= 0) {
    return {
      legendary: 1,
      epic: 0,
      rare: 0,
      common: 0,
      isHardPityNext,
      isSoftPityNext,
      isTenPullGuaranteeNext: false,
    };
  }

  if (isTenPullGuaranteeNext) {
    return {
      legendary: pL,
      epic: remaining,
      rare: 0,
      common: 0,
      isHardPityNext,
      isSoftPityNext,
      isTenPullGuaranteeNext: true,
    };
  }

  const baseNonLeg = config.rates.epic + config.rates.rare + config.rates.common;
  if (baseNonLeg <= 0) {
    return {
      legendary: 1,
      epic: 0,
      rare: 0,
      common: 0,
      isHardPityNext,
      isSoftPityNext,
      isTenPullGuaranteeNext: false,
    };
  }

  const pE = remaining * (config.rates.epic / baseNonLeg);
  const pR = remaining * (config.rates.rare / baseNonLeg);
  const pC = Math.max(0, 1 - pL - pE - pR);

  return {
    legendary: pL,
    epic: pE,
    rare: pR,
    common: pC,
    isHardPityNext,
    isSoftPityNext,
    isTenPullGuaranteeNext: false,
  };
}

/** 执行 N 次开包模拟（离散累积概率反演 + 保底状态机追踪） */
export function simulatePulls(
  config: PackSimulatorConfig,
  initialState: PityState,
  existingCollection: Readonly<Record<string, number>>,
  count: number
): {
  records: PullRecord[];
  nextState: PityState;
  nextCollection: Record<string, number>;
} {
  const safeCount = Math.max(1, Math.min(100, Math.floor(count)));
  const state: PityState = { ...initialState };
  const collection: Record<string, number> = { ...existingCollection };
  const records: PullRecord[] = [];

  for (let i = 0; i < safeCount; i++) {
    const odds = getCurrentPullOdds(config, state);
    const u = randomUnitFloat53();

    let rarity: CardRarity;
    if (u < odds.legendary) {
      rarity = 'legendary';
    } else if (u < odds.legendary + odds.epic) {
      rarity = 'epic';
    } else if (u < odds.legendary + odds.epic + odds.rare) {
      rarity = 'rare';
    } else {
      rarity = 'common';
    }

    const pool = CARDS_BY_RARITY[rarity];
    const card = pool[randomInt(pool.length)];
    const pityAtPull = state.legendaryPity + 1;

    state.totalPulls += 1;
    if (rarity === 'legendary') {
      state.legendaryPity = 0;
      state.epicPity = 0;
    } else if (rarity === 'epic') {
      state.legendaryPity += 1;
      state.epicPity = 0;
    } else {
      state.legendaryPity += 1;
      state.epicPity += 1;
    }

    const prevOwned = collection[card.id] ?? 0;
    collection[card.id] = prevOwned + 1;

    records.push({
      pullNumber: state.totalPulls,
      card,
      pityAtPull,
      wasSoftPity: rarity === 'legendary' && odds.isSoftPityNext,
      wasHardPity: rarity === 'legendary' && odds.isHardPityNext,
      wasTenPullGuarantee: rarity === 'epic' && odds.isTenPullGuaranteeNext,
      isNewDiscovery: prevOwned === 0,
    });
  }

  return { records, nextState: state, nextCollection: collection };
}

/** 精确计算传说出货的理论几何/马尔可夫分布期望、方差、等效概率与 99% 分位 */
export function computeLegendaryDistribution(config: PackSimulatorConfig): LegendaryDistribution {
  const p0 = Math.max(0, Math.min(1, config.rates.legendary / 100));

  if (!config.hardPityEnabled && !config.softPityEnabled) {
    if (p0 <= 0) {
      return {
        expectedPulls: Infinity,
        effectiveRate: 0,
        standardDeviation: Infinity,
        worstCaseBound: null,
        quantile99: Infinity,
      };
    }
    if (p0 >= 1) {
      return {
        expectedPulls: 1,
        effectiveRate: 1,
        standardDeviation: 0,
        worstCaseBound: 1,
        quantile99: 1,
      };
    }
    const expectedPulls = 1 / p0;
    const variance = (1 - p0) / (p0 * p0);
    const quantile99 = Math.ceil(Math.log(0.01) / Math.log(1 - p0));
    return {
      expectedPulls,
      effectiveRate: p0,
      standardDeviation: Math.sqrt(variance),
      worstCaseBound: null,
      quantile99,
    };
  }

  let survival = 1;
  let mean = 0;
  let secondMoment = 0;
  let quantile99 = 0;
  let k = 0;
  let worstCaseBound: number | null = null;
  const maxIter = 20000;

  while (survival > 1e-12 && k < maxIter) {
    k += 1;
    const pk = getLegendaryProbabilityAtPull(config, k);
    const pmf = survival * pk;
    mean += k * pmf;
    secondMoment += k * k * pmf;
    survival *= 1 - pk;
    if (quantile99 === 0 && 1 - survival >= 0.99) {
      quantile99 = k;
    }
    if (pk >= 1) {
      worstCaseBound = k;
      break;
    }
  }

  if (quantile99 === 0) {
    quantile99 = k;
  }
  const variance = Math.max(0, secondMoment - mean * mean);
  return {
    expectedPulls: mean > 0 ? mean : Infinity,
    effectiveRate: mean > 0 ? 1 / mean : 0,
    standardDeviation: Math.sqrt(variance),
    worstCaseBound,
    quantile99,
  };
}

/** Wilson Score 95% 置信区间（小样本与 0 命中均稳健落在 [0, 1] 内） */
export function wilsonInterval95(hits: number, total: number): [number, number] {
  if (total <= 0) return [0, 0];
  const pHat = hits / total;
  const z2 = Z_95 * Z_95;
  const denom = 1 + z2 / total;
  const center = (pHat + z2 / (2 * total)) / denom;
  const margin = (Z_95 * Math.sqrt((pHat * (1 - pHat)) / total + z2 / (4 * total * total))) / denom;
  return [Math.max(0, center - margin), Math.min(1, center + margin)];
}

/** 计算当前会话四档稀有度的理论等效出货率、期望次数与实测 95% 置信区间对比 */
export function computeSessionAnalytics(
  config: PackSimulatorConfig,
  counts: Readonly<Record<CardRarity, number>>,
  totalPulls: number
): SessionAnalytics {
  const legendaryDist = computeLegendaryDistribution(config);
  const pLegEff = legendaryDist.effectiveRate;

  const baseNonLeg = config.rates.epic + config.rates.rare + config.rates.common;
  const baseEpicShare = baseNonLeg > 0 ? config.rates.epic / baseNonLeg : 0;
  const baseRareShare = baseNonLeg > 0 ? config.rates.rare / baseNonLeg : 0;
  const baseCommonShare = baseNonLeg > 0 ? config.rates.common / baseNonLeg : 0;

  let pEpicEff = (1 - pLegEff) * baseEpicShare;
  let pRareEff = (1 - pLegEff) * baseRareShare;
  let pCommonEff = (1 - pLegEff) * baseCommonShare;

  if (config.tenPullGuarantee && pLegEff < 1) {
    const qBase = Math.min(1, pLegEff + pEpicEff);
    if (qBase > 0 && qBase < 1) {
      const expectedTenCycle = (1 - Math.pow(1 - qBase, 10)) / qBase;
      const pEpicPlusEff = 1 / expectedTenCycle;
      pEpicEff = Math.max(pEpicEff, Math.min(1 - pLegEff, pEpicPlusEff - pLegEff));
    } else if (qBase === 0) {
      pEpicEff = 0.1;
    }
    const remAfterEpic = Math.max(0, 1 - pLegEff - pEpicEff);
    const baseLow = config.rates.rare + config.rates.common;
    if (baseLow > 0) {
      pRareEff = remAfterEpic * (config.rates.rare / baseLow);
      pCommonEff = Math.max(0, remAfterEpic - pRareEff);
    } else {
      pRareEff = 0;
      pCommonEff = 0;
    }
  }

  const effectiveByRarity: Record<CardRarity, number> = {
    legendary: pLegEff,
    epic: pEpicEff,
    rare: pRareEff,
    common: pCommonEff,
  };

  const rows: RarityRowAnalytics[] = RARITY_ORDER.map((rarity) => {
    const observedCount = counts[rarity] ?? 0;
    const observedRate = totalPulls > 0 ? observedCount / totalPulls : 0;
    const effectiveRate = effectiveByRarity[rarity];
    const [ciLow, ciHigh] = wilsonInterval95(observedCount, totalPulls);
    const withinCi = totalPulls > 0 ? effectiveRate >= ciLow && effectiveRate <= ciHigh : true;

    return {
      rarity,
      baseRate: config.rates[rarity] / 100,
      effectiveRate,
      observedCount,
      observedRate,
      expectedCount: totalPulls * effectiveRate,
      ciLow,
      ciHigh,
      withinCi,
    };
  });

  const legHits = counts.legendary ?? 0;
  const observedAvgPullsPerLegendary = legHits > 0 ? totalPulls / legHits : null;

  return {
    legendaryDist,
    rows,
    observedAvgPullsPerLegendary,
    totalPulls,
  };
}

/** 生成软/硬保底单抽概率曲线坐标点，用于轻量 SVG 曲线预览 */
export function buildPityCurvePoints(config: PackSimulatorConfig): PityCurvePoint[] {
  const maxPull = config.hardPityEnabled
    ? Math.max(10, Math.min(200, config.hardPityLimit))
    : config.softPityEnabled
      ? Math.max(40, Math.min(200, config.softPityStart + 30))
      : 80;

  const points: PityCurvePoint[] = [];
  for (let pull = 1; pull <= maxPull; pull++) {
    points.push({
      pull,
      rate: getLegendaryProbabilityAtPull(config, pull),
    });
  }
  return points;
}
