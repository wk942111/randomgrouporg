export type PuzzleCategory = 'everyday' | 'logicTwist' | 'detective' | 'familyFun';

export type PuzzleDifficulty = 'easy' | 'medium' | 'hard';

export interface LateralPuzzle {
  id: string;
  category: PuzzleCategory;
  difficulty: PuzzleDifficulty;
  title: string;
  scenario: string;
  hints: readonly [string, string, string];
  solution: string;
}

export const PUZZLE_CATEGORIES: readonly PuzzleCategory[] = [
  'everyday',
  'logicTwist',
  'detective',
  'familyFun',
] as const;

export const PUZZLE_DIFFICULTIES: readonly PuzzleDifficulty[] = [
  'easy',
  'medium',
  'hard',
] as const;

export const TIMER_PRESET_MINUTES = [3, 5, 10] as const;

export type TimerPresetMinutes = (typeof TIMER_PRESET_MINUTES)[number];

/**
 * Curated all-ages library of 32 family-friendly lateral thinking puzzles (4 categories × 8).
 * Strictly zero violence, zero gore, and classroom-safe for parties, families, and teams.
 */
export const LATERAL_PUZZLES: readonly LateralPuzzle[] = [
  // ── Everyday Mystery (8) ──
  {
    id: 'ev-01',
    category: 'everyday',
    difficulty: 'easy',
    title: 'The Rainy Elevator',
    scenario:
      'Every rainy morning, Maya rides the elevator straight to her 18th-floor office. On sunny mornings, she rides only to the 10th floor and walks the remaining eight flights of stairs. Why?',
    hints: [
      'Focus on Maya’s physical reach rather than a fear of elevators.',
      'Think about an everyday item she carries only on rainy mornings.',
      'She uses that item to reach a button high up on the elevator panel.',
    ],
    solution:
      'Maya is too short to reach the 18th-floor button; she can only reach as high as floor 10. On rainy days, she carries an umbrella and uses its handle to press the button for the 18th floor.',
  },
  {
    id: 'ev-02',
    category: 'everyday',
    difficulty: 'easy',
    title: 'The Single Sip',
    scenario:
      'Leo hurried into a busy café, ordered a glass of cold water, took one slow sip, smiled with relief, left a generous tip, and walked straight out without drinking the rest. The water tasted completely fine. Why?',
    hints: [
      'Leo did not enter the café because he was thirsty.',
      'Something mildly inconvenient stopped the moment he took that sip.',
      'Think of an involuntary reflex people often cure with a sip of cold water.',
    ],
    solution:
      'Leo had a stubborn bout of hiccups right before an important meeting. Taking a slow sip of cold water cured his hiccups instantly, so he thanked the server with a generous tip and headed on his way.',
  },
  {
    id: 'ev-03',
    category: 'everyday',
    difficulty: 'medium',
    title: 'The Unopened Encyclopedia',
    scenario:
      'Every Tuesday afternoon, a retired teacher checks out the heaviest encyclopedia volume in the town library, sits quietly by the sunny window for two hours without opening a single page, and returns it neatly. Why?',
    hints: [
      'The text inside the encyclopedia does not matter at all.',
      'Consider the physical weight and flat hardcover shape of the book.',
      'He brings delicate natural specimens folded inside wax paper each Tuesday.',
    ],
    solution:
      'He is an amateur botanist who presses autumn leaves and wildflowers between sheets of wax paper underneath the heavy encyclopedia while relaxing in the warm afternoon sun.',
  },
  {
    id: 'ev-04',
    category: 'everyday',
    difficulty: 'medium',
    title: 'The Two Barbers',
    scenario:
      'A traveler visits a small town with only two barbershops. The first shop is spotless and its barber has a sharp, tidy haircut. The second shop is messy and its barber has a terrible, uneven haircut. The traveler immediately sits down in the messy shop. Why?',
    hints: [
      'Remember there are only two barbers in the entire town.',
      'Most barbers do not cut their own hair.',
      'Ask yourself which barber was responsible for each haircut you saw.',
    ],
    solution:
      'With only two barbers in town, they cut each other’s hair. The messy barber with the uneven haircut is the one who gave the neat barber his crisp haircut—making him the more skilled barber.',
  },
  {
    id: 'ev-05',
    category: 'everyday',
    difficulty: 'medium',
    title: 'The Upstairs Lamp',
    scenario:
      'Living beside a rocky coastline, Oliver climbs to the top room of his tower every evening at dusk to switch on a massive lamp, and switches it off at sunrise—yet he never reads, cooks, or sleeps in that room. Why?',
    hints: [
      'The rocky coastline is a critical clue.',
      'The bright beam is not meant for anyone inside the building.',
      'Think about a maritime structure that protects passing vessels at night.',
    ],
    solution:
      'Oliver is a lighthouse keeper. The top room is the lantern room of a coastal lighthouse, and the lamp warns ships away from the rocky shore after dark.',
  },
  {
    id: 'ev-06',
    category: 'everyday',
    difficulty: 'hard',
    title: 'The Silent Concert',
    scenario:
      'A celebrated concert pianist walked onto a brightly lit stage, sat at a grand piano before a packed hall for four minutes and thirty-three seconds without striking a single key, then stood up to enthusiastic applause. Why?',
    hints: [
      'The piano was in perfect working order, and the pianist did not forget the piece.',
      'The audience bought tickets expecting this exact recital.',
      'Think of a famous avant-garde musical work centered on listening to ambient room sounds.',
    ],
    solution:
      'The pianist was performing John Cage’s landmark composition 4′33″, whose score directs the performer not to play their instrument so the audience experiences the ambient sounds of the concert hall as music.',
  },
  {
    id: 'ev-07',
    category: 'everyday',
    difficulty: 'hard',
    title: 'The Wedged Delivery Truck',
    scenario:
      'A tall delivery truck got stuck beneath a stone railway bridge with just two centimeters too little clearance. Drivers argued about hiring cranes until a ten-year-old passerby freed the truck in five minutes with zero tools. How?',
    hints: [
      'You cannot raise the stone bridge, and the cargo bay is already empty.',
      'Look at the bottom of the truck rather than its roof.',
      'Two centimeters can easily be adjusted by changing what supports the wheels.',
    ],
    solution:
      'The child suggested letting a small amount of air out of the truck’s tires. Slightly deflating the tires lowered the truck by a few centimeters so it rolled smoothly clear of the bridge.',
  },
  {
    id: 'ev-08',
    category: 'everyday',
    difficulty: 'medium',
    title: 'The Dry Key',
    scenario:
      'During breakfast, Nora accidentally dropped her brass house key straight into a full mug of dark coffee. She pulled the key out with her fingers a second later, and neither the key nor her fingers were wet. How?',
    hints: [
      'Re-read the description of what filled the mug.',
      'Does "coffee" always refer to a brewed liquid?',
      'Picture the mug right before hot water is poured in.',
    ],
    solution:
      'The mug was filled with dry ground coffee (or instant coffee granules) before any water had been added, so the key came right back out completely dry.',
  },

  // ── Logic Twist (8) ──
  {
    id: 'lt-01',
    category: 'logicTwist',
    difficulty: 'easy',
    title: 'The Costly Hotel',
    scenario:
      'A man pushed his shiny silver car up to a red hotel, checked the name of the street, and groaned that he was completely broke—even though his real car was parked safely outside and his wallet was full. Why?',
    hints: [
      'The silver car is tiny enough to fit between two fingers.',
      'The red hotel sits on a colorful cardboard square.',
      'Think of a classic family tabletop game about buying properties and paying rent.',
    ],
    solution:
      'He was playing Monopoly. He pushed his metal car token onto an opponent’s space with a red hotel and could not afford the play-money rent.',
  },
  {
    id: 'lt-02',
    category: 'logicTwist',
    difficulty: 'easy',
    title: 'Five Games of Chess',
    scenario:
      'Priya and Owen played five full games of chess at the community center on Sunday afternoon. Not a single game ended in a draw, yet both Priya and Owen won exactly three games. How is that possible?',
    hints: [
      'Adding 3 wins plus 3 wins gives 6, which exceeds 5 games.',
      'Question the unspoken assumption about who sat across from whom.',
      'There were more than two people at the community center.',
    ],
    solution:
      'Priya and Owen did not play against each other. Each played five separate games against other opponents at the chess club.',
  },
  {
    id: 'lt-03',
    category: 'logicTwist',
    difficulty: 'easy',
    title: 'The Unbroken Two-Meter Drop',
    scenario:
      'During a physics demonstration, a teacher dropped a plain raw egg over a bare concrete floor. The egg fell two full meters without cracking at all. There was no cushion, parachute, or trick shell. How?',
    hints: [
      'Focus closely on the exact distance of two meters.',
      'Consider how high the teacher stood when releasing the egg.',
      'Nothing broke during the first two meters because the egg had not reached the floor yet.',
    ],
    solution:
      'The teacher dropped the egg from a height of three meters (such as a second-floor balcony). For the first two meters of its fall, the egg was still gliding through open air completely unbroken.',
  },
  {
    id: 'lt-04',
    category: 'logicTwist',
    difficulty: 'medium',
    title: 'The Two-Day Twins',
    scenario:
      'Twins Mia and Noah were born just ten minutes apart on a calm spring night, yet every single year Mia celebrates her legal birthday two calendar days before Noah’s. How is that possible?',
    hints: [
      'Think about a global boundary where the calendar date jumps by a full day.',
      'The twins were born aboard a moving ocean ship shortly before midnight.',
      'Crossing westward across the International Date Line skips one calendar date forward.',
    ],
    solution:
      'They were born on a ship crossing westward across the International Date Line. Mia was born at 11:55 PM on April 10 just east of the line; ten minutes later the ship crossed past midnight and the date line, making it 12:05 AM on April 12 when Noah arrived.',
  },
  {
    id: 'lt-05',
    category: 'logicTwist',
    difficulty: 'medium',
    title: 'The One-Way Street',
    scenario:
      'A delivery courier went the wrong way down a busy one-way street right past two alert traffic officers. Both officers clearly saw him, smiled cheerfully, and made no attempt to stop him. Why?',
    hints: [
      'The street really was one-way, and the officers were doing their job properly.',
      'Notice the puzzle never says the courier was driving or riding a vehicle.',
      'Think about how people legally move along a street without a vehicle.',
    ],
    solution:
      'The courier was walking on foot along the sidewalk. One-way traffic signs regulate vehicles on the roadway, not pedestrians on the footpath.',
  },
  {
    id: 'lt-06',
    category: 'logicTwist',
    difficulty: 'medium',
    title: 'Three Switches, One Room',
    scenario:
      'Outside a closed, windowless storage room are three identical switches. Inside is one standard incandescent ceiling bulb. You may flip switches freely while the door stays shut, then open the door just once. How can you identify the right switch with 100% certainty?',
    hints: [
      'An incandescent light bulb produces more than just visible light.',
      'You can leave a switch on for several minutes before opening the door.',
      'Use both sight and gentle warmth to distinguish three separate states.',
    ],
    solution:
      'Turn Switch 1 on for five minutes, then turn it off. Turn Switch 2 on and open the door right away. If the bulb is lit, it belongs to Switch 2; if it is off but warm, it is Switch 1; if it is off and cool, it is Switch 3.',
  },
  {
    id: 'lt-07',
    category: 'logicTwist',
    difficulty: 'hard',
    title: 'The Family Portrait',
    scenario:
      'Standing in front of a framed portrait on the hallway wall, Tariq smiles and says: "Brothers and sisters I have none, yet that person’s father is my father’s son." Who is pictured in the frame?',
    hints: [
      'Simplify the final phrase "my father’s son" first.',
      'Use the fact that Tariq has no brothers or sisters.',
      'Replace "my father’s son" with "me" and read the sentence again.',
    ],
    solution:
      'Because Tariq is an only child, "my father’s son" must be Tariq himself. Substituting his name gives "that person’s father is Tariq," meaning the portrait shows Tariq’s own child.',
  },
  {
    id: 'lt-08',
    category: 'logicTwist',
    difficulty: 'hard',
    title: 'The Clockmaker’s Exception',
    scenario:
      'A clockmaker proudly noted that even a completely stopped analog clock shows the exact right time twice every day. Yet one perfectly healthy, ticking clock on his shop wall never showed the right time even once all year. Why?',
    hints: [
      'Compare a stopped clock with a clock that runs at normal speed.',
      'Think about what happens if a reliable clock is set slightly off.',
      'If it neither gains nor loses a single second, can it ever catch up to real time?',
    ],
    solution:
      'The ticking clock ran at the exact right speed, but it had been set ten minutes fast and never adjusted. Because it never lost or gained time, it stayed permanently ten minutes ahead all year long.',
  },

  // ── Detective Deduction (8) ──
  {
    id: 'dt-01',
    category: 'detective',
    difficulty: 'easy',
    title: 'The Impossible Bookmark',
    scenario:
      'When a rare postage stamp went missing from a study desk, a visitor claimed he had spent the entire evening reading a hardcover mystery novel and even left a paper ticket tucked between pages 99 and 100 as proof. The detective immediately knew he was bluffing. How?',
    hints: [
      'Picture opening any standard printed book and inspecting the page numbers.',
      'Check which side an odd page number sits on and where the very next even number goes.',
      'Are pages 99 and 100 on two separate sheets of paper, or the same sheet?',
    ],
    solution:
      'In every standard printed book, an odd-numbered page (99) is on the front of a leaf and the next even page (100) is printed on the back of that exact same sheet. Nothing can ever be tucked between pages 99 and 100.',
  },
  {
    id: 'dt-02',
    category: 'detective',
    difficulty: 'easy',
    title: 'The Puddle Below the Skylight',
    scenario:
      'A school mascot trophy vanished overnight from a locked gymnasium office with a high ceiling skylight. There was no ladder, chair, or rope anywhere inside—only a small puddle of clear water directly beneath the skylight. How did the prankster climb out?',
    hints: [
      'The prankster needed a tall boost to reach the skylight, yet left no equipment behind.',
      'Ask yourself what solid form that puddle of water took hours earlier.',
      'A large frozen block is sturdy enough to stand on and disappears on its own.',
    ],
    solution:
      'The prankster stood on a large solid block of ice to climb up through the skylight. By morning, the ice had melted completely into a harmless puddle of water.',
  },
  {
    id: 'dt-03',
    category: 'detective',
    difficulty: 'medium',
    title: 'The Sunday Morning Alibi',
    scenario:
      'On a quiet Sunday morning, a bakery’s blue ribbon disappeared from its front porch display. The baker said she swept the doorway at 7:30 AM, the neighbor said he walked his dog at 8:15 AM, and the mail carrier claimed he had dropped off regular letters at 8:00 AM. Who gave the false alibi?',
    hints: [
      'Check the specific day of the week stated in the opening line.',
      'Think about which regular neighborhood routine takes that day off.',
      'Standard residential letter mail is not delivered on that day.',
    ],
    solution:
      'The mail carrier’s story did not hold up because standard residential letter mail is not delivered on Sunday mornings.',
  },
  {
    id: 'dt-04',
    category: 'detective',
    difficulty: 'medium',
    title: 'The Upside-Down Flag',
    scenario:
      'While a Swiss research vessel was docked in a calm harbor, the captain’s brass compass went missing. The cook said he was prepping soup, the engineer said he was checking gauges, and the lookout claimed he ran up to the mast because the ship’s Swiss flag was flying upside down. Who was bluffing?',
    hints: [
      'Picture the design of the national flag of Switzerland.',
      'Look closely at its symmetry from top to bottom and left to right.',
      'What happens when you turn a centered white cross on a square red background upside down?',
    ],
    solution:
      'The lookout was bluffing. The Swiss flag is a perfectly symmetric white cross centered on a red field—it looks identical upside down and right-side up, so it cannot be hung upside down.',
  },
  {
    id: 'dt-05',
    category: 'detective',
    difficulty: 'medium',
    title: 'The One-Way Footprints',
    scenario:
      'Someone drew a cheerful chalk caricature on a museum courtyard wall. Across the damp gravel leading to the alcove was a single neat line of shoe prints pointing straight into the alcove—and none pointing back out. The surrounding walls were five meters high. How did the artist leave?',
    hints: [
      'Notice the direction the shoe prints are facing.',
      'Footprints show which way your toes point, not necessarily which way you travel.',
      'Think about walking cleanly in along the dry stone curb and changing how you step on the way out.',
    ],
    solution:
      'The chalk artist walked in along the dry stone border and then walked backward across the damp gravel on the way out, leaving footprints that all pointed toward the alcove.',
  },
  {
    id: 'dt-06',
    category: 'detective',
    difficulty: 'hard',
    title: 'The Video Call Time Zone',
    scenario:
      'During a friendly global scavenger game, Maya called her friend in London claiming she was live in Tokyo at 9:00 PM local time, pointing to a wall clock behind her set to 9:00. Without checking any location data, her friend immediately proved Maya was still in London. How?',
    hints: [
      'Compare local clock times in Tokyo and London at the exact same moment.',
      'Look past the wall clock toward the window in the background of her video call.',
      'When it is 9:00 PM at night in Tokyo, what time of day is it in London?',
    ],
    solution:
      'Tokyo is nine hours ahead of London, so 9:00 PM in Tokyo is 12:00 noon in London. Even though Maya moved her wall clock to 9:00, bright midday sunlight was streaming through the window behind her instead of night darkness.',
  },
  {
    id: 'dt-07',
    category: 'detective',
    difficulty: 'hard',
    title: 'The Salty Lemonade Prank',
    scenario:
      'At an April Fools’ garden picnic, two friends received identical glasses of iced lemonade poured from the same pitcher. Alex drank his quickly in two minutes and tasted sweet lemonade. Jordan sipped hers slowly over forty minutes and got a mouthful of super salty water. Neither glass was touched after serving. How?',
    hints: [
      'The salt was not dissolved in the pitcher of lemonade.',
      'Think about what gradually changes inside a cold glass over forty minutes compared to two minutes.',
      'Look closely at what was floating at the top of both glasses.',
    ],
    solution:
      'The prankster froze heavily salted water into the ice cubes. Alex finished his lemonade before the salty ice had time to melt, whereas Jordan sipped slowly until the salty cubes melted into her drink.',
  },
  {
    id: 'dt-08',
    category: 'detective',
    difficulty: 'hard',
    title: 'The Fogged Gym Window',
    scenario:
      'A silver referee whistle vanished from a locked school gym between 4:00 PM and 5:00 PM. Only three staff members had keys. The coach was outside on the track, the music teacher was tuning pianos upstairs, and the janitor claimed he saw the exterior gym windows fogged up on the outside so he wiped them clear from the indoor hallway. Who took the whistle?',
    hints: [
      'Pay close attention to which side of the glass was fogged up.',
      'Now check where the janitor claimed he was standing while wiping it.',
      'Can you reach the exterior face of a closed outer window from an indoor hallway?',
    ],
    solution:
      'The janitor gave himself away—it is impossible to wipe the outside surface of closed exterior windows while standing inside an indoor hallway.',
  },

  // ── All-Ages Fun (8) ──
  {
    id: 'ff-01',
    category: 'familyFun',
    difficulty: 'easy',
    title: 'The Dry Country Walk',
    scenario:
      'Uncle Ben strolled two full miles down a wide open country road during a sudden summer shower with no umbrella, no hat, and no hood—yet not a single hair on his head got wet. Why?',
    hints: [
      'Read the exact phrase "not a single hair on his head" carefully.',
      'It really did rain on Uncle Ben during his walk.',
      'Think about what Uncle Ben’s hairstyle looks like.',
    ],
    solution:
      'Uncle Ben is completely bald—he does not have any hair on his head to get wet!',
  },
  {
    id: 'ff-02',
    category: 'familyFun',
    difficulty: 'easy',
    title: 'The Twenty-Meter Ladder',
    scenario:
      'A window washer slipped off a twenty-meter ladder leaning against a tall glass office building and landed straight on the concrete sidewalk below—yet brushed himself off without a single scratch. How?',
    hints: [
      'The puzzle tells you the length of the ladder, not where the washer stood on it.',
      'Picture the very start of climbing up or finishing a climb down.',
      'How far above the pavement is the bottom step of any ladder?',
    ],
    solution:
      'The window washer was standing on the very bottom rung of the ladder, only a few centimeters above the sidewalk.',
  },
  {
    id: 'ff-03',
    category: 'familyFun',
    difficulty: 'easy',
    title: 'The Returning Tennis Ball',
    scenario:
      'Standing in the middle of an open grassy field, Sofia threw a bright tennis ball as hard as she could. Without hitting any wall, tree, or fence, and with no string or second person involved, the ball slowed to a stop and returned straight to her hand. How?',
    hints: [
      'Think in three dimensions—not just left, right, forward, or back.',
      'What invisible natural force pulls objects back toward the ground?',
      'Imagine Sofia tilting her head back and looking at the sky.',
    ],
    solution:
      'Sofia threw the tennis ball straight up into the air. Gravity brought it to a momentary stop at the top of its arc and pulled it right back down into her hand.',
  },
  {
    id: 'ff-04',
    category: 'familyFun',
    difficulty: 'easy',
    title: 'Four Southern Windows',
    scenario:
      'An explorer built a cozy square research cabin with a large picture window on every wall, and all four windows faced directly south. One crisp morning, a curious bear ambled past a window. What color was the bear?',
    hints: [
      'Ask yourself where on Planet Earth every single direction points due south.',
      'Picture standing at the very top axis of a globe.',
      'Which species of bear lives near that polar region?',
    ],
    solution:
      'The bear was white (a polar bear). The only spot on Earth where all four walls of a house face south is directly at the North Pole.',
  },
  {
    id: 'ff-05',
    category: 'familyFun',
    difficulty: 'medium',
    title: 'The Silent Orchestra',
    scenario:
      'Twelve trained musicians sat neatly in a concert hall holding real violins, flutes, and cellos. Their conductor waved a baton enthusiastically for twenty minutes, yet nobody in the room heard a single musical note—and the director declared it a huge success. Why?',
    hints: [
      'Everyone’s hearing worked fine, and nobody wore headphones.',
      'Notice the word "director" in the final sentence.',
      'Think about how background orchestras are filmed during a movie scene with spoken dialogue.',
    ],
    solution:
      'They were filming a movie scene as background musicians ("sidelining"). On film sets, background orchestras mime playing silently so microphones capture clean actor dialogue while the real orchestral recording is mixed in later.',
  },
  {
    id: 'ff-06',
    category: 'familyFun',
    difficulty: 'medium',
    title: 'One Tiny Rowboat',
    scenario:
      'Two cheerful hikers reached a wide, rushing river at the exact same moment. There was only one tiny rowboat that could hold a single person at a time—no bridge, no rope, and no swimming. Yet both hikers crossed safely to the opposite side using that boat. How?',
    hints: [
      'Check whether the puzzle says both hikers started on the same side of the river.',
      'Picture the two hikers waving across the water at each other.',
      'One hiker goes first, leaving the boat right where the second hiker needs it.',
    ],
    solution:
      'The two hikers started on opposite banks of the river. The first hiker rowed across to the far bank, stepped out, and the second hiker used the boat to row back to the first bank.',
  },
  {
    id: 'ff-07',
    category: 'familyFun',
    difficulty: 'medium',
    title: 'The Magical Bakery Rule',
    scenario:
      'At a birthday party word game, the host said: "In my magical bakery you can buy apples, cookies, and muffins, but never pears, cakes, or pies; you can bring a puppy or a kitten, but never a dog or a cat." What is the hidden rule?',
    hints: [
      'Ignore flavor, size, color, or category—look at the words themselves.',
      'Inspect the spelling of apples, cookies, muffins, puppy, and kitten.',
      'Notice a letter pattern repeated right next to itself in every allowed word.',
    ],
    solution:
      'Every allowed word is spelled with a double letter (two identical letters side by side): a-pp-les, c-oo-kies, mu-ff-ins, pu-pp-y, ki-tt-en. Words without double letters are excluded.',
  },
  {
    id: 'ff-08',
    category: 'familyFun',
    difficulty: 'hard',
    title: 'The Nine-Minute Campfire Timer',
    scenario:
      'A camp chef has only two sand hourglasses: one measures exactly 4 minutes, and the other measures exactly 7 minutes. Using nothing else, how can the chef time a stew that needs exactly 9 minutes of simmering?',
    hints: [
      'Start both hourglasses at the exact same moment.',
      'Each time an hourglass empties, flip it immediately and track how many minutes remain in the other.',
      'At minute 8, exactly 1 minute of sand has fallen into the bottom of the 7-minute timer.',
    ],
    solution:
      'Start both the 4-minute and 7-minute timers together. At minute 4, flip the 4-minute timer (3 minutes left on the 7). At minute 7, flip the 7-minute timer (1 minute left on the 4). At minute 8, the 4-minute timer runs out—flip the 7-minute timer immediately to run back its 1 minute of fallen sand, reaching exactly 9 minutes.',
  },
] as const;
