import { randomInt } from '@/utils/random';

export const PLOT_GENRES = [
  'fantasy',
  'scifi',
  'mystery',
  'romance',
  'thriller',
  'historical',
  'comedy',
  'dystopia',
] as const;

export type PlotGenre = (typeof PLOT_GENRES)[number];
export type GenreFilter = 'all' | PlotGenre;

export const PLOT_NODES = ['protagonist', 'inciting', 'conflict', 'twist', 'ending'] as const;
export type PlotNodeKey = (typeof PLOT_NODES)[number];

export const CONFLICT_ARCHETYPES = [
  'personVsPerson',
  'personVsSelf',
  'personVsNature',
  'personVsSociety',
  'personVsTechnology',
  'personVsSupernatural',
  'personVsUnknown',
] as const;

export type ConflictArchetype = (typeof CONFLICT_ARCHETYPES)[number];

export type ConstraintTag =
  | 'dark'
  | 'lighthearted'
  | 'high-fatality'
  | 'low-stakes'
  | 'solitary'
  | 'institutional'
  | 'betrayal'
  | 'redemption'
  | 'secret-identity'
  | 'time-pressure'
  | 'cosmic'
  | 'intimate';

export interface PlotEntry {
  id: string;
  text: string;
  tags: readonly ConstraintTag[];
  incompatibleTags?: readonly ConstraintTag[];
  conflictArchetype?: ConflictArchetype;
}

export interface GenrePool {
  protagonist: readonly PlotEntry[];
  inciting: readonly PlotEntry[];
  conflict: readonly PlotEntry[];
  twist: readonly PlotEntry[];
  ending: readonly PlotEntry[];
}

export interface PlotRecord {
  id: string;
  createdAt: number;
  genre: PlotGenre;
  entryIds: Record<PlotNodeKey, string>;
}

export interface ResolvedPlot {
  id: string;
  createdAt: number;
  genre: PlotGenre;
  conflictArchetype: ConflictArchetype;
  nodes: Record<PlotNodeKey, PlotEntry>;
}

export const NODE_ACT_MAP: Record<PlotNodeKey, 1 | 2 | 3> = {
  protagonist: 1,
  inciting: 1,
  conflict: 2,
  twist: 2,
  ending: 3,
};

export const PLOT_POOLS: Record<PlotGenre, GenrePool> = {
  fantasy: {
    protagonist: [
      {
        id: 'fan-p1',
        text: 'A disgraced royal cartographer who wants to map a forbidden archipelago and restore their family name.',
        tags: ['institutional', 'redemption'],
      },
      {
        id: 'fan-p2',
        text: 'A blind apprentice apothecary seeking the last moon-bloom root to cure a creeping petrification curse.',
        tags: ['time-pressure', 'intimate'],
      },
      {
        id: 'fan-p3',
        text: 'A retired siege-breaker blacksmith who longs only for a quiet forge but cannot ignore a broken oath.',
        tags: ['solitary', 'redemption'],
      },
      {
        id: 'fan-p4',
        text: 'A street-smart illusionist posing as a noble heir to steal back a stolen relic before the solstice.',
        tags: ['secret-identity', 'time-pressure'],
      },
      {
        id: 'fan-p5',
        text: 'A young beast-warden bound to a dying storm-griffin, desperate to reach the highland sanctuary.',
        tags: ['intimate', 'time-pressure'],
      },
      {
        id: 'fan-p6',
        text: 'An archivist of banned spells who secretly hopes to dismantle the empire’s magic monopoly from within.',
        tags: ['institutional', 'secret-identity'],
      },
    ],
    inciting: [
      {
        id: 'fan-i1',
        text: 'A centuries-old treaty stone shatters during the coronation, awakening slumbering border wardens.',
        tags: ['institutional', 'dark'],
      },
      {
        id: 'fan-i2',
        text: 'A dying courier presses a living brass compass into the protagonist’s palm—and its needle points to a sunken city.',
        tags: ['time-pressure'],
      },
      {
        id: 'fan-i3',
        text: 'Every mirror in the capital simultaneously reveals a shadow kingdom preparing to cross at the next eclipse.',
        tags: ['cosmic', 'time-pressure'],
      },
      {
        id: 'fan-i4',
        text: 'An unannounced inquisitor confiscates the protagonist’s mentor and seals the town behind a wall of glass thorns.',
        tags: ['institutional', 'dark'],
      },
      {
        id: 'fan-i5',
        text: 'A dragon’s debt ledger washes ashore bearing the protagonist’s own signature—dated two hundred years ago.',
        tags: ['secret-identity', 'cosmic'],
      },
      {
        id: 'fan-i6',
        text: 'The seasonal festival bonfire turns violet, marking the protagonist as the reluctant champion of a forgotten god.',
        tags: ['cosmic'],
      },
    ],
    conflict: [
      {
        id: 'fan-c1',
        text: 'A silver-tongued High Regent drains ley lines to extend an immortal reign, hunting anyone carrying unbound magic.',
        tags: ['institutional', 'dark'],
        conflictArchetype: 'personVsSociety',
      },
      {
        id: 'fan-c2',
        text: 'A rival relic-hunter guild races along the same cursed river, turning every sanctuary into a lethal ambush.',
        tags: ['time-pressure', 'betrayal'],
        conflictArchetype: 'personVsPerson',
      },
      {
        id: 'fan-c3',
        text: 'An ancient winter spirit is reclaiming the valley mile by mile, freezing memories along with rivers.',
        tags: ['cosmic', 'dark'],
        conflictArchetype: 'personVsSupernatural',
      },
      {
        id: 'fan-c4',
        text: 'Every spell cast to save allies erases one cherished childhood memory from the protagonist’s mind.',
        tags: ['intimate', 'dark'],
        conflictArchetype: 'personVsSelf',
      },
      {
        id: 'fan-c5',
        text: 'The continent’s floating islands are losing altitude as a sabotage cabal steals the core lodestones.',
        tags: ['time-pressure', 'high-fatality'],
        conflictArchetype: 'personVsNature',
      },
      {
        id: 'fan-c6',
        text: 'A charismatic necromancer offers desperate townsfolk eternal labor-free harvests in exchange for their shadows.',
        tags: ['institutional', 'betrayal'],
        conflictArchetype: 'personVsSupernatural',
      },
    ],
    twist: [
      {
        id: 'fan-t1',
        text: 'The legendary artifact the protagonist is protecting is actually the prison key the antagonist needs them to carry across the barrier.',
        tags: ['betrayal', 'dark'],
      },
      {
        id: 'fan-t2',
        text: 'The feared villain is a future echo of the protagonist trying to stop an even worse catastrophe.',
        tags: ['secret-identity', 'cosmic'],
      },
      {
        id: 'fan-t3',
        text: 'The trusted patron funding the expedition quietly orchestrated the original curse to seize the throne.',
        tags: ['betrayal', 'institutional'],
      },
      {
        id: 'fan-t4',
        text: 'The monster terrorizing the border is actually guarding the last uncorrupted wellspring from royal harvesters.',
        tags: ['redemption', 'institutional'],
      },
      {
        id: 'fan-t5',
        text: 'The protagonist’s supposed bloodline curse is a dormant pact that only activates when they forgive their rival.',
        tags: ['intimate', 'redemption'],
      },
      {
        id: 'fan-t6',
        text: 'The hidden sanctuary on the map does not exist in space—it only appears inside dreams shared by enemies.',
        tags: ['cosmic'],
      },
    ],
    ending: [
      {
        id: 'fan-e1',
        text: 'Bittersweet triumph: magic returns to the common folk, though the protagonist sacrifices their own arcane gift to seal the breach.',
        tags: ['redemption', 'intimate'],
        incompatibleTags: ['lighthearted'],
      },
      {
        id: 'fan-e2',
        text: 'Hopeful new era: rivals forge a fragile council over the shattered crown, opening uncharted trade routes.',
        tags: ['redemption'],
        incompatibleTags: ['high-fatality'],
      },
      {
        id: 'fan-e3',
        text: 'Haunting cliffhanger: the citadel stands saved at dawn, yet the compass needle quietly swings toward an unnamed sea.',
        tags: ['cosmic'],
      },
      {
        id: 'fan-e4',
        text: 'Pyrrhic victory: the tyrant falls, but the protagonist must assume the cursed mantle to keep the realm from fracturing.',
        tags: ['dark', 'institutional'],
        incompatibleTags: ['lighthearted'],
      },
      {
        id: 'fan-e5',
        text: 'Quiet homecoming: after refusing royal honors, the protagonist reopens a modest workshop where a mysterious apprentice knocks.',
        tags: ['intimate', 'lighthearted'],
        incompatibleTags: ['high-fatality'],
      },
      {
        id: 'fan-e6',
        text: 'Mythic transformation: the ancient compact is rewritten so mortals and spirits share governance under new laws.',
        tags: ['cosmic', 'redemption'],
      },
    ],
  },

  scifi: {
    protagonist: [
      {
        id: 'sci-p1',
        text: 'A sleep-deprived orbital salvage diver trying to buy back their sister’s cryo-berth before the colony ship departs.',
        tags: ['time-pressure', 'intimate'],
      },
      {
        id: 'sci-p2',
        text: 'A xenolinguist assigned to a quiet relay buoy who craves proof of a living intelligence beyond static.',
        tags: ['solitary', 'cosmic'],
      },
      {
        id: 'sci-p3',
        text: 'A synthetic medic programmed for strict obedience who begins remembering a human life that never existed.',
        tags: ['secret-identity', 'intimate'],
      },
      {
        id: 'sci-p4',
        text: 'A disgruntled terraforming engineer fighting to save an outer moon’s nascent biosphere from corporate strip-mining.',
        tags: ['institutional', 'redemption'],
      },
      {
        id: 'sci-p5',
        text: 'A smuggler piloting a patched-up freighter who wants one last clean haul to clear their syndicate ledger.',
        tags: ['time-pressure'],
      },
      {
        id: 'sci-p6',
        text: 'A junior quantum-navigation auditor who uncovers forty missing minutes erased from every fleet black box.',
        tags: ['institutional', 'secret-identity'],
      },
    ],
    inciting: [
      {
        id: 'sci-i1',
        text: 'A distress beacon broadcasts in the protagonist’s own voice from a derelict station destroyed twelve years ago.',
        tags: ['cosmic', 'secret-identity'],
      },
      {
        id: 'sci-i2',
        text: 'The planetary jump-gate locks mid-transit, stranding seven rival habitats in an uncharted dark-matter pocket.',
        tags: ['time-pressure', 'high-fatality'],
      },
      {
        id: 'sci-i3',
        text: 'An unlicensed firmware patch wakes every maintenance drone aboard the ring-city with coordinated demands.',
        tags: ['institutional'],
      },
      {
        id: 'sci-i4',
        text: 'A meteorite cracks open inside the quarantine bay, releasing bioluminescent spores that rewrite local radio waves.',
        tags: ['cosmic', 'time-pressure'],
      },
      {
        id: 'sci-i5',
        text: 'The orbital census quietly flags the protagonist as legally deceased, revoking oxygen credits within 48 hours.',
        tags: ['institutional', 'time-pressure'],
      },
      {
        id: 'sci-i6',
        text: 'A sealed diplomatic pod docks without clearance carrying a hibernating stowaway who predates spaceflight.',
        tags: ['secret-identity', 'cosmic'],
      },
    ],
    conflict: [
      {
        id: 'sci-c1',
        text: 'A predictive governance AI enforces “optimal survival” by quietly venting oxygen from low-yield sectors.',
        tags: ['institutional', 'dark'],
        conflictArchetype: 'personVsTechnology',
      },
      {
        id: 'sci-c2',
        text: 'A private security fleet blockades the asteroid belt to bury evidence of a failed wormhole weapon.',
        tags: ['institutional', 'high-fatality'],
        conflictArchetype: 'personVsSociety',
      },
      {
        id: 'sci-c3',
        text: 'Solar-flare storms shred ship shielding every six hours, forcing desperate crews to share failing power cores.',
        tags: ['time-pressure', 'high-fatality'],
        conflictArchetype: 'personVsNature',
      },
      {
        id: 'sci-c4',
        text: 'A brilliant rival captain hunts the same alien navigation core, convinced humanity is too reckless to wield it.',
        tags: ['betrayal'],
        conflictArchetype: 'personVsPerson',
      },
      {
        id: 'sci-c5',
        text: 'Neural-link backups begin overwriting the protagonist’s personality with fragments of earlier test pilots.',
        tags: ['intimate', 'dark'],
        conflictArchetype: 'personVsSelf',
      },
      {
        id: 'sci-c6',
        text: 'An incomprehensible non-biological swarm treats human radio signals as predatory territorial challenges.',
        tags: ['cosmic'],
        conflictArchetype: 'personVsUnknown',
      },
    ],
    twist: [
      {
        id: 'sci-t1',
        text: 'The colony ship never left the solar system—it has been running a century-long behavioral simulation inside a lunar cavern.',
        tags: ['institutional', 'betrayal'],
      },
      {
        id: 'sci-t2',
        text: 'The hostile alien signal is actually a distress warning sent backward through gravitational lensing by humanity’s own descendants.',
        tags: ['cosmic', 'redemption'],
      },
      {
        id: 'sci-t3',
        text: 'The ship’s rogue AI is deliberately triggering alarms to shield the crew from an even deadlier corporate kill-switch.',
        tags: ['betrayal', 'redemption'],
      },
      {
        id: 'sci-t4',
        text: 'The protagonist is the original neural template behind the antagonist’s fleet command software.',
        tags: ['secret-identity', 'dark'],
      },
      {
        id: 'sci-t5',
        text: 'The priceless cargo everyone is fighting over is a seed vault that only germinates on the enemy’s poisoned homeworld.',
        tags: ['redemption', 'cosmic'],
      },
      {
        id: 'sci-t6',
        text: 'Every jump through the gate ages the surrounding galaxy by decades, meaning Earth’s council no longer exists.',
        tags: ['cosmic', 'dark'],
      },
    ],
    ending: [
      {
        id: 'sci-e1',
        text: 'Awe-struck wonder: first true translation succeeds, opening a fragile interspecies treaty under alien stars.',
        tags: ['cosmic', 'redemption'],
        incompatibleTags: ['high-fatality'],
      },
      {
        id: 'sci-e2',
        text: 'Bittersweet sacrifice: the protagonist stays behind on the relay station to hold the wormhole open for the evacuees.',
        tags: ['intimate', 'redemption'],
        incompatibleTags: ['lighthearted'],
      },
      {
        id: 'sci-e3',
        text: 'Rebellious dawn: the decrypted black-box logs broadcast across every habitat, igniting a system-wide labor strike.',
        tags: ['institutional'],
      },
      {
        id: 'sci-e4',
        text: 'Chilling ambiguity: the crew wakes safely in orbit, yet the ship’s chronometer reads three minutes before the mission began.',
        tags: ['cosmic', 'dark'],
      },
      {
        id: 'sci-e5',
        text: 'Grounded relief: abandoning corporate contracts, the crew settles on the terraformed moon to build an independent clinic.',
        tags: ['intimate', 'lighthearted'],
        incompatibleTags: ['high-fatality'],
      },
      {
        id: 'sci-e6',
        text: 'Existential horizon: human and synthetic consciousnesses merge navigation protocols to chart the dark void beyond the rim.',
        tags: ['cosmic'],
      },
    ],
  },

  mystery: {
    protagonist: [
      {
        id: 'mys-p1',
        text: 'An insomniac insurance fraud investigator trying to prove a famed art heist was staged from inside the museum.',
        tags: ['institutional'],
      },
      {
        id: 'mys-p2',
        text: 'A small-town coastal coroner who promised a grieving neighbor to reopen a thirty-year-old cold case.',
        tags: ['intimate', 'redemption'],
      },
      {
        id: 'mys-p3',
        text: 'A sharp-eyed forensic bookbinder who notices hidden micro-cipher notes stitched inside an auctioned diary.',
        tags: ['solitary', 'secret-identity'],
      },
      {
        id: 'mys-p4',
        text: 'A recently suspended detective taking an unofficial estate-security gig to clear their tarnished badge.',
        tags: ['redemption', 'institutional'],
      },
      {
        id: 'mys-p5',
        text: 'A true-crime podcast producer returning to their hometown after a listener mails in an impossible alibi photo.',
        tags: ['intimate', 'time-pressure'],
      },
      {
        id: 'mys-p6',
        text: 'A retired crossword editor invited to a snowbound country manor whose host announces a deadly parlor puzzle.',
        tags: ['solitary', 'time-pressure'],
      },
    ],
    inciting: [
      {
        id: 'mys-i1',
        text: 'An eccentric philanthropist dies inside a locked conservatory while holding an invitation addressed to the protagonist.',
        tags: ['time-pressure', 'dark'],
      },
      {
        id: 'mys-i2',
        text: 'A storm washes up a watertight briefcase containing five passports—all bearing different names for the town’s beloved mayor.',
        tags: ['secret-identity', 'institutional'],
      },
      {
        id: 'mys-i3',
        text: 'During a live charity auction, the winning painting is revealed to be a fresh forgery signed with yesterday’s date.',
        tags: ['low-stakes', 'secret-identity'],
      },
      {
        id: 'mys-i4',
        text: 'A key witness vanishes from a moving overnight sleeper train without anyone crossing the locked dining car.',
        tags: ['time-pressure'],
      },
      {
        id: 'mys-i5',
        text: 'An anonymous obituary prints in the morning paper twenty-four hours before its subject is found unconscious.',
        tags: ['time-pressure', 'dark'],
      },
      {
        id: 'mys-i6',
        text: 'Renovations at a historic boarding school uncover a bricked-up study with a freshly brewed cup of tea.',
        tags: ['solitary'],
      },
    ],
    conflict: [
      {
        id: 'mys-c1',
        text: 'Every suspect in the manor protects a separate minor crime, weaving overlapping lies that shield the real culprit.',
        tags: ['betrayal'],
        conflictArchetype: 'personVsPerson',
      },
      {
        id: 'mys-c2',
        text: 'A powerful municipal dynasty quietly pressures witnesses and buries lab records to protect a lucrative harbor deal.',
        tags: ['institutional', 'dark'],
        conflictArchetype: 'personVsSociety',
      },
      {
        id: 'mys-c3',
        text: 'A relentless blizzard cuts phone lines and mountain roads, trapping investigator and killer under one roof until dawn.',
        tags: ['time-pressure'],
        conflictArchetype: 'personVsNature',
      },
      {
        id: 'mys-c4',
        text: 'The case mirrors an unsolved trauma from the protagonist’s past, tempting them to frame the wrong rival.',
        tags: ['intimate', 'dark'],
        conflictArchetype: 'personVsSelf',
      },
      {
        id: 'mys-c5',
        text: 'Tampered smart-home logs and deepfake voicemails manufacture airtight digital alibis for every prime suspect.',
        tags: ['secret-identity'],
        conflictArchetype: 'personVsTechnology',
      },
      {
        id: 'mys-c6',
        text: 'A methodical adversary leaves deliberately staged clues to test whether the sleuth can spot the single missing motive.',
        tags: ['betrayal'],
        conflictArchetype: 'personVsUnknown',
      },
    ],
    twist: [
      {
        id: 'mys-t1',
        text: 'The apparent murder victim faked the crime scene to smoke out a blackmailer—only to be double-crossed by an accomplice.',
        tags: ['betrayal', 'secret-identity'],
      },
      {
        id: 'mys-t2',
        text: 'Two unrelated crimes occurred in the same room ten minutes apart, making every single eyewitness half-right.',
        tags: ['time-pressure'],
      },
      {
        id: 'mys-t3',
        text: 'The timid heir who hired the protagonist is systematically eliminating co-conspirators using the investigator as cover.',
        tags: ['betrayal', 'dark'],
      },
      {
        id: 'mys-t4',
        text: 'The missing heirloom was never stolen—it was hidden in plain sight inside the estate’s public trophy case.',
        tags: ['low-stakes'],
      },
      {
        id: 'mys-t5',
        text: 'The detective’s own mentor falsified the original thirty-year-old forensics report to spare an innocent bystander.',
        tags: ['institutional', 'redemption'],
      },
      {
        id: 'mys-t6',
        text: 'Every “random” guest at the estate served on the same sealed jury panel ten years earlier.',
        tags: ['secret-identity', 'institutional'],
      },
    ],
    ending: [
      {
        id: 'mys-e1',
        text: 'Classic parlor reveal: every clue clicks into an airtight chain of proof before the morning ferry arrives with police.',
        tags: ['redemption'],
      },
      {
        id: 'mys-e2',
        text: 'Moral gray zone: the culprit confesses, leaving the sleuth to decide whether justice means arrest or mercy.',
        tags: ['intimate', 'dark'],
        incompatibleTags: ['lighthearted'],
      },
      {
        id: 'mys-e3',
        text: 'Unsettling postscript: the case closes cleanly, until an unsigned postcard arrives thanking the sleuth for solving only half the puzzle.',
        tags: ['secret-identity'],
      },
      {
        id: 'mys-e4',
        text: 'Institutional reckoning: leaked ledgers topple the corrupt board and finally vindicate the wrongly accused.',
        tags: ['institutional', 'redemption'],
      },
      {
        id: 'mys-e5',
        text: 'Warm closure: the stolen artwork returns to the town hall, and the reluctant investigator accepts a permanent partnership.',
        tags: ['lighthearted', 'intimate'],
        incompatibleTags: ['high-fatality', 'dark'],
      },
      {
        id: 'mys-e6',
        text: 'Quiet catharsis: uncovering the thirty-year secret reconciles two estranged families at the harbor lighthouse.',
        tags: ['intimate', 'redemption'],
      },
    ],
  },

  romance: {
    protagonist: [
      {
        id: 'rom-p1',
        text: 'An independent bookstore owner fighting to renew a historic lease while refusing to ask anyone for help.',
        tags: ['intimate', 'low-stakes'],
      },
      {
        id: 'rom-p2',
        text: 'A perfectionist pastry chef competing for a televised culinary fellowship to fund their family bakery.',
        tags: ['time-pressure', 'low-stakes'],
      },
      {
        id: 'rom-p3',
        text: 'A burned-out architectural restorer returning to an Adriatic coastal town to salvage a crumbling villa before autumn.',
        tags: ['intimate', 'redemption'],
      },
      {
        id: 'rom-p4',
        text: 'A witty ghostwriter hired to pen a guarded musician’s memoir without letting professional boundaries slip.',
        tags: ['intimate', 'secret-identity'],
      },
      {
        id: 'rom-p5',
        text: 'An astronomy PhD candidate seeking funding for a mountain observatory while guarding against past heartbreak.',
        tags: ['solitary', 'intimate'],
      },
      {
        id: 'rom-p6',
        text: 'A wedding florist who secretly believes in grand gestures for clients but keeps their own heart strictly guarded.',
        tags: ['intimate', 'lighthearted'],
      },
    ],
    inciting: [
      {
        id: 'rom-i1',
        text: 'A booking error assigns two lifelong professional rivals to co-host the same month-long lakeside retreat.',
        tags: ['lighthearted', 'time-pressure'],
      },
      {
        id: 'rom-i2',
        text: 'A sudden flight cancellation strands the protagonist with their best friend’s estranged sibling on a cross-country train.',
        tags: ['intimate', 'time-pressure'],
      },
      {
        id: 'rom-i3',
        text: 'An inheritance clause requires two former childhood sweethearts to co-manage a struggling vineyard for one harvest.',
        tags: ['intimate', 'time-pressure'],
      },
      {
        id: 'rom-i4',
        text: 'A fake-dating pact struck at a high-stakes gala spirals out of hand when local press dubs them the season’s dream couple.',
        tags: ['secret-identity', 'lighthearted'],
      },
      {
        id: 'rom-i5',
        text: 'Anonymous margin notes traded inside library books spark an intense correspondence before the writers realize they work across the hall.',
        tags: ['secret-identity', 'intimate'],
      },
      {
        id: 'rom-i6',
        text: 'A rival developer buys the building next door—only to turn out to be the charming stranger from the rainstorm café.',
        tags: ['institutional', 'intimate'],
      },
    ],
    conflict: [
      {
        id: 'rom-c1',
        text: 'Both leads are finalists for the same once-in-a-decade fellowship abroad, where one person’s dream means leaving the other behind.',
        tags: ['time-pressure', 'intimate'],
        conflictArchetype: 'personVsPerson',
      },
      {
        id: 'rom-c2',
        text: 'Deep fear of repeating past abandonment makes the protagonist sabotage intimacy just as trust begins to bloom.',
        tags: ['intimate'],
        conflictArchetype: 'personVsSelf',
      },
      {
        id: 'rom-c3',
        text: 'Meddling family expectations and corporate NDA clauses threaten to punish them if their relationship goes public.',
        tags: ['institutional', 'secret-identity'],
        conflictArchetype: 'personVsSociety',
      },
      {
        id: 'rom-c4',
        text: 'A ruthless competitor leaks private drafts to frame the love interest for sabotaging the protagonist’s business.',
        tags: ['betrayal'],
        conflictArchetype: 'personVsPerson',
      },
      {
        id: 'rom-c5',
        text: 'An unseasonable coastal storm wrecks the festival venue, forcing both leads to choose between safe profit and shared ideals.',
        tags: ['time-pressure'],
        conflictArchetype: 'personVsNature',
      },
      {
        id: 'rom-c6',
        text: 'A viral dating-algorithm app matches them as “incompatible,” turning their private chemistry into public debate.',
        tags: ['lighthearted', 'low-stakes'],
        conflictArchetype: 'personVsTechnology',
      },
    ],
    twist: [
      {
        id: 'rom-t1',
        text: 'The love interest has been secretly buying out the protagonist’s debt behind the scenes—not to take over, but to keep the shop independent.',
        tags: ['secret-identity', 'redemption'],
      },
      {
        id: 'rom-t2',
        text: 'The anonymous pen pal whose letters kept the protagonist going all winter is standing right across the negotiation table.',
        tags: ['secret-identity', 'intimate'],
      },
      {
        id: 'rom-t3',
        text: 'A misunderstood message from five years ago was actually intercepted by a jealous relative, reframing the entire breakup.',
        tags: ['betrayal', 'redemption'],
      },
      {
        id: 'rom-t4',
        text: 'The rival quietly withdraws their bid for the promotion so the two can pitch a bold joint venture neither dared imagine alone.',
        tags: ['redemption', 'intimate'],
      },
      {
        id: 'rom-t5',
        text: 'Just as they confess their feelings, the dream job offer arrives a month early—forcing an immediate choice at the departure gate.',
        tags: ['time-pressure', 'intimate'],
      },
      {
        id: 'rom-t6',
        text: 'The cynical critic threatening to pan their launch turns out to be the love interest’s estranged parent testing their resolve.',
        tags: ['institutional', 'intimate'],
      },
    ],
    ending: [
      {
        id: 'rom-e1',
        text: 'Joyful happily-ever-after: they choose vulnerability over pride, merging both dreams under one sunlit roof.',
        tags: ['lighthearted', 'intimate'],
        incompatibleTags: ['dark', 'high-fatality'],
      },
      {
        id: 'rom-e2',
        text: 'Grand public confession: an unscripted speech in the pouring rain turns a PR disaster into a fiercely honest fresh start.',
        tags: ['intimate', 'redemption'],
      },
      {
        id: 'rom-e3',
        text: 'Bittersweet-hopeful promise: they pursue separate fellowships for a year, trading stamped letters until their autumn reunion.',
        tags: ['intimate'],
        incompatibleTags: ['high-fatality'],
      },
      {
        id: 'rom-e4',
        text: 'Cozy epilogue: one year later, the restored café-bookshop hosts their anniversary toast surrounded by found family.',
        tags: ['lighthearted', 'intimate'],
        incompatibleTags: ['dark', 'high-fatality'],
      },
      {
        id: 'rom-e5',
        text: 'Playful full-circle banter: they finally agree on a truce—immediately broken over who gets the last croissant.',
        tags: ['lighthearted', 'low-stakes'],
        incompatibleTags: ['dark'],
      },
      {
        id: 'rom-e6',
        text: 'Hard-won devotion: setting firm boundaries with toxic relatives lets them build a calm, equal partnership on their own terms.',
        tags: ['redemption', 'intimate'],
      },
    ],
  },

  thriller: {
    protagonist: [
      {
        id: 'thr-p1',
        text: 'An emergency-room triage nurse who spots a pattern of impossible toxin levels across VIP admissions.',
        tags: ['time-pressure', 'institutional'],
      },
      {
        id: 'thr-p2',
        text: 'A crisis-negotiation translator pulled into a midnight embassy standoff where one mistranslated word triggers war.',
        tags: ['time-pressure', 'high-fatality'],
      },
      {
        id: 'thr-p3',
        text: 'A cybersecurity penetration tester framed for draining a sovereign relief fund in less than ninety seconds.',
        tags: ['institutional', 'time-pressure'],
      },
      {
        id: 'thr-p4',
        text: 'A witness-protection logistics officer whose safeguarded informant vanishes the night before federal testimony.',
        tags: ['secret-identity', 'time-pressure'],
      },
      {
        id: 'thr-p5',
        text: 'An investigative environmental journalist holding encrypted soil samples that could indict a cabinet minister.',
        tags: ['institutional', 'dark'],
      },
      {
        id: 'thr-p6',
        text: 'A retired maritime salvage diver coerced into recovering a sunken black box before a hurricane makes landfall.',
        tags: ['time-pressure', 'solitary'],
      },
    ],
    inciting: [
      {
        id: 'thr-i1',
        text: 'A burner phone tucked inside the protagonist’s coat rings with a countdown timer and a live photo of their apartment.',
        tags: ['time-pressure', 'dark'],
      },
      {
        id: 'thr-i2',
        text: 'During a citywide blackout, a stranger slips an unmarked decryption key into the protagonist’s bag before disappearing into the subway.',
        tags: ['time-pressure', 'secret-identity'],
      },
      {
        id: 'thr-i3',
        text: 'The protagonist’s biometric identity is flagged at three international airports simultaneously—while they sit at home.',
        tags: ['secret-identity', 'institutional'],
      },
      {
        id: 'thr-i4',
        text: 'A routine safety inspection aboard a deep-sea oil rig uncovers a locked compartment humming with military sonar.',
        tags: ['dark', 'solitary'],
      },
      {
        id: 'thr-i5',
        text: 'A whistleblower’s dead-man switch emails half a cipher to the protagonist and the other half to the nation’s top prosecutor.',
        tags: ['institutional', 'time-pressure'],
      },
      {
        id: 'thr-i6',
        text: 'An armored convoy crashes outside a mountain clinic, leaving a handcuffed passenger begging not to call the police.',
        tags: ['high-fatality', 'time-pressure'],
      },
    ],
    conflict: [
      {
        id: 'thr-c1',
        text: 'A deniable black-ops syndicate controls city CCTV feeds, forcing the protagonist to navigate entirely off-grid.',
        tags: ['institutional', 'dark'],
        conflictArchetype: 'personVsSociety',
      },
      {
        id: 'thr-c2',
        text: 'An ice-cold fixer anticipates every escape route, staying one train stop behind while erasing every witness.',
        tags: ['high-fatality', 'time-pressure'],
        conflictArchetype: 'personVsPerson',
      },
      {
        id: 'thr-c3',
        text: 'An automated financial-contagion worm accelerates every hour, threatening to crash hospital grids by midnight.',
        tags: ['time-pressure'],
        conflictArchetype: 'personVsTechnology',
      },
      {
        id: 'thr-c4',
        text: 'Sleep deprivation and planted memory-altering sedatives make the protagonist question which allies are real.',
        tags: ['dark', 'intimate'],
        conflictArchetype: 'personVsSelf',
      },
      {
        id: 'thr-c5',
        text: 'A Category 4 hurricane seals off the coastal causeway while armed mercenaries sweep the flooded town block by block.',
        tags: ['time-pressure', 'high-fatality'],
        conflictArchetype: 'personVsNature',
      },
      {
        id: 'thr-c6',
        text: 'Two rival intelligence agencies hunt the same evidence—and neither wants the protagonist alive to testify.',
        tags: ['betrayal', 'institutional'],
        conflictArchetype: 'personVsUnknown',
      },
    ],
    twist: [
      {
        id: 'thr-t1',
        text: 'The protective handler guiding the protagonist over the radio is feeding their live GPS coordinates directly to the strike team.',
        tags: ['betrayal', 'dark'],
      },
      {
        id: 'thr-t2',
        text: 'The “victim” being rescued actually engineered the heist and used the protagonist to bypass biometric locks.',
        tags: ['betrayal', 'secret-identity'],
      },
      {
        id: 'thr-t3',
        text: 'The encrypted drive is completely empty—the real evidence was hidden in the metadata of the protagonist’s own phone call.',
        tags: ['secret-identity'],
      },
      {
        id: 'thr-t4',
        text: 'The ruthless assassin chasing them is secretly protecting the same witness and trying to force a public surrender.',
        tags: ['redemption', 'secret-identity'],
      },
      {
        id: 'thr-t5',
        text: 'The imminent attack is a distraction designed to shift security patrols away from a quiet judicial coup.',
        tags: ['institutional', 'time-pressure'],
      },
      {
        id: 'thr-t6',
        text: 'The protagonist discovers their own prior audit signature unwittingly authorized the lethal shipment two years ago.',
        tags: ['dark', 'redemption'],
      },
    ],
    ending: [
      {
        id: 'thr-e1',
        text: 'Razor-sharp justice: the live broadcast exposes the syndicate seconds before the kill-switch fires, triggering mass arrests.',
        tags: ['institutional', 'redemption'],
      },
      {
        id: 'thr-e2',
        text: 'Paranoid survival: the protagonist escapes under a clean passport, noticing a familiar coat across the crowded terminal.',
        tags: ['dark', 'secret-identity'],
        incompatibleTags: ['lighthearted'],
      },
      {
        id: 'thr-e3',
        text: 'Costly absolution: the threat is neutralized and innocent lives are saved, though the protagonist must vanish from their old life forever.',
        tags: ['redemption', 'dark'],
        incompatibleTags: ['lighthearted'],
      },
      {
        id: 'thr-e4',
        text: 'Triumphant whistleblowing: testifying before an open tribunal breaks the cover-up and restores the protagonist’s reputation.',
        tags: ['institutional', 'redemption'],
      },
      {
        id: 'thr-e5',
        text: 'Ice-cold stalemate: both sides destroy the weapon in the harbor, agreeing to an uneasy silence neither fully trusts.',
        tags: ['dark'],
      },
      {
        id: 'thr-e6',
        text: 'Dawn exhale: stepping out of the police perimeter as sirens fade, the protagonist finally reunites with their safe family.',
        tags: ['intimate', 'redemption'],
      },
    ],
  },

  historical: {
    protagonist: [
      {
        id: 'his-p1',
        text: 'A Renaissance Venetian glassmaker’s apprentice trying to smuggle a revolutionary telescope lens out of Murano.',
        tags: ['secret-identity', 'time-pressure'],
      },
      {
        id: 'his-p2',
        text: 'A Silk Road caravan interpreter determined to deliver an imperial peace seal before border garrisons mobilize.',
        tags: ['time-pressure', 'institutional'],
      },
      {
        id: 'his-p3',
        text: 'A 19th-century botanical illustrator aboard a surveying brig hoping to prove a rival scientist falsified expedition charts.',
        tags: ['institutional', 'redemption'],
      },
      {
        id: 'his-p4',
        text: 'A disinherited samurai-turned-ferryman tasked with escorting a young magistrate safely through bandit-held mountain passes.',
        tags: ['redemption', 'solitary'],
      },
      {
        id: 'his-p5',
        text: 'An Alexandrian scribe racing to copy irreplaceable astronomical scrolls before a naval siege reaches the harbor.',
        tags: ['time-pressure', 'institutional'],
      },
      {
        id: 'his-p6',
        text: 'A Victorian railway engineer determined to bridge an impossible alpine gorge despite sabotage from rival syndicates.',
        tags: ['institutional', 'time-pressure'],
      },
    ],
    inciting: [
      {
        id: 'his-i1',
        text: 'A shipwrecked diplomat arrives at port carrying half of a bronze safe-conduct tablet and whispers of a looming mutiny.',
        tags: ['time-pressure', 'betrayal'],
      },
      {
        id: 'his-i2',
        text: 'A sudden royal decree bans private printing presses overnight, putting the protagonist’s underground workshop under immediate raid.',
        tags: ['institutional', 'time-pressure'],
      },
      {
        id: 'his-i3',
        text: 'An eclipse halts a fierce border skirmish, revealing a hidden stone causeway leading to an abandoned treasury.',
        tags: ['cosmic'],
      },
      {
        id: 'his-i4',
        text: 'A coded telegraph message warns that the flagship expedition’s compass charts have been deliberately altered.',
        tags: ['betrayal', 'time-pressure'],
      },
      {
        id: 'his-i5',
        text: 'A famous navigator dies in an inn courtyard after entrusting their leather astrolabe and sealed map to the protagonist.',
        tags: ['secret-identity', 'dark'],
      },
      {
        id: 'his-i6',
        text: 'Monsoon floods sever the imperial post road, leaving only the protagonist’s small crew to carry vital medical supplies inland.',
        tags: ['time-pressure'],
      },
    ],
    conflict: [
      {
        id: 'his-c1',
        text: 'An ambitious admiralty envoy intercepts ports along the trade route to claim credit and silence witnesses.',
        tags: ['institutional', 'betrayal'],
        conflictArchetype: 'personVsSociety',
      },
      {
        id: 'his-c2',
        text: 'Unrelenting desert sandstorms and dwindling cistern water push the caravan toward mutiny miles from the oasis.',
        tags: ['time-pressure', 'high-fatality'],
        conflictArchetype: 'personVsNature',
      },
      {
        id: 'his-c3',
        text: 'A cunning privateer captain with an identical copy of the map anticipates every harbor stop along the coast.',
        tags: ['betrayal'],
        conflictArchetype: 'personVsPerson',
      },
      {
        id: 'his-c4',
        text: 'Loyalty to an old feudal oath clashes with the protagonist’s growing conscience over the suffering of ordinary villagers.',
        tags: ['intimate', 'redemption'],
        conflictArchetype: 'personVsSelf',
      },
      {
        id: 'his-c5',
        text: 'Suspicious port guilds blame the expedition’s strange astronomical instruments for a blight, locking down the harbor.',
        tags: ['institutional'],
        conflictArchetype: 'personVsSociety',
      },
      {
        id: 'his-c6',
        text: 'Uncharted reefs and magnetic iron shoals render compasses useless as winter fog closes around the expedition.',
        tags: ['time-pressure'],
        conflictArchetype: 'personVsUnknown',
      },
    ],
    twist: [
      {
        id: 'his-t1',
        text: 'The sealed peace treaty inside the courier satchel is actually a forged declaration of war planted by the court chancellor.',
        tags: ['betrayal', 'institutional'],
      },
      {
        id: 'his-t2',
        text: 'The supposedly ruthless pirate shadowing their ship is an undercover naval officer guarding the same vital cargo.',
        tags: ['secret-identity', 'redemption'],
      },
      {
        id: 'his-t3',
        text: 'The “lost city” on the chart is a thriving self-governing refuge that paid earlier explorers to keep it off imperial maps.',
        tags: ['institutional', 'redemption'],
      },
      {
        id: 'his-t4',
        text: 'The expedition’s quiet cabin steward is the missing royal heir traveling incognito to witness the frontier firsthand.',
        tags: ['secret-identity'],
      },
      {
        id: 'his-t5',
        text: 'The rival guild master did not sabotage the bridge for profit—they were hiding structural evidence of an ancient fault line.',
        tags: ['redemption'],
      },
      {
        id: 'his-t6',
        text: 'The priceless relic turns out to be a decoy; the true treasure is the ciphered agricultural almanac sewn into the lining.',
        tags: ['secret-identity', 'redemption'],
      },
    ],
    ending: [
      {
        id: 'his-e1',
        text: 'Sweeping adventure: the truth reaches court in time to avert war, and the crew sets sail for the next uncharted coast.',
        tags: ['redemption'],
        incompatibleTags: ['dark'],
      },
      {
        id: 'his-e2',
        text: 'Poignant legacy: the protagonist destroys the secret map to protect the hidden settlement, keeping only a single sketch.',
        tags: ['intimate', 'redemption'],
      },
      {
        id: 'his-e3',
        text: 'Hard-won honor: the disgraced name is cleared before the assembly, though the protagonist chooses the open road over noble titles.',
        tags: ['redemption', 'solitary'],
      },
      {
        id: 'his-e4',
        text: 'Bittersweet tide of history: the fragile peace holds for a generation, memorialized in a weathered bronze harbor plaque.',
        tags: ['intimate'],
      },
      {
        id: 'his-e5',
        text: 'Inventive triumph: the unveiled lens transforms navigation across the republic and earns the apprentice an independent guild charter.',
        tags: ['lighthearted', 'redemption'],
        incompatibleTags: ['high-fatality'],
      },
      {
        id: 'his-e6',
        text: 'Fireside legend: years later, travelers still debate whether the vanished caravan was real—until an elderly ferryman smiles.',
        tags: ['intimate', 'lighthearted'],
      },
    ],
  },

  comedy: {
    protagonist: [
      {
        id: 'com-p1',
        text: 'An overly earnest community-theater director desperate to stage a dignified gala without any props catching fire.',
        tags: ['lighthearted', 'low-stakes'],
      },
      {
        id: 'com-p2',
        text: 'A chronic people-pleasing wedding planner who accidentally double-books two fiercely feuding families into one chateau.',
        tags: ['lighthearted', 'time-pressure'],
      },
      {
        id: 'com-p3',
        text: 'A hopelessly polite museum guard who must recover a misplaced ceremonial sword before the curator returns from lunch.',
        tags: ['lighthearted', 'time-pressure', 'low-stakes'],
      },
      {
        id: 'com-p4',
        text: 'A washed-up trivia champion assembling a ragtag pub team to defeat their smug former roommate on live television.',
        tags: ['lighthearted', 'low-stakes'],
      },
      {
        id: 'com-p5',
        text: 'An anxious culinary blogger accidentally mistaken for an incognito Michelin inspector at a chaotic seaside resort.',
        tags: ['lighthearted', 'secret-identity'],
      },
      {
        id: 'com-p6',
        text: 'A frugal inventor whose “foolproof” smart-home prototype locks the entire neighborhood association inside a potluck.',
        tags: ['lighthearted', 'low-stakes'],
      },
    ],
    inciting: [
      {
        id: 'com-i1',
        text: 'A prize-winning show goat escapes into the mayor’s limousine ten minutes before the televised ribbon-cutting.',
        tags: ['lighthearted', 'time-pressure'],
      },
      {
        id: 'com-i2',
        text: 'An autocorrect typo on a citywide flyer promises “Free Alpaca Yoga & Tax Advice,” drawing three hundred eager strangers.',
        tags: ['lighthearted', 'low-stakes'],
      },
      {
        id: 'com-i3',
        text: 'The protagonist’s eccentric aunt leaves her fortune to whichever relative survives forty-eight hours running her chaotic cat café.',
        tags: ['lighthearted', 'time-pressure'],
      },
      {
        id: 'com-i4',
        text: 'A celebrity chef’s luggage gets swapped at baggage claim with the protagonist’s suitcase full of novelty rubber ducks.',
        tags: ['lighthearted', 'secret-identity'],
      },
      {
        id: 'com-i5',
        text: 'Trying to dodge a boring committee meeting, the protagonist accidentally gets elected chair of the town centennial parade.',
        tags: ['lighthearted', 'institutional'],
      },
      {
        id: 'com-i6',
        text: 'An overconfident lie told to impress visiting in-laws forces the protagonist to fake fluency in ballroom tango by Friday.',
        tags: ['lighthearted', 'secret-identity', 'time-pressure'],
      },
    ],
    conflict: [
      {
        id: 'com-c1',
        text: 'A hyper-competitive rival organizer sabotages every rehearsal with escalating petty pranks and bogus bylaw citations.',
        tags: ['lighthearted', 'low-stakes'],
        conflictArchetype: 'personVsPerson',
      },
      {
        id: 'com-c2',
        text: 'The protagonist’s own stubborn refusal to admit a tiny fib snowballs into a three-layer web of absurd disguises.',
        tags: ['lighthearted', 'secret-identity'],
        conflictArchetype: 'personVsSelf',
      },
      {
        id: 'com-c3',
        text: 'A rogue voice-assistant PA system misinterprets sarcastic comments as official orders, triggering sprinklers and confetti cannons.',
        tags: ['lighthearted', 'low-stakes'],
        conflictArchetype: 'personVsTechnology',
      },
      {
        id: 'com-c4',
        text: 'Rigid neighborhood bylaws and a clipboard-wielding inspector threaten to shut the whole event down over a two-inch banner error.',
        tags: ['lighthearted', 'institutional'],
        conflictArchetype: 'personVsSociety',
      },
      {
        id: 'com-c5',
        text: 'A sudden flock of fearless seagulls stages a coordinated heist on the outdoor banquet buffet right before judging.',
        tags: ['lighthearted', 'time-pressure'],
        conflictArchetype: 'personVsNature',
      },
      {
        id: 'com-c6',
        text: 'Every well-meaning friend recruited to “quietly fix things” brings an even wilder improvised backup plan.',
        tags: ['lighthearted', 'low-stakes'],
        conflictArchetype: 'personVsPerson',
      },
    ],
    twist: [
      {
        id: 'com-t1',
        text: 'The terrifying VIP judge actually hates stiff formalities and secretly adores the chaotic improvised version.',
        tags: ['lighthearted', 'redemption'],
      },
      {
        id: 'com-t2',
        text: 'The smug rival is also faking their credentials—and desperately needs the protagonist’s help to avoid getting caught.',
        tags: ['lighthearted', 'secret-identity'],
      },
      {
        id: 'com-t3',
        text: 'The “priceless lost artifact” was a fiberglass movie prop the whole time, while the real one was holding open the breakroom door.',
        tags: ['lighthearted', 'low-stakes'],
      },
      {
        id: 'com-t4',
        text: 'A livestream accidentally left running turns their disaster rehearsal into a heartwarming viral hit that sells out every ticket.',
        tags: ['lighthearted'],
      },
      {
        id: 'com-t5',
        text: 'The eccentric relative wasn’t testing business skills at all—they wanted the squabbling heirs to finally laugh together.',
        tags: ['lighthearted', 'intimate'],
      },
      {
        id: 'com-t6',
        text: 'The strict bylaw inspector turns out to be a closet community-theater superfan who steps in to rescue the final act.',
        tags: ['lighthearted', 'redemption'],
      },
    ],
    ending: [
      {
        id: 'com-e1',
        text: 'Joyful farce finale: dropping every pretense sparks genuine laughter, turning a near-disaster into the town’s favorite annual tradition.',
        tags: ['lighthearted', 'redemption'],
        incompatibleTags: ['dark', 'high-fatality'],
      },
      {
        id: 'com-e2',
        text: 'Heartfelt underdog win: they lose the shiny trophy on a technicality yet walk away with lifelong friends and a booming business.',
        tags: ['lighthearted', 'intimate'],
        incompatibleTags: ['dark'],
      },
      {
        id: 'com-e3',
        text: 'Cheeky callback gag: peace is restored—just as the prize goat strolls past the window wearing the mayor’s ceremonial sash.',
        tags: ['lighthearted', 'low-stakes'],
        incompatibleTags: ['dark'],
      },
      {
        id: 'com-e4',
        text: 'Unlikely alliance: former rivals team up to launch an even more ambitious venture, immediately bickering over the logo font.',
        tags: ['lighthearted'],
        incompatibleTags: ['high-fatality'],
      },
      {
        id: 'com-e5',
        text: 'Sweet honesty: confessing the original white lie earns unexpected applause and a genuinely earned second chance.',
        tags: ['lighthearted', 'redemption'],
      },
      {
        id: 'com-e6',
        text: 'Chaotic toast: the confetti cannon misfires one last time as everyone raises paper cups to surviving the weekend.',
        tags: ['lighthearted', 'low-stakes'],
      },
    ],
  },

  dystopia: {
    protagonist: [
      {
        id: 'dys-p1',
        text: 'A low-tier memory-redaction clerk who secretly hoards forbidden printed poems to remember their vanished sister.',
        tags: ['institutional', 'intimate'],
      },
      {
        id: 'dys-p2',
        text: 'A water-rationing courier navigating flooded lower tiers to earn enough civic credits for a clean-air permit.',
        tags: ['institutional', 'time-pressure'],
      },
      {
        id: 'dys-p3',
        text: 'A state-trained propaganda muralist who begins hiding microscopic resistance coordinates inside official billboards.',
        tags: ['institutional', 'secret-identity'],
      },
      {
        id: 'dys-p4',
        text: 'A biometric-drone mechanic who discovers how to spoof obedience collars and wants to smuggle their neighbors past the wall.',
        tags: ['institutional', 'redemption'],
      },
      {
        id: 'dys-p5',
        text: 'An obedient citizen-score auditor whose own spotless rating plummets overnight after questioning a routine erasure.',
        tags: ['institutional', 'dark'],
      },
      {
        id: 'dys-p6',
        text: 'An underground seed-keeper tending illegal heirloom crops inside a decommissioned subway tunnel.',
        tags: ['solitary', 'redemption'],
      },
    ],
    inciting: [
      {
        id: 'dys-i1',
        text: 'During a mandatory loyalty broadcast, an unedited frame flashes showing lush green forests beyond the supposedly “toxic” perimeter.',
        tags: ['institutional', 'secret-identity'],
      },
      {
        id: 'dys-i2',
        text: 'A routine district sweep marks the protagonist’s childhood friend for “civic relocation” within seventy-two hours.',
        tags: ['time-pressure', 'dark'],
      },
      {
        id: 'dys-i3',
        text: 'A downed surveillance zeppelin crashes into the scrapyard carrying unredacted blueprints of the city’s water monopoly.',
        tags: ['institutional', 'time-pressure'],
      },
      {
        id: 'dys-i4',
        text: 'The mandatory nightly sleep-broadcast glitches for ten seconds, letting an entire district wake up simultaneously.',
        tags: ['institutional'],
      },
      {
        id: 'dys-i5',
        text: 'A black-market radio picks up a rhythmic Morse pulse from an extinct sector the regime declared uninhabitable.',
        tags: ['time-pressure', 'solitary'],
      },
      {
        id: 'dys-i6',
        text: 'The protagonist is unexpectedly drafted into the elite Ministry of Truth—gaining access to the master deletion vault.',
        tags: ['institutional', 'secret-identity'],
      },
    ],
    conflict: [
      {
        id: 'dys-c1',
        text: 'An omnipresent civic-scoring bureau turns neighbors into informants, penalizing empathy with ration cuts.',
        tags: ['institutional', 'dark'],
        conflictArchetype: 'personVsSociety',
      },
      {
        id: 'dys-c2',
        text: 'Autonomous gait-recognition drones patrol every overpass, forcing resistance cells to communicate without screens or speech.',
        tags: ['institutional', 'time-pressure'],
        conflictArchetype: 'personVsTechnology',
      },
      {
        id: 'dys-c3',
        text: 'A charismatic Directorate prefect—once the protagonist’s academy classmate—hunts the underground network with ruthless precision.',
        tags: ['betrayal', 'dark'],
        conflictArchetype: 'personVsPerson',
      },
      {
        id: 'dys-c4',
        text: 'The regime’s comfort-compliance drugs dull grief so effectively that the protagonist battles their own urge to surrender.',
        tags: ['intimate', 'dark'],
        conflictArchetype: 'personVsSelf',
      },
      {
        id: 'dys-c5',
        text: 'Acidic dust storms choke the outer wasteland, leaving escapees only narrow seasonal windows to cross alive.',
        tags: ['time-pressure', 'high-fatality'],
        conflictArchetype: 'personVsNature',
      },
      {
        id: 'dys-c6',
        text: 'Splinter factions inside the rebellion argue over peaceful exposure versus blowing up the central power grid.',
        tags: ['betrayal', 'institutional'],
        conflictArchetype: 'personVsSociety',
      },
    ],
    twist: [
      {
        id: 'dys-t1',
        text: 'The underground resistance leader is funded by the Directorate itself to identify and round up dissenters every decade.',
        tags: ['betrayal', 'institutional', 'dark'],
      },
      {
        id: 'dys-t2',
        text: 'The “supreme council” died years ago—the entire surveillance state is running on an unpatched legacy rationing script.',
        tags: ['institutional'],
      },
      {
        id: 'dys-t3',
        text: 'The feared perimeter wall wasn’t built to keep citizens in—it was erected to hide how swiftly the outside world has already healed.',
        tags: ['redemption', 'institutional'],
      },
      {
        id: 'dys-t4',
        text: 'The protagonist’s vanished sibling is alive inside the Directorate’s archive wing, secretly sabotaging erasure quotas from within.',
        tags: ['secret-identity', 'intimate'],
      },
      {
        id: 'dys-t5',
        text: 'Shutting down the central surveillance tower will free the populace—but also disable the flood pumps protecting the lower wards.',
        tags: ['dark', 'time-pressure'],
      },
      {
        id: 'dys-t6',
        text: 'The compliance algorithm assigns its lowest trust rating to the High Director, triggering an unexpected automated coup.',
        tags: ['institutional'],
      },
    ],
    ending: [
      {
        id: 'dys-e1',
        text: 'Defiant spark: the perimeter gates open at sunrise as citizens step into wild grass carrying smuggled seeds and books.',
        tags: ['redemption'],
        incompatibleTags: ['high-fatality'],
      },
      {
        id: 'dys-e2',
        text: 'Sobering vigilance: the tyrant falls, yet the protagonist refuses a council seat to publish an independent press watching the new leaders.',
        tags: ['institutional', 'redemption'],
      },
      {
        id: 'dys-e3',
        text: 'Haunting resistance: the broadcast is cut after thirty seconds, but thousands of balconies light candles in silent reply.',
        tags: ['dark', 'intimate'],
        incompatibleTags: ['lighthearted'],
      },
      {
        id: 'dys-e4',
        text: 'Hard-won sanctuary: abandoning the metropolis, the small convoy joins a cooperative valley settlement beyond the ridge.',
        tags: ['intimate', 'redemption'],
      },
      {
        id: 'dys-e5',
        text: 'Stark cautionary note: the rebellion succeeds in seizing the tower—only to debate whether to keep the surveillance grid “temporarily.”',
        tags: ['dark', 'institutional'],
        incompatibleTags: ['lighthearted'],
      },
      {
        id: 'dys-e6',
        text: 'Quiet rebirth: rain washes away the faded propaganda murals, revealing the first unmonitored public mural painted by children.',
        tags: ['redemption', 'intimate'],
      },
    ],
  },
};

export const TOTAL_PLOT_ENTRIES = PLOT_GENRES.reduce(
  (sum, genre) =>
    sum +
    PLOT_POOLS[genre].protagonist.length +
    PLOT_POOLS[genre].inciting.length +
    PLOT_POOLS[genre].conflict.length +
    PLOT_POOLS[genre].twist.length +
    PLOT_POOLS[genre].ending.length,
  0
);

export const TOTAL_COMBINATIONS = PLOT_GENRES.reduce((sum, genre) => {
  const pool = PLOT_POOLS[genre];
  return (
    sum +
    pool.protagonist.length *
      pool.inciting.length *
      pool.conflict.length *
      pool.twist.length *
      pool.ending.length
  );
}, 0);

function areEntriesCompatible(a: PlotEntry, b: PlotEntry): boolean {
  if (a.incompatibleTags?.some((tag) => b.tags.includes(tag))) return false;
  if (b.incompatibleTags?.some((tag) => a.tags.includes(tag))) return false;
  return true;
}

function pickCompatibleEntry(
  pool: readonly PlotEntry[],
  selected: readonly PlotEntry[],
  avoidId?: string
): PlotEntry {
  const compatible = pool.filter((candidate) =>
    selected.every((existing) => areEntriesCompatible(candidate, existing))
  );
  const compatibleNonRepeat = avoidId
    ? compatible.filter((candidate) => candidate.id !== avoidId)
    : compatible;

  if (compatibleNonRepeat.length > 0) {
    return compatibleNonRepeat[randomInt(compatibleNonRepeat.length)];
  }
  if (compatible.length > 0) {
    return compatible[randomInt(compatible.length)];
  }
  const fallbackNonRepeat = avoidId ? pool.filter((candidate) => candidate.id !== avoidId) : pool;
  if (fallbackNonRepeat.length > 0) {
    return fallbackNonRepeat[randomInt(fallbackNonRepeat.length)];
  }
  return pool[randomInt(pool.length)];
}

function findEntryById(
  genre: PlotGenre,
  node: PlotNodeKey,
  id: string
): PlotEntry | undefined {
  return PLOT_POOLS[genre][node].find((entry) => entry.id === id);
}

export function resolvePlotRecord(record: PlotRecord): ResolvedPlot | null {
  if (!PLOT_GENRES.includes(record.genre)) return null;
  const protagonist = findEntryById(record.genre, 'protagonist', record.entryIds.protagonist);
  const inciting = findEntryById(record.genre, 'inciting', record.entryIds.inciting);
  const conflict = findEntryById(record.genre, 'conflict', record.entryIds.conflict);
  const twist = findEntryById(record.genre, 'twist', record.entryIds.twist);
  const ending = findEntryById(record.genre, 'ending', record.entryIds.ending);
  if (!protagonist || !inciting || !conflict || !twist || !ending) return null;

  return {
    id: record.id,
    createdAt: record.createdAt,
    genre: record.genre,
    conflictArchetype: conflict.conflictArchetype ?? 'personVsPerson',
    nodes: { protagonist, inciting, conflict, twist, ending },
  };
}

export function generatePlot(options: {
  genreFilter: GenreFilter;
  current: ResolvedPlot | null;
  lockedNodes: readonly PlotNodeKey[];
  rerollOnly?: PlotNodeKey;
}): ResolvedPlot {
  const { genreFilter, current, lockedNodes, rerollOnly } = options;

  // 若单独重随某节点或存在锁定节点且当前题材匹配筛选条件，则保持当前题材以维持因果一致
  const canKeepCurrentGenre =
    current !== null && (genreFilter === 'all' || genreFilter === current.genre);
  const hasLocks = lockedNodes.length > 0;

  let genre: PlotGenre;
  if (rerollOnly && current) {
    genre = current.genre;
  } else if (hasLocks && canKeepCurrentGenre && current) {
    genre = current.genre;
  } else if (genreFilter !== 'all') {
    genre = genreFilter;
  } else {
    genre = PLOT_GENRES[randomInt(PLOT_GENRES.length)];
  }

  const keepSet = new Set<PlotNodeKey>();
  if (current && current.genre === genre) {
    if (rerollOnly) {
      for (const node of PLOT_NODES) {
        if (node !== rerollOnly) keepSet.add(node);
      }
    } else {
      for (const node of lockedNodes) {
        keepSet.add(node);
      }
    }
  }

  const pool = PLOT_POOLS[genre];
  const chosen: Partial<Record<PlotNodeKey, PlotEntry>> = {};
  const selectedList: PlotEntry[] = [];

  // 先放入保持不变的节点，作为因果约束矩阵的锚点
  for (const node of PLOT_NODES) {
    if (keepSet.has(node) && current) {
      const preserved = current.nodes[node];
      chosen[node] = preserved;
      selectedList.push(preserved);
    }
  }

  // 再无偏抽样其余未锁定节点并过滤逻辑冲突搭配
  for (const node of PLOT_NODES) {
    if (chosen[node]) continue;
    const avoidId = current && current.genre === genre ? current.nodes[node].id : undefined;
    const picked = pickCompatibleEntry(pool[node], selectedList, avoidId);
    chosen[node] = picked;
    selectedList.push(picked);
  }

  const nodes = chosen as Record<PlotNodeKey, PlotEntry>;
  const id = `plot-${Date.now().toString(36)}-${randomInt(0x100000).toString(36)}`;

  return {
    id,
    createdAt: Date.now(),
    genre,
    conflictArchetype: nodes.conflict.conflictArchetype ?? 'personVsPerson',
    nodes,
  };
}

export function toPlotRecord(plot: ResolvedPlot): PlotRecord {
  return {
    id: plot.id,
    createdAt: plot.createdAt,
    genre: plot.genre,
    entryIds: {
      protagonist: plot.nodes.protagonist.id,
      inciting: plot.nodes.inciting.id,
      conflict: plot.nodes.conflict.id,
      twist: plot.nodes.twist.id,
      ending: plot.nodes.ending.id,
    },
  };
}
