export type CastSize = 1 | 2 | 3 | 4 | 5 | 6;

export type QuoteStyle = 'deadpan' | 'teamMishap' | 'fantasy' | 'campus' | 'workplace';

export type ComedyFilter = 'all' | QuoteStyle;

export interface DialogueLine {
  /** 0-indexed character slot (0..size-1), or -1 for a brief stage direction */
  speaker: number;
  /** Dialogue text where {0}..{5} are replaced with active cast names */
  text: string;
}

export interface IncorrectQuoteTemplate {
  id: string;
  size: CastSize;
  style: QuoteStyle;
  lines: DialogueLine[];
}

export const CAST_SIZES: readonly CastSize[] = [1, 2, 3, 4, 5, 6];

export const QUOTE_STYLES: readonly QuoteStyle[] = [
  'deadpan',
  'teamMishap',
  'fantasy',
  'campus',
  'workplace',
];

export const DEFAULT_CAST_NAMES: readonly string[] = [
  'Alex',
  'Jordan',
  'Sam',
  'Casey',
  'Riley',
  'Morgan',
];

type CompactLine = readonly [number, string];

function makeTemplates(
  size: CastSize,
  style: QuoteStyle,
  entries: readonly (readonly CompactLine[])[]
): IncorrectQuoteTemplate[] {
  return entries.map((lines, index) => ({
    id: `c${size}-${style}-${index + 1}`,
    size,
    style,
    lines: lines.map(([speaker, text]) => ({ speaker, text })),
  }));
}

/**
 * Replace {0}..{5} placeholders with the assigned cast names according to slotOrder.
 * If a name is blank, falls back to the provided fallback label.
 */
export function renderDialogueText(
  text: string,
  names: readonly string[],
  slotOrder: readonly number[]
): string {
  return text.replace(/\{([0-5])\}/g, (_match, digit) => {
    const slot = Number(digit);
    const castIndex = slotOrder[slot] ?? slot;
    return names[castIndex] ?? DEFAULT_CAST_NAMES[castIndex] ?? `Character ${slot + 1}`;
  });
}

export function resolveSpeakerName(
  speaker: number,
  names: readonly string[],
  slotOrder: readonly number[]
): string {
  const castIndex = slotOrder[speaker] ?? speaker;
  return names[castIndex] ?? DEFAULT_CAST_NAMES[castIndex] ?? `Character ${speaker + 1}`;
}

export const INCORRECT_QUOTE_TEMPLATES: readonly IncorrectQuoteTemplate[] = [
  // =========================================================================
  // 1-CHARACTER SOLO MONOLOGUES (36 templates: 8 deadpan, 7x4 others)
  // =========================================================================
  ...makeTemplates(1, 'deadpan', [
    [
      [0, 'I made a detailed five-step backup plan today. Step one was not panicking, so I am already freelancing.'],
    ],
    [
      [0, 'People say I overthink things, which is unfair. I merely run twelve worst-case simulations before buying toast.'],
    ],
    [
      [0, 'If confidence were measured in how convincingly I nod while completely lost, I would be running a small country.'],
    ],
    [
      [0, 'I am not procrastinating. I am letting my future self discover how resourceful they really are under pressure.'],
    ],
    [
      [0, 'Good news: I fixed the small problem. Bad news: the solution has introduced three medium problems with stronger personalities.'],
    ],
    [
      [0, 'I walked into this room with a clear purpose, and now I am holding a stapler and questioning my entire biography.'],
    ],
    [
      [0, 'Technically I did read the instructions. I simply chose to treat them as inspirational suggestions.'],
    ],
    [
      [0, 'My sleep schedule is less of a routine and more of a bold improvisational jazz solo.'],
    ],
  ]),
  ...makeTemplates(1, 'teamMishap', [
    [
      [0, 'Everyone agreed I should hold the map because I looked calm. Nobody noticed I was holding it upside down out of pure optimism.'],
    ],
    [
      [0, 'I volunteered to bring snacks for the whole group and somehow returned with six bags of ice and one decorative lemon.'],
    ],
    [
      [0, 'The group chat has been silent for ten minutes, which either means the plan worked or everyone is drafting an alibi.'],
    ],
    [
      [0, 'I was put in charge of the trust fall exercise and immediately realized I do not even trust gravity.'],
    ],
    [
      [0, 'I told the team I knew a shortcut. In my defense, the scenery around this completely locked fence is lovely.'],
    ],
    [
      [0, 'Somewhere between organizing the potluck and losing the tablecloth, I became the unofficial crisis coordinator.'],
    ],
    [
      [0, 'I tried to break the ice with a fun fact and accidentally started a twenty-minute debate about whether soup is a beverage.'],
    ],
  ]),
  ...makeTemplates(1, 'fantasy', [
    [
      [0, 'The ancient prophecy clearly said "a hero of unmatched bravery," so I can only assume the mail owl delivered this to the wrong tower.'],
    ],
    [
      [0, 'I drank the mysterious glowing potion purely because the label smelled faintly like cinnamon. No regrets yet.'],
    ],
    [
      [0, 'Every tavern keeper tells me I have the eyes of a chosen one, right before charging me triple for lukewarm stew.'],
    ],
    [
      [0, 'I brought a ceremonial sword, two healing herbs, and zero camping skills to a three-week mountain quest.'],
    ],
    [
      [0, 'If the cursed labyrinth wanted to intimidate me, it should not have put the treasure chest behind a moderately stiff wooden door.'],
    ],
    [
      [0, 'I tried negotiating with the dragon using polite diplomacy, and honestly it went better than most guild meetings.'],
    ],
    [
      [0, 'My spellbook has thirty-four pages of arcane theory and one sticky note that says "do not sneeze during teleportation."'],
    ],
  ]),
  ...makeTemplates(1, 'campus', [
    [
      [0, 'I color-coded my study notes in six neon shades, which did not teach me the chapter, but at least my confusion looks festive.'],
    ],
    [
      [0, 'Opening the textbook five minutes before the quiz is not studying; it is speed-running acceptance.'],
    ],
    [
      [0, 'I sat in the front row to look attentive and accidentally made eye contact with the professor during the hardest question.'],
    ],
    [
      [0, 'My backpack weighs fourteen pounds and ninety percent of it is chargers for devices I forgot in my dorm.'],
    ],
    [
      [0, 'I told myself I would take a fifteen-minute study break, and somehow it is now Thursday.'],
    ],
    [
      [0, 'The library is supposed to be quiet, yet my highlighter squeaked so loudly three tables turned to judge my thesis.'],
    ],
    [
      [0, 'I practiced my presentation in the mirror ten times, and the mirror seemed far more impressed than the grading rubric will be.'],
    ],
  ]),
  ...makeTemplates(1, 'workplace', [
    [
      [0, 'I wrote "per my previous email" with such serene politeness that even my keyboard flinched.'],
    ],
    [
      [0, 'My calendar says I have a quick sync, a brief touchbase, and a short alignment—so my entire afternoon is legally spoken for.'],
    ],
    [
      [0, 'I renamed the spreadsheet "Final_v7_ACTUAL_FINAL" and felt a piece of my soul leave the building.'],
    ],
    [
      [0, 'Whenever someone says "this should be a tiny five-minute tweak," I quietly clear my schedule until Friday.'],
    ],
    [
      [0, 'I joined the video call two minutes early just to stare at my own face and wonder if my plant looks more professional than I do.'],
    ],
    [
      [0, 'The office printer senses deadlines the way sharks sense ripples in the water.'],
    ],
    [
      [0, 'I nodded thoughtfully during the buzzword slide and hoped nobody would ask me to define "synergistic bandwidth."'],
    ],
  ]),

  // =========================================================================
  // 2-CHARACTER DUO BANTER (36 templates: 8 deadpan, 7x4 others)
  // =========================================================================
  ...makeTemplates(2, 'deadpan', [
    [
      [0, 'Do you ever stop and think before doing something reckless?'],
      [1, 'Of course. I stop, I think, and then I decide it would be funnier if I did it anyway.'],
    ],
    [
      [0, 'On a scale of one to ten, how bad is the situation?'],
      [1, 'Let us just say we should switch to a scale that goes up to forty.'],
    ],
    [
      [0, 'Why are you whispering? Nobody else is in the room.'],
      [1, 'I am hiding this idea from my own common sense.'],
    ],
    [
      [0, 'You promised this plan was foolproof.'],
      [1, 'I underestimated how inventive fools can be, especially when one of them is me.'],
    ],
    [
      [0, 'Are you listening to a single word I am saying?'],
      [1, 'I am hearing the words. I am just waiting for them to form an opinion I agree with.'],
    ],
    [
      [0, 'Tell me honestly, did you actually read the warning label?'],
      [1, 'I skimmed the dramatic parts and skipped the boring rules.'],
    ],
    [
      [0, 'Why do you look so proud of yourself right now?'],
      [1, 'Because nothing has caught fire yet, and statistically that is a personal record.'],
    ],
    [
      [0, 'Wait—is that my jacket you are wearing?'],
      [1, 'It is our jacket now, {0}. Sharing builds character.'],
    ],
  ]),
  ...makeTemplates(2, 'teamMishap', [
    [
      [0, 'Did you pack the tent poles like I asked?'],
      [1, 'I packed three marshmallows, a frisbee, and unwavering team spirit.'],
      [0, 'We are going to sleep under a tarp held up by pure optimism.'],
    ],
    [
      [0, 'You said you booked the escape room on Easy mode.'],
      [1, 'I clicked the one with the coolest skull icon. How was I supposed to know skulls mean math puzzles?'],
    ],
    [
      [0, 'Why are we standing outside the wrong bowling alley?'],
      [1, 'Because both places have neon signs and I navigate purely by vibes, {0}.'],
    ],
    [
      [0, 'I thought we agreed on matching team shirts.'],
      [1, 'We did! Yours is navy blue and mine is aggressively neon lime. We match in enthusiasm.'],
    ],
    [
      [0, 'How did you lose a scavenger hunt clue inside a room with four chairs?'],
      [1, 'In my defense, one of the chairs looked very suspicious and distracted me.'],
    ],
    [
      [0, 'Please tell me you remembered to bring the trivia buzzer.'],
      [1, 'Even better—I brought a rubber chicken. Nobody will miss our turn.'],
    ],
    [
      [0, 'You were supposed to keep score fairly.'],
      [1, 'I am keeping score fairly! I simply award bonus points for dramatic flair, and you have been very subdued today.'],
    ],
  ]),
  ...makeTemplates(2, 'fantasy', [
    [
      [0, 'We need to sneak past the sleeping guardian silently.'],
      [1, 'Got it. Should I take off my jingly victory boots first, or keep them on for morale?'],
    ],
    [
      [0, 'Why did you trade our only enchanted compass for a shiny pebble?'],
      [1, 'The merchant looked deeply trustworthy, {0}, and the pebble hums when I shake it.'],
      [0, 'That is a beetle inside a glass marble.'],
    ],
    [
      [0, 'Did you just challenge the royal champion to a riddle duel?'],
      [1, 'Yes, because you are great at riddles!'],
      [0, 'I am good at crosswords, {1}, not life-or-death sphinx philosophy!'],
    ],
    [
      [0, 'What does this ancient rune on the gate translate to?'],
      [1, 'Either "Enter with honor" or "Wet paint." My archaic grammar is rusty.'],
    ],
    [
      [0, 'You cannot adopt every stray griffin we meet on the road.'],
      [1, 'Look at its tiny feathers, {0}. It clearly chose us as its royal transport crew.'],
    ],
    [
      [0, 'Are you sure that bridge can hold both of us?'],
      [1, 'Only one way to find out—you go first while I cheer with tremendous sincerity.'],
    ],
    [
      [0, 'I explicitly told you not to pull the glowing lever.'],
      [1, 'You said "do not pull the glowing lever." You said nothing about gently nudging it with a broomstick.'],
    ],
  ]),
  ...makeTemplates(2, 'campus', [
    [
      [0, 'Did you finish your half of the lab report?'],
      [1, 'I picked a breathtaking font for the cover page and gave it an inspiring title.'],
      [0, 'The report is due in forty minutes, {1}.'],
    ],
    [
      [0, 'Why are you bringing a waffle iron to the study lounge?'],
      [1, 'Brain fuel is science, {0}. You cannot debate economics on an empty stomach.'],
    ],
    [
      [0, 'Tell me you at least know which building our exam is in.'],
      [1, 'I know it has stairs and a vague smell of chalk. Narrowing it down from there.'],
    ],
    [
      [0, 'I thought we were studying quietly for an hour.'],
      [1, 'We were! Then I found a really compelling documentary about penguins and lost track of civilization.'],
    ],
    [
      [0, 'How did you fit an entire semester of formulas onto one index card?'],
      [1, 'Microscopic handwriting and absolute refusal to leave margins.'],
    ],
    [
      [0, 'Wait, did the professor say the essay was five pages or five paragraphs?'],
      [1, 'Please say paragraphs, because my conclusion is already running out of synonyms for "therefore."'],
    ],
    [
      [0, 'Why did you raise your hand if you did not know the answer?'],
      [1, 'I was stretching my shoulder and got drafted into academic combat.'],
    ],
  ]),
  ...makeTemplates(2, 'workplace', [
    [
      [0, 'Did you check if your microphone was muted before sighing like that?'],
      [1, 'Let us focus on the positive: the team now knows I am deeply invested in the Q3 timeline.'],
    ],
    [
      [0, 'Why is there a meeting on our calendar titled "Quick 5-Min Chat" scheduled for ninety minutes?'],
      [1, 'Because whoever booked it knows our team better than we know ourselves.'],
    ],
    [
      [0, 'Did you push the update straight to production without testing?'],
      [1, 'I prefer to call it "high-velocity live user feedback," {0}.'],
    ],
    [
      [0, 'We need to sound polished in front of the client.'],
      [1, 'Relax. I already practiced saying "great question, let us circle back offline" in four distinct tones.'],
    ],
    [
      [0, 'Why are there forty-seven tabs open on your browser?'],
      [1, 'Each tab is a delicate load-bearing pillar of my memory. Close one and the entire project collapses.'],
    ],
    [
      [0, 'Who left an unlabeled mystery container in the breakroom fridge?'],
      [1, 'At this point it has seniority over half the department, so I leave it alone.'],
    ],
    [
      [0, 'Can you summarize that twenty-page deck in one sentence?'],
      [1, 'Yes: we spent six weeks agreeing that we should start next Tuesday.'],
    ],
  ]),

  // =========================================================================
  // 3-CHARACTER TRIO CHAOS (36 templates: 8 deadpan, 7x4 others)
  // =========================================================================
  ...makeTemplates(3, 'deadpan', [
    [
      [0, 'I have a brilliant idea.'],
      [1, 'Wait—before you speak, does it involve duct tape or an apology later?'],
      [2, 'Too late, I already brought the duct tape.'],
    ],
    [
      [0, 'Who broke the toaster? I am not mad, I just want to know.'],
      [1, 'It was {2}.'],
      [2, 'Wait, why did you answer so fast? I was not even in the kitchen!'],
      [1, 'Habit. Sorry.'],
    ],
    [
      [0, 'Okay, we need one sensible adult to supervise this.'],
      [1, 'I nominate {2}.'],
      [2, 'I literally put salt in my coffee five minutes ago. We are doomed.'],
    ],
    [
      [0, 'Can the two of you act normal for ten minutes?'],
      [1, 'Define normal.'],
      [2, 'Preferably without any rules that involve sitting still.'],
    ],
    [
      [0, 'Why is {1} standing on a chair holding a spatula?'],
      [1, 'I have the high ground, {0}.'],
      [2, 'They saw a moth the size of a raisin. Give them a moment.'],
    ],
    [
      [0, 'Let us vote democratically on what to eat.'],
      [1, 'Pizza.'],
      [2, 'Tacos.'],
      [0, 'Great, I break the tie: soup.'],
      [1, 'This is why nobody trusts your democracy, {0}.'],
    ],
    [
      [0, 'If anything goes wrong, pretend we do not know each other.'],
      [1, 'We are wearing matching jackets, {0}.'],
      [2, 'Then pretend we lost a bet together.'],
    ],
    [
      [0, 'I asked for a simple status update.'],
      [1, 'The good news is we are ahead of schedule.'],
      [2, 'The bad news is we are doing the wrong task with incredible efficiency.'],
    ],
  ]),
  ...makeTemplates(3, 'teamMishap', [
    [
      [0, 'How did our relay race team finish in fourth place out of three teams?'],
      [1, '{2} handed the baton to a spectator who looked encouraging.'],
      [2, 'He had great posture! I thought he was our anchor!'],
    ],
    [
      [0, 'Okay, who forgot to lock the trunk before we drove up the hill?'],
      [1, 'Do not look at me—I was in charge of the playlist.'],
      [2, 'Good news: our picnic basket just reached the bottom of the hill in record time.'],
    ],
    [
      [0, 'We have ten minutes left in the escape room and three locks to open.'],
      [1, 'I found a hidden key!'],
      [2, '{1}, that is the key to your own apartment.'],
    ],
    [
      [0, 'Let us build the flat-pack bookshelf together as a bonding activity.'],
      [1, 'One hour later and we have built a very sturdy trapezoid.'],
      [2, 'And we still have fourteen mysterious wooden pegs left over!'],
    ],
    [
      [0, 'I thought {1} reserved the karaoke room.'],
      [1, 'I reserved a room with microphones!'],
      [2, 'This is a community center bingo hall, {1}.'],
    ],
    [
      [0, 'Remember, this board game is supposed to be cooperative.'],
      [1, 'Then why did {2} hoard all the wooden sheep?'],
      [2, 'Because sheep are the backbone of the economy and I refuse to apologize.'],
    ],
    [
      [0, 'Who put "world-class chef" on our cook-off entry form?'],
      [1, 'I figured confidence would intimidate the other tables.'],
      [2, 'We just burned water, {1}. Literally how did the pot turn beige?'],
    ],
  ]),
  ...makeTemplates(3, 'fantasy', [
    [
      [0, 'The guild master specifically asked for discretion on this quest.'],
      [1, 'I whispered my battle cry!'],
      [2, 'You also fired a rainbow flare straight through the tavern roof, {1}.'],
    ],
    [
      [0, 'Quick, what is our party strategy for the stone golem?'],
      [1, 'I distract it with dazzling swordplay while {2} casts a shielding spell.'],
      [2, 'Counter-proposal: we all sprint toward the bakery until it loses interest.'],
    ],
    [
      [0, 'Why is our inventory ninety percent cheese wheels?'],
      [1, 'Healing potions are expensive, {0}! Cheese is fiscally responsible!'],
      [2, 'Wait, let them cook—I actually feel restored just looking at that cheddar.'],
    ],
    [
      [0, 'Did anyone bring a torch before we entered the pitch-black cavern?'],
      [1, 'I brought a very shiny spoon.'],
      [2, 'And I brought blind faith in {0}\'s night vision.'],
    ],
    [
      [0, 'The oracle said one of us holds the key to the kingdom.'],
      [1, 'Please let it be me, I have practiced my royal wave for months.'],
      [2, 'She literally meant the brass gate key you dropped in the fountain, {1}.'],
    ],
    [
      [0, 'Stop arguing with the enchanted mirror, {1}.'],
      [1, 'It started it! It called my cloak "aggressively beige"!'],
      [2, 'To be fair, the mirror is magically bound to tell the truth.'],
    ],
    [
      [0, 'We need a disguise to enter the royal banquet.'],
      [1, 'I will pose as a visiting duke, and {2} can be my eccentric bodyguard.'],
      [2, 'Bold of you to assume I need to act to look eccentric.'],
    ],
  ]),
  ...makeTemplates(3, 'campus', [
    [
      [0, 'Our group presentation starts in five minutes. Who has the USB drive?'],
      [1, 'I thought {2} emailed it to the cloud!'],
      [2, 'I saved it to a folder called "DefinitelyDoNotLose" on my desktop at home.'],
    ],
    [
      [0, 'Why are we studying in the cafeteria during lunch rush?'],
      [1, 'Ambient noise boosts creativity!'],
      [2, 'You have been staring at one flashcard and eating fries for twenty minutes, {1}.'],
    ],
    [
      [0, 'Okay, split the slides evenly so everyone talks for two minutes.'],
      [1, 'I will read the title slide with deep emotional resonance.'],
      [2, 'And I will click the spacebar with unmatched precision. You handle the middle fourteen slides, {0}.'],
    ],
    [
      [0, 'Did anyone actually do the assigned reading?'],
      [1, 'I read the first paragraph and inferred the author\'s entire vibe.'],
      [2, 'I read the back cover twice and underlined three cool adjectives.'],
    ],
    [
      [0, 'Who set our study timer for three hours instead of thirty minutes?'],
      [1, 'I wanted us to feel ambitious!'],
      [2, 'We have been arguing about highlighter brands since minute four.'],
    ],
    [
      [0, 'Wait—why is the chemistry beaker foaming bright purple?'],
      [1, '{2} added "a pinch" of baking soda.'],
      [2, 'In cooking, a pinch is a flexible artistic measurement!'],
    ],
    [
      [0, 'Let us promise to go to bed before midnight tonight.'],
      [1, 'Deal.'],
      [2, 'Counter-offer: what if we reorganize the entire dorm furniture at 11:45 PM?'],
    ],
  ]),
  ...makeTemplates(3, 'workplace', [
    [
      [0, 'Who replied-all to the company-wide newsletter with just a thumbs-up emoji?'],
      [1, 'I wanted to show engagement!'],
      [2, 'Now forty-two people are replying-all to ask everyone to stop replying-all, {1}.'],
    ],
    [
      [0, 'Can we align on the project deadline before the VP joins?'],
      [1, 'My spreadsheet says Friday.'],
      [2, 'My optimism says Wednesday, and my realistic calendar says next autumn.'],
    ],
    [
      [0, 'Why is the conference room whiteboard covered in stick-figure dragons?'],
      [1, 'It is a visual metaphor for Q4 budget constraints.'],
      [2, 'The big dragon with the tiny hat represents legacy software, {0}. Keep up.'],
    ],
    [
      [0, 'Did anyone take notes during that two-hour kickoff call?'],
      [1, 'I wrote down "leverage key wins" and drew a neat border around it.'],
      [2, 'I have four bullet points, and three of them are just question marks.'],
    ],
    [
      [0, 'Please tell me the demo environment is stable.'],
      [1, 'It worked flawlessly five minutes ago!'],
      [2, 'Which, in live-demo physics, means it is currently updating itself out of pure spite.'],
    ],
    [
      [0, 'We need a catchy name for the internal workflow tool.'],
      [1, 'How about "Project Hypernova"?'],
      [2, 'It literally sorts lunch receipts, {1}. Let us calm down.'],
    ],
    [
      [0, 'Why did {1} book the tiny phone booth for a three-person brainstorm?'],
      [1, 'It was the only room available and it builds closeness!'],
      [2, 'My elbow is currently typing on {0}\'s laptop.'],
    ],
  ]),

  // =========================================================================
  // 4-CHARACTER QUARTET SQUAD (36 templates: 8 deadpan, 7x4 others)
  // =========================================================================
  ...makeTemplates(4, 'deadpan', [
    [
      [0, 'Before we leave, does everyone have their keys, phone, and dignity?'],
      [1, 'Two out of three is pretty strong.'],
      [2, 'I left my dignity in 2021.'],
      [3, 'Wait—did you say keys? Let me check the fridge.'],
    ],
    [
      [0, 'Alright, who is driving?'],
      [1, 'Not me, I get distracted by cool dogs on the sidewalk.'],
      [2, 'Not me, I treat GPS directions as friendly debates.'],
      [3, 'Fine, I will drive, but nobody is allowed to criticize my parallel parking.'],
    ],
    [
      [0, 'We are looking for a calm, mature solution to this disagreement.'],
      [1, 'Rock, paper, scissors?'],
      [2, 'Best two out of three?'],
      [3, 'I already threw lizard. Keep up, everyone.'],
    ],
    [
      [0, 'Why are all three of you staring at the ceiling?'],
      [1, '{2} threw a gummy bear up there to test aerodynamics.'],
      [2, 'It stuck for seven seconds, which is practically physics history.'],
      [3, 'We are waiting for it to descend with wisdom.'],
    ],
    [
      [0, 'I left you three alone for fifteen minutes.'],
      [1, 'And nothing exploded!'],
      [2, 'We even reorganized the spice rack alphabetically!'],
      [3, 'Wait—does paprika start with P or B? Because I might need a minute.'],
    ],
    [
      [0, 'Raise your hand if you actually know where we are going.'],
      [1, 'I know the general compass direction.'],
      [2, 'I recognize that bakery from earlier!'],
      [3, 'We passed that bakery twenty minutes ago, {2}. We are orbiting it.'],
    ],
    [
      [0, 'Who ate the last slice of cake?'],
      [1, 'I saw {2} near the fridge.'],
      [2, 'I was grabbing water! {3} literally has frosting on their sleeve!'],
      [3, 'That is decorative chalk, and I demand a lawyer.'],
    ],
    [
      [0, 'Does anyone have a backup plan?'],
      [1, 'My backup plan is hoping {0} has a backup plan.'],
      [2, 'My backup plan is looking very confident until someone helps us.'],
      [3, 'I brought snacks for whichever plan collapses first.'],
    ],
  ]),
  ...makeTemplates(4, 'teamMishap', [
    [
      [0, 'Welcome to our trivia team! What should our squad name be?'],
      [1, '"The Unstoppable Geniuses."'],
      [2, 'Let us aim lower so we cannot disappoint anyone. How about "Accidental Guesses"?'],
      [3, 'Too late, I already wrote "Quizzly Bears" on the official sheet in permanent marker.'],
    ],
    [
      [0, 'Okay, we split up to assemble the campsite in twenty minutes. Report in.'],
      [1, 'I set up the folding chairs in a circle.'],
      [2, 'I tangled two lanterns into modern art.'],
      [3, 'I made friends with a raccoon who now owns our cooler.'],
    ],
    [
      [0, 'Remember, in charades you are not allowed to talk.'],
      [1, 'What about interpretive humming?'],
      [2, '{1}, you literally just mouthed "it is a giraffe" at full volume.'],
      [3, 'And I still guessed "tall horse," so clearly we need more practice.'],
    ],
    [
      [0, 'Why did our scavenger hunt team bring back a traffic cone?'],
      [1, 'The list said "something brightly orange"!'],
      [2, 'It meant an orange fruit, {1}!'],
      [3, 'To be fair, the cone was much easier to spot from two blocks away.'],
    ],
    [
      [0, 'Everyone stay together at the theme park so nobody gets lost.'],
      [1, 'Copy that!'],
      [2, 'Wait—where did {3} go?'],
      [3, '(shouting from the churro stand) I followed my heart! Meet me by the giant pretzel!'],
    ],
    [
      [0, 'How did we get locked out of our own vacation cabin?'],
      [1, '{2} closed the door firmly to test the latch.'],
      [2, 'Good news: the latch works exceptionally well!'],
      [3, 'Bad news: our shoes and the key are relaxing comfortably inside.'],
    ],
    [
      [0, 'Let us take one nice, normal group photo.'],
      [1, 'I blinked.'],
      [2, 'I sneezed right on "cheese."'],
      [3, 'And I did finger guns so aggressively I blurred half of {0}\'s face.'],
    ],
  ]),
  ...makeTemplates(4, 'fantasy', [
    [
      [0, 'Let us check our party balance before entering the dungeon.'],
      [1, 'I am a fearless knight.'],
      [2, 'I am a chaotic wizard who only memorized fireworks spells.'],
      [3, 'I am a bard with a tambourine and zero armor. We are unstoppable.'],
    ],
    [
      [0, 'The bridge troll demands three gold coins or a heartfelt poem.'],
      [1, 'I am out of gold.'],
      [2, 'I only know limericks about turnips.'],
      [3, 'Step aside. I have been waiting my whole campaign to perform interpretive poetry.'],
    ],
    [
      [0, 'Who woke up the ancient clockwork sentinel?'],
      [1, 'I barely tapped it!'],
      [2, 'With a warhammer, {1}!'],
      [3, 'In {1}\'s defense, it looked dusty and needed a wake-up call.'],
    ],
    [
      [0, 'We have one invisibility cloak and four adventurers.'],
      [1, 'We all huddle underneath and walk like a giant suspicious caterpillar.'],
      [2, 'Nobody will ever suspect a floating bush with eight boots.'],
      [3, 'I call front-left leg.'],
    ],
    [
      [0, 'Why did the castle guards wave us right past the gate?'],
      [1, 'I carried a clipboard and walked briskly.'],
      [2, 'Wait—do clipboard disguises really work in a medieval kingdom?'],
      [3, 'Looking mildly annoyed by paperwork transcends every era, {2}.'],
    ],
    [
      [0, 'The treasure map ends right here, in the middle of a cabbage farm.'],
      [1, 'Maybe the real treasure is crisp produce!'],
      [2, 'Hold on—{3}, why are you holding the map sideways?'],
      [3, 'Oh! The compass rose looked like a decorative sunflower. My mistake.'],
    ],
    [
      [0, 'Quick, the portal closes in ten seconds! Grab only essentials!'],
      [1, 'Got the spellbook!'],
      [2, 'Got the lantern!'],
      [3, 'Got this really neat wooden mug I found on a shelf!'],
    ],
  ]),
  ...makeTemplates(4, 'campus', [
    [
      [0, 'Okay, study group check-in. What chapter is everyone on?'],
      [1, 'Chapter four!'],
      [2, 'Chapter one, page two.'],
      [3, 'Wait—there is a textbook for this class?'],
    ],
    [
      [0, 'Why are we building a volcano at two in the morning?'],
      [1, 'Because our science fair table needs theatrical presence.'],
      [2, '{3} accidentally bought six bottles of glitter instead of vinegar.'],
      [3, 'It is going to be the most glamorous geological event in campus history.'],
    ],
    [
      [0, 'Did everyone bring their assigned section of the poster board?'],
      [1, 'I printed all the charts in crisp black and white.'],
      [2, 'I hand-lettered the headline in metallic gold.'],
      [3, 'I brought moral support and three glue sticks that might be dried out.'],
    ],
    [
      [0, 'Shh, the librarian is already looking at our table.'],
      [1, 'Nobody dropped anything!'],
      [2, '{3}\'s metal water bottle just fell over and echoed like a cathedral bell.'],
      [3, 'I am moving to a new continent immediately.'],
    ],
    [
      [0, 'How are we splitting the café bill?'],
      [1, 'I only had an iced coffee.'],
      [2, 'I had a croissant and borrowed two of {3}\'s hash browns.'],
      [3, 'I ordered three muffins because they looked lonely behind the glass.'],
    ],
    [
      [0, 'Who signed our dorm floor up for the 7 AM charity fun run?'],
      [1, 'I thought it said 7 PM!'],
      [2, 'Why would a "Sunrise Sprint" be at seven in the evening, {1}?'],
      [3, 'I am running in slippers out of pure protest.'],
    ],
    [
      [0, 'We need a clean summary for our final debate rebuttal.'],
      [1, 'Focus on the economic data.'],
      [2, 'Add a dramatic pause before the closing quote.'],
      [3, 'And whatever you do, do not let me hold the clicker again after last week.'],
    ],
  ]),
  ...makeTemplates(4, 'workplace', [
    [
      [0, 'Welcome to the sprint retrospective. What went well this week?'],
      [1, 'The coffee machine only broke once.'],
      [2, 'We closed three tickets without summoning five new bugs.'],
      [3, 'And nobody accidentally screen-shared their shopping cart during standup!'],
    ],
    [
      [0, 'Who changed the shared spreadsheet formula in column G?'],
      [1, 'Not me, I am afraid of pivot tables.'],
      [2, 'I just tried to make the header row prettier!'],
      [3, 'Congratulations, {2}, our quarterly revenue is now displaying as "#REF!" dollars.'],
    ],
    [
      [0, 'We have five minutes until the big presentation. Everyone ready?'],
      [1, 'My slides are tight.'],
      [2, 'My Wi-Fi just went down to one bar.'],
      [3, 'And my laptop decided right now is the ideal moment for a mandatory forty-minute update.'],
    ],
    [
      [0, 'Let us brainstorm an icebreaker for the new hire welcome call.'],
      [1, 'Two truths and a lie?'],
      [2, 'Favorite breakfast cereal?'],
      [3, 'How about "tell us your biggest software bug and watch {0} quietly panic"?'],
    ],
    [
      [0, 'Why is our team chat channel called #urgent-snack-alerts?'],
      [1, 'Because donuts in the breakroom have a half-life of four minutes.'],
      [2, 'It has the highest response rate of any channel in the company.'],
      [3, 'Honestly, it is our finest operational achievement.'],
    ],
    [
      [0, 'Did anyone read the twenty-page policy memo?'],
      [1, 'I searched it for the word "holiday."'],
      [2, 'I read the bold headings and nodded solemnly.'],
      [3, 'I waited for {0} to summarize it in three bullet points like a true strategist.'],
    ],
    [
      [0, 'Can we keep this standup under fifteen minutes today?'],
      [1, 'Absolutely. My update is two sentences.'],
      [2, 'Mine is one sentence plus a quick screen share—'],
      [3, 'Every time someone says "quick screen share," a calendar invite loses its wings.'],
    ],
  ]),

  // =========================================================================
  // 5-CHARACTER FIVE-PERSON CREW (36 templates: 8 deadpan, 7x4 others)
  // =========================================================================
  ...makeTemplates(5, 'deadpan', [
    [
      [0, 'Okay, roll call before we board the train.'],
      [1, 'Here!'],
      [2, 'Present and caffeinated.'],
      [3, 'Mentally still in bed, physically near the snack cart.'],
      [4, 'Wait—did we mean the 9:15 train? Because I am watching it pull away right now.'],
    ],
    [
      [0, 'I need one calm volunteer to talk to the manager.'],
      [1, 'Not me, I apologize to furniture when I bump into it.'],
      [2, 'Not me, I start talking too fast and invent new accents.'],
      [3, 'Not me, I will accidentally agree to buy a toaster.'],
      [4, 'Fine. Stand back and watch politely firm eye contact in action.'],
    ],
    [
      [0, 'Who put googly eyes on every appliance in the house?'],
      [1, 'I plead the fifth.'],
      [2, 'Honestly, the blender looks much friendlier now.'],
      [3, 'The microwave has been judging my midnight snacks all week.'],
      [4, 'Wait until {0} opens the freezer and meets Sir Ice Cube.'],
    ],
    [
      [0, 'Let us agree on one movie tonight without a forty-minute debate.'],
      [1, 'Sci-fi thriller.'],
      [2, 'Animated comedy.'],
      [3, 'Three-hour historical documentary about bridges.'],
      [4, 'Great, see everyone in forty-five minutes when we just rewatch our favorite sitcom.'],
    ],
    [
      [0, 'Why are there five different alarms ringing at once?'],
      [1, 'That one is my wake-up alarm.'],
      [2, 'That one is my "actually wake up" alarm.'],
      [3, 'That one reminds me to drink water.'],
      [4, 'And mine is labeled "Mystery Event" from three months ago and I am too scared to delete it.'],
    ],
    [
      [0, 'If we get separated in the mall, meet at the fountain.'],
      [1, 'Which fountain? There are two!'],
      [2, 'The one near the bookstore!'],
      [3, 'I am already at the pretzel kiosk. Everyone just come to me.'],
      [4, 'Honestly, {3} has the only reliable coordinates in this entire group.'],
    ],
    [
      [0, 'Raise your hand if you actually brought an umbrella.'],
      [1, 'I brought sunglasses out of stubborn hope.'],
      [2, 'I brought a tiny folding umbrella that flips inside out in a light sneeze.'],
      [3, 'I have a hoodie and a positive attitude.'],
      [4, 'And I brought a beach towel, so at least one of us is prepared for chaos.'],
    ],
    [
      [0, 'Okay, be honest: who forgot to charge their phone before a full-day trip?'],
      [1, 'Mine is at 98%.'],
      [2, 'Mine is at 64%.'],
      [3, 'Mine is at 11% and living dangerously.'],
      [4, 'Mine died in the driveway, so I am officially navigating by the sun.'],
    ],
  ]),
  ...makeTemplates(5, 'teamMishap', [
    [
      [0, 'Our potluck dinner is in an hour. What did everyone bring?'],
      [1, 'Garlic bread.'],
      [2, 'Potato chips.'],
      [3, 'Brownies.'],
      [4, 'Wait—did nobody bring an actual main dish? Because I brought sparkling water and napkins.'],
    ],
    [
      [0, 'Remember, this rowing boat only goes straight if we paddle in sync.'],
      [1, 'Left!'],
      [2, 'Right!'],
      [3, 'Wait, my left or the boat\'s left?'],
      [4, 'Congratulations everyone, we have achieved a flawless 360-degree spin in the middle of the duck pond.'],
    ],
    [
      [0, 'We have one clue left in the mystery dinner game. Who is the culprit?'],
      [1, 'Definitely the butler.'],
      [2, 'No, {3} has been way too quiet all evening!'],
      [3, 'I was just eating the breadsticks!'],
      [4, 'Wait—I just checked my character card and it turns out I am the culprit. Oops.'],
    ],
    [
      [0, 'Okay, let us organize the surprise party smoothly.'],
      [1, 'I hung the banner!'],
      [2, 'Wait, why does it say "Hapy Brithday"?'],
      [3, 'I hid the cake in the garage so nobody sees it.'],
      [4, 'And I accidentally texted the guest of honor asking what time we should shout "Surprise!"'],
    ],
    [
      [0, 'Who volunteered our squad for the amateur curling tournament?'],
      [1, 'I thought it was a hair-styling competition!'],
      [2, 'Why did you buy five brooms without asking questions, {1}?'],
      [3, 'I am actually loving the sweeping part, honestly.'],
      [4, 'Let us just slide dramatically and hope the judges value enthusiasm.'],
    ],
    [
      [0, 'We need a clean team chant before the kickball match.'],
      [1, 'How about "Go team, win clean"?'],
      [2, 'Too tame! Let us roar like velociraptors!'],
      [3, 'Can we just clap twice and stretch our hamstrings?'],
      [4, 'Compromise: we stretch our hamstrings while making polite dinosaur noises.'],
    ],
    [
      [0, 'Alright, who packed the trunk so tightly we cannot close it?'],
      [1, 'I only brought one duffel bag!'],
      [2, 'I brought the folding table.'],
      [3, 'I brought three board games and a backup cooler.'],
      [4, 'And I brought an inflatable flamingo in case the hotel has a pool. It is essential morale gear.'],
    ],
  ]),
  ...makeTemplates(5, 'fantasy', [
    [
      [0, 'The council asked who leads this adventuring party.'],
      [1, '{0} makes the plans.'],
      [2, 'I ignore the plans for dramatic effect.'],
      [3, 'I heal everyone after {2} ignores the plans.'],
      [4, 'And I carry the snacks and keep the treasure spreadsheet balanced.'],
    ],
    [
      [0, 'We are supposed to deliver this royal parcel without drawing attention.'],
      [1, 'Easy! I will wear my subtle cloak.'],
      [2, 'Your cloak is literally sparkling with levitation dust, {1}.'],
      [3, 'At least it distracts from {4}\'s singing parrot.'],
      [4, 'Barnaby only sings sea shanties when he senses adventure!'],
    ],
    [
      [0, 'Quick! The enchanted door asks us to name our greatest weakness.'],
      [1, 'Hubris.'],
      [2, 'Unchecked curiosity.'],
      [3, 'Freshly baked cinnamon rolls.'],
      [4, 'Wait—the door just clicked open for {3}! The ancient mages respected pastry honesty!'],
    ],
    [
      [0, 'Who let {1} negotiate our quest reward?'],
      [1, 'I got us a magical goose!'],
      [2, 'Does it lay golden eggs?'],
      [3, 'No, it just honks whenever someone tells a bad pun.'],
      [4, 'Honestly, with this crew, that goose is going to lose its voice by noon.'],
    ],
    [
      [0, 'We need to cross the Whispering Swamp before sundown.'],
      [1, 'I have waterproof boots!'],
      [2, 'I have a levitation scroll!'],
      [3, 'I have a walking stick!'],
      [4, 'And I have already stepped in a puddle up to my knee three steps from the trailhead.'],
    ],
    [
      [0, 'The dragon seems oddly calm. Did someone cast a soothing spell?'],
      [1, 'Not me!'],
      [2, 'My mana is empty!'],
      [3, '{4} started reading it our guild tax ledger out loud.'],
      [4, 'Works every time. Look, it is already yawning.'],
    ],
    [
      [0, 'Everyone check your gear before the final boss chamber.'],
      [1, 'Sword sharpened.'],
      [2, 'Staff charged.'],
      [3, 'Shield polished.'],
      [4, 'Pocket full of lucky pebbles and a kazoo for victory music. Ready!'],
    ],
  ]),
  ...makeTemplates(5, 'campus', [
    [
      [0, 'Welcome to our five-person capstone team. Let us pick roles.'],
      [1, 'I will organize the timeline and Trello board.'],
      [2, 'I will write the code.'],
      [3, 'I will design the slides so they look like a real startup.'],
      [4, 'And I will bring iced coffee and cheer loudly whenever anything compiles.'],
    ],
    [
      [0, 'Why is nobody sitting in the first three rows of the lecture hall?'],
      [1, 'That is the splash zone for surprise cold-calling.'],
      [2, 'Row six offers optimal visibility with minimal eye contact.'],
      [3, 'I prefer row twelve near the power outlet.'],
      [4, 'Joke is on all of you—the professor just walked down the aisle to start from the back!'],
    ],
    [
      [0, 'Did everyone remember this is an open-note exam, not open-conversation?'],
      [1, 'I brought a three-inch binder with color-coded tabs.'],
      [2, 'I brought two sticky notes and pure hope.'],
      [3, 'I accidentally brought my binder for Biology instead of History.'],
      [4, 'Do not worry, {3}, just find a way to mention mitochondria in every essay.'],
    ],
    [
      [0, 'Okay, we have one hour to clean the club booth before the fair opens.'],
      [1, 'I am untangling the string lights.'],
      [2, 'I am taping up the banner.'],
      [3, 'I am folding three hundred flyers into paper cranes.'],
      [4, '{3}, please stop turning our marketing budget into origami!'],
    ],
    [
      [0, 'Who left a mysterious rubber duck on the physics lab scale?'],
      [1, 'We needed a control specimen!'],
      [2, 'It weighs exactly 42.7 grams, which feels philosophically significant.'],
      [3, 'The TA actually wrote "Duck = 42.7g" on the whiteboard without blinking.'],
      [4, 'We are doing groundbreaking science today, team.'],
    ],
    [
      [0, 'What is everyone\'s plan for the long weekend?'],
      [1, 'Catch up on sleep.'],
      [2, 'Finally finish that research paper.'],
      [3, 'Visit home and do six loads of laundry.'],
      [4, 'Tell myself I will study on Friday, panic on Sunday night, and emerge stronger on Monday.'],
    ],
    [
      [0, 'Why are we all whispering in the hallway?'],
      [1, 'Because we are four minutes late to seminar.'],
      [2, 'Wait—if we all walk in together, we look like a planned delegation.'],
      [3, 'Genius! Walk briskly and hold notebooks like we just finished an urgent study.'],
      [4, 'The door is locked from the inside. We are actually in the wrong hallway.'],
    ],
  ]),
  ...makeTemplates(5, 'workplace', [
    [
      [0, 'Let us do a quick round-robin status check before lunch.'],
      [1, 'Design mockups are approved!'],
      [2, 'API endpoints are live on staging.'],
      [3, 'QA found one tiny visual glitch on mobile.'],
      [4, 'And I successfully kept the office fern alive for another consecutive week.'],
    ],
    [
      [0, 'Who scheduled an optional brainstorming session at 4:45 PM on a Friday?'],
      [1, 'My calendar auto-accepted it before I could defend myself.'],
      [2, 'I declined it with a polite note about "deep focus time."'],
      [3, 'I joined by mistake and now I am trapped making small talk about weather.'],
      [4, 'Hold tight, {3}, we are sending a fake urgent Slack ping to rescue you.'],
    ],
    [
      [0, 'Can everyone hear me okay?'],
      [1, 'Loud and clear!'],
      [2, 'You sound slightly like you are calling from a submarine, {0}.'],
      [3, 'Try unplugging your headset and plugging it back in.'],
      [4, 'Wait—{0}, your screen is frozen in the most heroic pointing pose I have ever seen.'],
    ],
    [
      [0, 'We need a clean, simple name for the Q2 product launch.'],
      [1, 'Version 2.0!'],
      [2, 'NextGen Core!'],
      [3, 'Project Phoenix!'],
      [4, 'Wait, we named last quarter\'s spreadsheet overhaul "Project Phoenix." We are running out of mythical birds.'],
    ],
    [
      [0, 'Why is the team wiki missing the onboarding guide?'],
      [1, 'I moved it to the new folder!'],
      [2, 'Which new folder?'],
      [3, 'I think it is inside "Archive_2024_DoNotDelete_New2."'],
      [4, 'Finding our own documentation is basically the real onboarding test anyway.'],
    ],
    [
      [0, 'Who finished the coffee pot and left half a millimeter of coffee in it?'],
      [1, 'Technically that means it is not empty!'],
      [2, 'That is legally considered a betrayal in every timezone, {1}.'],
      [3, 'I already started a fresh pot so peace may return to the department.'],
      [4, 'Promote {3} immediately.'],
    ],
    [
      [0, 'Alright, who accidentally invited the entire company to our five-person lunch poll?'],
      [1, 'I typed "@team" and hit enter too fast!'],
      [2, 'Good news: 147 people voted for tacos.'],
      [3, 'Bad news: the CEO just asked if guac is included.'],
      [4, 'Well, I hope everyone enjoys our sudden promotion to company-wide taco coordinators.'],
    ],
  ]),

  // =========================================================================
  // 6-CHARACTER SIX-PERSON ENSEMBLE (36 templates: 8 deadpan, 7x4 others)
  // =========================================================================
  ...makeTemplates(6, 'deadpan', [
    [
      [0, 'Alright, everyone state your alibi for the missing cookie jar.'],
      [1, 'I was reading in the living room.'],
      [2, 'I was watering the plants.'],
      [3, 'I was taking a nap.'],
      [4, 'I was defending my honor in a board game with {5}.'],
      [5, 'Wait—we finished that game twenty minutes ago, and you are chewing something right now, {4}.'],
    ],
    [
      [0, 'We need a simple, unanimous decision on dinner.'],
      [1, 'Ramen.'],
      [2, 'Burgers.'],
      [3, 'Sushi.'],
      [4, 'Pasta.'],
      [5, 'Great, so we are ordering from four different places and calling it a festival.'],
    ],
    [
      [0, 'Can this group walk through a museum without triggering a single alarm?'],
      [1, 'I will keep my hands in my pockets.'],
      [2, 'I will read every plaque silently.'],
      [3, 'I will not lean on anything that looks ancient.'],
      [4, 'Wait—is that velvet rope a boundary or a suggestion?'],
      [5, 'Everyone grab {4}\'s sleeves right now.'],
    ],
    [
      [0, 'Okay, who changed the Wi-Fi password and did not tell anyone?'],
      [1, 'It is written on the fridge!'],
      [2, 'That sticky note just says "Ask {3}."'],
      [3, 'I wrote it in a riddle to build mental agility!'],
      [4, 'We have been offline for an hour, {3}!'],
      [5, 'Wait, I solved the riddle! It is literally "password123" spelled backwards.'],
    ],
    [
      [0, 'Why are all six of us awake at 1 AM?'],
      [1, 'I heard a weird creak.'],
      [2, 'I came down for water.'],
      [3, 'I suddenly remembered an embarrassing sentence I said in 2018.'],
      [4, 'I was making toast.'],
      [5, 'And I smelled toast and followed my instincts like a true pioneer.'],
    ],
    [
      [0, 'Let us split into two organized cars for the road trip.'],
      [1, 'Car one gets the quiet podcast vibe.'],
      [2, 'Car two gets full-volume throwback karaoke.'],
      [3, 'I am in Car two!'],
      [4, 'Me too!'],
      [5, 'Wait—there are five of us in Car two and {0} is sitting alone in Car one with a map.'],
    ],
    [
      [0, 'Before we start the game, does everyone understand the rules?'],
      [1, 'Crystal clear.'],
      [2, 'Mostly!'],
      [3, 'I learn best by making wild mistakes on turn one.'],
      [4, 'I have already forgotten what color my token is.'],
      [5, 'Perfect, that means we are playing at peak authenticity.'],
    ],
    [
      [0, 'Who told the neighbor we are "a very quiet household"?'],
      [1, 'We are quiet!'],
      [2, 'Except during Mario Kart.'],
      [3, 'And karaoke Fridays.'],
      [4, 'And whenever {5} drops a stainless steel mixing bowl.'],
      [5, 'That happened twice! It has great acoustics!'],
    ],
  ]),
  ...makeTemplates(6, 'teamMishap', [
    [
      [0, 'Welcome to our six-person escape room team! Divide and conquer!'],
      [1, 'I am checking the bookshelf!'],
      [2, 'I am solving the cipher on the desk!'],
      [3, 'I am inspecting the painting!'],
      [4, 'I found a secret compartment under the rug!'],
      [5, 'And I accidentally locked myself inside the coat closet—can someone solve that lock first?'],
    ],
    [
      [0, 'Alright, family photo on the beach! Everyone line up by height.'],
      [1, 'I am standing on tiptoes so nobody notices.'],
      [2, 'Why is {3} holding a giant piece of driftwood?'],
      [3, 'It adds rustic charm!'],
      [4, 'Watch out, a wave is coming—'],
      [5, 'Honestly, the mid-sprint panic shot is going straight onto the holiday card.'],
    ],
    [
      [0, 'Our trivia team is tied for first! Final question: geography.'],
      [1, 'I definitely know this capital!'],
      [2, 'Wait, are you sure? Because last round you said "Atlantis."'],
      [3, 'I think it starts with an M.'],
      [4, 'Let us trust {5}, they own a globe!'],
      [5, 'It is a decorative wooden globe with zero country names, team, do not put this on me!'],
    ],
    [
      [0, 'Okay, who is in charge of the barbecue grill?'],
      [1, 'I brought the tongs and clicked them twice to test calibration.'],
      [2, 'I marinated the veggies!'],
      [3, 'I brought the buns!'],
      [4, 'Wait—who brought the charcoal?'],
      [5, 'Silence falls over the backyard as six adults slowly look toward the microwave.'],
    ],
    [
      [0, 'Let us set up the charity bake sale booth before the crowd arrives.'],
      [1, 'Cupcakes are stacked!'],
      [2, 'Lemonade is chilled!'],
      [3, 'Price sign is painted!'],
      [4, 'Wait, why does the sign say "$50 per cookie"?'],
      [5, 'I forgot the decimal point, {4}! Or maybe we just rebrand as ultra-luxury artisanal baking!'],
    ],
    [
      [0, 'Everyone ready for the charity relay obstacle course?'],
      [1, 'I stretched!'],
      [2, 'I tied my laces twice!'],
      [3, 'I studied the mud pit trajectory!'],
      [4, 'I am wearing a cape for aerodynamic flair.'],
      [5, 'And I am in charge of cheering loudly from the snack tent with a megaphone.'],
    ],
    [
      [0, 'How did six adults lose a giant neon-green bowling ball?'],
      [1, 'It went down the lane and never came back!'],
      [2, 'Did you check the return rack next to us?'],
      [3, 'Wait—is that {4} bowling with it on Lane 9?'],
      [4, 'I got turned around after getting nachos!'],
      [5, 'At least you got a spare for the wrong lane, {4}. Respect.'],
    ],
  ]),
  ...makeTemplates(6, 'fantasy', [
    [
      [0, 'Six heroes stand before the Citadel of Echoes. State your oath!'],
      [1, 'For honor!'],
      [2, 'For arcane knowledge!'],
      [3, 'For the realm!'],
      [4, 'For the legendary loot!'],
      [5, 'And for the tavern pie we were promised if we get back before eight!'],
    ],
    [
      [0, 'The royal archivist says our squad needs an official guild crest.'],
      [1, 'A soaring phoenix!'],
      [2, 'Crossed silver blades!'],
      [3, 'A wise golden owl!'],
      [4, 'What about a raccoon holding a shiny spoon?'],
      [5, 'Wait—why are four of us actually voting for the raccoon?'],
    ],
    [
      [0, 'We must cross the silent library without waking the ink-sprites.'],
      [1, 'Tiptoeing silently.'],
      [2, 'Holding my breath.'],
      [3, 'Muffling my armor with a scarf.'],
      [4, 'Oops, I knocked over a brass candelabrum.'],
      [5, 'Quick, everyone pretend to be remarkably lifelike statues!'],
    ],
    [
      [0, 'Who traded our skyship anchor for "three enchanted beans"?'],
      [1, 'Not me!'],
      [2, 'Do not look at me, I am a respected alchemist!'],
      [3, '{4} was talking to a very charismatic goblin at the dock.'],
      [4, 'He had a tiny waistcoat! Who says no to a waistcoat?!'],
      [5, 'Well, grab a rope everyone, because our skyship is currently drifting over the bakery.'],
    ],
    [
      [0, 'The enchanted riddle stone will only open when we all speak in harmony.'],
      [1, 'On three! One, two, three—'],
      [2, 'Friendship!'],
      [3, 'Courage!'],
      [4, 'Pancakes!'],
      [5, 'Look, {4} panicked, okay? Let us try again and actually rehearse this time.'],
    ],
    [
      [0, 'Before we camp for the night, let us set the watch schedule.'],
      [1, 'I will take first watch.'],
      [2, 'I will take second watch.'],
      [3, 'I will take third watch.'],
      [4, 'I will take the watch where everyone is already awake and breakfast is ready.'],
      [5, 'That is not a watch, {4}, that is brunch.'],
    ],
    [
      [0, 'Good news: we rescued the royal crown!'],
      [1, 'Bad news: the bridge behind us just vanished.'],
      [2, 'Worse news: I only have one teleportation scroll left.'],
      [3, 'How many people does it hold?'],
      [4, 'Four comfortably, six if we do not mind arriving slightly tangled.'],
      [5, 'Tangled beats stranded—everybody hug tight!'],
    ],
  ]),
  ...makeTemplates(6, 'campus', [
    [
      [0, 'Welcome to the club planning committee! First agenda item: budget.'],
      [1, 'We have $120 left for the semester.'],
      [2, 'Spend it all on pizza for the final meeting!'],
      [3, 'Wait, we still need poster boards and markers.'],
      [4, 'What if we rent a fog machine for ten minutes of pure prestige?'],
      [5, 'I am writing "Pizza + Markers, NO Fog Machine" in bold in the official minutes.'],
    ],
    [
      [0, 'Okay, six-person study marathon! Everyone put your phones in the middle.'],
      [1, 'Done.'],
      [2, 'Done.'],
      [3, 'Wait, I need mine as a calculator!'],
      [4, 'I need mine as a timer!'],
      [5, 'And three minutes later, all six of us are watching a video of a cat learning piano on {3}\'s "calculator."'],
    ],
    [
      [0, 'Our theatre showcase opens in ten minutes! Props check!'],
      [1, 'Cardboard crown—check!'],
      [2, 'Wooden sword—check!'],
      [3, 'Fake mustache—check!'],
      [4, 'Wait, where is the giant potted fern for Act Two?'],
      [5, 'Do not panic—{3} is going to stand very still in a green sweater and nail it.'],
    ],
    [
      [0, 'Who suggested we all take the 8 AM statistics lecture together?'],
      [1, 'It sounded so productive back during registration!'],
      [2, 'My brain does not boot up until 10:15 AM.'],
      [3, 'I brought a thermos of tea large enough to float a kayak.'],
      [4, 'I am taking notes exclusively in arrows and question marks.'],
      [5, 'At least if we sit together, we can take turns blinking.'],
    ],
    [
      [0, 'Let us divide the lab cleanup so we leave on time.'],
      [1, 'I will rinse the glassware.'],
      [2, 'I will wipe the benches.'],
      [3, 'I will put away the microscopes.'],
      [4, 'I will double-check the logbook.'],
      [5, 'And I will stand by the door holding everyone\'s jackets like a supportive pit crew.'],
    ],
    [
      [0, 'We need a unified theme for our dorm hallway decorations.'],
      [1, 'Outer space!'],
      [2, 'Under the sea!'],
      [3, 'Cozy autumn library!'],
      [4, 'What if we combine them into "Astronaut Octopus Reading a Novel"?'],
      [5, 'Wait—why does that actually sound like an award-winning concept?'],
    ],
    [
      [0, 'Quick, the professor just said "pair up into groups of two."'],
      [1, 'Instant panic!'],
      [2, 'I grab {0}!'],
      [3, 'I grab {4}!'],
      [4, 'Deal!'],
      [5, 'Looks like it is you and me, {1}—let us carry this whole lecture hall.'],
    ],
  ]),
  ...makeTemplates(6, 'workplace', [
    [
      [0, 'All six teams are on the call—let us keep this sync laser-focused.'],
      [1, 'Engineering is green!'],
      [2, 'Design is green!'],
      [3, 'Marketing is yellow-ish with good vibes!'],
      [4, 'Support is politely waving a tiny flag from the chat!'],
      [5, 'And Legal just typed "Let us discuss offline" which means we are ordering lunch in here.'],
    ],
    [
      [0, 'Okay, time to pick the annual team offsite activity.'],
      [1, 'Cooking class!'],
      [2, 'Mini golf!'],
      [3, 'Pottery workshop!'],
      [4, 'Escape room!'],
      [5, 'How about a four-hour afternoon off where nobody sends a single calendar invite?'],
    ],
    [
      [0, 'Who updated the office thermostat to arctic tundra mode?'],
      [1, 'I was warm after climbing the stairs!'],
      [2, 'I am wearing a scarf and typing with mittens, {1}.'],
      [3, 'The conference room literally has its own microclimate.'],
      [4, 'I brought a heated blanket from home and regret nothing.'],
      [5, 'Compromise: set it to 70 degrees and put a tiny plastic guard over the dial.'],
    ],
    [
      [0, 'We have a mystery bug that only happens on Tuesdays at 3 PM.'],
      [1, 'Is it a timezone issue?'],
      [2, 'Is it a cron job?'],
      [3, 'Is it a caching conflict?'],
      [4, 'Wait—is Tuesday at 3 PM when {5} runs the massive weekly export script?'],
      [5, 'Aha! Mystery solved! Wait—should I stop clicking "Run All" five times?'],
    ],
    [
      [0, 'Let us nominate someone to present our quarterly wins at the all-hands.'],
      [1, 'Not it!'],
      [2, 'Not it!'],
      [3, 'Not it!'],
      [4, 'Not it!'],
      [5, 'Wait—I was sipping coffee! You cannot call "not it" while someone is hydrating!'],
    ],
    [
      [0, 'Why are there six different versions of the logo in the shared drive?'],
      [1, 'One is for light mode.'],
      [2, 'One is for dark mode.'],
      [3, 'One is for print.'],
      [4, 'One is "Logo_New_Final_v3."'],
      [5, 'And one is "Logo_UseThisOnePlease_Seriously" which is somehow the oldest file of all.'],
    ],
    [
      [0, 'Great job hitting the launch milestone, everyone! Any final thoughts?'],
      [1, 'Proud of the speed!'],
      [2, 'Zero downtime!'],
      [3, 'Users already love the new layout!'],
      [4, 'Now let us celebrate with cake in the kitchen!'],
      [5, 'Way ahead of you—I brought plates, forks, and zero agenda items.'],
    ],
  ]),
];
