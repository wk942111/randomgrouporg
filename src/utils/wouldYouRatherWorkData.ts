export type WorkCategory =
  | 'remote'
  | 'standup'
  | 'teamBuilding'
  | 'leadership'
  | 'officeHumor';

export interface WorkWyrQuestion {
  id: string;
  category: WorkCategory;
  optionA: string;
  optionB: string;
}

export const WORK_CATEGORIES: readonly WorkCategory[] = [
  'remote',
  'standup',
  'teamBuilding',
  'leadership',
  'officeHumor',
] as const;

/**
 * 185 workplace-safe (100% SFW) Would You Rather prompts across 5 categories
 * (37 prompts per category) curated for remote meetings, agile standups,
 * all-hands sessions, cross-functional syncs, and lighthearted team breaks.
 */
export const WORK_WYR_QUESTIONS: readonly WorkWyrQuestion[] = [
  // =========================================================================
  // 1. Remote & Hybrid Work (37)
  // =========================================================================
  {
    id: 'rem-01',
    category: 'remote',
    optionA: 'Work fully remote from anywhere with a fixed 9-to-5 schedule',
    optionB: 'Work hybrid two days in-office with completely flexible hours',
  },
  {
    id: 'rem-02',
    category: 'remote',
    optionA: 'Have ultra-fast fiber internet with a tiny 13-inch laptop screen',
    optionB: 'Have dual 32-inch 4K monitors with occasional brief video buffering',
  },
  {
    id: 'rem-03',
    category: 'remote',
    optionA: 'Attend every video call with cameras on and crisp studio lighting',
    optionB: 'Attend every call audio-only while taking a brisk outdoor walk',
  },
  {
    id: 'rem-04',
    category: 'remote',
    optionA: 'Replace all status meetings with well-written asynchronous docs',
    optionB: 'Replace all long Slack threads with quick 10-minute voice huddles',
  },
  {
    id: 'rem-05',
    category: 'remote',
    optionA: 'Work from a sunny beachside cafe with mild background chatter',
    optionB: 'Work from a silent mountain cabin with zero coffee shops nearby',
  },
  {
    id: 'rem-06',
    category: 'remote',
    optionA: 'Get an unlimited home-office ergonomics budget once every five years',
    optionB: 'Get a monthly stipend for coworking passes and specialty coffee',
  },
  {
    id: 'rem-07',
    category: 'remote',
    optionA: 'Have a four-day workweek with 10-hour focused days',
    optionB: 'Have a five-day workweek where every Friday afternoon is meeting-free',
  },
  {
    id: 'rem-08',
    category: 'remote',
    optionA: 'Start your remote workday at 6:30 AM and finish by 2:30 PM',
    optionB: 'Start your remote workday at 11:00 AM and finish at 7:00 PM',
  },
  {
    id: 'rem-09',
    category: 'remote',
    optionA: 'Always have a pristine virtual background that occasionally glitches',
    optionB: 'Always show your real room with an unpredictable pet cameo',
  },
  {
    id: 'rem-10',
    category: 'remote',
    optionA: 'Receive zero chat notifications until noon every day',
    optionB: 'Receive zero calendar invites on Tuesdays and Thursdays forever',
  },
  {
    id: 'rem-11',
    category: 'remote',
    optionA: 'Collaborate with teammates across four different time zones',
    optionB: 'Collaborate strictly in one time zone with a 30-minute daily commute',
  },
  {
    id: 'rem-12',
    category: 'remote',
    optionA: 'Work exclusively on a standing desk with a walking pad',
    optionB: 'Work exclusively from the most ergonomic reclining lounge chair ever built',
  },
  {
    id: 'rem-13',
    category: 'remote',
    optionA: 'Have an AI assistant that auto-summarizes every meeting you skip',
    optionB: 'Have an AI assistant that politely declines every unnecessary meeting invite',
  },
  {
    id: 'rem-14',
    category: 'remote',
    optionA: 'Work from a different city every month for a full year',
    optionB: 'Build your dream permanent home office with natural skylights',
  },
  {
    id: 'rem-15',
    category: 'remote',
    optionA: 'Record a 2-minute Loom video instead of writing long emails',
    optionB: 'Write structured bullet-point memos and never record your screen',
  },
  {
    id: 'rem-16',
    category: 'remote',
    optionA: 'Take a 90-minute midday recharge break and log off one hour later',
    optionB: 'Take a quick 20-minute lunch and finish work earlier',
  },
  {
    id: 'rem-17',
    category: 'remote',
    optionA: 'Only communicate in short emoji-friendly chat messages all week',
    optionB: 'Only communicate in formal structured email digests twice a day',
  },
  {
    id: 'rem-18',
    category: 'remote',
    optionA: 'Have noise-canceling headphones that block 100% of household sound',
    optionB: 'Have a smart calendar that automatically protects 4 hours of deep work daily',
  },
  {
    id: 'rem-19',
    category: 'remote',
    optionA: 'Do a quarterly three-day in-person offsite with your remote team',
    optionB: 'Do one annual week-long international company retreat',
  },
  {
    id: 'rem-20',
    category: 'remote',
    optionA: 'Always join video calls two minutes early for casual small talk',
    optionB: 'Always join video calls at the exact second the agenda starts',
  },
  {
    id: 'rem-21',
    category: 'remote',
    optionA: 'Have a freshly brewed barista espresso delivered to your desk at 9 AM',
    optionB: 'Have a chef-prepared healthy lunch delivered to your door at noon',
  },
  {
    id: 'rem-22',
    category: 'remote',
    optionA: 'Work in complete library silence with zero background audio',
    optionB: 'Work with a curated lo-fi playlist or ambient rain soundtrack all day',
  },
  {
    id: 'rem-23',
    category: 'remote',
    optionA: 'Have every teammate share a daily 3-bullet async check-in',
    optionB: 'Have one lively 15-minute live coffee chat every morning',
  },
  {
    id: 'rem-24',
    category: 'remote',
    optionA: 'Never worry about muting your microphone accidentally again',
    optionB: 'Never worry about sharing the wrong browser tab during a demo again',
  },
  {
    id: 'rem-25',
    category: 'remote',
    optionA: 'Have a dedicated soundproof phone booth inside your home',
    optionB: 'Have a sunny outdoor patio setup with anti-glare screens',
  },
  {
    id: 'rem-26',
    category: 'remote',
    optionA: 'Keep your work laptop strictly closed on weekends with zero exceptions',
    optionB: 'Work two relaxed hours on Sunday so Mondays start completely calm',
  },
  {
    id: 'rem-27',
    category: 'remote',
    optionA: 'Use a whiteboard wall in a physical conference room for brainstorming',
    optionB: 'Use an infinite digital canvas with real-time sticky notes from home',
  },
  {
    id: 'rem-28',
    category: 'remote',
    optionA: 'Dress business-casual every day even when working from home',
    optionB: 'Wear cozy hoodies every day even during quarterly office visits',
  },
  {
    id: 'rem-29',
    category: 'remote',
    optionA: 'Work on a cruise ship with reliable satellite internet for a month',
    optionB: 'Work from a cozy alpine chalet during snowy winter weeks',
  },
  {
    id: 'rem-30',
    category: 'remote',
    optionA: 'Have instant one-click translation captions in every global call',
    optionB: 'Have instant one-click timezone conversion on every chat timestamp',
  },
  {
    id: 'rem-31',
    category: 'remote',
    optionA: 'Batch all your 1-on-1 meetings into a single marathon Wednesday',
    optionB: 'Spread one short 1-on-1 across each day of the workweek',
  },
  {
    id: 'rem-32',
    category: 'remote',
    optionA: 'Have a mechanical keyboard with ultra-satisfying clicks during solo work',
    optionB: 'Have a whisper-quiet low-profile keyboard so you can type unmuted',
  },
  {
    id: 'rem-33',
    category: 'remote',
    optionA: 'Swap home offices with a teammate in another country for two weeks',
    optionB: 'Host your entire squad at a local coworking loft for one sprint',
  },
  {
    id: 'rem-34',
    category: 'remote',
    optionA: 'Never see another "Can you see my screen?" delay on video calls',
    optionB: 'Never hear another echo or feedback loop on hybrid conference speakers',
  },
  {
    id: 'rem-35',
    category: 'remote',
    optionA: 'Take every Friday off in July and August',
    optionB: 'Take two consecutive unplugged weeks off in December',
  },
  {
    id: 'rem-36',
    category: 'remote',
    optionA: 'Have a shared virtual coworking room where people work quietly together',
    optionB: 'Have completely solo focus blocks with a strict Do Not Disturb status',
  },
  {
    id: 'rem-37',
    category: 'remote',
    optionA: 'Always have fresh indoor plants and daylight around your desk',
    optionB: 'Always have studio-grade acoustic panels and cinema-style ambient lighting',
  },

  // =========================================================================
  // 2. Agile & Daily Standups (37)
  // =========================================================================
  {
    id: 'std-01',
    category: 'standup',
    optionA: 'Run a strict 7-minute lightning standup where everyone stands up',
    optionB: 'Run a relaxed 15-minute standup with a quick trivia warm-up',
  },
  {
    id: 'std-02',
    category: 'standup',
    optionA: 'Have zero scope creep for an entire year of sprints',
    optionB: 'Have zero unexpected production bugs on Friday afternoons forever',
  },
  {
    id: 'std-03',
    category: 'standup',
    optionA: 'Work in short one-week sprints with rapid feedback loops',
    optionB: 'Work in three-week cycles with deeper uninterrupted build time',
  },
  {
    id: 'std-04',
    category: 'standup',
    optionA: 'Spend a whole sprint paying down technical debt and refactoring',
    optionB: 'Spend a whole sprint prototyping brand-new experimental features',
  },
  {
    id: 'std-05',
    category: 'standup',
    optionA: 'Always inherit crystal-clear documentation with older tooling',
    optionB: 'Always use the latest cutting-edge tools with minimal documentation',
  },
  {
    id: 'std-06',
    category: 'standup',
    optionA: 'Estimate every task with classic Fibonacci story points',
    optionB: 'Estimate every task purely by T-shirt sizes (S, M, L, XL)',
  },
  {
    id: 'std-07',
    category: 'standup',
    optionA: 'Have automated tests that finish running in 10 seconds flat',
    optionB: 'Have code reviews returned with helpful feedback within 15 minutes',
  },
  {
    id: 'std-08',
    category: 'standup',
    optionA: 'Pair-program on complex tasks with a sharp teammate',
    optionB: 'Tackle complex tasks solo first and sync for a focused design review',
  },
  {
    id: 'std-09',
    category: 'standup',
    optionA: 'Present a live interactive demo during sprint review',
    optionB: 'Play a polished pre-recorded 3-minute walkthrough video',
  },
  {
    id: 'std-10',
    category: 'standup',
    optionA: 'Start every sprint planning with an already-groomed backlog',
    optionB: 'End every sprint retrospective with three concrete actions completed on time',
  },
  {
    id: 'std-11',
    category: 'standup',
    optionA: 'Rotate the standup facilitator role randomly every single day',
    optionB: 'Keep one dedicated Scrum Master who keeps time like clockwork',
  },
  {
    id: 'std-12',
    category: 'standup',
    optionA: 'Finish your top priority task before 10 AM every morning',
    optionB: 'Clear every minor review and blocker before logging off each evening',
  },
  {
    id: 'std-13',
    category: 'standup',
    optionA: 'Always know the exact root cause of a tricky issue in five minutes',
    optionB: 'Always write clean architecture that prevents the issue in the first place',
  },
  {
    id: 'std-14',
    category: 'standup',
    optionA: 'Use a visual Kanban board with strict work-in-progress limits',
    optionB: 'Use a milestone roadmap organized by quarterly themes',
  },
  {
    id: 'std-15',
    category: 'standup',
    optionA: 'Do daily standup right at the start of the workday',
    optionB: 'Do daily standup right before lunch so mornings stay uninterrupted',
  },
  {
    id: 'std-16',
    category: 'standup',
    optionA: 'Have every ticket include a crisp 2-sentence acceptance checklist',
    optionB: 'Have every pull request automatically previewed in a live staging link',
  },
  {
    id: 'std-17',
    category: 'standup',
    optionA: 'Ship a small visible improvement every single day',
    optionB: 'Ship one landmark flagship release once a quarter',
  },
  {
    id: 'std-18',
    category: 'standup',
    optionA: 'Run retrospectives with playful themed boards like Sailboat or Mario Kart',
    optionB: 'Run retrospectives with a crisp Start-Stop-Continue 20-minute format',
  },
  {
    id: 'std-19',
    category: 'standup',
    optionA: 'Fix ten tiny paper-cut UX bugs in one afternoon',
    optionB: 'Solve one gnarly performance bottleneck that speeds up the app by 50%',
  },
  {
    id: 'std-20',
    category: 'standup',
    optionA: 'Have every meeting end five minutes early by default',
    optionB: 'Have every meeting require a written agenda 24 hours in advance',
  },
  {
    id: 'std-21',
    category: 'standup',
    optionA: 'Never encounter another merge conflict in your career',
    optionB: 'Never chase down a missing stakeholder sign-off again',
  },
  {
    id: 'std-22',
    category: 'standup',
    optionA: 'Spend Friday afternoons on a 20% innovation hackathon project',
    optionB: 'Spend Friday afternoons learning a new skill or certification with the team',
  },
  {
    id: 'std-23',
    category: 'standup',
    optionA: 'Have an instant dashboard showing real-time customer joy metrics',
    optionB: 'Have an instant alert system that spots anomalies before users notice',
  },
  {
    id: 'std-24',
    category: 'standup',
    optionA: 'Keep sprint goals laser-focused on a single team objective',
    optionB: 'Allow flexible parallel tracks so everyone explores varied areas',
  },
  {
    id: 'std-25',
    category: 'standup',
    optionA: 'Walk through the Kanban board ticket by ticket during standup',
    optionB: 'Walk through updates person by person in randomized order',
  },
  {
    id: 'std-26',
    category: 'standup',
    optionA: 'Always have 100% reproducible bug reports with exact steps',
    optionB: 'Always have crystal-clear user interviews explaining the exact "why"',
  },
  {
    id: 'std-27',
    category: 'standup',
    optionA: 'Shadow a customer support specialist for a day to spot friction',
    optionB: 'Shadow a product designer for a day to co-create prototypes',
  },
  {
    id: 'std-28',
    category: 'standup',
    optionA: 'Eliminate one recurring status meeting from your calendar permanently',
    optionB: 'Automate your most repetitive weekly reporting spreadsheet permanently',
  },
  {
    id: 'std-29',
    category: 'standup',
    optionA: 'Celebrate every finished sprint with a 15-minute team mini-game',
    optionB: 'Celebrate every finished sprint with a shout-out wall of wins',
  },
  {
    id: 'std-30',
    category: 'standup',
    optionA: 'Work on an internal developer/team tool that saves everyone 30 minutes a day',
    optionB: 'Work on a headline public feature that thousands of users try on day one',
  },
  {
    id: 'std-31',
    category: 'standup',
    optionA: 'Always deliver projects two days ahead of schedule with standard polish',
    optionB: 'Always deliver right on the deadline with extraordinary craft and detail',
  },
  {
    id: 'std-32',
    category: 'standup',
    optionA: 'Have a magic "undo" button for any accidental deployment',
    optionB: 'Have a magic "fast-forward" button for any slow build pipeline',
  },
  {
    id: 'std-33',
    category: 'standup',
    optionA: 'Brainstorm solutions using rapid 5-minute silent sticky-note rounds',
    optionB: 'Brainstorm solutions through an energetic open whiteboard debate',
  },
  {
    id: 'std-34',
    category: 'standup',
    optionA: 'Keep your inbox and task tracker at zero every single Friday',
    optionB: 'Keep a tidy idea backlog packed with creative experiments for next quarter',
  },
  {
    id: 'std-35',
    category: 'standup',
    optionA: 'Have a two-hour "No Slack, Pure Flow" block every morning',
    optionB: 'Have a dedicated afternoon "Office Hours" slot for instant unblocking',
  },
  {
    id: 'std-36',
    category: 'standup',
    optionA: 'Review three small focused tasks a day',
    optionB: 'Dive deep into one comprehensive architectural proposal once a week',
  },
  {
    id: 'std-37',
    category: 'standup',
    optionA: 'Name every release version after iconic constellations and planets',
    optionB: 'Name every release version after famous world desserts in alphabetical order',
  },

  // =========================================================================
  // 3. All-Hands & Team Building (37)
  // =========================================================================
  {
    id: 'tb-01',
    category: 'teamBuilding',
    optionA: 'Compete in a collaborative team escape room challenge',
    optionB: 'Take a hands-on group cooking class and feast together afterward',
  },
  {
    id: 'tb-02',
    category: 'teamBuilding',
    optionA: 'Host a monthly company trivia league with rotating themes',
    optionB: 'Host a monthly show-and-tell where teammates share cool side hobbies',
  },
  {
    id: 'tb-03',
    category: 'teamBuilding',
    optionA: 'Spend a team volunteer day planting trees in a local park',
    optionB: 'Spend a team volunteer day mentoring students on career skills',
  },
  {
    id: 'tb-04',
    category: 'teamBuilding',
    optionA: 'Win a friendly office board-game tournament as a team',
    optionB: 'Win a friendly team scavenger hunt across the city',
  },
  {
    id: 'tb-05',
    category: 'teamBuilding',
    optionA: 'Start every all-hands with a 3-minute music playlist curated by a different teammate',
    optionB: 'Start every all-hands with a rapid-fire two-question live audience poll',
  },
  {
    id: 'tb-06',
    category: 'teamBuilding',
    optionA: 'Go on a scenic coastal hiking outing with picnic baskets',
    optionB: 'Go to a cozy bowling and arcade night with snacks',
  },
  {
    id: 'tb-07',
    category: 'teamBuilding',
    optionA: 'Have a team book club that reads one inspiring book per quarter',
    optionB: 'Have a team podcast club that discusses one 30-minute episode every two weeks',
  },
  {
    id: 'tb-08',
    category: 'teamBuilding',
    optionA: 'Design custom team hoodies together in a mini design contest',
    optionB: 'Create a shared team cookbook with everyone’s favorite 20-minute recipe',
  },
  {
    id: 'tb-09',
    category: 'teamBuilding',
    optionA: 'Try an interactive pottery or painting workshop as a team',
    optionB: 'Try an interactive barista latte-art or tea-tasting workshop',
  },
  {
    id: 'tb-10',
    category: 'teamBuilding',
    optionA: 'Do a 15-minute random coffee-roulette chat with someone from another department',
    optionB: 'Do a 30-minute small-group lunch table with four random colleagues',
  },
  {
    id: 'tb-11',
    category: 'teamBuilding',
    optionA: 'Have a company-wide "Bring Your Pet to Zoom" showcase Friday',
    optionB: 'Have a company-wide "Share Your Best Travel Photo" showcase Friday',
  },
  {
    id: 'tb-12',
    category: 'teamBuilding',
    optionA: 'Play a fast-paced Pictionary or drawing-guessing game with the team',
    optionB: 'Play a collaborative logic puzzle or mystery-solving game with the team',
  },
  {
    id: 'tb-13',
    category: 'teamBuilding',
    optionA: 'Receive high-quality wireless earbuds as company anniversary swag',
    optionB: 'Receive an insulated artisan backpack and travel mug as anniversary swag',
  },
  {
    id: 'tb-14',
    category: 'teamBuilding',
    optionA: 'Take a group improv workshop focused on active listening and "Yes, and"',
    optionB: 'Take a group storytelling workshop focused on memorable presentations',
  },
  {
    id: 'tb-15',
    category: 'teamBuilding',
    optionA: 'Celebrate team milestones with an ice-cream sundae and waffle bar',
    optionB: 'Celebrate team milestones with an international street-taco and dumpling spread',
  },
  {
    id: 'tb-16',
    category: 'teamBuilding',
    optionA: 'Have a dedicated #kudos channel where teammates nominate weekly MVPs',
    optionB: 'Have a 5-minute peer spotlight segment at the end of every all-hands',
  },
  {
    id: 'tb-17',
    category: 'teamBuilding',
    optionA: 'Join a friendly step-count wellness challenge with team milestones',
    optionB: 'Join a friendly 10-minute daily stretching and mindfulness challenge',
  },
  {
    id: 'tb-18',
    category: 'teamBuilding',
    optionA: 'Attend a live theater show or comedy night with your department',
    optionB: 'Attend a botanical garden tour or interactive science museum visit',
  },
  {
    id: 'tb-19',
    category: 'teamBuilding',
    optionA: 'Build LEGO mini-models in teams and pitch your creation in 60 seconds',
    optionB: 'Build paper-bridge engineering prototypes in teams and test their strength',
  },
  {
    id: 'tb-20',
    category: 'teamBuilding',
    optionA: 'Have an annual "Learn Something New" stipended day for any skill you choose',
    optionB: 'Have an annual company hackathon where any cross-functional idea can win',
  },
  {
    id: 'tb-21',
    category: 'teamBuilding',
    optionA: 'Break the ice with lighthearted hypothetical dilemmas',
    optionB: 'Break the ice with "Two Truths and a Fun Fact" quick rounds',
  },
  {
    id: 'tb-22',
    category: 'teamBuilding',
    optionA: 'Have an outdoor summer barbecue with lawn games like cornhole',
    optionB: 'Have a cozy winter hot-chocolate bar with fireside trivia',
  },
  {
    id: 'tb-23',
    category: 'teamBuilding',
    optionA: 'Take a team kayaking or paddleboarding afternoon on calm water',
    optionB: 'Take a team mini-golf tournament with playful trophies',
  },
  {
    id: 'tb-24',
    category: 'teamBuilding',
    optionA: 'Welcome every new hire with a curated "Top Local Snacks" care box',
    optionB: 'Welcome every new hire with a personalized video montage from the team',
  },
  {
    id: 'tb-25',
    category: 'teamBuilding',
    optionA: 'Run a quarterly "Ask Me Anything" open Q&A with rotating team leads',
    optionB: 'Run a quarterly "Behind the Scenes" demo day where every department shares its craft',
  },
  {
    id: 'tb-26',
    category: 'teamBuilding',
    optionA: 'Create a shared team map pinning everyone’s dream travel destination',
    optionB: 'Create a shared team playlist where everyone adds their ultimate focus song',
  },
  {
    id: 'tb-27',
    category: 'teamBuilding',
    optionA: 'Do a themed virtual mystery dinner with clue cards and breakout rooms',
    optionB: 'Do a fast-paced live quiz show with buzzer sound effects and team names',
  },
  {
    id: 'tb-28',
    category: 'teamBuilding',
    optionA: 'Have a friendly "Best Homemade Dish" photo contest in team chat',
    optionB: 'Have a friendly "Coziest Workspace Setup" photo showcase in team chat',
  },
  {
    id: 'tb-29',
    category: 'teamBuilding',
    optionA: 'Spend a team offsite at a serene lakeside lodge',
    optionB: 'Spend a team offsite in a vibrant downtown culinary district',
  },
  {
    id: 'tb-30',
    category: 'teamBuilding',
    optionA: 'Pair up for a 20-minute "Teach Me One Shortcut" skill swap',
    optionB: 'Pair up for a 20-minute "Coffee & Career Story" chat',
  },
  {
    id: 'tb-31',
    category: 'teamBuilding',
    optionA: 'Take a guided chocolate-making or pastry workshop together',
    optionB: 'Take a guided terrarium-building or urban gardening workshop together',
  },
  {
    id: 'tb-32',
    category: 'teamBuilding',
    optionA: 'Keep team socials strictly inside regular work hours',
    optionB: 'Hold occasional optional evening socials with a next-morning late start',
  },
  {
    id: 'tb-33',
    category: 'teamBuilding',
    optionA: 'Have a quarterly "No-Slide Storytelling" session for big wins',
    optionB: 'Have a quarterly "5-Minute Lightning Talk" festival open to any topic',
  },
  {
    id: 'tb-34',
    category: 'teamBuilding',
    optionA: 'Solve a giant 1,000-piece jigsaw puzzle collaboratively in the break lounge',
    optionB: 'Contribute to a rotating collaborative doodle wall in the break lounge',
  },
  {
    id: 'tb-35',
    category: 'teamBuilding',
    optionA: 'Have a rotating "Team Mascot Trophy" awarded each month for helpfulness',
    optionB: 'Have a shared charitable donation budget voted on by the team each quarter',
  },
  {
    id: 'tb-36',
    category: 'teamBuilding',
    optionA: 'Kick off Monday mornings with a 2-minute gratitude prompt',
    optionB: 'Wrap up Friday afternoons with a 2-minute "Best Tiny Win" thread',
  },
  {
    id: 'tb-37',
    category: 'teamBuilding',
    optionA: 'Attend a friendly team go-karting afternoon',
    optionB: 'Attend a friendly team laser-tag or indoor archery-tag afternoon',
  },

  // =========================================================================
  // 4. Leadership & Cross-Functional (37)
  // =========================================================================
  {
    id: 'ldr-01',
    category: 'leadership',
    optionA: 'Lead a fast-moving 5-person tiger team with full autonomy',
    optionB: 'Coordinate a 50-person cross-functional launch with huge market reach',
  },
  {
    id: 'ldr-02',
    category: 'leadership',
    optionA: 'Receive direct, candid feedback immediately after a presentation',
    optionB: 'Receive thoughtful, written feedback with examples the next morning',
  },
  {
    id: 'ldr-03',
    category: 'leadership',
    optionA: 'Present a concise 1-page narrative memo before a decision meeting',
    optionB: 'Present a crisp 6-slide visual deck with live Q&A',
  },
  {
    id: 'ldr-04',
    category: 'leadership',
    optionA: 'Mentor three early-career teammates into future team leads',
    optionB: 'Partner closely with an executive sponsor on company-wide strategy',
  },
  {
    id: 'ldr-05',
    category: 'leadership',
    optionA: 'Make a solid 80%-confident decision today and iterate fast',
    optionB: 'Wait one extra week for 99%-confident data before committing',
  },
  {
    id: 'ldr-06',
    category: 'leadership',
    optionA: 'Swap roles with a colleague in another department for one full week',
    optionB: 'Co-lead a joint project with a department you have never worked with before',
  },
  {
    id: 'ldr-07',
    category: 'leadership',
    optionA: 'Be known as the calmest problem-solver during high-stakes launches',
    optionB: 'Be known as the boldest creative thinker during brainstorming sessions',
  },
  {
    id: 'ldr-08',
    category: 'leadership',
    optionA: 'Give a keynote talk to 500 industry peers on a main stage',
    optionB: 'Facilitate an intimate 12-person executive roundtable workshop',
  },
  {
    id: 'ldr-09',
    category: 'leadership',
    optionA: 'Have crystal-clear OKRs locked for the entire year',
    optionB: 'Have flexible quarterly bets that adapt quickly to customer insights',
  },
  {
    id: 'ldr-10',
    category: 'leadership',
    optionA: 'Spend a day interviewing five loyal customers directly',
    optionB: 'Spend a day analyzing deep product usage trends with data analysts',
  },
  {
    id: 'ldr-11',
    category: 'leadership',
    optionA: 'Master the art of writing persuasive two-paragraph executive summaries',
    optionB: 'Master the art of facilitating lively meetings where every voice is heard',
  },
  {
    id: 'ldr-12',
    category: 'leadership',
    optionA: 'Own a brand-new 0-to-1 initiative with high uncertainty and high upside',
    optionB: 'Scale a proven flagship initiative from 10x to 100x reliability',
  },
  {
    id: 'ldr-13',
    category: 'leadership',
    optionA: 'Start every cross-functional kickoff by aligning on what is out of scope',
    optionB: 'Start every cross-functional kickoff by defining what wild success looks like',
  },
  {
    id: 'ldr-14',
    category: 'leadership',
    optionA: 'Have a mentor who challenges your assumptions with tough questions',
    optionB: 'Have a mentor who opens doors and shares tactical real-world playbooks',
  },
  {
    id: 'ldr-15',
    category: 'leadership',
    optionA: 'Run a pre-mortem before launch to prevent risks early',
    optionB: 'Run a blameless post-mortem after launch to turn lessons into playbooks',
  },
  {
    id: 'ldr-16',
    category: 'leadership',
    optionA: 'Work on a project with an ambitious tight deadline and full resources',
    optionB: 'Work on a project with a generous timeline and a lean creative budget',
  },
  {
    id: 'ldr-17',
    category: 'leadership',
    optionA: 'Always know which single metric matters most for any decision',
    optionB: 'Always know which stakeholder needs context before any change ships',
  },
  {
    id: 'ldr-18',
    category: 'leadership',
    optionA: 'Deepen mastery as a world-class individual contributor specialist',
    optionB: 'Grow as a people manager building high-trust multidisciplinary teams',
  },
  {
    id: 'ldr-19',
    category: 'leadership',
    optionA: 'Host a weekly 20-minute open office-hours session for any teammate',
    optionB: 'Publish a transparent weekly "What I Learned & What’s Next" internal note',
  },
  {
    id: 'ldr-20',
    category: 'leadership',
    optionA: 'Negotiate a win-win partnership with an external vendor',
    optionB: 'Align three internal teams with competing priorities around one shared roadmap',
  },
  {
    id: 'ldr-21',
    category: 'leadership',
    optionA: 'Celebrate quiet behind-the-scenes reliability improvements publicly',
    optionB: 'Celebrate bold experiments—even the ones that taught unexpected lessons',
  },
  {
    id: 'ldr-22',
    category: 'leadership',
    optionA: 'Have every strategic meeting begin with five minutes of silent doc reading',
    optionB: 'Have every strategic meeting begin with a quick two-minute alignment poll',
  },
  {
    id: 'ldr-23',
    category: 'leadership',
    optionA: 'Receive a generous annual learning budget for conferences and courses',
    optionB: 'Receive four paid "Deep Research" days per year to study emerging trends',
  },
  {
    id: 'ldr-24',
    category: 'leadership',
    optionA: 'Be paired with a peer accountability partner from a different discipline',
    optionB: 'Join a monthly leadership book-and-case-study roundtable',
  },
  {
    id: 'ldr-25',
    category: 'leadership',
    optionA: 'Focus on simplifying five complex workflows into one effortless step',
    optionB: 'Focus on launching one breakthrough capability nobody else offers yet',
  },
  {
    id: 'ldr-26',
    category: 'leadership',
    optionA: 'Pitch a bold idea to leadership using a working clickable prototype',
    optionB: 'Pitch a bold idea to leadership using a compelling customer story and ROI model',
  },
  {
    id: 'ldr-27',
    category: 'leadership',
    optionA: 'Always turn vague brainstorms into clear owners and next steps in 10 minutes',
    optionB: 'Always turn dry quarterly metrics into an inspiring story everyone remembers',
  },
  {
    id: 'ldr-28',
    category: 'leadership',
    optionA: 'Lead a company-wide sustainability or community impact initiative',
    optionB: 'Lead a company-wide internal productivity and AI-tools initiative',
  },
  {
    id: 'ldr-29',
    category: 'leadership',
    optionA: 'Get unanimous alignment before moving forward, even if it takes longer',
    optionB: 'Adopt "disagree and commit" quickly and revisit after a 30-day checkpoint',
  },
  {
    id: 'ldr-30',
    category: 'leadership',
    optionA: 'Spend an hour each week coaching teammates on public speaking',
    optionB: 'Spend an hour each week reviewing and sharpening strategic docs',
  },
  {
    id: 'ldr-31',
    category: 'leadership',
    optionA: 'Design the ultimate 30-day onboarding experience for every new employee',
    optionB: 'Design the ultimate annual career-growth summit for the whole company',
  },
  {
    id: 'ldr-32',
    category: 'leadership',
    optionA: 'Have perfect clarity on long-term 3-year vision with flexible tactics',
    optionB: 'Have perfect clarity on this quarter’s deliverables with open future paths',
  },
  {
    id: 'ldr-33',
    category: 'leadership',
    optionA: 'Represent your company on an industry podcast interview',
    optionB: 'Co-author an influential industry whitepaper or case study',
  },
  {
    id: 'ldr-34',
    category: 'leadership',
    optionA: 'Run every cross-team sync with a strict "decisions & blockers only" rule',
    optionB: 'Reserve the first five minutes of every cross-team sync for human connection',
  },
  {
    id: 'ldr-35',
    category: 'leadership',
    optionA: 'Solve a high-visibility bottleneck in 48 hours with a nimble squad',
    optionB: 'Build a durable cross-team playbook that prevents the bottleneck for years',
  },
  {
    id: 'ldr-36',
    category: 'leadership',
    optionA: 'Have an uncanny ability to spot hidden risks early in any project plan',
    optionB: 'Have an uncanny ability to spot untapped opportunities in customer feedback',
  },
  {
    id: 'ldr-37',
    category: 'leadership',
    optionA: 'Close every big project with a team reflection lunch and award badges',
    optionB: 'Close every big project with a short "Lessons Library" video for future teams',
  },

  // =========================================================================
  // 5. Office Humor & Quirks (37)
  // =========================================================================
  {
    id: 'hum-01',
    category: 'officeHumor',
    optionA: 'Replace every corporate buzzword like "synergy" with pirate slang for a day',
    optionB: 'End every email for a day with "May the spreadsheets be ever in your favor"',
  },
  {
    id: 'hum-02',
    category: 'officeHumor',
    optionA: 'Have an office coffee machine that also dispenses fresh warm croissants',
    optionB: 'Have an office smoothie bar staffed by a cheerful robot barista',
  },
  {
    id: 'hum-03',
    category: 'officeHumor',
    optionA: 'Only be able to react in team chat using custom parrot emojis',
    optionB: 'Only be able to type in polite Shakespearean English in team chat for a day',
  },
  {
    id: 'hum-04',
    category: 'officeHumor',
    optionA: 'Have dramatic movie-trailer theme music play whenever you enter a room',
    optionB: 'Have gentle studio-audience applause play whenever you finish a task',
  },
  {
    id: 'hum-05',
    category: 'officeHumor',
    optionA: 'Never lose a pen or sticky note again for the rest of your career',
    optionB: 'Always have your phone and laptop magically stay at 100% battery',
  },
  {
    id: 'hum-06',
    category: 'officeHumor',
    optionA: 'Have a friendly golden retriever designated as Chief Morale Officer',
    optionB: 'Have a calm tuxedo cat designated as Chief Nap Supervisor',
  },
  {
    id: 'hum-07',
    category: 'officeHumor',
    optionA: 'Ride a gentle indoor slide from the second floor down to the cafe',
    optionB: 'Have a cozy secret hammock nook hidden behind a bookshelf',
  },
  {
    id: 'hum-08',
    category: 'officeHumor',
    optionA: 'Accidentally reply "Sounds great!" to a question that required a number',
    optionB: 'Accidentally wave goodbye twice on a video call before finding the Leave button',
  },
  {
    id: 'hum-09',
    category: 'officeHumor',
    optionA: 'Have infinite free specialty teas and sparkling water flavors',
    optionB: 'Have infinite free artisanal trail mix, dark chocolate, and fresh berries',
  },
  {
    id: 'hum-10',
    category: 'officeHumor',
    optionA: 'Teleport instantly from your bed to your desk in one second flat',
    optionB: 'Have a magic mug that keeps coffee or tea at the exact perfect temperature all day',
  },
  {
    id: 'hum-11',
    category: 'officeHumor',
    optionA: 'Have every printer in the building work flawlessly on the first try forever',
    optionB: 'Have every conference-room HDMI adapter connect instantly on the first try forever',
  },
  {
    id: 'hum-12',
    category: 'officeHumor',
    optionA: 'Use a giant novelty-sized "SEND" button on your desk for big emails',
    optionB: 'Use an actual brass ship’s bell whenever the team closes a big goal',
  },
  {
    id: 'hum-13',
    category: 'officeHumor',
    optionA: 'Give every conference room a punny name like "Ctrl+Alt+Meet"',
    optionB: 'Give every conference room the name of a famous fictional planet or island',
  },
  {
    id: 'hum-14',
    category: 'officeHumor',
    optionA: 'Always have 47 browser tabs open and know exactly where everything is',
    optionB: 'Never allow more than 5 browser tabs open at once or feel immediate twitchiness',
  },
  {
    id: 'hum-15',
    category: 'officeHumor',
    optionA: 'Have a desk chair that can gently glide you to the snack kitchen on autopilot',
    optionB: 'Have a voice-activated desk lamp that adjusts lighting to match your mood',
  },
  {
    id: 'hum-16',
    category: 'officeHumor',
    optionA: 'Attend a fun Friday meeting wearing an outrageous novelty hat',
    optionB: 'Attend a fun Friday meeting using a hilarious cartoon filter for five minutes',
  },
  {
    id: 'hum-17',
    category: 'officeHumor',
    optionA: 'Never forget to attach a file after writing "Please see attached" again',
    optionB: 'Never type a typo in a team-wide announcement channel again',
  },
  {
    id: 'hum-18',
    category: 'officeHumor',
    optionA: 'Have every spreadsheet formula you write work perfectly on the very first try',
    optionB: 'Have every slide deck align its text boxes and icons automatically',
  },
  {
    id: 'hum-19',
    category: 'officeHumor',
    optionA: 'Have a weekly "Bad Dad Joke of the Week" sticky note on the fridge',
    optionB: 'Have a weekly "Mystery Riddle of the Week" whiteboard near the coffee pot',
  },
  {
    id: 'hum-20',
    category: 'officeHumor',
    optionA: 'Only be able to communicate project urgency using weather forecasts',
    optionB: 'Only be able to communicate project status using cooking metaphors',
  },
  {
    id: 'hum-21',
    category: 'officeHumor',
    optionA: 'Find a surprise $10 bakery gift card tucked inside your notebook once a month',
    optionB: 'Get an automatic 30-minute "Unexpected Free Afternoon" calendar block once a month',
  },
  {
    id: 'hum-22',
    category: 'officeHumor',
    optionA: 'Always be the person who brings the legendary homemade cookies',
    optionB: 'Always be the person who knows the best hidden-gem lunch spot within five blocks',
  },
  {
    id: 'hum-23',
    category: 'officeHumor',
    optionA: 'Have an undo button that works for up to 30 seconds on spoken small talk',
    optionB: 'Have a pause button that gives you 10 extra seconds to think of a witty comeback',
  },
  {
    id: 'hum-24',
    category: 'officeHumor',
    optionA: 'Spend a meeting trying not to use the words "circle back" or "bandwidth"',
    optionB: 'Spend a meeting casually sneaking the word "pineapple" into a totally serious point',
  },
  {
    id: 'hum-25',
    category: 'officeHumor',
    optionA: 'Have a miniature Zen sand garden on your desk for tough Mondays',
    optionB: 'Have a mini desktop basketball hoop for celebrating cleared tasks',
  },
  {
    id: 'hum-26',
    category: 'officeHumor',
    optionA: 'Always have the office thermostat set to your exact ideal temperature',
    optionB: 'Always get the best seat with a panoramic window view in every room',
  },
  {
    id: 'hum-27',
    category: 'officeHumor',
    optionA: 'Rename "Monday" on the company calendar to "Fresh-Start Day"',
    optionB: 'Rename "Wednesday" on the company calendar to "Mini-Friday"',
  },
  {
    id: 'hum-28',
    category: 'officeHumor',
    optionA: 'Have your computer automatically play a tiny fanfare whenever you reach Inbox Zero',
    optionB: 'Have virtual confetti burst across your screen whenever you close a major ticket',
  },
  {
    id: 'hum-29',
    category: 'officeHumor',
    optionA: 'Always remember every single coworker’s exact coffee or tea order',
    optionB: 'Always remember every single coworker’s birthday and favorite snack',
  },
  {
    id: 'hum-30',
    category: 'officeHumor',
    optionA: 'Replace all bullet points in internal docs with tiny dinosaur icons for a week',
    optionB: 'Sign off every internal chat thread with an inspiring fortune-cookie quote for a week',
  },
  {
    id: 'hum-31',
    category: 'officeHumor',
    optionA: 'Have a secret trapdoor that gently drops unnecessary pop-up reminders into oblivion',
    optionB: 'Have a tiny desk robot that neatly untangles every charging cable overnight',
  },
  {
    id: 'hum-32',
    category: 'officeHumor',
    optionA: 'Take a mandatory 10-minute afternoon dance-or-stretch break with upbeat 80s hits',
    optionB: 'Take a mandatory 15-minute afternoon power-nap or quiet-reading break',
  },
  {
    id: 'hum-33',
    category: 'officeHumor',
    optionA: 'Always win the friendly office fantasy-sports or trivia bracket',
    optionB: 'Always pick the fastest-moving line at the lunch cafe every single day',
  },
  {
    id: 'hum-34',
    category: 'officeHumor',
    optionA: 'Have your calendar automatically translate "Quick sync" into the exact true duration',
    optionB: 'Have your inbox automatically sort "FYI" emails into a peaceful Friday digest',
  },
  {
    id: 'hum-35',
    category: 'officeHumor',
    optionA: 'Have a bottomless jar of perfectly crunchy pistachios on your desk',
    optionB: 'Have a mini soft-serve ice cream machine right next to the water cooler',
  },
  {
    id: 'hum-36',
    category: 'officeHumor',
    optionA: 'Be able to type at 200 words per minute with zero typos',
    optionB: 'Be able to read a 20-page project brief in 30 seconds with total recall',
  },
  {
    id: 'hum-37',
    category: 'officeHumor',
    optionA: 'Have an office elevator that plays hilarious trivia questions between floors',
    optionB: 'Have an office stairwell that lights up like a piano keyboard with every step',
  },
] as const;

export function getQuestionsByCategory(
  category: WorkCategory | 'all'
): WorkWyrQuestion[] {
  if (category === 'all') {
    return [...WORK_WYR_QUESTIONS];
  }
  return WORK_WYR_QUESTIONS.filter((q) => q.category === category);
}

export function getCategoryCounts(): Record<WorkCategory | 'all', number> {
  const counts: Record<WorkCategory | 'all', number> = {
    all: WORK_WYR_QUESTIONS.length,
    remote: 0,
    standup: 0,
    teamBuilding: 0,
    leadership: 0,
    officeHumor: 0,
  };
  for (const q of WORK_WYR_QUESTIONS) {
    counts[q.category] += 1;
  }
  return counts;
}
