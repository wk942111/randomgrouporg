import { randomInt, shuffle } from '@/utils/random';

export type SemanticDomain = 'everyday' | 'abstract' | 'nature' | 'action' | 'workplace';
export type AssociationMode = 'single' | 'bisociation' | 'rapidChain';

export interface TriggerWord {
  word: string;
  domain: SemanticDomain;
}

export interface AssociationPrompt {
  mode: AssociationMode;
  triggers: TriggerWord[];
}

export interface AssociationNode {
  id: string;
  text: string;
  speaker?: 'A' | 'B';
  parentId: string | null;
}

export const SEMANTIC_DOMAINS: readonly SemanticDomain[] = [
  'everyday',
  'abstract',
  'nature',
  'action',
  'workplace',
];

/**
 * 5 大语义域分层词库（每域 50 词，共 250 个互不重复的高激发度触发词）
 */
export const WORD_BANK: Record<SemanticDomain, readonly string[]> = {
  everyday: [
    'lantern',
    'umbrella',
    'suitcase',
    'postcard',
    'espresso',
    'doorway',
    'bicycle',
    'compass',
    'recipe',
    'wristwatch',
    'library',
    'balcony',
    'teapot',
    'notebook',
    'mirror',
    'staircase',
    'train',
    'fountain',
    'apron',
    'hammock',
    'backpack',
    'marketplace',
    'pillow',
    'bookmark',
    'greenhouse',
    'bridge',
    'calendar',
    'coin',
    'bakery',
    'windowpane',
    'candle',
    'harbor',
    'sketchbook',
    'violin',
    'typewriter',
    'bookshelf',
    'raincoat',
    'keycard',
    'teacup',
    'cobblestone',
    'lighthouse',
    'hourglass',
    'subway',
    'telescope',
    'envelope',
    'clocktower',
    'courtyard',
    'ticket',
    'briefcase',
    'tapestry',
  ],
  abstract: [
    'momentum',
    'nostalgia',
    'paradox',
    'solitude',
    'gravity',
    'echo',
    'equilibrium',
    'friction',
    'illusion',
    'curiosity',
    'contrast',
    'resonance',
    'threshold',
    'catalyst',
    'harmony',
    'tempo',
    'mirage',
    'silence',
    'legacy',
    'symmetry',
    'ambition',
    'labyrinth',
    'wonder',
    'irony',
    'refraction',
    'velocity',
    'whisper',
    'clarity',
    'mystery',
    'intuition',
    'pulse',
    'horizon',
    'rhythm',
    'alchemy',
    'patience',
    'serendipity',
    'vertigo',
    'cadence',
    'duality',
    'empathy',
    'entropy',
    'inertia',
    'epiphany',
    'resilience',
    'zenith',
    'prism',
    'continuum',
    'nuance',
    'enigma',
    'stillness',
  ],
  nature: [
    'glacier',
    'monsoon',
    'redwood',
    'tidepool',
    'aurora',
    'canyon',
    'ember',
    'firefly',
    'driftwood',
    'eclipse',
    'meadow',
    'waterfall',
    'basalt',
    'dandelion',
    'comet',
    'coral',
    'mist',
    'solstice',
    'volcano',
    'moss',
    'thunderstorm',
    'oasis',
    'archipelago',
    'cypress',
    'quartz',
    'avalanche',
    'estuary',
    'fern',
    'nebula',
    'tundra',
    'geyser',
    'dragonfly',
    'cliffside',
    'amber',
    'stalactite',
    'lagoon',
    'whirlwind',
    'birch',
    'constellation',
    'dune',
    'snowflake',
    'lichen',
    'fjord',
    'rainforest',
    'pebble',
    'orchard',
    'crescent',
    'wildfire',
    'tide',
    'summit',
  ],
  action: [
    'ignite',
    'unravel',
    'pivot',
    'sculpt',
    'orbit',
    'amplify',
    'cascade',
    'weave',
    'leap',
    'anchor',
    'illuminate',
    'decode',
    'fracture',
    'spark',
    'glide',
    'harvest',
    'transform',
    'suspend',
    'bloom',
    'forge',
    'drift',
    'sketch',
    'sprint',
    'navigate',
    'distill',
    'catapult',
    'harmonize',
    'tether',
    'shatter',
    'cultivate',
    'improvise',
    'accelerate',
    'reimagine',
    'uncover',
    'intertwine',
    'propel',
    'calibrate',
    'ripple',
    'assemble',
    'elevate',
    'diverge',
    'synthesize',
    'shimmer',
    'untangle',
    'kindle',
    'ricochet',
    'orchestrate',
    'crystallize',
    'wander',
    'radiate',
  ],
  workplace: [
    'prototype',
    'flagship',
    'blueprint',
    'milestone',
    'spotlight',
    'launchpad',
    'ecosystem',
    'signature',
    'workshop',
    'narrative',
    'runway',
    'feedback',
    'keynote',
    'canvas',
    'synergy',
    'roadmap',
    'campaign',
    'studio',
    'identity',
    'signal',
    'pitch',
    'benchmark',
    'manifesto',
    'wireframe',
    'storyboard',
    'persona',
    'pipeline',
    'playbook',
    'showcase',
    'incubator',
    'archive',
    'briefing',
    'portfolio',
    'storefront',
    'beacon',
    'headline',
    'tagline',
    'atelier',
    'forum',
    'rubric',
    'dashboard',
    'marquee',
    'emblem',
    'dossier',
    'standup',
    'traction',
    'craft',
    'hallmark',
    'vignette',
    'flywheel',
  ],
};

export const TOTAL_WORD_COUNT = SEMANTIC_DOMAINS.reduce(
  (sum, domain) => sum + WORD_BANK[domain].length,
  0
);

/** 返回已选语义域下的全部候选词（可按已用集合做无放回过滤） */
export function getDomainPool(
  selectedDomains: readonly SemanticDomain[],
  usedWords?: ReadonlySet<string>
): TriggerWord[] {
  const domains = selectedDomains.length > 0 ? selectedDomains : SEMANTIC_DOMAINS;
  const pool: TriggerWord[] = [];
  for (const domain of domains) {
    for (const word of WORD_BANK[domain]) {
      if (!usedWords || !usedWords.has(word)) {
        pool.push({ word, domain });
      }
    }
  }
  return pool;
}

/** 单词触发 / 快接龙起点：基于 Web Crypto 无放回抽样 */
export function drawSingleTrigger(
  selectedDomains: readonly SemanticDomain[],
  usedWords: ReadonlySet<string>,
  lastWords: readonly string[] = []
): { trigger: TriggerWord; resetDeck: boolean } {
  const domains = selectedDomains.length > 0 ? selectedDomains : SEMANTIC_DOMAINS;
  let pool = getDomainPool(domains, usedWords);
  let resetDeck = false;

  if (pool.length === 0) {
    resetDeck = true;
    pool = getDomainPool(domains);
    const filtered = pool.filter((item) => !lastWords.includes(item.word));
    if (filtered.length > 0) {
      pool = filtered;
    }
  }

  const chosen = pool[randomInt(pool.length)];
  return { trigger: chosen, resetDeck };
}

/**
 * 双远距词强制联结（Bisociation）：
 * 严格确保两词来自不同语义域，以最大化概念距离并激发跨界创意。
 * 若用户仅勾选 1 个语义域，第 2 词自动从其余 4 个语义域中抽取。
 */
export function drawBisociationPair(
  selectedDomains: readonly SemanticDomain[],
  usedWords: ReadonlySet<string>,
  lastWords: readonly string[] = []
): { pair: [TriggerWord, TriggerWord]; resetDeck: boolean } {
  const primaryDomains = selectedDomains.length > 0 ? [...selectedDomains] : [...SEMANTIC_DOMAINS];
  let resetDeck = false;

  const pickFromDomain = (domain: SemanticDomain, disallow: ReadonlySet<string>): TriggerWord => {
    const unused = WORD_BANK[domain].filter((w) => !usedWords.has(w) && !disallow.has(w));
    if (unused.length > 0) {
      return { word: unused[randomInt(unused.length)], domain };
    }
    resetDeck = true;
    const fallback = WORD_BANK[domain].filter((w) => !lastWords.includes(w) && !disallow.has(w));
    const source = fallback.length > 0 ? fallback : WORD_BANK[domain];
    return { word: source[randomInt(source.length)], domain };
  };

  let domainA: SemanticDomain;
  let domainB: SemanticDomain;

  if (primaryDomains.length >= 2) {
    const shuffledDomains = shuffle(primaryDomains);
    domainA = shuffledDomains[0];
    domainB = shuffledDomains[1];
  } else {
    domainA = primaryDomains[0];
    const otherDomains = SEMANTIC_DOMAINS.filter((d) => d !== domainA);
    domainB = otherDomains[randomInt(otherDomains.length)];
  }

  const first = pickFromDomain(domainA, new Set());
  const second = pickFromDomain(domainB, new Set([first.word]));

  return { pair: [first, second], resetDeck };
}

export interface ExportLabels {
  title: string;
  modeLabel: string;
  triggerLabel: string;
  chainHeading: string;
  branchPrefix: string;
  playerA: string;
  playerB: string;
}

/** 导出纯文本（TXT）联想链与分支树 */
export function formatAssociationTxt(
  triggers: readonly TriggerWord[],
  nodes: readonly AssociationNode[],
  labels: ExportLabels
): string {
  const triggerLine = triggers.map((t) => t.word).join(' + ');
  const lines: string[] = [
    labels.title,
    `${labels.modeLabel}`,
    `${labels.triggerLabel}: ${triggerLine}`,
    '',
    labels.chainHeading,
  ];

  const mainNodes = nodes.filter((n) => n.parentId === null);
  const branchesByParent = new Map<string, AssociationNode[]>();
  for (const node of nodes) {
    if (node.parentId) {
      const list = branchesByParent.get(node.parentId) ?? [];
      list.push(node);
      branchesByParent.set(node.parentId, list);
    }
  }

  mainNodes.forEach((node, idx) => {
    const speakerTag =
      node.speaker === 'A'
        ? `[${labels.playerA}] `
        : node.speaker === 'B'
          ? `[${labels.playerB}] `
          : '';
    lines.push(`${idx + 1}. ${speakerTag}${node.text}`);
    const branches = branchesByParent.get(node.id) ?? [];
    for (const branch of branches) {
      const branchSpeaker =
        branch.speaker === 'A'
          ? `[${labels.playerA}] `
          : branch.speaker === 'B'
            ? `[${labels.playerB}] `
            : '';
      lines.push(`   ${labels.branchPrefix} ${branchSpeaker}${branch.text}`);
    }
  });

  return lines.join('\n');
}

/** 导出 Markdown 思维导图文本（兼容 Obsidian / Markmap / XMind 导入） */
export function formatAssociationMarkdown(
  triggers: readonly TriggerWord[],
  nodes: readonly AssociationNode[],
  labels: ExportLabels
): string {
  const triggerLine = triggers.map((t) => `**${t.word}**`).join(' × ');
  const lines: string[] = [
    `# ${labels.title}`,
    '',
    `- ${labels.triggerLabel}: ${triggerLine} _(${labels.modeLabel})_`,
  ];

  const mainNodes = nodes.filter((n) => n.parentId === null);
  const branchesByParent = new Map<string, AssociationNode[]>();
  for (const node of nodes) {
    if (node.parentId) {
      const list = branchesByParent.get(node.parentId) ?? [];
      list.push(node);
      branchesByParent.set(node.parentId, list);
    }
  }

  mainNodes.forEach((node, idx) => {
    const speakerTag =
      node.speaker === 'A'
        ? `\`${labels.playerA}\` `
        : node.speaker === 'B'
          ? `\`${labels.playerB}\` `
          : '';
    lines.push(`  - ${idx + 1}. ${speakerTag}${node.text}`);
    const branches = branchesByParent.get(node.id) ?? [];
    for (const branch of branches) {
      const branchSpeaker =
        branch.speaker === 'A'
          ? `\`${labels.playerA}\` `
          : branch.speaker === 'B'
            ? `\`${labels.playerB}\` `
            : '';
      lines.push(`    - ${branchSpeaker}${branch.text}`);
    }
  });

  return lines.join('\n');
}
