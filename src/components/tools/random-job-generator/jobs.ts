import { shuffle } from '@/utils/random';

export const JOB_CATEGORIES = [
  'tech',
  'healthcare',
  'arts',
  'education',
  'business',
  'trades',
  'nature',
  'historical',
] as const;

export type JobCategory = (typeof JOB_CATEGORIES)[number];

/** 现代真实职业领域（排除历史与奇幻领域） */
export const MODERN_CATEGORIES: readonly JobCategory[] = [
  'tech',
  'healthcare',
  'arts',
  'education',
  'business',
  'trades',
  'nature',
];

/** 每个领域固定的 20 个稳定职业 ID，与各语言 JSON 中 ui.jobs[category] 顺序严格一一对应 */
export const JOB_IDS_BY_CATEGORY: Record<JobCategory, readonly string[]> = {
  tech: [
    'software-engineer',
    'cybersecurity-analyst',
    'robotics-engineer',
    'data-scientist',
    'aerospace-engineer',
    'ux-researcher',
    'cloud-architect',
    'game-developer',
    'civil-engineer',
    'electrical-engineer',
    'sound-engineer',
    'ai-ethics-specialist',
    'renewable-energy-engineer',
    'database-administrator',
    'structural-engineer',
    'satellite-systems-engineer',
    'embedded-systems-developer',
    'network-engineer',
    'qa-automation-tester',
    'vr-experience-designer',
  ],
  healthcare: [
    'emergency-physician',
    'registered-nurse',
    'veterinarian',
    'pharmacist',
    'physical-therapist',
    'marine-biologist',
    'astrophysicist',
    'forensic-scientist',
    'archaeologist',
    'meteorologist',
    'clinical-psychologist',
    'dentist',
    'paramedic',
    'geneticist',
    'epidemiologist',
    'volcanologist',
    'neuroscientist',
    'dietitian',
    'optometrist',
    'paleontologist',
  ],
  arts: [
    'film-director',
    'photojournalist',
    'investigative-journalist',
    'graphic-designer',
    'architect',
    'fashion-designer',
    'orchestra-conductor',
    'voice-actor',
    'museum-curator',
    'book-illustrator',
    'choreographer',
    'podcast-producer',
    'art-restorer',
    'stage-lighting-designer',
    'screenwriter',
    'stop-motion-animator',
    'industrial-designer',
    'literary-translator',
    'music-composer',
    'cinematographer',
  ],
  education: [
    'elementary-teacher',
    'university-professor',
    'librarian',
    'firefighter',
    'police-detective',
    'air-traffic-controller',
    'diplomat',
    'social-worker',
    'urban-planner',
    'sign-language-interpreter',
    'postal-carrier',
    'coast-guard-rescuer',
    'museum-educator',
    'speech-therapist',
    'public-archivist',
    'school-counselor',
    'emergency-dispatcher',
    'customs-inspector',
    'city-mayor',
    'humanitarian-aid-coordinator',
  ],
  business: [
    'trial-attorney',
    'judge',
    'financial-analyst',
    'certified-accountant',
    'product-manager',
    'marketing-strategist',
    'venture-capitalist',
    'supply-chain-manager',
    'real-estate-appraiser',
    'patent-examiner',
    'mediator',
    'actuary',
    'auctioneer',
    'hotel-concierge',
    'event-planner',
    'hr-specialist',
    'management-consultant',
    'literary-agent',
    'insurance-investigator',
    'startup-founder',
  ],
  trades: [
    'executive-chef',
    'pastry-baker',
    'barista',
    'chocolatier',
    'cabinetmaker',
    'watchmaker',
    'glassblower',
    'luthier',
    'tailor',
    'ceramic-potter',
    'master-electrician',
    'aircraft-mechanic',
    'jeweler',
    'florist',
    'bookbinder',
    'sommelier',
    'locksmith',
    'plumber',
    'shipwright',
    'stonemason',
  ],
  nature: [
    'park-ranger',
    'wildlife-photographer',
    'airline-pilot',
    'flight-attendant',
    'ship-captain',
    'scuba-instructor',
    'mountain-guide',
    'beekeeper',
    'organic-farmer',
    'landscape-gardener',
    'athletic-coach',
    'sports-referee',
    'tour-guide',
    'train-conductor',
    'astronaut',
    'forest-fire-lookout',
    'botanist',
    'ski-patrol-officer',
    'horse-trainer',
    'storm-chaser',
  ],
  historical: [
    'blacksmith',
    'alchemist',
    'royal-cartographer',
    'court-jester',
    'apothecary',
    'lighthouse-keeper',
    'town-crier',
    'illuminated-scribe',
    'falconer',
    'clockwork-artificer',
    'tavern-keeper',
    'skyship-navigator',
    'rune-engraver',
    'bounty-hunter',
    'royal-herald',
    'guild-quartermaster',
    'astrologer',
    'beast-tamer',
    'relic-hunter',
    'court-bard',
  ],
};

export const JOBS_PER_CATEGORY = 20;
export const TOTAL_JOBS = JOB_CATEGORIES.length * JOBS_PER_CATEGORY;

/** JSON 中每个职业存为 [职业名称, 一句话简述] */
export type RawJobEntry = readonly [string, string];
export type JobBank = Record<JobCategory, readonly RawJobEntry[]>;

export interface JobItem {
  id: string;
  category: JobCategory;
  name: string;
  description: string;
}

export interface ResultJob extends JobItem {
  locked: boolean;
}

/** 将多语言词库解析为带稳定 ID 的完整职业列表 */
export function parseJobs(bank: JobBank): JobItem[] {
  const items: JobItem[] = [];
  for (const category of JOB_CATEGORIES) {
    const ids = JOB_IDS_BY_CATEGORY[category];
    const entries = bank[category] ?? [];
    for (let i = 0; i < entries.length; i++) {
      const [name, description] = entries[i];
      items.push({
        id: ids[i] ?? `${category}-${i}`,
        category,
        name,
        description,
      });
    }
  }
  return items;
}

/** 保留已锁定职业在其原位置，从候选池中不重复地填满剩余空位 */
export function drawJobs(
  pool: readonly JobItem[],
  count: number,
  current: readonly ResultJob[]
): { results: ResultJob[]; newlyDrawn: JobItem[] } {
  const lockedByIndex = new Map<number, ResultJob>();
  const lockedIds = new Set<string>();

  current.forEach((job, index) => {
    if (job.locked && index < count) {
      lockedByIndex.set(index, job);
      lockedIds.add(job.id);
    }
  });

  // 如果锁定数量超过目标数量，保留前面已锁定的职业
  if (lockedByIndex.size < current.filter((j) => j.locked).length) {
    const extras = current.filter((j) => j.locked).slice(0, count);
    lockedByIndex.clear();
    lockedIds.clear();
    extras.forEach((job, idx) => {
      lockedByIndex.set(idx, job);
      lockedIds.add(job.id);
    });
  }

  const needed = Math.max(0, count - lockedByIndex.size);
  const candidates = pool.filter((job) => !lockedIds.has(job.id));
  const picked = shuffle(candidates).slice(0, needed);

  const results: ResultJob[] = [];
  let pickCursor = 0;
  for (let i = 0; i < count; i++) {
    const locked = lockedByIndex.get(i);
    if (locked) {
      results.push(locked);
    } else if (pickCursor < picked.length) {
      results.push({ ...picked[pickCursor], locked: false });
      pickCursor += 1;
    }
  }

  return { results, newlyDrawn: picked };
}

/** 领域徽章样式：清晰区分 8 个领域并保持良好对比度 */
export const CATEGORY_BADGE_CLASSES: Record<JobCategory, string> = {
  tech: 'bg-sky-50 text-sky-800 border-sky-200',
  healthcare: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  arts: 'bg-violet-50 text-violet-800 border-violet-200',
  education: 'bg-amber-50 text-amber-800 border-amber-200',
  business: 'bg-slate-100 text-slate-800 border-slate-200',
  trades: 'bg-orange-50 text-orange-800 border-orange-200',
  nature: 'bg-teal-50 text-teal-800 border-teal-200',
  historical: 'bg-rose-50 text-rose-800 border-rose-200',
};
