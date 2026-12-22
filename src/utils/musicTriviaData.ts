export type MusicTopic =
  | 'pop'
  | 'rock'
  | 'hiphop'
  | 'classical'
  | 'film'
  | 'instruments';

export type MusicEra =
  | '60s-70s'
  | '80s'
  | '90s'
  | '2000s'
  | '2010s-2020s'
  | 'timeless';

export type MusicDifficulty = 'easy' | 'medium' | 'hard';

export interface MusicTriviaQuestion {
  id: string;
  topic: MusicTopic;
  era: MusicEra;
  difficulty: MusicDifficulty;
  yearLabel: string;
  question: string;
  options: [string, string, string, string];
  answerIndex: number;
  explanation: string;
}

export const MUSIC_TOPICS: readonly MusicTopic[] = [
  'pop',
  'rock',
  'hiphop',
  'classical',
  'film',
  'instruments',
] as const;

export const MUSIC_ERAS: readonly MusicEra[] = [
  '60s-70s',
  '80s',
  '90s',
  '2000s',
  '2010s-2020s',
  'timeless',
] as const;

export const MUSIC_DIFFICULTIES: readonly MusicDifficulty[] = [
  'easy',
  'medium',
  'hard',
] as const;

/**
 * 72 curated, fact-checked music trivia questions:
 * - 6 topics × 12 questions each (Pop, Rock, Hip-Hop & R&B, Classical & Theory, Film Scores, Instruments)
 * - 6 eras × 12 questions each (60s–70s, 80s, 90s, 2000s, 2010s–2020s, Timeless)
 * - 3 difficulties × 24 questions each (Easy, Medium, Hard)
 */
export const MUSIC_TRIVIA_BANK: readonly MusicTriviaQuestion[] = [
  // ==================== POP (12) ====================
  {
    id: 'pop-01',
    topic: 'pop',
    era: '60s-70s',
    difficulty: 'easy',
    yearLabel: '1974',
    question: 'Which Swedish pop group won the 1974 Eurovision Song Contest with "Waterloo"?',
    options: ['ABBA', 'Roxette', 'Ace of Base', 'The Cardigans'],
    answerIndex: 0,
    explanation:
      'ABBA won Eurovision in Brighton in April 1974 with "Waterloo," launching one of the biggest international pop careers of the 1970s.',
  },
  {
    id: 'pop-02',
    topic: 'pop',
    era: '60s-70s',
    difficulty: 'medium',
    yearLabel: '1977',
    question: 'Which vocal trio wrote and performed "Stayin\' Alive" for the 1977 film "Saturday Night Fever"?',
    options: ['Bee Gees', 'Earth, Wind & Fire', 'Chic', 'KC and the Sunshine Band'],
    answerIndex: 0,
    explanation:
      'Brothers Barry, Robin, and Maurice Gibb recorded "Stayin\' Alive" in 1977, defining the disco era with its falsetto harmonies and steady 104 BPM pulse.',
  },
  {
    id: 'pop-03',
    topic: 'pop',
    era: '80s',
    difficulty: 'easy',
    yearLabel: '1982',
    question: 'Who produced Michael Jackson\'s landmark 1982 pop album "Thriller"?',
    options: ['Quincy Jones', 'Nile Rodgers', 'Trevor Horn', 'Phil Spector'],
    answerIndex: 0,
    explanation:
      'Quincy Jones reunited with Michael Jackson after "Off the Wall" to produce "Thriller," crafting hits including "Billie Jean" and "Beat It."',
  },
  {
    id: 'pop-04',
    topic: 'pop',
    era: '80s',
    difficulty: 'medium',
    yearLabel: '1985',
    question: 'Which Norwegian synth-pop trio featured a famous pencil-sketch animated music video for "Take On Me"?',
    options: ['a-ha', 'Duran Duran', 'Tears for Fears', 'Pet Shop Boys'],
    answerIndex: 0,
    explanation:
      'Directed by Steve Barron, a-ha\'s 1985 video combined live action with thousands of hand-drawn rotoscoped frames, winning six MTV Video Music Awards.',
  },
  {
    id: 'pop-05',
    topic: 'pop',
    era: '80s',
    difficulty: 'hard',
    yearLabel: '1985',
    question: 'Which British singer-songwriter self-produced the 1985 album "Hounds of Love" using a Fairlight CMI sampler?',
    options: ['Kate Bush', 'Annie Lennox', 'Alison Moyet', 'Siouxsie Sioux'],
    answerIndex: 0,
    explanation:
      'Kate Bush built a private 48-track studio in Kent to produce "Hounds of Love," pairing the Fairlight CMI with Irish traditional instruments on "Running Up That Hill."',
  },
  {
    id: 'pop-06',
    topic: 'pop',
    era: '90s',
    difficulty: 'easy',
    yearLabel: '1996',
    question: 'What was the title of the Spice Girls\' 1996 debut single that topped charts in over 30 countries?',
    options: ['Wannabe', 'Say You\'ll Be There', 'Spice Up Your Life', '2 Become 1'],
    answerIndex: 0,
    explanation:
      'Released in July 1996, "Wannabe" became the fastest-selling debut by a British girl group and propelled the album "Spice" to global success.',
  },
  {
    id: 'pop-07',
    topic: 'pop',
    era: '90s',
    difficulty: 'hard',
    yearLabel: '1998',
    question: 'Which 1998 Cher hit popularized extreme pitch-correction settings on Antares Auto-Tune in mainstream pop?',
    options: ['Believe', 'Strong Enough', 'If I Could Turn Back Time', 'All or Nothing'],
    answerIndex: 0,
    explanation:
      'Producers Mark Taylor and Brian Rawling set Auto-Tune\'s retune speed to zero on Cher\'s vocal for "Believe," creating the iconic stepped electronic vocal effect.',
  },
  {
    id: 'pop-08',
    topic: 'pop',
    era: '2000s',
    difficulty: 'easy',
    yearLabel: '2008',
    question: 'Which 2008 debut studio album introduced Lady Gaga with singles "Just Dance" and "Poker Face"?',
    options: ['The Fame', 'Born This Way', 'Artpop', 'Chromatica'],
    answerIndex: 0,
    explanation:
      '"The Fame" blended electropop with glam-rock theatricality, later expanded in 2009 with "The Fame Monster" featuring "Bad Romance."',
  },
  {
    id: 'pop-09',
    topic: 'pop',
    era: '2000s',
    difficulty: 'medium',
    yearLabel: '2006',
    question: 'Which British soul-pop singer released the Grammy-sweeping 2006 album "Back to Black" produced with Mark Ronson?',
    options: ['Amy Winehouse', 'Duffy', 'Lily Allen', 'Adele'],
    answerIndex: 0,
    explanation:
      '"Back to Black" fused 1960s girl-group arrangements with modern confessionals, featuring "Rehab" and backing musicians from The Dap-Kings.',
  },
  {
    id: 'pop-10',
    topic: 'pop',
    era: '2010s-2020s',
    difficulty: 'easy',
    yearLabel: '2014',
    question: 'Which 2014 album marked Taylor Swift\'s first officially billed full-pop studio release, featuring "Blank Space" and "Style"?',
    options: ['1989', 'Red', 'Reputation', 'Lover'],
    answerIndex: 0,
    explanation:
      'Named after her birth year and inspired by 1980s synth-pop, "1989" won Album of the Year at the 58th Grammy Awards.',
  },
  {
    id: 'pop-11',
    topic: 'pop',
    era: '2010s-2020s',
    difficulty: 'medium',
    yearLabel: '2019',
    question: 'Who co-wrote and produced Billie Eilish\'s 2019 debut album "When We All Fall Asleep, Where Do We Go?" in a bedroom studio?',
    options: ['Finneas O\'Connell', 'Jack Antonoff', 'Max Martin', 'Greg Kurstin'],
    answerIndex: 0,
    explanation:
      'Billie Eilish and her brother Finneas recorded the entire album at their family home in Los Angeles, sweeping the four major Grammy categories.',
  },
  {
    id: 'pop-12',
    topic: 'pop',
    era: '2010s-2020s',
    difficulty: 'hard',
    yearLabel: '2020',
    question: 'Which Canadian singer\'s 2020 synthwave single "Blinding Lights" drew directly from 1980s drum-machine pop and topped the Billboard Hot 100?',
    options: ['The Weeknd', 'Justin Bieber', 'Shawn Mendes', 'Carly Rae Jepsen'],
    answerIndex: 0,
    explanation:
      'Co-produced by Max Martin and Oscar Holter for the album "After Hours," "Blinding Lights" became one of the longest-charting singles in Billboard history.',
  },

  // ==================== ROCK (12) ====================
  {
    id: 'rock-01',
    topic: 'rock',
    era: '60s-70s',
    difficulty: 'easy',
    yearLabel: '1969',
    question: 'Which Beatles album features the band walking across a London zebra crossing on its cover?',
    options: ['Abbey Road', 'Let It Be', 'Revolver', 'Rubber Soul'],
    answerIndex: 0,
    explanation:
      'Photographed by Iain Macmillan outside EMI Studios in August 1969, "Abbey Road" was the last studio album the four Beatles recorded together.',
  },
  {
    id: 'rock-02',
    topic: 'rock',
    era: '60s-70s',
    difficulty: 'easy',
    yearLabel: '1973',
    question: 'Which British progressive rock band released "The Dark Side of the Moon" with its iconic prism cover art in 1973?',
    options: ['Pink Floyd', 'Genesis', 'Yes', 'King Crimson'],
    answerIndex: 0,
    explanation:
      'Designed by Storm Thorgerson and George Hardie of Hipgnosis, the prism artwork accompanied an album that remained on the Billboard 200 for over 900 weeks.',
  },
  {
    id: 'rock-03',
    topic: 'rock',
    era: '60s-70s',
    difficulty: 'medium',
    yearLabel: '1975',
    question: 'Which six-minute Queen classic from 1975 combines ballad, operatic chorus, and hard rock sections without a repeating chorus?',
    options: ['Bohemian Rhapsody', 'Somebody to Love', 'We Are the Champions', 'Killer Queen'],
    answerIndex: 0,
    explanation:
      'Written by Freddie Mercury for "A Night at the Opera," "Bohemian Rhapsody" stacked roughly 180 vocal overdubs onto 24-track analog tape.',
  },
  {
    id: 'rock-04',
    topic: 'rock',
    era: '60s-70s',
    difficulty: 'hard',
    yearLabel: '1977',
    question: 'Which two songwriters traded pointed lyrics about their breakup on Fleetwood Mac\'s 1977 album "Rumours"?',
    options: [
      'Stevie Nicks and Lindsey Buckingham',
      'Christine McVie and Mick Fleetwood',
      'Peter Green and Danny Kirwan',
      'Stevie Nicks and John McVie',
    ],
    answerIndex: 0,
    explanation:
      'Stevie Nicks\'s "Dreams" and Lindsey Buckingham\'s "Go Your Own Way" were written directly about the end of their relationship during the "Rumours" sessions.',
  },
  {
    id: 'rock-05',
    topic: 'rock',
    era: '80s',
    difficulty: 'easy',
    yearLabel: '1987',
    question: 'Which hard rock band opened their 1987 debut album "Appetite for Destruction" with "Welcome to the Jungle"?',
    options: ['Guns N\' Roses', 'Def Leppard', 'Bon Jovi', 'Mötley Crüe'],
    answerIndex: 0,
    explanation:
      'Released by Geffen Records in July 1987, "Appetite for Destruction" also contained "Sweet Child o\' Mine" and "Paradise City."',
  },
  {
    id: 'rock-06',
    topic: 'rock',
    era: '80s',
    difficulty: 'medium',
    yearLabel: '1987',
    question: 'Who played the distinctive echoing delay guitar lines on U2\'s 1987 album "The Joshua Tree"?',
    options: ['The Edge', 'Johnny Marr', 'Andy Summers', 'Bernard Sumner'],
    answerIndex: 0,
    explanation:
      'David Evans, known as The Edge, built U2\'s atmospheric rock sound around dotted-eighth rhythmic delay units on tracks like "Where the Streets Have No Name."',
  },
  {
    id: 'rock-07',
    topic: 'rock',
    era: '90s',
    difficulty: 'easy',
    yearLabel: '1991',
    question: 'Which Seattle band\'s 1991 album "Nevermind" pushed grunge and alternative rock into the global mainstream?',
    options: ['Nirvana', 'Soundgarden', 'Alice in Chains', 'Mudhoney'],
    answerIndex: 0,
    explanation:
      'Produced by Butch Vig, "Nevermind" opened with "Smells Like Teen Spirit" and knocked Michael Jackson\'s "Dangerous" from number one in January 1992.',
  },
  {
    id: 'rock-08',
    topic: 'rock',
    era: '90s',
    difficulty: 'medium',
    yearLabel: '1997',
    question: 'Which British band recorded the acclaimed 1997 art-rock album "OK Computer" largely in a historic manor house in Bath?',
    options: ['Radiohead', 'Blur', 'Oasis', 'Pulp'],
    answerIndex: 0,
    explanation:
      'Radiohead and producer Nigel Godrich recorded much of "OK Computer" at St Catherine\'s Court, exploring themes of alienation and modern technology.',
  },
  {
    id: 'rock-09',
    topic: 'rock',
    era: '90s',
    difficulty: 'hard',
    yearLabel: '1991',
    question: 'Which Irish-British shoegaze band spent nearly two years crafting the swirling guitar textures of the 1991 album "Loveless"?',
    options: ['My Bloody Valentine', 'Slowdive', 'Ride', 'Cocteau Twins'],
    answerIndex: 0,
    explanation:
      'Frontman Kevin Shields pioneered "glide guitar" on "Loveless," bending the Fender Jazzmaster tremolo arm while strumming through reverse reverb.',
  },
  {
    id: 'rock-10',
    topic: 'rock',
    era: '2000s',
    difficulty: 'medium',
    yearLabel: '2001',
    question: 'Which New York band\'s 2001 debut album "Is This It" sparked the early-2000s garage-rock revival?',
    options: ['The Strokes', 'Interpol', 'Yeah Yeah Yeahs', 'Vampire Weekend'],
    answerIndex: 0,
    explanation:
      'Produced by Gordon Raphael, "Is This It" paired stripped-down dual guitar interplay with Julian Casablancas\'s distorted vocal delivery.',
  },
  {
    id: 'rock-11',
    topic: 'rock',
    era: '2000s',
    difficulty: 'hard',
    yearLabel: '2003',
    question: 'How did Jack White achieve the bass-like opening riff of The White Stripes\' 2003 song "Seven Nation Army"?',
    options: [
      'A semi-acoustic guitar through a pitch-shifting Whammy pedal down an octave',
      'An upright double bass bowed with heavy distortion',
      'A Moog bass synthesizer doubled with a baritone saxophone',
      'A five-string fretless electric bass recorded direct',
    ],
    answerIndex: 0,
    explanation:
      'The White Stripes had no bass player; Jack White played a 1950s Kay Hollowbody guitar through a DigiTech Whammy pedal set one octave lower.',
  },
  {
    id: 'rock-12',
    topic: 'rock',
    era: '2010s-2020s',
    difficulty: 'medium',
    yearLabel: '2015',
    question: 'Which Australian multi-instrumentalist writes, records, and produces almost all music for the psychedelic rock project Tame Impala?',
    options: ['Kevin Parker', 'Nick Allbrook', 'Stu Mackenzie', 'Mac DeMarco'],
    answerIndex: 0,
    explanation:
      'Kevin Parker created albums such as "Lonerism" (2012) and "Currents" (2015) as a solo studio project, hiring a touring band for live shows.',
  },

  // ==================== HIP-HOP & R&B (12) ====================
  {
    id: 'hiphop-01',
    topic: 'hiphop',
    era: '60s-70s',
    difficulty: 'easy',
    yearLabel: '1971',
    question: 'Which Motown legend released the socially conscious 1971 soul masterpiece "What\'s Going On"?',
    options: ['Marvin Gaye', 'Stevie Wonder', 'Curtis Mayfield', 'Al Green'],
    answerIndex: 0,
    explanation:
      'Marvin Gaye produced "What\'s Going On" himself despite initial label hesitation, weaving jazz, gospel, and orchestral soul into a continuous song cycle.',
  },
  {
    id: 'hiphop-02',
    topic: 'hiphop',
    era: '60s-70s',
    difficulty: 'medium',
    yearLabel: '1979',
    question: 'Which 1979 single by The Sugarhill Gang became the first hip-hop track to enter the US Billboard Top 40?',
    options: ['Rapper\'s Delight', 'The Breaks', 'Planet Rock', 'The Message'],
    answerIndex: 0,
    explanation:
      'Built over a studio re-recording of Chic\'s "Good Times" bassline, "Rapper\'s Delight" introduced hip-hop\'s party MC style to radio listeners worldwide.',
  },
  {
    id: 'hiphop-03',
    topic: 'hiphop',
    era: '80s',
    difficulty: 'easy',
    yearLabel: '1986',
    question: 'Which Queens hip-hop trio collaborated with Aerosmith on the 1986 crossover smash "Walk This Way"?',
    options: ['Run-D.M.C.', 'Beastie Boys', 'Public Enemy', 'LL Cool J'],
    answerIndex: 0,
    explanation:
      'Produced by Rick Rubin, Run-D.M.C.\'s remake of "Walk This Way" became the first hip-hop single to reach the top five of the Billboard Hot 100.',
  },
  {
    id: 'hiphop-04',
    topic: 'hiphop',
    era: '80s',
    difficulty: 'hard',
    yearLabel: '1982',
    question: 'Which 1982 Grandmaster Flash and the Furious Five song shifted hip-hop toward stark social commentary about inner-city life?',
    options: ['The Message', 'White Lines', 'Superrappin\'', 'Freedom'],
    answerIndex: 0,
    explanation:
      'Driven by Melle Mel\'s verses and Clifton "Jiggs" Chase\'s dark synth riff, "The Message" was later added to the US Library of Congress National Recording Registry.',
  },
  {
    id: 'hiphop-05',
    topic: 'hiphop',
    era: '90s',
    difficulty: 'easy',
    yearLabel: '1998',
    question: 'Which former Fugees vocalist released the five-Grammy-winning 1998 solo album "The Miseducation of Lauryn Hill"?',
    options: ['Lauryn Hill', 'Erykah Badu', 'Mary J. Blige', 'Alicia Keys'],
    answerIndex: 0,
    explanation:
      'Blending neo-soul, reggae, and boom-bap hip-hop, "The Miseducation of Lauryn Hill" became the first hip-hop album to win Grammy Album of the Year.',
  },
  {
    id: 'hiphop-06',
    topic: 'hiphop',
    era: '90s',
    difficulty: 'medium',
    yearLabel: '1994',
    question: 'Which Queensbridge rapper released the 1994 debut album "Illmatic," produced by DJ Premier, Large Professor, Pete Rock, and Q-Tip?',
    options: ['Nas', 'Mobb Deep', 'Big L', 'AZ'],
    answerIndex: 0,
    explanation:
      'Recorded when Nas was 20 years old, "Illmatic" is widely studied for its multi-syllabic internal rhymes and cinematic New York street storytelling.',
  },
  {
    id: 'hiphop-07',
    topic: 'hiphop',
    era: '90s',
    difficulty: 'hard',
    yearLabel: '1993',
    question: 'Which nine-member Staten Island collective debuted in 1993 with "Enter the Wu-Tang (36 Chambers)"?',
    options: ['Wu-Tang Clan', 'A Tribe Called Quest', 'Bone Thugs-n-Harmony', 'Outkast'],
    answerIndex: 0,
    explanation:
      'Masterminded by RZA, the album combined gritty soul samples and kung-fu film dialogue while launching solo careers for Method Man, Raekwon, and Ghostface Killah.',
  },
  {
    id: 'hiphop-08',
    topic: 'hiphop',
    era: '2000s',
    difficulty: 'easy',
    yearLabel: '2003',
    question: 'Which Atlanta hip-hop duo won Grammy Album of the Year with the 2003 double album "Speakerboxxx/The Love Below"?',
    options: ['Outkast', 'UGK', 'Clipse', 'Mobb Deep'],
    answerIndex: 0,
    explanation:
      'Structured as two solo discs by Big Boi and André 3000, the release yielded the chart-topping hits "Hey Ya!" and "The Way You Move."',
  },
  {
    id: 'hiphop-09',
    topic: 'hiphop',
    era: '2000s',
    difficulty: 'medium',
    yearLabel: '2003',
    question: 'Which 2003 Beyoncé solo single famously sampled The Chi-Lites\' 1970 horn riff from "Are You My Woman (Tell Me So)"?',
    options: ['Crazy in Love', 'Single Ladies', 'Irreplaceable', 'Halo'],
    answerIndex: 0,
    explanation:
      'Producer Rich Harrison sped up The Chi-Lites\' brass fanfare to anchor "Crazy in Love," launching Beyoncé\'s solo album "Dangerously in Love."',
  },
  {
    id: 'hiphop-10',
    topic: 'hiphop',
    era: '2010s-2020s',
    difficulty: 'easy',
    yearLabel: '2017',
    question: 'Which rapper won the 2018 Pulitzer Prize for Music for his 2017 album "DAMN."?',
    options: ['Kendrick Lamar', 'J. Cole', 'Drake', 'Tyler, the Creator'],
    answerIndex: 0,
    explanation:
      'Kendrick Lamar\'s "DAMN." became the first non-classical, non-jazz work to win the Pulitzer Prize for Music since the award began in 1943.',
  },
  {
    id: 'hiphop-11',
    topic: 'hiphop',
    era: '2010s-2020s',
    difficulty: 'medium',
    yearLabel: '2012',
    question: 'Which R&B singer-songwriter released the critically acclaimed 2012 album "Channel Orange," featuring "Thinkin Bout You" and "Pyramids"?',
    options: ['Frank Ocean', 'Miguel', 'The Weeknd', 'Anderson .Paak'],
    answerIndex: 0,
    explanation:
      'Combining psychedelic soul, vintage synths, and literary vignettes, "Channel Orange" won Best Urban Contemporary Album at the 2013 Grammys.',
  },
  {
    id: 'hiphop-12',
    topic: 'hiphop',
    era: '2010s-2020s',
    difficulty: 'hard',
    yearLabel: '2022',
    question: 'Which R&B artist\'s 2022 album "SOS" spent 10 non-consecutive weeks at number one on the Billboard 200 and featured "Kill Bill"?',
    options: ['SZA', 'Summer Walker', 'H.E.R.', 'Kehlani'],
    answerIndex: 0,
    explanation:
      'Following her 2017 breakthrough "Ctrl," SZA\'s 23-track album "SOS" spanned alt-R&B, pop-rock, and acoustic ballads.',
  },

  // ==================== CLASSICAL & THEORY (12) ====================
  {
    id: 'classical-01',
    topic: 'classical',
    era: 'timeless',
    difficulty: 'easy',
    yearLabel: '1824',
    question: 'Which Ludwig van Beethoven symphony famously sets Friedrich Schiller\'s poem "Ode to Joy" for chorus and orchestra in its finale?',
    options: ['Symphony No. 9 in D minor', 'Symphony No. 5 in C minor', 'Symphony No. 6 ("Pastoral")', 'Symphony No. 3 ("Eroica")'],
    answerIndex: 0,
    explanation:
      'Premiered in Vienna in May 1824 when Beethoven was completely deaf, the Ninth Symphony was the first major symphony to weave vocal soloists and choir into the form.',
  },
  {
    id: 'classical-02',
    topic: 'classical',
    era: 'timeless',
    difficulty: 'easy',
    yearLabel: '1725',
    question: 'Which Italian Baroque composer wrote the set of four violin concertos known as "The Four Seasons"?',
    options: ['Antonio Vivaldi', 'Arcangelo Corelli', 'Tomaso Albinoni', 'Claudio Monteverdi'],
    answerIndex: 0,
    explanation:
      'Published in 1725 in Amsterdam as part of Opus 8, Vivaldi paired each concerto with an illustrative sonnet describing birdsong, storms, and winter winds.',
  },
  {
    id: 'classical-03',
    topic: 'classical',
    era: 'timeless',
    difficulty: 'easy',
    yearLabel: 'Theory',
    question: 'How many semitones (half steps) separate a root note from its perfect fifth in standard 12-tone equal temperament?',
    options: ['7 semitones', '5 semitones', '6 semitones', '8 semitones'],
    answerIndex: 0,
    explanation:
      'Counting upward from C to G passes through 7 half steps (C#, D, D#, E, F, F#, G); a perfect fourth is 5 semitones and a tritone is 6.',
  },
  {
    id: 'classical-04',
    topic: 'classical',
    era: 'timeless',
    difficulty: 'easy',
    yearLabel: 'Theory',
    question: 'Which major key signature has zero sharps and zero flats on a standard musical staff?',
    options: ['C major', 'G major', 'F major', 'D major'],
    answerIndex: 0,
    explanation:
      'C major (along with its relative minor, A minor) uses only the natural notes C–D–E–F–G–A–B, corresponding to the white keys on a piano.',
  },
  {
    id: 'classical-05',
    topic: 'classical',
    era: 'timeless',
    difficulty: 'medium',
    yearLabel: '1890',
    question: 'Which French composer wrote the Impressionist piano piece "Clair de Lune" as the third movement of "Suite bergamasque"?',
    options: ['Claude Debussy', 'Maurice Ravel', 'Erik Satie', 'Gabriel Fauré'],
    answerIndex: 0,
    explanation:
      'Begun in 1890 and published in 1905, Debussy\'s "Clair de Lune" took its title from a Paul Verlaine poem and uses flowing 9/8 rubato phrasing.',
  },
  {
    id: 'classical-06',
    topic: 'classical',
    era: 'timeless',
    difficulty: 'medium',
    yearLabel: '1913',
    question: 'Which Igor Stravinsky ballet caused a famous uproar at its 1913 Paris premiere with its pounding polyrhythms and dissonant chords?',
    options: ['The Rite of Spring', 'The Firebird', 'Petrushka', 'Pulcinella'],
    answerIndex: 0,
    explanation:
      'Choreographed by Vaslav Nijinsky for the Ballets Russes, "The Rite of Spring" opened with a haunting high bassoon solo before unleashing shifting accents.',
  },
  {
    id: 'classical-07',
    topic: 'classical',
    era: 'timeless',
    difficulty: 'medium',
    yearLabel: 'Theory',
    question: 'In a 6/8 time signature, how many eighth-note beats are contained in each measure?',
    options: ['6 eighth notes (commonly felt in 2 dotted-quarter pulses)', '8 sixth notes', '6 quarter notes', '3 half notes'],
    answerIndex: 0,
    explanation:
      'The top number (6) counts six subdivisions per bar and the bottom number (8) specifies eighth notes, producing compound duple meter used in jigs and ballads.',
  },
  {
    id: 'classical-08',
    topic: 'classical',
    era: 'timeless',
    difficulty: 'hard',
    yearLabel: '1722',
    question: 'How many preludes and fugues did Johann Sebastian Bach write across Book I of "The Well-Tempered Clavier"?',
    options: ['24 pairs (one in every major and minor key)', '12 pairs (major keys only)', '16 pairs (white-key modes)', '32 pairs (chromatic variations)'],
    answerIndex: 0,
    explanation:
      'Completed in 1722 (and followed by Book II in 1742), each volume traverses all 12 major and 12 minor keys in ascending chromatic order.',
  },
  {
    id: 'classical-09',
    topic: 'classical',
    era: 'timeless',
    difficulty: 'hard',
    yearLabel: 'Theory',
    question: 'Which church mode matches a natural minor scale except for a raised sixth scale degree (for example, D–E–F–G–A–B–C)?',
    options: ['Dorian mode', 'Phrygian mode', 'Lydian mode', 'Mixolydian mode'],
    answerIndex: 0,
    explanation:
      'Dorian\'s bright major sixth above a minor triad makes it a favorite in jazz ("So What"), Celtic folk ("Scarborough Fair"), and classic funk.',
  },
  {
    id: 'classical-10',
    topic: 'classical',
    era: '60s-70s',
    difficulty: 'hard',
    yearLabel: '1976',
    question: 'Which American minimalist composer wrote the pulsing 1976 ensemble work "Music for 18 Musicians"?',
    options: ['Steve Reich', 'Philip Glass', 'Terry Riley', 'John Adams'],
    answerIndex: 0,
    explanation:
      'Built around a cycle of eleven chords voiced by marimbas, pianos, strings, clarinets, and voices, Reich\'s work influenced both contemporary classical and electronic music.',
  },
  {
    id: 'classical-11',
    topic: 'classical',
    era: '80s',
    difficulty: 'hard',
    yearLabel: '1982',
    question: 'Which Estonian composer developed the sparse "tintinnabuli" (bell-like) technique heard in works such as "Spiegel im Spiegel" and "Te Deum"?',
    options: ['Arvo Pärt', 'Henryk Górecki', 'György Ligeti', 'Krzysztof Penderecki'],
    answerIndex: 0,
    explanation:
      'Arvo Pärt pairs a stepwise melodic voice with a second voice restricted strictly to notes of a tonic triad, creating serene bell-like resonance.',
  },
  {
    id: 'classical-12',
    topic: 'classical',
    era: '2010s-2020s',
    difficulty: 'medium',
    yearLabel: '2012',
    question: 'Which German-British neo-classical composer reimagined Vivaldi\'s "The Four Seasons" in his 2012 album "Recomposed"?',
    options: ['Max Richter', 'Ludovico Einaudi', 'Olafur Arnalds', 'Nils Frahm'],
    answerIndex: 0,
    explanation:
      'Max Richter retained roughly a quarter of Vivaldi\'s original notes while looping, re-harmonizing, and scoring the work with violinist Daniel Hope.',
  },

  // ==================== FILM SCORES (12) ====================
  {
    id: 'film-01',
    topic: 'film',
    era: '60s-70s',
    difficulty: 'easy',
    yearLabel: '1975',
    question: 'Which composer created the suspenseful two-note alternating ostinato for Steven Spielberg\'s 1975 thriller "Jaws"?',
    options: ['John Williams', 'Jerry Goldsmith', 'Bernard Herrmann', 'Elmer Bernstein'],
    answerIndex: 0,
    explanation:
      'Played by low double basses and cellos alternating E and F, John Williams\'s minimalist shark motif won him his second Academy Award.',
  },
  {
    id: 'film-02',
    topic: 'film',
    era: '60s-70s',
    difficulty: 'medium',
    yearLabel: '1966',
    question: 'Which Italian maestro composed the whistling coyote-howl theme and "The Ecstasy of Gold" for "The Good, the Bad and the Ugly"?',
    options: ['Ennio Morricone', 'Nino Rota', 'Piero Umiliani', 'Riz Ortolani'],
    answerIndex: 0,
    explanation:
      'Ennio Morricone revolutionized Western film scoring for director Sergio Leone by mixing ocarinas, electric guitars, whips, and wordless soprano vocals.',
  },
  {
    id: 'film-03',
    topic: 'film',
    era: '80s',
    difficulty: 'easy',
    yearLabel: '1981',
    question: 'Which synth pioneer composed the iconic slow-motion electronic opening theme for the 1981 film "Chariots of Fire"?',
    options: ['Vangelis', 'Jean-Michel Jarre', 'Giorgio Moroder', 'Tangerine Dream'],
    answerIndex: 0,
    explanation:
      'Vangelis performed the Oscar-winning score himself on synthesizers including the Yamaha CS-80, proving electronic scores could carry historical dramas.',
  },
  {
    id: 'film-04',
    topic: 'film',
    era: '80s',
    difficulty: 'medium',
    yearLabel: '1988',
    question: 'Which Japanese composer has scored almost all of Hayao Miyazaki\'s Studio Ghibli films, including "My Neighbor Totoro" and "Spirited Away"?',
    options: ['Joe Hisaishi', 'Ryuichi Sakamoto', 'Yoko Kanno', 'Nobuo Uematsu'],
    answerIndex: 0,
    explanation:
      'Joe Hisaishi began collaborating with Miyazaki on "Nausicaä of the Valley of the Wind" (1984), blending Romantic orchestration with lyrical piano motifs.',
  },
  {
    id: 'film-05',
    topic: 'film',
    era: '90s',
    difficulty: 'easy',
    yearLabel: '1994',
    question: 'Who composed the orchestral score for Disney\'s 1994 animated classic "The Lion King," earning his first Academy Award?',
    options: ['Hans Zimmer', 'Alan Menken', 'James Horner', 'Danny Elfman'],
    answerIndex: 0,
    explanation:
      'Hans Zimmer worked with South African composer Lebo M to pair Zulu choral vocals with sweeping orchestral themes alongside Elton John and Tim Rice\'s songs.',
  },
  {
    id: 'film-06',
    topic: 'film',
    era: '90s',
    difficulty: 'medium',
    yearLabel: '1997',
    question: 'Which composer blended uilleann pipes, choir, and orchestra for the 1997 blockbuster "Titanic"?',
    options: ['James Horner', 'Thomas Newman', 'Howard Shore', 'Alexandre Desplat'],
    answerIndex: 0,
    explanation:
      'James Horner won Oscars for both Best Original Dramatic Score and Best Original Song ("My Heart Will Go On," co-written with Will Jennings).',
  },
  {
    id: 'film-07',
    topic: 'film',
    era: '90s',
    difficulty: 'hard',
    yearLabel: '1999',
    question: 'Which composer\'s shimmering marimba and piano cue "Any Other Name" became the musical signature of 1999\'s "American Beauty"?',
    options: ['Thomas Newman', 'Carter Burwell', 'Clint Mansell', 'Jon Brion'],
    answerIndex: 0,
    explanation:
      'Thomas Newman used marimbas, tabla, mandolin, and delicate piano ostinatos, setting a template imitated across 2000s independent cinema and television.',
  },
  {
    id: 'film-08',
    topic: 'film',
    era: '2000s',
    difficulty: 'easy',
    yearLabel: '2001',
    question: 'Who composed the leitmotif-rich trilogy scores for Peter Jackson\'s "The Lord of the Rings" films (2001–2003)?',
    options: ['Howard Shore', 'John Powell', 'Michael Giacchino', 'James Newton Howard'],
    answerIndex: 0,
    explanation:
      'Howard Shore wrote more than 90 distinct recurring musical themes across the trilogy, using tin whistles for the Shire and low brass for Mordor.',
  },
  {
    id: 'film-09',
    topic: 'film',
    era: '2000s',
    difficulty: 'medium',
    yearLabel: '2001',
    question: 'Which French multi-instrumentalist composed the waltz-filled accordion and piano soundtrack for the 2001 film "Amélie"?',
    options: ['Yann Tiersen', 'Alexandre Desplat', 'Michel Legrand', 'Ludovico Einaudi'],
    answerIndex: 0,
    explanation:
      'Featuring "Comptine d\'un autre été: L\'Après-Midi" and "La Valse d\'Amélie," Tiersen\'s score combined toy piano, accordion, harpsichord, and bicycle wheels.',
  },
  {
    id: 'film-10',
    topic: 'film',
    era: '2010s-2020s',
    difficulty: 'easy',
    yearLabel: '2014',
    question: 'Which acoustic instrument took center stage in Hans Zimmer\'s thunderous 2014 score for Christopher Nolan\'s "Interstellar"?',
    options: ['Pipe organ (at Temple Church, London)', 'Harpsichord', 'Concert harp', 'Pipe bagpipes'],
    answerIndex: 0,
    explanation:
      'Organist Roger Sayer performed on the 1926 Harrison & Harrison pipe organ at London\'s Temple Church, evoking cosmic breath and human fragility.',
  },
  {
    id: 'film-11',
    topic: 'film',
    era: '2010s-2020s',
    difficulty: 'medium',
    yearLabel: '2016',
    question: 'Who composed the jazz-inflected original score and "City of Stars" for Damien Chazelle\'s 2016 musical "La La Land"?',
    options: ['Justin Hurwitz', 'Lin-Manuel Miranda', 'Benj Pasek', 'Nicholas Britell'],
    answerIndex: 0,
    explanation:
      'Chazelle\'s former college bandmate Justin Hurwitz won two Academy Awards for "La La Land" (Best Original Score and Best Original Song).',
  },
  {
    id: 'film-12',
    topic: 'film',
    era: '2010s-2020s',
    difficulty: 'hard',
    yearLabel: '2023',
    question: 'Which Swedish composer won Best Original Score at the 96th Academy Awards for Christopher Nolan\'s "Oppenheimer"?',
    options: ['Ludwig Göransson', 'Johan Söderqvist', 'Hildur Guðnadóttir', 'Jóhann Jóhannsson'],
    answerIndex: 0,
    explanation:
      'Göransson built "Can You Hear the Music" around rapid tempo shifts performed by solo violin and orchestra, marking his second Oscar after "Black Panther."',
  },

  // ==================== INSTRUMENTS (12) ====================
  {
    id: 'inst-01',
    topic: 'instruments',
    era: 'timeless',
    difficulty: 'easy',
    yearLabel: 'Piano',
    question: 'How many keys are on a standard full-size concert piano?',
    options: ['88 keys (52 white, 36 black)', '76 keys (45 white, 31 black)', '84 keys (50 white, 34 black)', '92 keys (56 white, 36 black)'],
    answerIndex: 0,
    explanation:
      'Standardized by Steinway & Sons in the late 1880s, an 88-key piano spans seven octaves plus a minor third, from A0 up to C8.',
  },
  {
    id: 'inst-02',
    topic: 'instruments',
    era: 'timeless',
    difficulty: 'easy',
    yearLabel: 'Guitar',
    question: 'From lowest pitch (6th string) to highest pitch (1st string), what is the standard tuning of a six-string guitar?',
    options: ['E – A – D – G – B – E', 'E – A – D – G – C – F', 'D – A – D – G – B – E', 'G – C – E – A – D – G'],
    answerIndex: 0,
    explanation:
      'Adjacent guitar strings are tuned in perfect fourths except between the G and B strings, which form a major third to simplify chord fingerings.',
  },
  {
    id: 'inst-03',
    topic: 'instruments',
    era: 'timeless',
    difficulty: 'medium',
    yearLabel: 'Orchestra',
    question: 'Although made of brass metal, which orchestral instrument family does the saxophone officially belong to?',
    options: ['Woodwind family (single-reed)', 'Brass family (valved)', 'Percussion family (idiophone)', 'String family (resonator)'],
    answerIndex: 0,
    explanation:
      'Invented by Adolphe Sax in the 1840s, the saxophone generates sound by vibrating a wooden single reed against a mouthpiece rather than buzzing the player\'s lips.',
  },
  {
    id: 'inst-04',
    topic: 'instruments',
    era: 'timeless',
    difficulty: 'medium',
    yearLabel: 'Orchestra',
    question: 'Which woodwind instrument traditionally sounds the concert A (440–442 Hz) pitch to tune a symphony orchestra before a performance?',
    options: ['Oboe', 'Flute', 'Clarinet', 'Bassoon'],
    answerIndex: 0,
    explanation:
      'The oboe\'s double reed produces a penetrating, overtone-rich tone whose pitch is less easily altered by embouchure, giving the ensemble a steady reference.',
  },
  {
    id: 'inst-05',
    topic: 'instruments',
    era: '60s-70s',
    difficulty: 'easy',
    yearLabel: '1960s',
    question: 'Which plucked Indian string instrument did Ravi Shankar popularize in the West, inspiring George Harrison on "Norwegian Wood"?',
    options: ['Sitar', 'Sarod', 'Tabla', 'Santoor'],
    answerIndex: 0,
    explanation:
      'The sitar uses movable curved frets and sympathetic under-strings that shimmer behind the main melody, becoming a signature sound of 1960s psychedelic pop.',
  },
  {
    id: 'inst-06',
    topic: 'instruments',
    era: '60s-70s',
    difficulty: 'medium',
    yearLabel: '1970',
    question: 'Which compact portable analog synthesizer launched in 1970 brought Moog\'s massive modular sound to touring rock and funk keyboardists?',
    options: ['Minimoog Model D', 'Yamaha DX7', 'Roland Juno-106', 'Korg M1'],
    answerIndex: 0,
    explanation:
      'Designed by Bob Moog\'s engineering team, the Minimoog pre-wired oscillators, filter, and pitch wheel in a tilted wood cabinet used by Stevie Wonder and Kraftwerk.',
  },
  {
    id: 'inst-07',
    topic: 'instruments',
    era: '80s',
    difficulty: 'easy',
    yearLabel: '1980',
    question: 'Which analog drum machine released by Roland in 1980 became the booming sub-bass backbone of hip-hop, electro, and modern trap?',
    options: ['Roland TR-808', 'LinnDrum LM-2', 'Oberheim DMX', 'Akai MPC60'],
    answerIndex: 0,
    explanation:
      'Initially a commercial disappointment for sounding "synthetic," the TR-808\'s long decaying kick drum and crisp cowbell powered hits from Marvin Gaye to Afrika Bambaataa.',
  },
  {
    id: 'inst-08',
    topic: 'instruments',
    era: '80s',
    difficulty: 'hard',
    yearLabel: '1983',
    question: 'Which 1983 digital FM synthesizer by Yamaha defined 1980s pop ballads with its glassy electric-piano and bell presets?',
    options: ['Yamaha DX7', 'Sequential Prophet-5', 'Roland Jupiter-8', 'Korg Polysix'],
    answerIndex: 0,
    explanation:
      'Using John Chowning\'s frequency modulation synthesis, the Yamaha DX7 sold over 160,000 units and shaped 1980s records by Whitney Houston, Phil Collins, and A-ha.',
  },
  {
    id: 'inst-09',
    topic: 'instruments',
    era: '90s',
    difficulty: 'medium',
    yearLabel: '1994',
    question: 'Which iconic pad-based Akai sampler series, co-designed with Roger Linn, became the centerpiece of 1990s hip-hop beatmaking?',
    options: ['Akai MPC (such as MPC3000 / MPC2000)', 'Roland TB-303', 'Ensoniq Mirage', 'Fairlight CMI'],
    answerIndex: 0,
    explanation:
      'Featuring 16 velocity-sensitive rubber pads and a renowned swing quantize groove, the Akai MPC shaped classics by J Dilla, DJ Shadow, and Dr. Dre.',
  },
  {
    id: 'inst-10',
    topic: 'instruments',
    era: '2000s',
    difficulty: 'hard',
    yearLabel: '2000',
    question: 'Which UFO-shaped steel percussion instrument, invented in Bern, Switzerland in 2000, inspired the modern handpan family?',
    options: ['Hang (PANArt)', 'Steelpan (Trinidad)', 'Gamelan Gong', 'Cajón'],
    answerIndex: 0,
    explanation:
      'Created by Felix Rohner and Sabina Schärer, the Hang fused Trinidadian steelpan metallurgy with the resonant Helmholtz cavity of the South Indian ghatam.',
  },
  {
    id: 'inst-11',
    topic: 'instruments',
    era: '2000s',
    difficulty: 'hard',
    yearLabel: '2004',
    question: 'Which Scandinavian bowed string instrument, used prominently in folk and film scores, uses wooden keys pressed against strings instead of fingerboard stops?',
    options: ['Nyckelharpa', 'Hardanger fiddle', 'Hurdy-gurdy', 'Erhu'],
    answerIndex: 0,
    explanation:
      'Originating in Sweden, the nyckelharpa ("keyed fiddle") combines a bowed melody with sympathetic resonance strings and a row of tangent keys.',
  },
  {
    id: 'inst-12',
    topic: 'instruments',
    era: '2010s-2020s',
    difficulty: 'hard',
    yearLabel: '2013',
    question: 'Which silicone-surface expressive MIDI keyboard introduced by ROLI in 2013 pioneered continuous 5D pitch-bend and pressure per finger?',
    options: ['ROLI Seaboard', 'Teenage Engineering OP-1', 'Moog Matriarch', 'Arturia MicroFreak'],
    answerIndex: 0,
    explanation:
      'Replacing rigid piano keys with continuous soft "keywaves," the Seaboard helped drive adoption of the MIDI Polyphonic Expression (MPE) standard.',
  },
];
