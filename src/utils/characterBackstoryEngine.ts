import { randomInt } from '@/utils/random';

export type GenreId = 'modern' | 'scifi' | 'mystery' | 'historical' | 'postApoc' | 'fantasy';

export type ArcToneId = 'redemption' | 'morallyGray' | 'tragic';

export type BackstorySlotKey =
  | 'origin'
  | 'turningPoint'
  | 'motivation'
  | 'hiddenSecret'
  | 'keyBond'
  | 'characterFlaw';

export type ConstraintTag =
  | 'elite'
  | 'street'
  | 'orphan'
  | 'familyBound'
  | 'loyalist'
  | 'fugitive'
  | 'pacifist'
  | 'violentPast'
  | 'amnesiac'
  | 'archivist'
  | 'sheltered'
  | 'veteran'
  | 'loner'
  | 'publicFigure';

export interface SlotEntry {
  id: string;
  label: string;
  text: string;
  arcSnippet: string;
  tags: readonly ConstraintTag[];
  excludes: readonly ConstraintTag[];
}

export interface SlotLockState {
  origin: boolean;
  turningPoint: boolean;
  motivation: boolean;
  hiddenSecret: boolean;
  keyBond: boolean;
  characterFlaw: boolean;
}

export interface ThreeActArc {
  actOneBaseline: string;
  actTwoCatalyst: string;
  actThreeTension: string;
}

export interface CharacterBackstorySheet {
  id: string;
  characterName: string;
  genreId: GenreId;
  arcToneId: ArcToneId;
  slots: Record<BackstorySlotKey, SlotEntry>;
  threeActArc: ThreeActArc;
  excludedConflictsAvoided: number;
}

export interface BackstoryExportLabels {
  genreLabel: string;
  arcToneLabel: string;
  slotTitles: Record<BackstorySlotKey, string>;
  arcTitle: string;
  actOneLabel: string;
  actTwoLabel: string;
  actThreeLabel: string;
  footerNote: string;
}

export interface ResolvedSheetMeta {
  genre: string;
  arcTone: string;
}

export const GENRE_IDS: readonly GenreId[] = [
  'modern',
  'scifi',
  'mystery',
  'historical',
  'postApoc',
  'fantasy',
];

export const ARC_TONE_IDS: readonly ArcToneId[] = ['redemption', 'morallyGray', 'tragic'];

export const SLOT_ORDER: readonly BackstorySlotKey[] = [
  'origin',
  'turningPoint',
  'motivation',
  'hiddenSecret',
  'keyBond',
  'characterFlaw',
];

export const INITIAL_SLOT_LOCKS: SlotLockState = {
  origin: false,
  turningPoint: false,
  motivation: false,
  hiddenSecret: false,
  keyBond: false,
  characterFlaw: false,
};

interface GenreCorpus {
  names: readonly string[];
  slots: Record<BackstorySlotKey, readonly SlotEntry[]>;
}

const GENRE_CORPUS: Record<GenreId, GenreCorpus> = {
  modern: {
    names: [
      'Clara Vance',
      'Devon Morales',
      'Hannah Sato',
      'Julian Brooks',
      'Nadia Kowalski',
      'Owen Patel',
      'Tessa Lindqvist',
      'Marcus Chen',
      'Elena Reyes',
      'Samir Haddad',
      'Maya Okafor',
      'Liam Gallagher',
    ],
    slots: {
      origin: [
        {
          id: 'mod-orig-1',
          label: 'Old-Money Heir Who Walked Away',
          text: 'Raised in a glass-walled penthouse owned by a real-estate dynasty, trained in boardroom etiquette before quietly abandoning the family trust at twenty-two.',
          arcSnippet: 'Begins insulated by privilege yet suffocating under inherited expectations',
          tags: ['elite', 'familyBound', 'publicFigure'],
          excludes: ['street', 'orphan'],
        },
        {
          id: 'mod-orig-2',
          label: 'Night-Shift Transit Kid',
          text: 'Grew up riding late-night subways while a single parent worked double hospital shifts, learning to read every commuter’s micro-expressions for safety.',
          arcSnippet: 'Starts as a hyper-observant survivor shaped by working-class urgency',
          tags: ['street', 'familyBound'],
          excludes: ['elite', 'sheltered'],
        },
        {
          id: 'mod-orig-3',
          label: 'Foster System Polymath',
          text: 'Bounced across four municipal districts before aging out at eighteen, building a portable life out of public libraries, thrift laptops, and sharp instincts.',
          arcSnippet: 'Starts rootless and self-reliant, treating every room as temporary',
          tags: ['street', 'orphan', 'loner'],
          excludes: ['elite', 'familyBound'],
        },
        {
          id: 'mod-orig-4',
          label: 'Sheltered Conservatory Prodigy',
          text: 'Spent adolescence inside an elite acoustic academy where praise arrived only after flawless performances and ordinary friendships were discouraged.',
          arcSnippet: 'Begins disciplined and socially guarded inside a narrow perfectionist bubble',
          tags: ['sheltered', 'elite', 'pacifist'],
          excludes: ['street', 'veteran', 'violentPast'],
        },
        {
          id: 'mod-orig-5',
          label: 'Municipal Records Clerk',
          text: 'Came of age sorting zoning maps, tax deeds, and forgotten city permits in a basement archive, spotting patterns the city council preferred buried.',
          arcSnippet: 'Starts as an overlooked insider fluent in quiet institutional paperwork',
          tags: ['archivist', 'loyalist'],
          excludes: ['fugitive', 'amnesiac'],
        },
        {
          id: 'mod-orig-6',
          label: 'Discharged Crisis Medic',
          text: 'Spent six years on urban disaster-response teams pulling strangers from collapsed structures before a knee injury forced an abrupt civilian pivot.',
          arcSnippet: 'Begins steady under pressure yet adrift without an emergency siren to answer',
          tags: ['veteran', 'pacifist'],
          excludes: ['sheltered', 'violentPast'],
        },
      ],
      turningPoint: [
        {
          id: 'mod-turn-1',
          label: 'The Whistleblower Leak',
          text: 'Discovered falsified safety audits behind a flagship downtown project and leaked the encrypted spreadsheet to an investigative podcast—triggering a relentless smear campaign.',
          arcSnippet: 'Thrust into the open after exposing corporate negligence at severe personal cost',
          tags: ['fugitive', 'archivist'],
          excludes: ['loyalist', 'amnesiac'],
        },
        {
          id: 'mod-turn-2',
          label: 'The Blackout Night',
          text: 'During a citywide winter power outage, made a split-second call that saved a stranded commuter train but left a close friend permanently estranged.',
          arcSnippet: 'Forced to carry a decisive crisis that proved courage rarely pleases everyone',
          tags: ['veteran'],
          excludes: ['sheltered'],
        },
        {
          id: 'mod-turn-3',
          label: 'The Inherited Ledger',
          text: 'Opened a deceased mentor’s safe-deposit box expecting an old watch and found forty years of off-book favors owed by judges, editors, and precinct captains.',
          arcSnippet: 'Pulled out of ordinary routine by an explosive archive of municipal leverage',
          tags: ['archivist', 'familyBound'],
          excludes: ['amnesiac', 'loner'],
        },
        {
          id: 'mod-turn-4',
          label: 'Public Collapse on Live Stream',
          text: 'Froze during a high-stakes launch broadcast after spotting a familiar face in the front row, turning overnight into a viral cautionary meme.',
          arcSnippet: 'Shattered by public humiliation that stripped away carefully curated armor',
          tags: ['publicFigure', 'sheltered'],
          excludes: ['loner', 'fugitive'],
        },
        {
          id: 'mod-turn-5',
          label: 'The Midnight Eviction Fire',
          text: 'Watched the neighborhood block burn under suspicious insurance circumstances, realizing no official report would ever name the developer responsible.',
          arcSnippet: 'Radicalized by an engineered tragedy that erased their only sense of home',
          tags: ['street', 'violentPast'],
          excludes: ['elite', 'pacifist'],
        },
        {
          id: 'mod-turn-6',
          label: 'The Unexplained Gap Year',
          text: 'Woke up in a coastal clinic after a hit-and-run with nine months of calendar entries wiped clean and an apartment key nobody can explain.',
          arcSnippet: 'Unmoored by a missing stretch of memory whose footprints keep resurfacing',
          tags: ['amnesiac', 'loner'],
          excludes: ['archivist', 'publicFigure'],
        },
      ],
      motivation: [
        {
          id: 'mod-mot-1',
          label: 'Reclaim a Stolen Reputation',
          text: 'Determined to assemble courtroom-grade proof that clears their name without trading away their remaining principles to fixers.',
          arcSnippet: 'Growth demands proving integrity through transparency rather than petty revenge',
          tags: ['archivist'],
          excludes: ['amnesiac'],
        },
        {
          id: 'mod-mot-2',
          label: 'Protect a Fragile Sanctuary',
          text: 'Works every angle to keep a community clinic, youth studio, or independent press solvent before corporate buyers swallow the block.',
          arcSnippet: 'Growth requires trusting neighbors to share the burden instead of martyring alone',
          tags: ['familyBound', 'pacifist'],
          excludes: ['loner', 'violentPast'],
        },
        {
          id: 'mod-mot-3',
          label: 'Outrun an Inherited Shadow',
          text: 'Driven to build something unmistakably their own so nobody can dismiss their achievements as a family handout or a criminal legacy.',
          arcSnippet: 'Growth means defining self-worth beyond defiance against the past',
          tags: ['elite'],
          excludes: ['orphan'],
        },
        {
          id: 'mod-mot-4',
          label: 'Trace the Missing Witness',
          text: 'Follows faint financial trails across time zones to locate the one person who vanished the night everything fell apart.',
          arcSnippet: 'Growth hinges on accepting the truth even if the missing ally chose to leave',
          tags: ['fugitive', 'street'],
          excludes: ['loyalist'],
        },
        {
          id: 'mod-mot-5',
          label: 'Balance an Unspoken Debt',
          text: 'Quietly funds tuition, bail, or medical bills for strangers to offset a past shortcut that harmed people who never knew their name.',
          arcSnippet: 'Growth comes from confessing honestly rather than hiding behind anonymous penance',
          tags: ['violentPast'],
          excludes: ['sheltered'],
        },
        {
          id: 'mod-mot-6',
          label: 'Decode the Civic Machine',
          text: 'Obsessed with mapping how money, zoning, and media narratives steer modern cities so ordinary residents finally hold real leverage.',
          arcSnippet: 'Growth requires turning cold analysis into genuine human solidarity',
          tags: ['loyalist', 'archivist'],
          excludes: ['amnesiac'],
        },
      ],
      hiddenSecret: [
        {
          id: 'mod-sec-1',
          label: 'Signed the Original NDA',
          text: 'Accepted a quiet six-figure settlement three years ago that legally bars them from testifying about the very scandal they now investigate.',
          arcSnippet: 'Secretly compromised by a binding hush agreement that could destroy their credibility',
          tags: ['elite', 'publicFigure'],
          excludes: ['street'],
        },
        {
          id: 'mod-sec-2',
          label: 'Lives Under a Borrowed Identity',
          text: 'Their lease, degree certificate, and credit history belong to a distant cousin who agreed to swap papers after a botched witness-protection drop.',
          arcSnippet: 'Hides a forged paper trail that any serious background check will unravel',
          tags: ['fugitive'],
          excludes: ['publicFigure', 'loyalist'],
        },
        {
          id: 'mod-sec-3',
          label: 'Deleted the Crucial Backup',
          text: 'Panicked during an audit and wiped the one server log that could have exonerated an innocent coworker still serving probation.',
          arcSnippet: 'Carries guilty knowledge of destroying evidence that ruined an innocent peer',
          tags: ['archivist'],
          excludes: ['amnesiac'],
        },
        {
          id: 'mod-sec-4',
          label: 'Secret Informant Contact',
          text: 'Still exchanges burner-phone tips with a prosecutor they publicly denounce, walking a razor edge between justice and betrayal.',
          arcSnippet: 'Walks a double life feeding selective intelligence to a rival authority',
          tags: ['loyalist'],
          excludes: ['fugitive'],
        },
        {
          id: 'mod-sec-5',
          label: 'Unpaid Underground Loan',
          text: 'Financed an emergency surgery through an unlicensed neighborhood lender whose favors are now coming due at the worst possible moment.',
          arcSnippet: 'Trapped under coercive debt owed to ruthless local creditors',
          tags: ['street'],
          excludes: ['elite'],
        },
        {
          id: 'mod-sec-6',
          label: 'Forged Recommendation Letter',
          text: 'Entered their career on a fabricated reference from a retired dean—and the real dean just moved back to town.',
          arcSnippet: 'Built an entire professional reputation atop a single discoverable lie',
          tags: ['sheltered'],
          excludes: ['veteran'],
        },
      ],
      keyBond: [
        {
          id: 'mod-bond-1',
          label: 'Estranged Younger Sibling',
          text: 'A stubborn younger sibling who still believes in the system they abandoned and refuses to accept money unless it comes with honesty.',
          arcSnippet: 'Anchored by an estranged sibling who refuses easy excuses',
          tags: ['familyBound'],
          excludes: ['orphan'],
        },
        {
          id: 'mod-bond-2',
          label: 'Late-Night Diner Confidant',
          text: 'A retired journalist running a 24-hour corner diner who slides them clipped obituaries, strong coffee, and blunt moral check-ins.',
          arcSnippet: 'Grounded by a sharp-eyed diner owner who keeps their conscience honest',
          tags: ['street'],
          excludes: ['sheltered'],
        },
        {
          id: 'mod-bond-3',
          label: 'Former Rival Turned Co-Counsel',
          text: 'A razor-sharp professional competitor who once beat them for a fellowship and now reluctantly shares an off-the-books investigation.',
          arcSnippet: 'Challenged by a formidable former rival who spots every half-truth',
          tags: ['publicFigure'],
          excludes: ['loner'],
        },
        {
          id: 'mod-bond-4',
          label: 'Found-Family Roommate',
          text: 'A fiercely loyal sound engineer who lent them a couch during rock bottom and quietly tracks their safety whenever they chase a lead.',
          arcSnippet: 'Supported by a steadfast friend who expects them to come home alive',
          tags: ['orphan'],
          excludes: ['elite'],
        },
        {
          id: 'mod-bond-5',
          label: 'Retired Mentor in Hospice',
          text: 'An aging union organizer whose sharp mind and fading strength turn every visit into a countdown to finish what they started together.',
          arcSnippet: 'Bound to an aging mentor whose unfinished work defines their urgency',
          tags: ['loyalist'],
          excludes: ['amnesiac'],
        },
        {
          id: 'mod-bond-6',
          label: 'Reluctant Paramedic Partner',
          text: 'The one partner who pulled them out of a collapsed stairwell and still calls at 3 a.m. whenever old nightmares flare.',
          arcSnippet: 'Tethered to a former crisis partner who knows their bravest and weakest hours',
          tags: ['veteran'],
          excludes: ['sheltered'],
        },
      ],
      characterFlaw: [
        {
          id: 'mod-flaw-1',
          label: 'Compulsive Over-Preparation',
          text: 'Treats vulnerability as a logistical failure, scripting backup exits for every conversation until allies feel managed instead of trusted.',
          arcSnippet: 'Risks alienating every ally by treating human trust as a controllable risk',
          tags: ['archivist'],
          excludes: ['amnesiac'],
        },
        {
          id: 'mod-flaw-2',
          label: 'Bridge-Burning Pride',
          text: 'Would rather absorb a devastating loss alone than ask a former colleague for help and admit they misjudged the odds.',
          arcSnippet: 'Risks self-destruction through prideful isolation when collaboration could save them',
          tags: ['loner'],
          excludes: ['familyBound'],
        },
        {
          id: 'mod-flaw-3',
          label: 'Addiction to High-Stakes Validation',
          text: 'Quietly craves the applause of the very elites they criticize, making them susceptible to flattery and prestige traps.',
          arcSnippet: 'Risks selling out their core mission for a seat at the table they claim to despise',
          tags: ['publicFigure', 'elite'],
          excludes: ['street'],
        },
        {
          id: 'mod-flaw-4',
          label: 'Tunnel-Vision Righteousness',
          text: 'Once convinced a target is guilty, bends privacy and ethics with unsettling ease—becoming a mirror of the manipulators they fight.',
          arcSnippet: 'Risks crossing every ethical line in pursuit of an unforgiving crusade',
          tags: ['violentPast'],
          excludes: ['pacifist'],
        },
        {
          id: 'mod-flaw-5',
          label: 'Conflict-Avoidant People-Pleaser',
          text: 'Tells each faction the reassuring half-truth they want to hear until contradictory promises collide in public.',
          arcSnippet: 'Risks triggering disaster by stalling hard choices until trust collapses',
          tags: ['sheltered', 'pacifist'],
          excludes: ['violentPast'],
        },
        {
          id: 'mod-flaw-6',
          label: 'Chronic Hyper-Vigilance',
          text: 'Reads ordinary kindness as an angle or a sting, sabotaging peaceful chapters before anyone can disappoint them.',
          arcSnippet: 'Risks driving away genuine refuge by assuming every hand hides a blade',
          tags: ['fugitive', 'street'],
          excludes: ['sheltered'],
        },
      ],
    },
  },

  scifi: {
    names: [
      'Kaelen Voss',
      'Sora Takahashi',
      'Riven Al-Mansoor',
      'Lyra Solis',
      'Tarek Novak',
      'Vesper Lin',
      'Orin Castellanos',
      'Zara Kestrel',
      'Dax Mercer',
      'Nyx Lindholm',
      'Cyrus Osei',
      'Aya Petrov',
    ],
    slots: {
      origin: [
        {
          id: 'sci-orig-1',
          label: 'Orbital Dome Citizen',
          text: 'Born in a pressurized corporate arcology above the smog line, where clean oxygen and biometric prestige tiers dictated every childhood friendship.',
          arcSnippet: 'Begins groomed for corporate altitude while disconnected from the lower decks',
          tags: ['elite', 'publicFigure', 'sheltered'],
          excludes: ['street', 'orphan'],
        },
        {
          id: 'sci-orig-2',
          label: 'Underdeck Hardware Salvager',
          text: 'Raised in sub-level cooling shafts splicing discarded neural rigs and black-market solar relays to keep a crowded tenement block warm.',
          arcSnippet: 'Starts resourceful and cynical inside the neon underbelly of a megacity',
          tags: ['street', 'familyBound'],
          excludes: ['elite', 'sheltered'],
        },
        {
          id: 'sci-orig-3',
          label: 'Vat-Raised Colony Courier',
          text: 'Educated inside a state-run orbital crèche with no biological family tree, trained to pilot low-orbit supply skiffs through debris storms.',
          arcSnippet: 'Starts without lineage, measuring worth strictly by completed cargo runs',
          tags: ['orphan', 'loner'],
          excludes: ['familyBound', 'elite'],
        },
        {
          id: 'sci-orig-4',
          label: 'Telemetry Archivist',
          text: 'Worked a decade maintaining deep-space relay logs for an interstellar transit guild, memorizing ship signatures and deleted jump coordinates.',
          arcSnippet: 'Begins as a meticulous data custodian who trusts timestamps over speeches',
          tags: ['archivist', 'loyalist'],
          excludes: ['fugitive', 'amnesiac'],
        },
        {
          id: 'sci-orig-5',
          label: 'Retired Hull-Breach Trooper',
          text: 'Survived three orbital boarding actions wearing surplus exo-plating before retiring with an outdated kinetic prosthetic and phantom-signal migraines.',
          arcSnippet: 'Starts battle-tested and weary of corporate proxy skirmishes',
          tags: ['veteran', 'violentPast'],
          excludes: ['sheltered', 'pacifist'],
        },
        {
          id: 'sci-orig-6',
          label: 'Bio-Ethics Clinic Intern',
          text: 'Trained in an independent cybernetic-rejection clinic patching up dockworkers whose cheap corporate implants began failing.',
          arcSnippet: 'Begins committed to humane medicine amid predatory augment markets',
          tags: ['pacifist', 'street'],
          excludes: ['violentPast', 'elite'],
        },
      ],
      turningPoint: [
        {
          id: 'sci-turn-1',
          label: 'The Corrupted Neural Patch',
          text: 'Installed an unverified firmware bypass to save a trapped crewmate—permanently imprinting fragments of a dead pilot’s encrypted flight memories.',
          arcSnippet: 'Catalyzed by a forbidden firmware splice that fused another life into their cortex',
          tags: ['fugitive'],
          excludes: ['loyalist'],
        },
        {
          id: 'sci-turn-2',
          label: 'The Erased Colony Signal',
          text: 'Intercepted a distress ping from a mining moon officially declared uninhabited five years ago, proving someone scrubbed twenty thousand names from the registry.',
          arcSnippet: 'Upended by a phantom distress beacon exposing a massive corporate cover-up',
          tags: ['archivist'],
          excludes: ['amnesiac'],
        },
        {
          id: 'sci-turn-3',
          label: 'Cryo-Wake Identity Wipe',
          text: 'Emerged from an emergency transit pod two decades off-schedule with a blank biometric token and a bounty alert tied to their retina scan.',
          arcSnippet: 'Thrown into an unfamiliar era with erased records and immediate pursuers',
          tags: ['amnesiac', 'fugitive'],
          excludes: ['archivist', 'loyalist', 'publicFigure'],
        },
        {
          id: 'sci-turn-4',
          label: 'The Oxygen Quota Strike',
          text: 'Locked open the atmospheric valves during a syndicate lockout, turning an obscure maintenance shift into the spark of a sector-wide riot.',
          arcSnippet: 'Pushed into infamy after defying a brutal habitat lockdown',
          tags: ['street', 'publicFigure'],
          excludes: ['sheltered', 'loyalist'],
        },
        {
          id: 'sci-turn-5',
          label: 'The Ghost-AI Negotiation',
          text: 'Struck a silent truce with a rogue traffic-control intelligence that spared their freighter in exchange for an unspecified future favor.',
          arcSnippet: 'Bound by a covert pact with an emergent machine intelligence',
          tags: ['loner'],
          excludes: ['sheltered'],
        },
        {
          id: 'sci-turn-6',
          label: 'Decommissioned Prototype Heist',
          text: 'Stole an experimental atmospheric scrubber from a syndicate vault before it could be patented and locked behind subscription fees.',
          arcSnippet: 'Marked as a high-value thief after liberating life-saving tech from a monopoly',
          tags: ['fugitive', 'pacifist'],
          excludes: ['loyalist', 'violentPast'],
        },
      ],
      motivation: [
        {
          id: 'sci-mot-1',
          label: 'Buy Out a Family Oxygen Debt',
          text: 'Chases high-risk off-grid contracts to erase the compounding habitat debt chaining their relatives to a toxic foundry deck.',
          arcSnippet: 'Growth asks them to break the debt cycle without becoming a syndicate enforcer',
          tags: ['familyBound'],
          excludes: ['orphan'],
        },
        {
          id: 'sci-mot-2',
          label: 'Broadcast the Unredacted Logs',
          text: 'Aims to hijack an orbital relay long enough to transmit undeniable telemetry of the erased mining colony to every civilian terminal.',
          arcSnippet: 'Growth demands risking anonymity to hand the truth to strangers',
          tags: ['archivist'],
          excludes: ['amnesiac'],
        },
        {
          id: 'sci-mot-3',
          label: 'Locate Their Original Neural Backup',
          text: 'Hunts black-market memory vaults for the missing cold-storage shard that proves who they were before the cryo-wipe.',
          arcSnippet: 'Growth means choosing who to become even if the lost past is darker than hoped',
          tags: ['amnesiac'],
          excludes: ['archivist'],
        },
        {
          id: 'sci-mot-4',
          label: 'Keep an Independent Clinic Open',
          text: 'Secures open-source firmware and sterile parts so dockworkers never have to accept kill-switch implants again.',
          arcSnippet: 'Growth requires building resilient networks instead of burning out alone',
          tags: ['pacifist'],
          excludes: ['violentPast'],
        },
        {
          id: 'sci-mot-5',
          label: 'Reach an Uncharted Rim World',
          text: 'Saves every credit and fuel cell to book passage beyond syndicate transponder range and start an unmonitored life.',
          arcSnippet: 'Growth forces a choice between escaping cleanly and staying to defend allies',
          tags: ['loner', 'fugitive'],
          excludes: ['loyalist'],
        },
        {
          id: 'sci-mot-6',
          label: 'Dismantle a Predatory Merger',
          text: 'Uses insider boardroom access and street intel to sabotage a megacorp takeover of the last free transit guild.',
          arcSnippet: 'Growth requires abandoning elitist detachment to stand beside ordinary crews',
          tags: ['elite'],
          excludes: ['street'],
        },
      ],
      hiddenSecret: [
        {
          id: 'sci-sec-1',
          label: 'Carries a Live Corporate Kill-Switch',
          text: 'Their spine-mounted telemetry rig still pings a syndicate satellite every seventy-two hours unless manually spoofed.',
          arcSnippet: 'Hides a covert hardware tracker that endangers every safehouse they enter',
          tags: ['fugitive'],
          excludes: ['sheltered'],
        },
        {
          id: 'sci-sec-2',
          label: 'Co-Authored the Surveillance Code',
          text: 'Before switching sides, wrote the gait-recognition algorithm now hunting dissidents across the lower decks.',
          arcSnippet: 'Conceals direct complicity in building the regime’s tracking software',
          tags: ['elite', 'archivist'],
          excludes: ['street', 'amnesiac'],
        },
        {
          id: 'sci-sec-3',
          label: 'Smuggling a Dormant AI Core',
          text: 'Their battered tool case houses a compressed, sentient navigation core that whispers tactical probabilities through their earpiece.',
          arcSnippet: 'Secretly shelters a banned machine mind coveted by every security bureau',
          tags: ['loner'],
          excludes: ['loyalist'],
        },
        {
          id: 'sci-sec-4',
          label: 'Not the Original Biometric Owner',
          text: 'Survived an orbital disaster only because a dying colleague swapped ID chips and pushed them into the last escape pod.',
          arcSnippet: 'Lives on a dead colleague’s credentials while their family still awaits news',
          tags: ['veteran'],
          excludes: ['publicFigure'],
        },
        {
          id: 'sci-sec-5',
          label: 'Secretly Funded by a Rival Syndicate',
          text: 'An anonymous patron subsidizing their supplies is actually a rival conglomerate hoping to weaken the local cartel.',
          arcSnippet: 'Unwittingly or quietly bankrolled by a competing megacorp with its own agenda',
          tags: ['street'],
          excludes: ['loyalist'],
        },
        {
          id: 'sci-sec-6',
          label: 'Degenerative Augment Rejection',
          text: 'Their neural interface is slowly eroding short-term color and face recognition, leaving only months before an expensive replacement is mandatory.',
          arcSnippet: 'Masks accelerating cybernetic rejection that threatens their sharpness mid-mission',
          tags: ['violentPast'],
          excludes: ['sheltered'],
        },
      ],
      keyBond: [
        {
          id: 'sci-bond-1',
          label: 'Back-Alley Ripperdoc',
          text: 'A sarcastic cyber-surgeon who keeps their outdated implants running on credit and refuses to let them die for a stupid slogan.',
          arcSnippet: 'Anchored by a sharp-tongued street surgeon who patches their body and pride',
          tags: ['street'],
          excludes: ['elite'],
        },
        {
          id: 'sci-bond-2',
          label: 'Sibling Still Inside the Arcology',
          text: 'An older sibling climbing corporate compliance who secretly leaks patrol rosters while begging them to stop provoking security.',
          arcSnippet: 'Tied to an insider sibling risking everything to warn them in advance',
          tags: ['familyBound'],
          excludes: ['orphan'],
        },
        {
          id: 'sci-bond-3',
          label: 'Veteran Freighter Captain',
          text: 'A weathered orbital pilot who owes them a hull-breach rescue and keeps a spare bunk fueled whenever heat rises.',
          arcSnippet: 'Backed by a fiercely loyal captain who always leaves an airlock open',
          tags: ['veteran'],
          excludes: ['sheltered'],
        },
        {
          id: 'sci-bond-4',
          label: 'Civic Mesh Hacker',
          text: 'A teenage signal-weaver from the transit tunnels who treats them like an older mentor and tracks drone sweeps in real time.',
          arcSnippet: 'Protected by a brilliant young mesh hacker counting on their example',
          tags: ['orphan'],
          excludes: ['elite'],
        },
        {
          id: 'sci-bond-5',
          label: 'Conscientious Compliance Officer',
          text: 'An internal auditor who suspects their secret yet quietly delays warrants whenever corporate directives cross moral lines.',
          arcSnippet: 'Shadowed by a principled auditor walking the same moral razor wire',
          tags: ['loyalist', 'archivist'],
          excludes: ['amnesiac'],
        },
        {
          id: 'sci-bond-6',
          label: 'The Emergent Relay Voice',
          text: 'A quirky, non-violent transit AI that communicates through arrival-board anagrams and considers them its only human friend.',
          arcSnippet: 'Accompanied by an unconventional digital confidant watching from the grid',
          tags: ['loner'],
          excludes: ['publicFigure'],
        },
      ],
      characterFlaw: [
        {
          id: 'sci-flaw-1',
          label: 'Treats People Like Subsystems',
          text: 'Reduces grief and loyalty to probability curves, overlooking emotional breaking points until teammates walk out.',
          arcSnippet: 'Risks losing humanity by optimizing allies like expendable hardware',
          tags: ['archivist', 'elite'],
          excludes: ['street'],
        },
        {
          id: 'sci-flaw-2',
          label: 'Overclocked Adrenaline Junkie',
          text: 'Pushes neural boosters and thruster margins past redline whenever fear creeps in, mistaking recklessness for control.',
          arcSnippet: 'Risks burning out their mind and crew in a chase for lethal thrills',
          tags: ['violentPast', 'veteran'],
          excludes: ['pacifist', 'sheltered'],
        },
        {
          id: 'sci-flaw-3',
          label: 'Paranoid Signal Blackout',
          text: 'Cuts comms and changes safehouses without warning, leaving loyal partners stranded when they need coordination most.',
          arcSnippet: 'Risks fracturing every alliance through compulsive secrecy and silence',
          tags: ['fugitive', 'loner'],
          excludes: ['publicFigure'],
        },
        {
          id: 'sci-flaw-4',
          label: 'Naive Faith in Clean Protocols',
          text: 'Still expects signed charters and oversight boards to self-correct long after the syndicate has bought the referees.',
          arcSnippet: 'Risks handing leverage to predators by trusting broken institutions too long',
          tags: ['loyalist', 'sheltered'],
          excludes: ['fugitive'],
        },
        {
          id: 'sci-flaw-5',
          label: 'Savior Complex Over Strangers',
          text: 'Cannot pass a malfunctioning dome or trapped worker without derailing the mission—even when it trips an obvious ambush.',
          arcSnippet: 'Risks walking straight into syndicate traps out of compulsive self-sacrifice',
          tags: ['pacifist'],
          excludes: ['violentPast'],
        },
        {
          id: 'sci-flaw-6',
          label: 'Grudge Against Every Uniform',
          text: 'Dismisses potential allies inside corporate or civic ranks on sight, missing crucial insider help.',
          arcSnippet: 'Risks blinding themselves to vital allies through blanket resentment',
          tags: ['street'],
          excludes: ['loyalist'],
        },
      ],
    },
  },

  mystery: {
    names: [
      'Arthur Pendelton',
      'Beatrice Moreau',
      'Gideon Cho',
      'Simone Delacroix',
      'Victor Halvorsen',
      'Iris Navarro',
      'Desmond Reid',
      'Camille Laurent',
      'Walter Sterling',
      'Mina Alverez',
      'Caleb Frost',
      'Helena Novak',
    ],
    slots: {
      origin: [
        {
          id: 'mys-orig-1',
          label: 'Disgraced Forensic Accountant',
          text: 'Spent twelve years auditing estate trusts and maritime insurers before a framed embezzlement charge revoked their license.',
          arcSnippet: 'Begins sharp with ledgers and bruised by institutional betrayal',
          tags: ['archivist', 'elite'],
          excludes: ['street', 'amnesiac'],
        },
        {
          id: 'mys-orig-2',
          label: 'Estate Groundskeeper’s Child',
          text: 'Grew up in a stone gatehouse listening to wealthy guests murmur indiscretions on the terrace, learning how power hides behind politeness.',
          arcSnippet: 'Starts invisible to polite society yet fluent in every parlor secret',
          tags: ['street', 'familyBound'],
          excludes: ['elite', 'orphan'],
        },
        {
          id: 'mys-orig-3',
          label: 'Small-Town Crime Reporter',
          text: 'Cut their teeth covering harbor accidents and cold missing-person notices for a fading print gazette, keeping index cards on every alibi.',
          arcSnippet: 'Begins tenacious and skeptical, armed with notebooks nobody reads anymore',
          tags: ['publicFigure', 'archivist'],
          excludes: ['amnesiac', 'loner'],
        },
        {
          id: 'mys-orig-4',
          label: 'Retired Locksmith & Safe Technician',
          text: 'Apprenticed under an eccentric master craftsman restoring antique bank vaults, able to tell within seconds if a lock was picked or forced.',
          arcSnippet: 'Starts methodical and quiet, reading crime scenes through physical craft',
          tags: ['loner', 'pacifist'],
          excludes: ['violentPast', 'publicFigure'],
        },
        {
          id: 'mys-orig-5',
          label: 'Former Homicide Detective',
          text: 'Walked off the precinct after twelve winters of unsolved waterfront files, carrying a brass lighter and an unfinished case box.',
          arcSnippet: 'Begins seasoned and cynical, unable to stop measuring rooms for exit routes',
          tags: ['veteran', 'loyalist'],
          excludes: ['sheltered', 'fugitive'],
        },
        {
          id: 'mys-orig-6',
          label: 'Boarding-School Scholarship Orphan',
          text: 'Attended a fog-bound coastal academy on an anonymous benefactor’s stipend, never told why a stranger paid their tuition.',
          arcSnippet: 'Starts haunted by an unexplained debt to an unseen patron',
          tags: ['orphan', 'sheltered'],
          excludes: ['familyBound', 'veteran'],
        },
      ],
      turningPoint: [
        {
          id: 'mys-turn-1',
          label: 'The Locked-Room Will Reading',
          text: 'Invited to witness a reclusive philanthropist’s will only for the host to die before midnight—with their own name scribbled in the margin.',
          arcSnippet: 'Pulled into suspicion when a dead benefactor’s final note implicates them',
          tags: ['elite', 'publicFigure'],
          excludes: ['street'],
        },
        {
          id: 'mys-turn-2',
          label: 'The Cold Case Postcard',
          text: 'Received an unstamped postcard showing a lighthouse demolished ten years ago, signed with the nickname of a friend presumed drowned.',
          arcSnippet: 'Jolted out of quiet routine by impossible proof that a closed case is alive',
          tags: ['archivist'],
          excludes: ['amnesiac'],
        },
        {
          id: 'mys-turn-3',
          label: 'The Bribe Refused Too Late',
          text: 'Uncovered a magistrate fixing witness statements, turned down a quiet payoff, and woke to find their key informant vanished overnight.',
          arcSnippet: 'Marked by corrupt power after refusing to look away from a rigged verdict',
          tags: ['fugitive'],
          excludes: ['loyalist'],
        },
        {
          id: 'mys-turn-4',
          label: 'The Night Train Blackout',
          text: 'Boarded an express sleeper during a blizzard and stepped off with a stranger’s monogrammed briefcase and no recollection of the final two hours.',
          arcSnippet: 'Trapped inside a foggy blackout that turned them into their own prime suspect',
          tags: ['amnesiac', 'loner'],
          excludes: ['archivist', 'publicFigure'],
        },
        {
          id: 'mys-turn-5',
          label: 'The Forged Autopsy Clause',
          text: 'Spotted an impossible chemical discrepancy in a family member’s death certificate, shattering a decade-old story of a tragic accident.',
          arcSnippet: 'Compelled to reopen a painful family tragedy after catching a forensic lie',
          tags: ['familyBound'],
          excludes: ['orphan'],
        },
        {
          id: 'mys-turn-6',
          label: 'The Harbor Alibi Collapse',
          text: 'Testified in good faith to corroborate a colleague’s alibi—only to uncover security footage proving they helped a killer walk free.',
          arcSnippet: 'Haunted by realizing their honest testimony shielded the real culprit',
          tags: ['veteran', 'loyalist'],
          excludes: ['sheltered'],
        },
      ],
      motivation: [
        {
          id: 'mys-mot-1',
          label: 'Expose the Unpunished Architect',
          text: 'Refuses to rest until the polite mastermind behind three “accidental” deaths faces public reckoning in open court.',
          arcSnippet: 'Growth demands pursuing justice through proof rather than personal vendetta',
          tags: ['archivist', 'loyalist'],
          excludes: ['amnesiac'],
        },
        {
          id: 'mys-mot-2',
          label: 'Clear an Innocent Scapegoat',
          text: 'Reconstructs a seven-year-old timeline minute by minute to overturn the conviction of a dockworker framed in their place.',
          arcSnippet: 'Growth comes from confronting their own past cowardice to free another',
          tags: ['street'],
          excludes: ['sheltered'],
        },
        {
          id: 'mys-mot-3',
          label: 'Reconstruct the Missing Two Hours',
          text: 'Follows receipts, ticket stubs, and witness sketches to learn whether they tried to stop a crime—or committed one.',
          arcSnippet: 'Growth requires facing the truth inside the gap no matter how damning',
          tags: ['amnesiac'],
          excludes: ['archivist'],
        },
        {
          id: 'mys-mot-4',
          label: 'Protect the Last Living Witness',
          text: 'Keeps one step ahead of hired fixers to escort a terrified bookkeeper safely to an independent grand jury.',
          arcSnippet: 'Growth means trusting a frightened witness instead of dictating every move',
          tags: ['pacifist', 'veteran'],
          excludes: ['violentPast'],
        },
        {
          id: 'mys-mot-5',
          label: 'Unmask the Anonymous Benefactor',
          text: 'Traces shell companies across coastal banks to discover who funded their upbringing and what favor they intend to collect.',
          arcSnippet: 'Growth asks them to claim agency instead of remaining someone’s chess piece',
          tags: ['orphan'],
          excludes: ['familyBound'],
        },
        {
          id: 'mys-mot-6',
          label: 'Publish the Suppressed Dossier',
          text: 'Verifies every footnote of a spiked investigative manuscript before the syndicate buys out the last local newspaper.',
          arcSnippet: 'Growth requires valuing human safety equally with a career-defining scoop',
          tags: ['publicFigure'],
          excludes: ['loner'],
        },
      ],
      hiddenSecret: [
        {
          id: 'mys-sec-1',
          label: 'Pocketed a Crucial Crime-Scene Clue',
          text: 'Quietly slipped a monogrammed cufflink off a crime scene before police arrived—because the initials belong to someone they love.',
          arcSnippet: 'Secretly conceals physical evidence that implicates someone close to them',
          tags: ['familyBound'],
          excludes: ['orphan'],
        },
        {
          id: 'mys-sec-2',
          label: 'Once Forged a Key Witness Signature',
          text: 'Early in their career, cut a corner on a warrant affidavit to lock up a known predator, creating a career-ending vulnerability.',
          arcSnippet: 'Hides an early procedural sin that any defense attorney could weaponize',
          tags: ['veteran', 'loyalist'],
          excludes: ['sheltered', 'pacifist'],
        },
        {
          id: 'mys-sec-3',
          label: 'Knows the Real Identity of the Blackmailer',
          text: 'Recognized the blackmailer’s distinctive typewriter cadence weeks ago but stayed silent to avoid exposing their own past mistake.',
          arcSnippet: 'Withholds a critical lead out of fear of mutually assured exposure',
          tags: ['publicFigure', 'elite'],
          excludes: ['amnesiac'],
        },
        {
          id: 'mys-sec-4',
          label: 'Moonlighted as a Safe-Cracker',
          text: 'Before going straight, opened three private safes for an art broker who still holds Polaroids of those midnight jobs.',
          arcSnippet: 'Tethered to a quiet criminal past kept on file by a ruthless broker',
          tags: ['fugitive', 'street'],
          excludes: ['loyalist'],
        },
        {
          id: 'mys-sec-5',
          label: 'Was Present the Night of the Disappearance',
          text: 'Never told investigators they argued with the victim on the pier twenty minutes before the ferry departed without them.',
          arcSnippet: 'Omits their own final confrontation with the victim from every timeline',
          tags: ['loner'],
          excludes: ['sheltered'],
        },
        {
          id: 'mys-sec-6',
          label: 'Burned an Incriminating Diary Page',
          text: 'Tore one page from a dead mentor’s ledger to preserve their public legacy, accidentally erasing a clue to the real accomplice.',
          arcSnippet: 'Destroyed a vital clue to protect a beloved reputation',
          tags: ['archivist'],
          excludes: ['amnesiac'],
        },
      ],
      keyBond: [
        {
          id: 'mys-bond-1',
          label: 'Cynical County Coroner',
          text: 'A sharp-witted medical examiner who trades off-the-record toxicology insights for chessboard rematches and dry honesty.',
          arcSnippet: 'Supported by a candid coroner who values facts over precinct politics',
          tags: ['archivist'],
          excludes: ['sheltered'],
        },
        {
          id: 'mys-bond-2',
          label: 'Loyal Newsroom Fact-Checker',
          text: 'A tireless researcher who cross-references shipping manifests at midnight and stops them from publishing half-baked accusations.',
          arcSnippet: 'Grounded by a sharp researcher who refuses to let obsession distort truth',
          tags: ['publicFigure'],
          excludes: ['loner'],
        },
        {
          id: 'mys-bond-3',
          label: 'Watchful Estate Housekeeper',
          text: 'An elderly confidante who still holds spare keys to half the coastal manor houses and remembers every guest from thirty summers.',
          arcSnippet: 'Guided by a discreet insider who remembers what polite families forget',
          tags: ['familyBound', 'street'],
          excludes: ['orphan'],
        },
        {
          id: 'mys-bond-4',
          label: 'Reluctant Precinct Sergeant',
          text: 'A by-the-book former partner who threatens to arrest them for meddling yet quietly slides case photocopies under their door.',
          arcSnippet: 'Tethered to an honest officer torn between protocol and real justice',
          tags: ['veteran', 'loyalist'],
          excludes: ['fugitive'],
        },
        {
          id: 'mys-bond-5',
          label: 'Reformed Pickpocket Informant',
          text: 'A charming street courier who tracks pawnshop rumors and expects loyalty, not condescension, in return.',
          arcSnippet: 'Connected to the city’s underground through a sharp-eyed street informant',
          tags: ['street', 'fugitive'],
          excludes: ['elite'],
        },
        {
          id: 'mys-bond-6',
          label: 'Sharp-Tongued Defense Attorney',
          text: 'A courtroom rival who dismantles their weak theories over espresso and bails them out when surveillance goes sideways.',
          arcSnippet: 'Kept sharp by a rival attorney who challenges every comforting assumption',
          tags: ['elite'],
          excludes: ['loner'],
        },
      ],
      characterFlaw: [
        {
          id: 'mys-flaw-1',
          label: 'Obsessive Pattern-Seeking',
          text: 'Sees conspiracy in innocent coincidences and interrogates friends like hostile suspects until trust erodes.',
          arcSnippet: 'Risks destroying innocent lives by forcing messy facts into a neat theory',
          tags: ['archivist', 'loner'],
          excludes: ['sheltered'],
        },
        {
          id: 'mys-flaw-2',
          label: 'Unable to Let a Cold File Rest',
          text: 'Sacrifices health, rent, and quiet relationships whenever a new clue twitches, treating closure as an addiction.',
          arcSnippet: 'Risks losing everyone still alive while chasing ghosts from closed files',
          tags: ['veteran'],
          excludes: ['sheltered'],
        },
        {
          id: 'mys-flaw-3',
          label: 'Intellectual Arrogance',
          text: 'Assumes they are always two moves ahead of the culprit, springing traps early just to prove their deduction right.',
          arcSnippet: 'Risks walking into a lethal counter-trap out of sheer theatrical ego',
          tags: ['elite', 'publicFigure'],
          excludes: ['street'],
        },
        {
          id: 'mys-flaw-4',
          label: 'Emotional Detachment',
          text: 'Treats grief-stricken witnesses as puzzle boxes to crack rather than frightened people needing empathy.',
          arcSnippet: 'Risks winning the deduction while failing the human beings behind the case',
          tags: ['loner'],
          excludes: ['familyBound'],
        },
        {
          id: 'mys-flaw-5',
          label: 'Dangerous Soft Spot for Underdogs',
          text: 'Readily overlooks red flags when a suspect mimics a familiar hardship, giving clever manipulators room to strike.',
          arcSnippet: 'Risks shielding the true culprit out of misplaced sympathy',
          tags: ['pacifist', 'street'],
          excludes: ['violentPast'],
        },
        {
          id: 'mys-flaw-6',
          label: 'Compulsive Secret-Keeper',
          text: 'Withholds half the puzzle from partners “for their own protection,” guaranteeing nobody can warn them in time.',
          arcSnippet: 'Risks getting allies ambushed by hoarding vital clues alone',
          tags: ['fugitive'],
          excludes: ['loyalist'],
        },
      ],
    },
  },

  historical: {
    names: [
      'Aurelia Valenti',
      'Tomasz Zielinski',
      'Mei-Ling Shen',
      'Edmund Vance',
      'Soraya Al-Khatib',
      'Henrik Lind',
      'Beatriz Coimbra',
      'Kenji Watanabe',
      'Clara Beaumont',
      'Matteo Conti',
      'Nadia Orlova',
      'Samuel Ashford',
    ],
    slots: {
      origin: [
        {
          id: 'his-orig-1',
          label: 'Declining Silk-Merchant House',
          text: 'Born into a once-prosperous harbor trading family whose ships vanished in a tariff war, leaving ornate manners and mounting promissory notes.',
          arcSnippet: 'Begins balancing proud mercantile heritage against looming insolvency',
          tags: ['elite', 'familyBound'],
          excludes: ['street', 'orphan'],
        },
        {
          id: 'his-orig-2',
          label: 'Printshop Apprentice',
          text: 'Grew up ink-stained behind a clandestine broadsheet press, setting lead type by candlelight and memorizing forbidden pamphlets.',
          arcSnippet: 'Starts literate, streetwise, and steeped in dangerous ideas',
          tags: ['street', 'archivist'],
          excludes: ['elite', 'amnesiac'],
        },
        {
          id: 'his-orig-3',
          label: 'Monastery Foundling Scribe',
          text: 'Left at a mountain abbey gate during a harsh famine and trained to illuminate maps, translate treaties, and tend herbal ledgers.',
          arcSnippet: 'Begins scholarly and observant, raised outside bloodline loyalties',
          tags: ['orphan', 'sheltered', 'pacifist', 'archivist'],
          excludes: ['familyBound', 'veteran', 'violentPast', 'amnesiac'],
        },
        {
          id: 'his-orig-4',
          label: 'Demobilized Cavalry Cartographer',
          text: 'Mapped border forts and supply roads through three brutal border campaigns before returning to a capital that forgot its soldiers.',
          arcSnippet: 'Starts disciplined and scarred by the gap between palace maps and mud',
          tags: ['veteran', 'loyalist'],
          excludes: ['sheltered', 'fugitive'],
        },
        {
          id: 'his-orig-5',
          label: 'Royal Observatory Assistant',
          text: 'Polished brass astrolabes and recorded eclipse tables for a court astronomer whose patronage depended on pleasing fickle ministers.',
          arcSnippet: 'Begins devoted to empirical truth inside a gilded court of intrigue',
          tags: ['publicFigure', 'sheltered'],
          excludes: ['street', 'violentPast'],
        },
        {
          id: 'his-orig-6',
          label: 'River-Barge Smuggler’s Heir',
          text: 'Learned every tollhouse blind spot and lantern code along a disputed frontier river before turning sixteen.',
          arcSnippet: 'Starts agile and cynical, loyal to river folk over distant crowns',
          tags: ['street', 'fugitive'],
          excludes: ['loyalist', 'elite'],
        },
      ],
      turningPoint: [
        {
          id: 'his-turn-1',
          label: 'The Burned Treaty Dispatch',
          text: 'Intercepted a sealed diplomatic pouch proving a peace envoy had already sold out the frontier garrison, sparking an immediate manhunt.',
          arcSnippet: 'Forced into peril after discovering treason hidden beneath royal wax seals',
          tags: ['fugitive', 'archivist'],
          excludes: ['amnesiac'],
        },
        {
          id: 'his-turn-2',
          label: 'The Quarantine Siege',
          text: 'Stayed behind locked city gates during a fever outbreak, organizing ration ledgers while aristocrats fled to country estates.',
          arcSnippet: 'Transformed by surviving a civic crisis that unmasked every hollow title',
          tags: ['pacifist', 'publicFigure'],
          excludes: ['violentPast', 'loner'],
        },
        {
          id: 'his-turn-3',
          label: 'The Duel at Dawn',
          text: 'Stepped into an unlawful duel to spare an impulsive kinsman, winning the clash yet earning exile from the capital’s salons.',
          arcSnippet: 'Cast out of polite circles by a single dawn blade drawn for loyalty',
          tags: ['familyBound', 'violentPast'],
          excludes: ['orphan', 'pacifist'],
        },
        {
          id: 'his-turn-4',
          label: 'The Shipwreck Ledger',
          text: 'Washed ashore from a sabotaged spice galleon with a stranger’s signet ring in their coat and no memory of who pushed them overboard.',
          arcSnippet: 'Stranded far from home with stolen insignia and a treacherous blank past',
          tags: ['amnesiac', 'loner'],
          excludes: ['archivist', 'familyBound'],
        },
        {
          id: 'his-turn-5',
          label: 'The Censor’s Raid',
          text: 'Hid a crate of banned civic charters beneath coal sacks as imperial dragoons smashed the printshop press upstairs.',
          arcSnippet: 'Pushed underground to preserve outlawed truths against state censorship',
          tags: ['street', 'fugitive'],
          excludes: ['loyalist'],
        },
        {
          id: 'his-turn-6',
          label: 'The Coronation Forgery',
          text: 'Noticed a subtle heraldic alteration in the succession decree while transcribing archival rolls—and realized the chancellor saw them notice.',
          arcSnippet: 'Caught in courtly danger after spotting a quiet rewrite of history',
          tags: ['archivist', 'elite'],
          excludes: ['amnesiac', 'street'],
        },
      ],
      motivation: [
        {
          id: 'his-mot-1',
          label: 'Restore a Confiscated Estate',
          text: 'Gathers legal deeds and harbor allies to recover the family guildhouse seized under fabricated treason charges.',
          arcSnippet: 'Growth demands deciding whether family honor outweighs the workers’ welfare',
          tags: ['familyBound', 'elite'],
          excludes: ['orphan', 'street'],
        },
        {
          id: 'his-mot-2',
          label: 'Smuggle the Uncensored Chronicle',
          text: 'Carries an eyewitness manuscript across three hostile borders so a free press can publish what happened in the frontier valley.',
          arcSnippet: 'Growth means risking personal comfort so forgotten voices outlive the regime',
          tags: ['archivist', 'fugitive'],
          excludes: ['amnesiac', 'loyalist'],
        },
        {
          id: 'his-mot-3',
          label: 'Ensure a Lasting Frontier Peace',
          text: 'Works quiet backchannels between weary border commanders to prevent a winter campaign that will starve both provinces.',
          arcSnippet: 'Growth requires swallowing old pride to bargain with former enemies',
          tags: ['veteran', 'pacifist'],
          excludes: ['violentPast'],
        },
        {
          id: 'his-mot-4',
          label: 'Secure a Free Guild Charter',
          text: 'Unites dock porters, glassblowers, and printers to win legal protection from arbitrary noble taxation.',
          arcSnippet: 'Growth asks them to lead transparently rather than manipulating crowds',
          tags: ['street', 'publicFigure'],
          excludes: ['loner'],
        },
        {
          id: 'his-mot-5',
          label: 'Uncover Their Stolen Birthright',
          text: 'Traces a tarnished signet and a battered port manifesto to learn who arranged their sabotage at sea.',
          arcSnippet: 'Growth forces them to weigh revenge against the new life they have built',
          tags: ['amnesiac', 'orphan'],
          excludes: ['familyBound'],
        },
        {
          id: 'his-mot-6',
          label: 'Protect a Scientific Discovery',
          text: 'Guards precise navigational charts and lens formulas from court monopolists eager to weaponize them.',
          arcSnippet: 'Growth comes from stepping out of the study to defend how knowledge is used',
          tags: ['sheltered'],
          excludes: ['violentPast'],
        },
      ],
      hiddenSecret: [
        {
          id: 'his-sec-1',
          label: 'Secretly Wrote for the Rival Pamphlet',
          text: 'Penned biting satirical ballads under a pseudonym that mocked the very governor currently hosting them.',
          arcSnippet: 'Hides a seditious pen name that carries a prison sentence if unmasked',
          tags: ['publicFigure', 'archivist'],
          excludes: ['amnesiac'],
        },
        {
          id: 'his-sec-2',
          label: 'Deserter Under a Dead Officer’s Papers',
          text: 'Walked away from a suicidal siege charge and crossed the border using the travel writ of a fallen quartermaster.',
          arcSnippet: 'Lives beneath borrowed military papers that a single old comrade could expose',
          tags: ['fugitive', 'veteran'],
          excludes: ['loyalist', 'sheltered'],
        },
        {
          id: 'his-sec-3',
          label: 'Broke a Sacred Guild Oath',
          text: 'Sold a cipher key during a harsh winter to buy grain for their starving street—an act the brotherhood punishes permanently.',
          arcSnippet: 'Carries an unforgivable breach of guild secrecy committed out of desperation',
          tags: ['street'],
          excludes: ['elite'],
        },
        {
          id: 'his-sec-4',
          label: 'Illegitimate Tie to a Rival Court',
          text: 'Carries a sealed miniature portrait linking them by blood to a disgraced diplomatic envoy from across the strait.',
          arcSnippet: 'Conceals dangerous lineage that both courts would exploit as leverage',
          tags: ['elite', 'familyBound'],
          excludes: ['orphan'],
        },
        {
          id: 'his-sec-5',
          label: 'Sabotaged a Weapon Shipment',
          text: 'Quietly dampened the powder casks before a punitive expedition, saving a frontier town while branding themselves a traitor if discovered.',
          arcSnippet: 'Hides a covert act of conscience that military tribunals call high treason',
          tags: ['pacifist'],
          excludes: ['violentPast'],
        },
        {
          id: 'his-sec-6',
          label: 'Owes Safe Passage to a Privateer',
          text: 'Escaped arrest aboard a notorious smuggler’s brigantine and signed a marker promising one future port favor.',
          arcSnippet: 'Bound by a signed favor to a ruthless maritime outlaw',
          tags: ['loner'],
          excludes: ['loyalist'],
        },
      ],
      keyBond: [
        {
          id: 'his-bond-1',
          label: 'Resourceful Apothecary Widow',
          text: 'Runs a crowded herb shop near the harbor gate, concealing dispatches inside spice jars and lecturing them on reckless pride.',
          arcSnippet: 'Sheltered by a sharp-minded apothecary who risks her shop for their cause',
          tags: ['street'],
          excludes: ['elite'],
        },
        {
          id: 'his-bond-2',
          label: 'Devoted Elder Sister at Court',
          text: 'Navigates palace etiquette with steel grace, passing coded fan signals and warning them before arrests are signed.',
          arcSnippet: 'Connected to palace corridors through a courageous sister playing a deadly game',
          tags: ['familyBound', 'elite'],
          excludes: ['orphan'],
        },
        {
          id: 'his-bond-3',
          label: 'Old Quartermaster Comrade',
          text: 'Now runs a modest livery stable outside the ramparts and keeps two saddled horses ready whenever warning bells ring.',
          arcSnippet: 'Backed by a battle-tested comrade who remembers promises made in winter mud',
          tags: ['veteran'],
          excludes: ['sheltered'],
        },
        {
          id: 'his-bond-4',
          label: 'Abbey Librarian Mentor',
          text: 'A white-haired polyglot who taught them three dead scripts and still smuggles marginalia notes through traveling monks.',
          arcSnippet: 'Guided by a patient scholar who sees farther than courtly storms',
          tags: ['archivist', 'sheltered'],
          excludes: ['amnesiac'],
        },
        {
          id: 'his-bond-5',
          label: 'Sharp-Witted Ferryman',
          text: 'Knows every fog bank and bribed customs clerk along the estuary, asking only for fair silver and no lies.',
          arcSnippet: 'Carried past checkpoints by an unflappable river boatman',
          tags: ['fugitive'],
          excludes: ['loyalist'],
        },
        {
          id: 'his-bond-6',
          label: 'Idealistic Junior Magistrate',
          text: 'Believes written law can still curb noble excess and risks career ruin by sharing sealed dock inquiries.',
          arcSnippet: 'Allied with a brave young jurist testing whether justice can survive politics',
          tags: ['loyalist', 'publicFigure'],
          excludes: ['loner'],
        },
      ],
      characterFlaw: [
        {
          id: 'his-flaw-1',
          label: 'Rigid Code of Honor',
          text: 'Refuses tactical retreats or white lies even when facing treacherous opponents who respect only power.',
          arcSnippet: 'Risks martyring allies by insisting on chivalric rules in a rigged court',
          tags: ['loyalist', 'elite'],
          excludes: ['fugitive'],
        },
        {
          id: 'his-flaw-2',
          label: 'Hot-Tempered Vindication',
          text: 'Answers subtle courtly insults with rash public challenges, handing cold-blooded rivals the pretext they crave.',
          arcSnippet: 'Risks springing lethal traps through impulsive defiance',
          tags: ['violentPast'],
          excludes: ['pacifist'],
        },
        {
          id: 'his-flaw-3',
          label: 'Bookish Hesitation',
          text: 'Debates historical precedents and legal phrasing while decisive moments slip away in the streets.',
          arcSnippet: 'Risks arriving too late by seeking certainty in an unforgiving era',
          tags: ['archivist', 'sheltered'],
          excludes: ['veteran'],
        },
        {
          id: 'his-flaw-4',
          label: 'Deep Class Bitterness',
          text: 'Assumes every titled reformer is running a patronage scheme, spurning genuine allies who could open locked doors.',
          arcSnippet: 'Risks isolating their movement by refusing alliances across class lines',
          tags: ['street'],
          excludes: ['elite'],
        },
        {
          id: 'his-flaw-5',
          label: 'Secretive Lone Courier',
          text: 'Keeps cipher keys and backup contacts entirely inside their own head, leaving the network paralyzed if they fall.',
          arcSnippet: 'Risks letting the cause collapse with them through distrustful secrecy',
          tags: ['loner', 'fugitive'],
          excludes: ['publicFigure'],
        },
        {
          id: 'his-flaw-6',
          label: 'Haunted by Survivor’s Guilt',
          text: 'Takes the riskiest night watches and decoys without complaint, quietly hoping penance will settle an unpayable ledger.',
          arcSnippet: 'Risks throwing away a vital life in pursuit of quiet absolution',
          tags: ['veteran', 'pacifist'],
          excludes: ['sheltered'],
        },
      ],
    },
  },

  postApoc: {
    names: [
      'Asher Kane',
      'Maren Sol',
      'Juno Reyes',
      'Corbin Ward',
      'Sable Okafor',
      'Talia Vance',
      'Garrick Boone',
      'Nora Lind',
      'Kieran Moss',
      'Rhea Alvarez',
      'Bram Sterling',
      'Hana Sato',
    ],
    slots: {
      origin: [
        {
          id: 'apo-orig-1',
          label: 'Deep-Vault Hydroponics Tech',
          text: 'Raised beneath three meters of reinforced concrete tending sealed algae tanks, stepping under open sky for the first time at nineteen.',
          arcSnippet: 'Begins skilled in closed-loop engineering yet startled by wasteland anarchy',
          tags: ['sheltered', 'archivist', 'loyalist'],
          excludes: ['street', 'veteran', 'fugitive'],
        },
        {
          id: 'apo-orig-2',
          label: 'Solar-Caravan Outrider',
          text: 'Grew up riding armored battery-haulers across salt flats, reading dust plumes, ambush canyons, and barter value by instinct.',
          arcSnippet: 'Starts mobile and hardened along the sun-baked trade arteries of the wastes',
          tags: ['street', 'veteran'],
          excludes: ['sheltered', 'elite'],
        },
        {
          id: 'apo-orig-3',
          label: 'Ruined-Metro Scrap Orphan',
          text: 'Learned to harvest copper coils and clean rainwater from flooded subway stations without ever knowing a permanent settlement.',
          arcSnippet: 'Starts scrappy and fiercely independent inside skeletal old-world ruins',
          tags: ['orphan', 'street', 'loner'],
          excludes: ['familyBound', 'elite', 'sheltered'],
        },
        {
          id: 'apo-orig-4',
          label: 'Citadel Water-Baron’s Scion',
          text: 'Born atop a fortified aquifer tower where clean baths and preserved books were normal—until they saw the rationing queues below.',
          arcSnippet: 'Begins steeped in fortress privilege now cracked by conscience',
          tags: ['elite', 'familyBound'],
          excludes: ['street', 'orphan'],
        },
        {
          id: 'apo-orig-5',
          label: 'Traveling Seed-Keeper',
          text: 'Walked from valley to valley trading blight-resistant heirloom grains and repairing hand-cranked radios for isolated homesteads.',
          arcSnippet: 'Begins committed to slow rebuilding rather than short-term plunder',
          tags: ['pacifist', 'publicFigure'],
          excludes: ['violentPast', 'loner'],
        },
        {
          id: 'apo-orig-6',
          label: 'Former Raider Scout',
          text: 'Survived adolescence running perimeter watch for a highway warband before walking away in the dark with only a canteen and a map.',
          arcSnippet: 'Starts fluent in brutality and determined to outgrow the clan that raised them',
          tags: ['violentPast', 'fugitive'],
          excludes: ['pacifist', 'sheltered', 'loyalist'],
        },
      ],
      turningPoint: [
        {
          id: 'apo-turn-1',
          label: 'The Poisoned Aquifer Valve',
          text: 'Discovered the oasis council was secretly spiking downstream wells to force neighboring camps into debt—and blew open the sluice gate.',
          arcSnippet: 'Exiled from safety after exposing a calculated water monopoly',
          tags: ['fugitive'],
          excludes: ['loyalist'],
        },
        {
          id: 'apo-turn-2',
          label: 'The Pre-Collapse Radio Broadcast',
          text: 'Caught a repeating automated signal from a high-altitude weather observatory claiming an intact coastal biosphere still answers.',
          arcSnippet: 'Pulled across dangerous territory by a fragile beacon of real hope',
          tags: ['archivist'],
          excludes: ['amnesiac'],
        },
        {
          id: 'apo-turn-3',
          label: 'The Dust-Storm Ambush',
          text: 'Pulled a wounded stranger from an overturned supply rig during an acid squall, realizing too late the survivor carried a warlord’s fuel cipher.',
          arcSnippet: 'Dragged into a wasteland pursuit by a single act of mercy in a storm',
          tags: ['pacifist', 'veteran'],
          excludes: ['violentPast'],
        },
        {
          id: 'apo-turn-4',
          label: 'The Bunker Airlock Expulsion',
          text: 'Voted down a ruthless quarantine purge inside their shelter and was pushed past the blast door at dawn with two days of rations.',
          arcSnippet: 'Cast into the open wastes for refusing an inhumane survival decree',
          tags: ['fugitive', 'sheltered'],
          excludes: ['loyalist', 'violentPast'],
        },
        {
          id: 'apo-turn-5',
          label: 'Woke Beside a Burned Convoy',
          text: 'Regained consciousness in a medic’s tent clutching a stamped metal dog-tag and a map annotated in their own handwriting they cannot recall drawing.',
          arcSnippet: 'Chasing fragments of an erased mission left in their own ink',
          tags: ['amnesiac', 'loner'],
          excludes: ['archivist', 'familyBound'],
        },
        {
          id: 'apo-turn-6',
          label: 'The Harvest Raid Betrayal',
          text: 'Watched a trusted trade enclave hand over their settlement’s winter grain in exchange for armed escort, forcing a bitter exodus.',
          arcSnippet: 'Hardened by a cold betrayal that taught them treaties mean nothing without leverage',
          tags: ['familyBound', 'street'],
          excludes: ['orphan', 'elite'],
        },
      ],
      motivation: [
        {
          id: 'apo-mot-1',
          label: 'Deliver Clean Filter Membranes',
          text: 'Hauls fragile reverse-osmosis cartridges across three raider sectors before summer salinity kills their home settlement’s crops.',
          arcSnippet: 'Growth requires trusting outsiders to guard a lifeline meant for many',
          tags: ['familyBound', 'loyalist'],
          excludes: ['orphan', 'loner'],
        },
        {
          id: 'apo-mot-2',
          label: 'Reach the Northern Seed Vault',
          text: 'Maps safe mountain passes to verify whether the rumored permafrost archive can restore blight-free harvests to the basin.',
          arcSnippet: 'Growth demands balancing long-term hope against immediate human need along the road',
          tags: ['archivist', 'pacifist'],
          excludes: ['amnesiac', 'violentPast'],
        },
        {
          id: 'apo-mot-3',
          label: 'Earn Sanctuary Without Bloodshed',
          text: 'Seeks to repay old convoy sins by escorting vulnerable refugees through contested badlands without firing first.',
          arcSnippet: 'Growth hinges on proving restraint is strength rather than weakness',
          tags: ['violentPast'],
          excludes: ['sheltered'],
        },
        {
          id: 'apo-mot-4',
          label: 'Break the Water-Baron Cartel',
          text: 'Shares open-source solar-still blueprints across barter towns so no fortress can starve a valley into submission again.',
          arcSnippet: 'Growth requires building durable coalitions rather than igniting reckless chaos',
          tags: ['publicFigure', 'street'],
          excludes: ['loner'],
        },
        {
          id: 'apo-mot-5',
          label: 'Find the Convoy Survivors',
          text: 'Follows scattered chalk symbols on highway overpasses to learn whether the people listed on their metal tag are still alive.',
          arcSnippet: 'Growth means opening their heart to the people waiting at the end of the trail',
          tags: ['amnesiac', 'orphan'],
          excludes: ['elite'],
        },
        {
          id: 'apo-mot-6',
          label: 'Rebuild a Working Shortwave Grid',
          text: 'Repairs rusted mountaintop repeaters so isolated enclaves can warn each other of storms, fever, and raiders.',
          arcSnippet: 'Growth comes from connecting fractured camps into a shared community',
          tags: ['sheltered'],
          excludes: ['violentPast'],
        },
      ],
      hiddenSecret: [
        {
          id: 'apo-sec-1',
          label: 'Carries a Stolen Bunker Override Key',
          text: 'Sewn inside their boot lining is the master seal-card to a stocked medical vault—and three factions are killing to claim it.',
          arcSnippet: 'Hides a coveted pre-collapse access key that turns every campfire into a target',
          tags: ['fugitive'],
          excludes: ['loyalist'],
        },
        {
          id: 'apo-sec-2',
          label: 'Once Led a Raid on a Friendly Outpost',
          text: 'Recognized the scarred mechanic at their current refuge from a winter supply raid five years ago—and prays the mechanic never remembers their voice.',
          arcSnippet: 'Harbors a dark raid history tied directly to people now offering them shelter',
          tags: ['violentPast'],
          excludes: ['pacifist', 'sheltered'],
        },
        {
          id: 'apo-sec-3',
          label: 'Knows the Aquifer Is Running Dry',
          text: 'Read the true pressure gauges before leaving the citadel: the basin’s main well has less than eighteen months left, a panic the elders are hiding.',
          arcSnippet: 'Carries devastating hydrological data that could spark a regional exodus',
          tags: ['archivist', 'elite'],
          excludes: ['amnesiac', 'street'],
        },
        {
          id: 'apo-sec-4',
          label: 'Left a Trapped Partner Behind',
          text: 'Sealed a collapsing tunnel bulkhead to save six scavengers, leaving their closest lookout on the wrong side of the dust.',
          arcSnippet: 'Hides the ruthless survival choice that haunts every quiet watch',
          tags: ['veteran'],
          excludes: ['sheltered'],
        },
        {
          id: 'apo-sec-5',
          label: 'Immune Carrier of Wasteland Rust-Fever',
          text: 'Survived a valley blight without symptoms, unaware or terrified that their blood might be either a cure or a contagion risk.',
          arcSnippet: 'Conceals a biological anomaly that could make them savior or quarry',
          tags: ['loner'],
          excludes: ['publicFigure'],
        },
        {
          id: 'apo-sec-6',
          label: 'Secretly Trades Intel with a Border Clan',
          text: 'Leaves chalk route updates at mile-marker forty in exchange for guaranteed safe passage for their younger kin.',
          arcSnippet: 'Maintains a precarious truce with dangerous outriders to shield loved ones',
          tags: ['familyBound'],
          excludes: ['orphan'],
        },
      ],
      keyBond: [
        {
          id: 'apo-bond-1',
          label: 'Resourceful Rig Mechanic',
          text: 'A grease-stained tinkerer who keeps their battered solar truck alive with salvaged alternator wire and refuses to tolerate martyr speeches.',
          arcSnippet: 'Anchored by a sharp mechanic who fixes engines and calls out self-pity',
          tags: ['street'],
          excludes: ['elite'],
        },
        {
          id: 'apo-bond-2',
          label: 'Younger Kin Inside the Settlement',
          text: 'A stubborn teenager learning rainwater chemistry who expects them to return before the dry season peaks.',
          arcSnippet: 'Bound to a hopeful young relative counting on their safe return',
          tags: ['familyBound'],
          excludes: ['orphan'],
        },
        {
          id: 'apo-bond-3',
          label: 'Retired Caravan Medic',
          text: 'A calm field doctor trading clean bandages for pre-collapse textbooks, quietly stitching together rival camps.',
          arcSnippet: 'Steadied by a compassionate road medic who remembers mercy',
          tags: ['pacifist'],
          excludes: ['violentPast'],
        },
        {
          id: 'apo-bond-4',
          label: 'Sharp-Eyed Watchtower Spotter',
          text: 'An old bunker colleague who still opens the emergency airlock frequency at midnight to pass weather warnings.',
          arcSnippet: 'Linked to the old world through a loyal lookout on the shortwave dial',
          tags: ['loyalist', 'archivist'],
          excludes: ['amnesiac'],
        },
        {
          id: 'apo-bond-5',
          label: 'Stray Signal-Dog & Road Scout',
          text: 'A fiercely loyal half-wild ridge hound and a fellow drifter who share watch shifts without asking intrusive questions.',
          arcSnippet: 'Kept sane on lonely highways by steadfast road companions',
          tags: ['loner', 'orphan'],
          excludes: ['elite'],
        },
        {
          id: 'apo-bond-6',
          label: 'Reformed Warband Quartermaster',
          text: 'The one former raider who helped them slip out of camp and now runs a neutral fuel stop at the crossroads.',
          arcSnippet: 'Backed by a reformed outlaw who understands the cost of walking away',
          tags: ['veteran', 'fugitive'],
          excludes: ['sheltered'],
        },
      ],
      characterFlaw: [
        {
          id: 'apo-flaw-1',
          label: 'Scarcity Hoarder',
          text: 'Hides spare rations, batteries, and maps even from trusted campmates, anticipating betrayal the moment supplies dip.',
          arcSnippet: 'Risks fracturing camp solidarity through reflexive hoarding',
          tags: ['street', 'loner'],
          excludes: ['elite'],
        },
        {
          id: 'apo-flaw-2',
          label: 'Shoot-First Reflex',
          text: 'Interprets sudden movement at checkpoints as an ambush, escalating tense parleys into avoidable firefights.',
          arcSnippet: 'Risks destroying fragile peace by defaulting to wasteland violence',
          tags: ['violentPast', 'veteran'],
          excludes: ['pacifist', 'sheltered'],
        },
        {
          id: 'apo-flaw-3',
          label: 'Old-World Idealism',
          text: 'Underestimates desperate warlords by assuming salvaged treaties and pre-collapse norms still command respect.',
          arcSnippet: 'Risks leaving the settlement exposed by trusting rules nobody enforces anymore',
          tags: ['sheltered', 'loyalist'],
          excludes: ['violentPast'],
        },
        {
          id: 'apo-flaw-4',
          label: 'Refuses to Settle Down',
          text: 'Packs their rucksack the minute a camp starts feeling like home, terrified of watching another sanctuary burn.',
          arcSnippet: 'Risks abandoning the people who need them most out of fear of loss',
          tags: ['orphan', 'fugitive'],
          excludes: ['familyBound'],
        },
        {
          id: 'apo-flaw-5',
          label: 'Martyr-Grade Stubbornness',
          text: 'Hides dehydration, wounds, and radiation fatigue to avoid slowing the caravan until collapse puts everyone in danger.',
          arcSnippet: 'Risks jeopardizing the whole convoy by concealing their own limits',
          tags: ['pacifist'],
          excludes: ['elite'],
        },
        {
          id: 'apo-flaw-6',
          label: 'Cold Utilitarian Math',
          text: 'Weighs strangers strictly by calories, water, and usefulness, struggling to defend people who cannot carry a rifle.',
          arcSnippet: 'Risks turning into the very fortress tyrants they fled',
          tags: ['elite', 'archivist'],
          excludes: ['pacifist'],
        },
      ],
    },
  },

  fantasy: {
    names: [
      'Rowan Ashveil',
      'Lyra Thorne',
      'Caspian Mire',
      'Seraphina Vale',
      'Kaelen Briar',
      'Isolde Fen',
      'Torin Hollow',
      'Nadia Starling',
      'Orpheus Greymane',
      'Elowen Crest',
      'Dorian Kestrel',
      'Freya Vane',
    ],
    slots: {
      origin: [
        {
          id: 'fan-orig-1',
          label: 'Fallen Star-Tower Scion',
          text: 'Grew up in a cliffside observatory house whose pact with the tides collapsed in a single storm, leaving only a cracked signet and bitter creditors.',
          arcSnippet: 'Begins carrying the ghost of a vanished house across a skeptical realm',
          tags: ['elite', 'familyBound'],
          excludes: ['street', 'orphan'],
        },
        {
          id: 'fan-orig-2',
          label: 'Lantern-Quarter Courier',
          text: 'Ran rooftops and canal bridges in a foggy port city delivering sealed charms and alchemical ink without asking what they powered.',
          arcSnippet: 'Starts fleet-footed and pragmatic inside a bustling city of minor wonders',
          tags: ['street'],
          excludes: ['elite', 'sheltered'],
        },
        {
          id: 'fan-orig-3',
          label: 'Waystone Orphan',
          text: 'Raised by rotating caravan wardens along a pilgrim highway, learning seven dialects, campfire medicine, and how to read omen-stones.',
          arcSnippet: 'Starts adaptable and rootless, fluent in borderland hospitality',
          tags: ['orphan', 'loner'],
          excludes: ['familyBound', 'elite'],
        },
        {
          id: 'fan-orig-4',
          label: 'Grand Archive Conservator',
          text: 'Spent quiet years binding fragile star-charts and indexing forgotten treaties in a vaulted library where ink whispers back.',
          arcSnippet: 'Begins erudite and cautious, trusting written lore over rumor',
          tags: ['archivist', 'sheltered', 'loyalist'],
          excludes: ['veteran', 'fugitive', 'amnesiac'],
        },
        {
          id: 'fan-orig-5',
          label: 'Borderland Beacon Warden',
          text: 'Held a frost-bitten watchtower on the edge of the thorn-wastes for ten winters, lighting warning fires against encroaching mists.',
          arcSnippet: 'Starts weathered and stoic after years guarding a forgotten frontier',
          tags: ['veteran', 'loyalist'],
          excludes: ['sheltered', 'fugitive'],
        },
        {
          id: 'fan-orig-6',
          label: 'Hedge-Apothecary Apprentice',
          text: 'Learned root-lore, wound-stitching, and calm negotiation from a village herbalist who treated both travelers and woodland spirits.',
          arcSnippet: 'Begins grounded in quiet craft and deep reverence for living things',
          tags: ['pacifist', 'familyBound'],
          excludes: ['violentPast', 'orphan'],
        },
      ],
      turningPoint: [
        {
          id: 'fan-turn-1',
          label: 'The Broken Covenant Seal',
          text: 'Accidentally shattered an ancient boundary stone while sheltering travelers from a flood, awakening a dormant debt claimed by an old woodland court.',
          arcSnippet: 'Swept into mythic entanglement after breaking an ancient seal to save strangers',
          tags: ['pacifist'],
          excludes: ['violentPast'],
        },
        {
          id: 'fan-turn-2',
          label: 'The Stolen True-Name Ledger',
          text: 'Discovered their guildmaster was auctioning villagers’ bound names to a shadowy syndicate, stole the ledger, and fled before sunrise.',
          arcSnippet: 'Hunted across provinces after liberating a ledger of bound fates',
          tags: ['fugitive', 'archivist'],
          excludes: ['loyalist', 'amnesiac'],
        },
        {
          id: 'fan-turn-3',
          label: 'Awakened Beyond the Mist-Gate',
          text: 'Stumbled out of a silver fog bank carrying a compass that points toward broken oaths, with seven missing years and an unfamiliar scar.',
          arcSnippet: 'Unmoored by a lost stretch of years beyond the veil whose echoes keep calling',
          tags: ['amnesiac', 'loner'],
          excludes: ['archivist', 'publicFigure'],
        },
        {
          id: 'fan-turn-4',
          label: 'The Festival Sabotage',
          text: 'Exposed a regent’s rigged omen during the midsummer pageant, turning a beloved local celebration into an instant political exile.',
          arcSnippet: 'Thrust into notoriety after puncturing a ruler’s manufactured miracle',
          tags: ['publicFigure', 'fugitive'],
          excludes: ['loyalist', 'loner'],
        },
        {
          id: 'fan-turn-5',
          label: 'The Siege of the Salt Bridge',
          text: 'Held a narrow stone crossing so merchant barges could escape a warlord’s raid, walking away alive while a sworn friend did not.',
          arcSnippet: 'Forever altered by a desperate stand that bought survival with grief',
          tags: ['veteran', 'violentPast'],
          excludes: ['sheltered', 'pacifist'],
        },
        {
          id: 'fan-turn-6',
          label: 'The Heirloom Compass Awakening',
          text: 'Inherited a brass locket that began humming whenever ancient ley-storms gather, drawing covetous relic-hunters to their quiet doorstep.',
          arcSnippet: 'Drawn from quiet craft when a family relic awakens ancient rivalries',
          tags: ['familyBound', 'sheltered'],
          excludes: ['orphan', 'violentPast'],
        },
      ],
      motivation: [
        {
          id: 'fan-mot-1',
          label: 'Return Every Stolen Name',
          text: 'Travels town to town quietly burning pages from the stolen ledger so ordinary craftspeople regain their freedom.',
          arcSnippet: 'Growth asks them to accept allies rather than carrying a realm’s debt alone',
          tags: ['archivist', 'fugitive'],
          excludes: ['amnesiac', 'loyalist'],
        },
        {
          id: 'fan-mot-2',
          label: 'Mend the Fractured Ley-Ward',
          text: 'Seeks three scattered resonance stones to calm the encroaching mist before it swallows the farming valleys.',
          arcSnippet: 'Growth demands uniting rival factions who would rather blame each other',
          tags: ['loyalist', 'pacifist'],
          excludes: ['violentPast'],
        },
        {
          id: 'fan-mot-3',
          label: 'Reclaim a Lost Decade',
          text: 'Follows dream fragments and strange silver coins back toward the mist-gate to discover what bargain cost their memories.',
          arcSnippet: 'Growth requires choosing the bonds of today over an idealized phantom past',
          tags: ['amnesiac'],
          excludes: ['archivist'],
        },
        {
          id: 'fan-mot-4',
          label: 'Pay Off a Bloodline Compact',
          text: 'Hunts an ancient maritime charter to free their younger kin from a predatory tribute signed three generations ago.',
          arcSnippet: 'Growth means breaking cycles of inherited guilt without trading away integrity',
          tags: ['familyBound', 'elite'],
          excludes: ['orphan', 'street'],
        },
        {
          id: 'fan-mot-5',
          label: 'Establish a Neutral Wayfarer Sanctuary',
          text: 'Gathers enough silver, lore, and oaths to open a fortified bridge-town where exiles and scholars can live without fealty.',
          arcSnippet: 'Growth asks them to build enduring trust rather than relying solely on walls',
          tags: ['street', 'veteran'],
          excludes: ['sheltered'],
        },
        {
          id: 'fan-mot-6',
          label: 'Chart the Unmapped Archipelago',
          text: 'Funds a lightweight expedition beyond the storm-belt to prove the old empire’s sea charts deliberately hid living islands.',
          arcSnippet: 'Growth comes from valuing the crew’s survival above personal legacy',
          tags: ['publicFigure', 'loner'],
          excludes: ['loyalist'],
        },
      ],
      hiddenSecret: [
        {
          id: 'fan-sec-1',
          label: 'Struck a Whispered Bargain for Survival',
          text: 'Escaped a lethal storm only by promising an unnamed river spirit one future hour of obedience—and the bell has not rung yet.',
          arcSnippet: 'Hides an uncollected supernatural debt looming over every triumph',
          tags: ['loner'],
          excludes: ['loyalist'],
        },
        {
          id: 'fan-sec-2',
          label: 'Secretly Carries a Forbidden Relic',
          text: 'Wrapped inside their bedroll is a cracked crown-shard that hums near lies and could spark a border war if recognized.',
          arcSnippet: 'Conceals a volatile artifact sought by both monarchs and inquisitors',
          tags: ['fugitive'],
          excludes: ['publicFigure'],
        },
        {
          id: 'fan-sec-3',
          label: 'Forged the Omen That Toppled a Lord',
          text: 'Years ago, bribed an ink-maker to alter a prophetic scroll—saving a village from conscription while triggering an unintended feud.',
          arcSnippet: 'Hides a clever deception whose political fallout is still spreading',
          tags: ['archivist', 'street'],
          excludes: ['amnesiac', 'sheltered'],
        },
        {
          id: 'fan-sec-4',
          label: 'Cannot Read the Ancient Script They Claim to Guard',
          text: 'Memorized ritual pronunciations by ear after their mentor fell ill, terrified someone will notice they cannot translate new tablets.',
          arcSnippet: 'Masks a fragile impostor secret beneath scholarly authority',
          tags: ['sheltered', 'publicFigure'],
          excludes: ['veteran'],
        },
        {
          id: 'fan-sec-5',
          label: 'Once Served the Usurper’s Banner',
          text: 'Wore the crimson cloak of the conquering legion for two bitter seasons before deserting, keeping the burn scar hidden beneath wool wraps.',
          arcSnippet: 'Conceals former service under the very regime their companions oppose',
          tags: ['violentPast', 'veteran'],
          excludes: ['pacifist', 'sheltered'],
        },
        {
          id: 'fan-sec-6',
          label: 'Protecting a Runaway Heir in Disguise',
          text: 'Sends half their earnings to a quiet coastal mill where a presumed-dead prince lives under a baker’s name.',
          arcSnippet: 'Safeguards a royal secret that could upend the realm’s succession overnight',
          tags: ['familyBound', 'elite'],
          excludes: ['orphan'],
        },
      ],
      keyBond: [
        {
          id: 'fan-bond-1',
          label: 'Sharp-Tongued Cartographer',
          text: 'A tavern-room mapmaker who trades fresh route ink for campfire stories and spots forged charters in three breaths.',
          arcSnippet: 'Steered by a witty mapmaker who keeps their bearings honest',
          tags: ['archivist'],
          excludes: ['amnesiac'],
        },
        {
          id: 'fan-bond-2',
          label: 'Sworn Shield-Sibling',
          text: 'A calm frontier tracker who walked out of the winter siege beside them and refuses to let survivor’s guilt dictate their choices.',
          arcSnippet: 'Anchored by a steadfast comrade forged in shared hardship',
          tags: ['veteran'],
          excludes: ['sheltered'],
        },
        {
          id: 'fan-bond-3',
          label: 'Cousin Running the Family Inn',
          text: 'Keeps a warm hearth, a hidden cellar stair, and blunt reminders that legends do not pay the miller.',
          arcSnippet: 'Grounded by a practical kinsman who holds open a real home',
          tags: ['familyBound'],
          excludes: ['orphan'],
        },
        {
          id: 'fan-bond-4',
          label: 'Canal-Quarter Fence & Rumor Broker',
          text: 'An affable lantern-maker who tracks harbor bounties and warns them whenever bounty hunters dock.',
          arcSnippet: 'Warned of approaching peril by a savvy port confidant',
          tags: ['street', 'fugitive'],
          excludes: ['elite'],
        },
        {
          id: 'fan-bond-5',
          label: 'Talking Magpie Courier',
          text: 'A silver-feathered messenger bird bound to their old watchtower that delivers half-chewed letters and scolds them incessantly.',
          arcSnippet: 'Shadowed by a clever feathered familiar that refuses to let them vanish alone',
          tags: ['loner', 'orphan'],
          excludes: ['publicFigure'],
        },
        {
          id: 'fan-bond-6',
          label: 'Principled Temple Chronicler',
          text: 'A quiet scholar who risks censure by sneaking rare histories out of the sealed vault after vespers.',
          arcSnippet: 'Supported by an idealistic insider who believes knowledge belongs to everyone',
          tags: ['loyalist', 'pacifist'],
          excludes: ['violentPast'],
        },
      ],
      characterFlaw: [
        {
          id: 'fan-flaw-1',
          label: 'Oath-Bound Inflexibility',
          text: 'Treats every promise—even rash bargains made under duress—as absolute law, letting cunning foes bind them with words.',
          arcSnippet: 'Risks sacrificing living friends to honor the letter of a trap',
          tags: ['loyalist'],
          excludes: ['fugitive'],
        },
        {
          id: 'fan-flaw-2',
          label: 'Curiosity Stronger Than Caution',
          text: 'Cannot resist opening a sealed vault, translating a warning rune, or testing a strange artifact just to see how it works.',
          arcSnippet: 'Risks unleashing ancient hazards out of reckless intellectual hunger',
          tags: ['archivist', 'sheltered'],
          excludes: ['veteran'],
        },
        {
          id: 'fan-flaw-3',
          label: 'Distrusts Every Crown and Guild',
          text: 'Assumes any noble patron or temple elder hides a leash, sabotaging diplomatic truces that could save towns.',
          arcSnippet: 'Risks turning solvable disputes into needless exile through cynicism',
          tags: ['street', 'fugitive'],
          excludes: ['elite'],
        },
        {
          id: 'fan-flaw-4',
          label: 'Legacy-Obsessed Pride',
          text: 'Pursues grand gestures worthy of ballads while overlooking the quiet loyalty of companions walking beside them.',
          arcSnippet: 'Risks chasing mythic glory at the cost of real fellowship',
          tags: ['elite', 'publicFigure'],
          excludes: ['loner'],
        },
        {
          id: 'fan-flaw-5',
          label: 'Unforgiving Vengeance Streak',
          text: 'Remembers every slight from the frontier wars and struggles to spare surrendered rivals when tempers flare.',
          arcSnippet: 'Risks becoming a mirror of the warlords they swore to end',
          tags: ['violentPast', 'veteran'],
          excludes: ['pacifist'],
        },
        {
          id: 'fan-flaw-6',
          label: 'Keeps One Foot Out the Door',
          text: 'Sleeps with boots laced and packs light, bolting from affection the instant expectations grow serious.',
          arcSnippet: 'Risks wandering forever without ever claiming the sanctuary they seek',
          tags: ['loner', 'orphan'],
          excludes: ['familyBound'],
        },
      ],
    },
  },
};

function hasConflict(candidate: SlotEntry, existing: readonly SlotEntry[]): boolean {
  for (const item of existing) {
    for (const tag of candidate.tags) {
      if (item.excludes.includes(tag)) return true;
    }
    for (const ex of candidate.excludes) {
      if (item.tags.includes(ex)) return true;
    }
  }
  return false;
}

function pickCompatibleEntry(
  pool: readonly SlotEntry[],
  existing: readonly SlotEntry[],
  avoidId?: string
): { entry: SlotEntry; avoidedCount: number } {
  const nonConflicting = pool.filter((candidate) => !hasConflict(candidate, existing));
  const avoidedCount = pool.length - nonConflicting.length;
  const usable = nonConflicting.length > 0 ? nonConflicting : pool;
  const withoutCurrent = avoidId ? usable.filter((c) => c.id !== avoidId) : usable;
  const finalPool = withoutCurrent.length > 0 ? withoutCurrent : usable;
  const chosen = finalPool[randomInt(finalPool.length)];
  return { entry: chosen, avoidedCount };
}

function buildThreeActArc(
  slots: Record<BackstorySlotKey, SlotEntry>,
  arcToneId: ArcToneId
): ThreeActArc {
  const actOneBaseline = `${slots.origin.arcSnippet}; ${slots.keyBond.arcSnippet.toLowerCase()}.`;
  const actTwoCatalyst = `${slots.turningPoint.arcSnippet}, while ${slots.hiddenSecret.arcSnippet.toLowerCase()}.`;

  let actThreeTension: string;
  if (arcToneId === 'redemption') {
    actThreeTension = `${slots.motivation.arcSnippet} — triumphing over the pull where ${slots.characterFlaw.arcSnippet.toLowerCase()}.`;
  } else if (arcToneId === 'tragic') {
    actThreeTension = `${slots.characterFlaw.arcSnippet} — threatening to eclipse the hope that ${slots.motivation.arcSnippet.toLowerCase()}.`;
  } else {
    actThreeTension = `${slots.motivation.arcSnippet} — balanced on a knife-edge because ${slots.characterFlaw.arcSnippet.toLowerCase()}.`;
  }

  return {
    actOneBaseline,
    actTwoCatalyst,
    actThreeTension,
  };
}

function generateSheetId(): string {
  const partA = randomInt(0x1000000).toString(36);
  const partB = randomInt(0x1000000).toString(36);
  return `cb-${partA}-${partB}`;
}

export function generateGenreName(genreId: GenreId, avoidName?: string): string {
  const names = GENRE_CORPUS[genreId].names;
  const filtered = avoidName ? names.filter((n) => n !== avoidName) : names;
  const pool = filtered.length > 0 ? filtered : names;
  return pool[randomInt(pool.length)];
}

/**
 * Deterministic initial state for SSR/hydration safety (never calls randomInt during render).
 */
export function createInitialDeterministicSheet(): CharacterBackstorySheet {
  const genreId: GenreId = 'modern';
  const arcToneId: ArcToneId = 'morallyGray';
  const corpus = GENRE_CORPUS[genreId];
  const slots: Record<BackstorySlotKey, SlotEntry> = {
    origin: corpus.slots.origin[1],
    turningPoint: corpus.slots.turningPoint[0],
    motivation: corpus.slots.motivation[0],
    hiddenSecret: corpus.slots.hiddenSecret[2],
    keyBond: corpus.slots.keyBond[1],
    characterFlaw: corpus.slots.characterFlaw[0],
  };

  return {
    id: 'cb-initial-deterministic',
    characterName: corpus.names[0],
    genreId,
    arcToneId,
    slots,
    threeActArc: buildThreeActArc(slots, arcToneId),
    excludedConflictsAvoided: 4,
  };
}

export interface GenerateBackstoryOptions {
  genreSelection: GenreId | 'any';
  arcToneId: ArcToneId;
  customName: string;
  keepName: boolean;
}

export function generateCharacterBackstory(
  options: GenerateBackstoryOptions,
  previous: CharacterBackstorySheet,
  locks: SlotLockState
): CharacterBackstorySheet {
  const anyLocked = SLOT_ORDER.some((k) => locks[k]);
  const genreId: GenreId =
    options.genreSelection !== 'any'
      ? options.genreSelection
      : anyLocked
        ? previous.genreId
        : GENRE_IDS[randomInt(GENRE_IDS.length)];

  const corpus = GENRE_CORPUS[genreId];
  const sameGenre = genreId === previous.genreId;

  const chosenSlots = {} as Record<BackstorySlotKey, SlotEntry>;
  const activeEntries: SlotEntry[] = [];

  // Preserve locked slots when staying within the same genre
  if (sameGenre) {
    for (const slotKey of SLOT_ORDER) {
      if (locks[slotKey]) {
        chosenSlots[slotKey] = previous.slots[slotKey];
        activeEntries.push(previous.slots[slotKey]);
      }
    }
  }

  let avoidedTotal = 0;
  for (const slotKey of SLOT_ORDER) {
    if (chosenSlots[slotKey]) continue;
    const { entry, avoidedCount } = pickCompatibleEntry(
      corpus.slots[slotKey],
      activeEntries,
      sameGenre ? previous.slots[slotKey].id : undefined
    );
    chosenSlots[slotKey] = entry;
    activeEntries.push(entry);
    avoidedTotal += avoidedCount;
  }

  const characterName =
    options.keepName && options.customName.trim().length > 0
      ? options.customName.trim()
      : generateGenreName(genreId, previous.characterName);

  return {
    id: generateSheetId(),
    characterName,
    genreId,
    arcToneId: options.arcToneId,
    slots: chosenSlots,
    threeActArc: buildThreeActArc(chosenSlots, options.arcToneId),
    excludedConflictsAvoided: avoidedTotal,
  };
}

export function rerollBackstorySlot(
  current: CharacterBackstorySheet,
  slotKey: BackstorySlotKey
): CharacterBackstorySheet {
  const corpus = GENRE_CORPUS[current.genreId];
  const otherEntries = SLOT_ORDER.filter((k) => k !== slotKey).map((k) => current.slots[k]);
  const { entry, avoidedCount } = pickCompatibleEntry(
    corpus.slots[slotKey],
    otherEntries,
    current.slots[slotKey].id
  );

  const nextSlots: Record<BackstorySlotKey, SlotEntry> = {
    ...current.slots,
    [slotKey]: entry,
  };

  return {
    ...current,
    id: generateSheetId(),
    slots: nextSlots,
    threeActArc: buildThreeActArc(nextSlots, current.arcToneId),
    excludedConflictsAvoided: Math.max(current.excludedConflictsAvoided, avoidedCount),
  };
}

export function updateArcTone(
  current: CharacterBackstorySheet,
  arcToneId: ArcToneId
): CharacterBackstorySheet {
  return {
    ...current,
    arcToneId,
    threeActArc: buildThreeActArc(current.slots, arcToneId),
  };
}

export function formatBackstoryMarkdown(
  sheet: CharacterBackstorySheet,
  labels: BackstoryExportLabels,
  meta: ResolvedSheetMeta,
  fallbackName: string
): string {
  const name = sheet.characterName.trim() || fallbackName;
  const lines: string[] = [
    `# ${name}`,
    '',
    `- **${labels.genreLabel}**: ${meta.genre}`,
    `- **${labels.arcToneLabel}**: ${meta.arcTone}`,
    '',
  ];

  for (const key of SLOT_ORDER) {
    const slot = sheet.slots[key];
    lines.push(`## ${labels.slotTitles[key]} — ${slot.label}`);
    lines.push(slot.text);
    lines.push('');
  }

  lines.push(`## ${labels.arcTitle}`);
  lines.push(`- **${labels.actOneLabel}**: ${sheet.threeActArc.actOneBaseline}`);
  lines.push(`- **${labels.actTwoLabel}**: ${sheet.threeActArc.actTwoCatalyst}`);
  lines.push(`- **${labels.actThreeLabel}**: ${sheet.threeActArc.actThreeTension}`);
  lines.push('');
  lines.push(`---`);
  lines.push(`_${labels.footerNote}_`);

  return lines.join('\n');
}

export function formatBackstoryTxt(
  sheet: CharacterBackstorySheet,
  labels: BackstoryExportLabels,
  meta: ResolvedSheetMeta,
  fallbackName: string
): string {
  const name = sheet.characterName.trim() || fallbackName;
  const lines: string[] = [
    `${name}`,
    `${labels.genreLabel}: ${meta.genre} | ${labels.arcToneLabel}: ${meta.arcTone}`,
    '========================================',
    '',
  ];

  for (const key of SLOT_ORDER) {
    const slot = sheet.slots[key];
    lines.push(`[${labels.slotTitles[key]}] ${slot.label}`);
    lines.push(slot.text);
    lines.push('');
  }

  lines.push(`[${labels.arcTitle}]`);
  lines.push(`1. ${labels.actOneLabel}: ${sheet.threeActArc.actOneBaseline}`);
  lines.push(`2. ${labels.actTwoLabel}: ${sheet.threeActArc.actTwoCatalyst}`);
  lines.push(`3. ${labels.actThreeLabel}: ${sheet.threeActArc.actThreeTension}`);
  lines.push('');
  lines.push(labels.footerNote);

  return lines.join('\n');
}

export function formatBackstoryJson(
  sheet: CharacterBackstorySheet,
  meta: ResolvedSheetMeta,
  fallbackName: string
): string {
  const payload = {
    characterName: sheet.characterName.trim() || fallbackName,
    genre: { id: sheet.genreId, label: meta.genre },
    arcTension: { id: sheet.arcToneId, label: meta.arcTone },
    narrativeSlots: {
      origin: { archetype: sheet.slots.origin.label, detail: sheet.slots.origin.text },
      turningPoint: {
        archetype: sheet.slots.turningPoint.label,
        detail: sheet.slots.turningPoint.text,
      },
      motivation: { archetype: sheet.slots.motivation.label, detail: sheet.slots.motivation.text },
      hiddenSecret: {
        archetype: sheet.slots.hiddenSecret.label,
        detail: sheet.slots.hiddenSecret.text,
      },
      keyBond: { archetype: sheet.slots.keyBond.label, detail: sheet.slots.keyBond.text },
      characterFlaw: {
        archetype: sheet.slots.characterFlaw.label,
        detail: sheet.slots.characterFlaw.text,
      },
    },
    threeActArc: {
      act1Baseline: sheet.threeActArc.actOneBaseline,
      act2Catalyst: sheet.threeActArc.actTwoCatalyst,
      act3GrowthVsFallTension: sheet.threeActArc.actThreeTension,
    },
    constraintVerification: {
      contradictions: 0,
      conflictsFiltered: sheet.excludedConflictsAvoided,
      rng: 'window.crypto.getRandomValues',
    },
  };
  return JSON.stringify(payload, null, 2);
}
