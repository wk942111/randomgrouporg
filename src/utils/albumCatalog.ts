export type AlbumDecade =
  | '1950s'
  | '1960s'
  | '1970s'
  | '1980s'
  | '1990s'
  | '2000s'
  | '2010s'
  | '2020s';

export type AlbumGenre =
  | 'rock'
  | 'jazz'
  | 'soul-rnb'
  | 'hip-hop'
  | 'electronic'
  | 'folk-indie'
  | 'pop'
  | 'metal-punk'
  | 'classical-ambient';

export interface AlbumRecord {
  id: string;
  title: string;
  artist: string;
  year: number;
  decade: AlbumDecade;
  genre: AlbumGenre;
  subgenre: string;
  runtimeMin: number;
  impact: string;
  palette: [string, string, string];
}

export const ALBUM_DECADES: readonly AlbumDecade[] = [
  '1950s',
  '1960s',
  '1970s',
  '1980s',
  '1990s',
  '2000s',
  '2010s',
  '2020s',
] as const;

export const ALBUM_GENRES: readonly AlbumGenre[] = [
  'rock',
  'jazz',
  'soul-rnb',
  'hip-hop',
  'electronic',
  'folk-indie',
  'pop',
  'metal-punk',
  'classical-ambient',
] as const;

type RawAlbum = readonly [
  title: string,
  artist: string,
  year: number,
  genre: AlbumGenre,
  subgenre: string,
  runtimeMin: number,
  impact: string,
];

const GENRE_PALETTES: Record<AlbumGenre, readonly [string, string, string][]> = {
  rock: [
    ['#1e293b', '#b91c1c', '#f59e0b'],
    ['#312e81', '#dc2626', '#fbbf24'],
    ['#27272a', '#ea580c', '#fde047'],
    ['#1c1917', '#9f1239', '#fb923c'],
  ],
  jazz: [
    ['#0f172a', '#1d4ed8', '#eab308'],
    ['#1e1b4b', '#0369a1', '#f59e0b'],
    ['#172554', '#b45309', '#fde68a'],
    ['#1e293b', '#0f766e', '#fbbf24'],
  ],
  'soul-rnb': [
    ['#451a03', '#c2410c', '#fbbf24'],
    ['#4c1d95', '#be185d', '#fcd34d'],
    ['#3b0764', '#ea580c', '#fed7aa'],
    ['#581c87', '#d97706', '#fef08a'],
  ],
  'hip-hop': [
    ['#18181b', '#eab308', '#f97316'],
    ['#09090b', '#dc2626', '#e4e4e7'],
    ['#1e293b', '#f59e0b', '#38bdf8'],
    ['#171717', '#16a34a', '#facc15'],
  ],
  electronic: [
    ['#020617', '#0284c7', '#22d3ee'],
    ['#1e1b4b', '#7c3aed', '#38bdf8'],
    ['#0f172a', '#0d9488', '#a855f7'],
    ['#09090b', '#2563eb', '#34d399'],
  ],
  'folk-indie': [
    ['#14532d', '#b45309', '#fef3c7'],
    ['#365314', '#9a3412', '#fde68a'],
    ['#1e3a3a', '#d97706', '#e2e8f0'],
    ['#292524', '#15803d', '#fcd34d'],
  ],
  pop: [
    ['#831843', '#db2777', '#fde047'],
    ['#4c1d95', '#ec4899', '#38bdf8'],
    ['#1e3a8a', '#f43f5e', '#fbbf24'],
    ['#701a75', '#8b5cf6', '#f472b6'],
  ],
  'metal-punk': [
    ['#09090b', '#991b1b', '#e5e7eb'],
    ['#18181b', '#7f1d1d', '#f59e0b'],
    ['#111827', '#be123c', '#94a3b8'],
    ['#0c0a09', '#b91c1c', '#fb7185'],
  ],
  'classical-ambient': [
    ['#0f172a', '#475569', '#bae6fd'],
    ['#1e293b', '#0e7490', '#e0f2fe'],
    ['#1f2937', '#6d28d9', '#ddd6fe'],
    ['#134e4a', '#334155', '#ccfbf1'],
  ],
};

function yearToDecade(year: number): AlbumDecade {
  if (year < 1960) return '1950s';
  if (year < 1970) return '1960s';
  if (year < 1980) return '1970s';
  if (year < 1990) return '1980s';
  if (year < 2000) return '1990s';
  if (year < 2010) return '2000s';
  if (year < 2020) return '2010s';
  return '2020s';
}

function slugifyId(title: string, artist: string, year: number): string {
  const base = `${artist}-${title}-${year}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base.slice(0, 64);
}

const RAW_ALBUMS: readonly RawAlbum[] = [
  // ================= 1950s (16) =================
  ['In the Wee Small Hours', 'Frank Sinatra', 1955, 'pop', 'Traditional Pop', 49, 'Pioneered the cohesive thematic concept LP tailored for late-night vinyl listening.'],
  ['Elvis Presley', 'Elvis Presley', 1956, 'rock', 'Rockabilly', 29, 'Fused country, R&B, and gospel into the commercial blueprint of modern rock and roll.'],
  ['Blue Train', 'John Coltrane', 1958, 'jazz', 'Hard Bop', 42, 'Captured Coltrane stepping forward as a commanding composer and hard-bop bandleader.'],
  ['Kind of Blue', 'Miles Davis', 1959, 'jazz', 'Modal Jazz', 45, 'Redefined jazz improvisation through modal scales and became the genre’s touchstone LP.'],
  ['Time Out', 'The Dave Brubeck Quartet', 1959, 'jazz', 'Cool Jazz', 38, 'Proved odd time signatures like 5/4 and 9/8 could swing effortlessly and reach mass audiences.'],
  ['Mingus Ah Um', 'Charles Mingus', 1959, 'jazz', 'Post-Bop', 46, 'Blended gospel fervor, Ellingtonian orchestration, and fiery social commentary.'],
  ['The Shape of Jazz to Come', 'Ornette Coleman', 1959, 'jazz', 'Free Jazz', 38, 'Broke away from fixed chord changes to open the door to free jazz expression.'],
  ['Moanin\'', 'Art Blakey & the Jazz Messengers', 1958, 'jazz', 'Hard Bop', 40, 'Set the gold standard for soulful, gospel-inflected hard bop and ensemble interplay.'],
  ['Here\'s Little Richard', 'Little Richard', 1957, 'rock', 'Rock & Roll', 28, 'Unleashed frantic boogie-woogie piano and vocal intensity that electrified early rock.'],
  ['Chuck Berry Is on Top', 'Chuck Berry', 1959, 'rock', 'Rock & Roll', 31, 'Codified the electric guitar riff vocabulary and teenage storytelling of rock music.'],
  ['The "Chirping" Crickets', 'The Crickets', 1957, 'rock', 'Rockabilly', 26, 'Established the two-guitars, bass, and drums combo format copied by generations of bands.'],
  ['Lady in Satin', 'Billie Holiday', 1958, 'jazz', 'Vocal Jazz', 40, 'Paired weathered vocal vulnerability with lush strings in a deeply moving final statement.'],
  ['Saxophone Colossus', 'Sonny Rollins', 1956, 'jazz', 'Hard Bop', 40, 'Showcased thematic improvisation and calypso rhythmic play at the peak of 1950s jazz.'],
  ['Somethin\' Else', 'Cannonball Adderley', 1958, 'jazz', 'Hard Bop', 38, 'United Cannonball Adderley and Miles Davis for a lyrical, atmospheric late-1950s classic.'],
  ['Songs for Swingin\' Lovers!', 'Frank Sinatra', 1956, 'pop', 'Big Band Pop', 46, 'Perfected Nelson Riddle’s big-band arrangements and upbeat mid-century vocal phrasing.'],
  ['Ray Charles at Newport', 'Ray Charles', 1958, 'soul-rnb', 'Soul Jazz', 37, 'Bridged church gospel energy and secular R&B live on stage, laying the groundwork for soul.'],

  // ================= 1960s (34) =================
  ['Giant Steps', 'John Coltrane', 1960, 'jazz', 'Hard Bop', 37, 'Introduced rapid harmonic changes that became an essential benchmark for jazz improvisers.'],
  ['Sunday at the Village Vanguard', 'Bill Evans Trio', 1961, 'jazz', 'Post-Bop', 42, 'Elevated the jazz piano trio into an equal three-way melodic conversation.'],
  ['The Freewheelin\' Bob Dylan', 'Bob Dylan', 1963, 'folk-indie', 'Contemporary Folk', 50, 'Transformed folk songwriting into poetic social commentary and personal artistry.'],
  ['Live at the Apollo', 'James Brown', 1963, 'soul-rnb', 'Soul', 31, 'Captured raw, relentless showmanship that set the bar for live soul and funk recordings.'],
  ['Getz/Gilberto', 'Stan Getz & João Gilberto', 1964, 'jazz', 'Bossa Nova', 34, 'Brought Brazilian bossa nova into global pop and jazz consciousness with effortless warmth.'],
  ['A Love Supreme', 'John Coltrane', 1965, 'jazz', 'Spiritual Jazz', 33, 'Structured a four-part spiritual suite that stands among the most revered works in jazz.'],
  ['Highway 61 Revisited', 'Bob Dylan', 1965, 'rock', 'Folk Rock', 51, 'Fused surreal literary lyricism with searing electric blues-rock energy.'],
  ['Rubber Soul', 'The Beatles', 1965, 'rock', 'Folk Rock', 36, 'Marked the shift from singles-driven pop toward unified, studio-crafted album artistry.'],
  ['Otis Blue', 'Otis Redding', 1965, 'soul-rnb', 'Southern Soul', 33, 'Defined Memphis Stax soul through brassy grooves and emotionally unfiltered vocal delivery.'],
  ['Pet Sounds', 'The Beach Boys', 1966, 'pop', 'Baroque Pop', 37, 'Turned the recording studio into an orchestral instrument for introspective pop composition.'],
  ['Revolver', 'The Beatles', 1966, 'rock', 'Psychedelic Rock', 35, 'Pioneered tape loops, varispeed, and backward guitars that reshaped studio production.'],
  ['Blonde on Blonde', 'Bob Dylan', 1966, 'rock', 'Folk Rock', 73, 'Delivered rock’s first major double LP with wild, mercury-bright Nashville session grooves.'],
  ['The Velvet Underground & Nico', 'The Velvet Underground', 1967, 'rock', 'Art Rock', 49, 'Planted the seeds of punk, noise rock, and indie music through raw urban realism.'],
  ['Sgt. Pepper\'s Lonely Hearts Club Band', 'The Beatles', 1967, 'rock', 'Psychedelic Rock', 40, 'Popularized album-length conceptual cohesion and elaborate multi-track studio experimentation.'],
  ['Are You Experienced', 'The Jimi Hendrix Experience', 1967, 'rock', 'Psychedelic Rock', 40, 'Reinvented the electric guitar using feedback, fuzz, and stereo studio alchemy.'],
  ['The Doors', 'The Doors', 1967, 'rock', 'Psychedelic Rock', 44, 'Merged organ-driven blues, dark poetry, and hypnotic theatrical tension.'],
  ['Forever Changes', 'Love', 1967, 'rock', 'Baroque Psychedelia', 43, 'Wove acoustic guitars, mariachi horns, and lush strings around anxious 1960s reflections.'],
  ['I Never Loved a Man the Way I Love You', 'Aretha Franklin', 1967, 'soul-rnb', 'Soul', 33, 'Crowned the Queen of Soul with gospel-fueled power recorded alongside Muscle Shoals players.'],
  ['Songs of Leonard Cohen', 'Leonard Cohen', 1967, 'folk-indie', 'Chamber Folk', 42, 'Brought novelist-grade lyricism and hushed intimacy to acoustic singer-songwriter music.'],
  ['Electric Ladyland', 'The Jimi Hendrix Experience', 1968, 'rock', 'Acid Rock', 75, 'Expanded psychedelic rock across a sprawling double album of studio mastery and blues fire.'],
  ['Astral Weeks', 'Van Morrison', 1968, 'folk-indie', 'Celtic Folk Jazz', 47, 'Melded acoustic folk, jazz bass, and stream-of-consciousness vocals into timeless mysticism.'],
  ['At Folsom Prison', 'Johnny Cash', 1968, 'folk-indie', 'Outlaw Country', 45, 'Reinvigorated country music with gritty empathy recorded live before prison inmates.'],
  ['The Beatles (White Album)', 'The Beatles', 1968, 'rock', 'Eclectic Rock', 94, 'Embraced sprawling stylistic variety from folk whispers to proto-metal intensity.'],
  ['Beggars Banquet', 'The Rolling Stones', 1968, 'rock', 'Blues Rock', 40, 'Returned the Stones to rootsy acoustic blues and swaggering political edge.'],
  ['Music from Big Pink', 'The Band', 1968, 'rock', 'Roots Rock', 42, 'Countered late-1960s psychedelia with earthy Americana harmonies and timeless storytelling.'],
  ['Abbey Road', 'The Beatles', 1969, 'rock', 'Classic Rock', 47, 'Closed the 1960s with pristine studio sheen and an iconic side-two song medley.'],
  ['In the Court of the Crimson King', 'King Crimson', 1969, 'rock', 'Progressive Rock', 44, 'Launched progressive rock by fusing heavy riffs, Mellotron symphonics, and jazz phrasing.'],
  ['Led Zeppelin II', 'Led Zeppelin', 1969, 'rock', 'Hard Rock', 41, 'Locked in thunderous blues-driven riffs and booming drum production for hard rock.'],
  ['Dusty in Memphis', 'Dusty Springfield', 1969, 'soul-rnb', 'Blue-Eyed Soul', 34, 'Paired British vocal nuance with lush Southern soul arrangements of enduring elegance.'],
  ['Stand!', 'Sly and the Family Stone', 1969, 'soul-rnb', 'Psychedelic Funk', 41, 'Injected joyous funk grooves and multi-voice harmonies with urgent calls for unity.'],
  ['The Stooges', 'The Stooges', 1969, 'metal-punk', 'Proto-Punk', 35, 'Stripped rock to snarling riffs and hypnotic fuzz that ignited punk rock’s fuse.'],
  ['Five Leaves Left', 'Nick Drake', 1969, 'folk-indie', 'Chamber Folk', 42, 'Created hushed fingerpicked acoustic songs draped in understated orchestral strings.'],
  ['In a Silent Way', 'Miles Davis', 1969, 'jazz', 'Jazz Fusion', 38, 'Opened the jazz fusion era through ambient electric keyboards and tape-edited grooves.'],
  ['Trout Mask Replica', 'Captain Beefheart & His Magic Band', 1969, 'rock', 'Avant-Garde Rock', 79, 'Pushed polyrhythmic blues deconstruction to fearless avant-garde extremes.'],

  // ================= 1970s (44) =================
  ['Bitches Brew', 'Miles Davis', 1970, 'jazz', 'Jazz Fusion', 94, 'Shattered boundaries between rock electricity, studio tape splicing, and sprawling jazz improv.'],
  ['Paranoid', 'Black Sabbath', 1970, 'metal-punk', 'Heavy Metal', 42, 'Forged the gloomy riffs, doom tempos, and sonic template of heavy metal.'],
  ['Bridge over Troubled Water', 'Simon & Garfunkel', 1970, 'folk-indie', 'Folk Pop', 37, 'Blended gospel piano, Peruvian flutes, and immaculate vocal harmonies on a towering farewell LP.'],
  ['All Things Must Pass', 'George Harrison', 1970, 'rock', 'Folk Rock', 106, 'Delivered a spiritual, wall-of-sound triple LP rich with slide guitar warmth.'],
  ['Moondance', 'Van Morrison', 1970, 'soul-rnb', 'Blue-Eyed Soul', 39, 'Distilled R&B, jazz swing, and Celtic folk into radiant, songcraft-focused perfection.'],
  ['After the Gold Rush', 'Neil Young', 1970, 'folk-indie', 'Country Rock', 35, 'Balanced fragile piano ballads and gritty electric folk with ecological urgency.'],
  ['Tea for the Tillerman', 'Cat Stevens', 1970, 'folk-indie', 'Singer-Songwriter', 37, 'Captured reflective acoustic melodies that became staples of 1970s folk-rock.'],
  ['What\'s Going On', 'Marvin Gaye', 1971, 'soul-rnb', 'Progressive Soul', 35, 'Wove jazz percussion, lush strings, and continuous song transitions into soul’s defining plea for peace.'],
  ['Blue', 'Joni Mitchell', 1971, 'folk-indie', 'Confessional Folk', 36, 'Set the benchmark for raw emotional honesty and open-tuned acoustic songwriting.'],
  ['Led Zeppelin IV', 'Led Zeppelin', 1971, 'rock', 'Hard Rock', 42, 'Balanced acoustic folk mysticism with monolithic hard-rock riffs and soaring dynamics.'],
  ['Who\'s Next', 'The Who', 1971, 'rock', 'Hard Rock', 43, 'Integrated pulsing synthesizers into arena-sized rock anthems with unmatched power.'],
  ['Sticky Fingers', 'The Rolling Stones', 1971, 'rock', 'Blues Rock', 46, 'Combined sleazy rock grooves, country sorrow, and horn-drenched Southern soul.'],
  ['Maggot Brain', 'Funkadelic', 1971, 'soul-rnb', 'Psychedelic Funk', 37, 'Fused blistering acid-rock guitar solos with deep cosmic funk grooves.'],
  ['Tapestry', 'Carole King', 1971, 'pop', 'Soft Rock', 44, 'Defined warm piano-led singer-songwriter pop and became a multi-generational favorite.'],
  ['Hunky Dory', 'David Bowie', 1971, 'rock', 'Art Pop', 42, 'Showcased theatrical piano pop and lyrical tributes ahead of glam rock’s explosion.'],
  ['The Rise and Fall of Ziggy Stardust', 'David Bowie', 1972, 'rock', 'Glam Rock', 39, 'Created rock’s most iconic alter ego and fused sci-fi camp with razor-sharp guitar hooks.'],
  ['Exile on Main St.', 'The Rolling Stones', 1972, 'rock', 'Roots Rock', 67, 'Immersed blues, gospel, country, and rock into a murky, exhilarating double-album groove.'],
  ['Pink Moon', 'Nick Drake', 1972, 'folk-indie', 'Acoustic Folk', 28, 'Proved stark solo acoustic guitar and whispered voice could achieve haunting permanence.'],
  ['Superfly', 'Curtis Mayfield', 1972, 'soul-rnb', 'Funk Soul', 37, 'Turned a film soundtrack into a sharp, falsetto-led critique of urban struggle over tight funk.'],
  ['Harvest', 'Neil Young', 1972, 'folk-indie', 'Country Rock', 38, 'Paired barn-recorded acoustic warmth with orchestral touches and classic folk melodies.'],
  ['Talking Book', 'Stevie Wonder', 1972, 'soul-rnb', 'Funk Soul', 44, 'Pioneered expressive clavinet and synthesizer funk during Stevie Wonder’s imperial run.'],
  ['The Dark Side of the Moon', 'Pink Floyd', 1973, 'rock', 'Progressive Rock', 43, 'Engineered seamless soundscapes, clockwork effects, and existential lyricism into an audiophile icon.'],
  ['Innervisions', 'Stevie Wonder', 1973, 'soul-rnb', 'Progressive Soul', 44, 'Combined virtuoso one-man synth grooves with vivid portraits of American social reality.'],
  ['Head Hunters', 'Herbie Hancock', 1973, 'jazz', 'Jazz-Funk', 42, 'Brought rubbery synth bass and infectious funk backbeats to the center of modern jazz.'],
  ['Aladdin Sane', 'David Bowie', 1973, 'rock', 'Glam Rock', 41, 'Paired jagged avant-garde piano runs with sharp glam-rock observations of America.'],
  ['Catch a Fire', 'The Wailers', 1973, 'soul-rnb', 'Roots Reggae', 47, 'Introduced Jamaican roots reggae as a unified album art form to international listeners.'],
  ['Autobahn', 'Kraftwerk', 1974, 'electronic', 'Krautrock Electronic', 43, 'Turned synthetic motorik rhythms into a hypnotic highway soundscape that launched synth-pop.'],
  ['Court and Spark', 'Joni Mitchell', 1974, 'folk-indie', 'Jazz Folk', 37, 'Gracefully merged confessional folk songwriting with supple jazz-pop ensemble arrangements.'],
  ['Blood on the Tracks', 'Bob Dylan', 1975, 'folk-indie', 'Folk Rock', 52, 'Transformed personal heartbreak into shifting-perspective storytelling of unmatched literary depth.'],
  ['Wish You Were Here', 'Pink Floyd', 1975, 'rock', 'Progressive Rock', 44, 'Channeled grief and industry alienation into soaring synth-and-guitar elegies.'],
  ['Born to Run', 'Bruce Springsteen', 1975, 'rock', 'Heartland Rock', 39, 'Built cinematic wall-of-sound anthems out of working-class longing and saxophone drive.'],
  ['Horses', 'Patti Smith', 1975, 'metal-punk', 'Art Punk', 43, 'Married Beat poetry to raw garage rock, bridging literary art and New York punk.'],
  ['A Night at the Opera', 'Queen', 1975, 'rock', 'Arena Rock', 43, 'Stacked operatic vocal harmonies, hard rock, and vaudeville whimsy into maximalist studio craft.'],
  ['Songs in the Key of Life', 'Stevie Wonder', 1976, 'soul-rnb', 'Soul Funk', 105, 'Delivered an exuberant double-LP monument celebrating family, history, jazz, and groove.'],
  ['Ramones', 'Ramones', 1976, 'metal-punk', 'Punk Rock', 29, 'Compressed rock back into rapid-fire three-chord blasts that ignited global punk rock.'],
  ['Station to Station', 'David Bowie', 1976, 'rock', 'Art Rock', 38, 'Bridged plastic soul grooves and icy Krautrock electronics in six dramatic tracks.'],
  ['Rumours', 'Fleetwood Mac', 1977, 'pop', 'Pop Rock', 40, 'Turned turbulent band breakups into gleaming, frictionless soft-rock studio perfection.'],
  ['Marquee Moon', 'Television', 1977, 'metal-punk', 'Post-Punk', 46, 'Wove twin interlocking guitars and tense New York poetry into a post-punk cornerstone.'],
  ['Low', 'David Bowie', 1977, 'electronic', 'Art Rock Ambient', 39, 'Split crisp art-pop fragments and wordless Brian Eno synth meditations across two visionary sides.'],
  ['Trans-Europe Express', 'Kraftwerk', 1977, 'electronic', 'Electronic', 43, 'Laid the rhythmic and timbral DNA for hip-hop, electro, techno, and synth-pop alike.'],
  ['Aja', 'Steely Dan', 1977, 'jazz', 'Jazz Rock', 40, 'Set the all-time studio engineering benchmark for silky, sardonic jazz-rock perfectionism.'],
  ['Exodus', 'Bob Marley & the Wailers', 1977, 'soul-rnb', 'Roots Reggae', 37, 'Balanced militant political conviction and universal joy in reggae’s most celebrated studio album.'],
  ['Ambient 1: Music for Airports', 'Brian Eno', 1978, 'classical-ambient', 'Ambient', 49, 'Defined ambient music as an architectural listening environment as ignorable as it is captivating.'],
  ['London Calling', 'The Clash', 1979, 'metal-punk', 'Punk Rock', 65, 'Expanded punk across reggae, ska, rockabilly, and jazz with fearless political passion.'],
  ['Unknown Pleasures', 'Joy Division', 1979, 'metal-punk', 'Post-Punk', 39, 'Carved cavernous drum textures and stark basslines that shaped goth and post-punk forever.'],

  // ================= 1980s (40) =================
  ['Remain in Light', 'Talking Heads', 1980, 'rock', 'New Wave Funk', 40, 'Fused West African polyrhythms, tape-loop funk, and anxious art-rock vocals with Brian Eno.'],
  ['Back in Black', 'AC/DC', 1980, 'rock', 'Hard Rock', 42, 'Distilled hard rock to unstoppable riff precision and punchy studio clarity.'],
  ['Closer', 'Joy Division', 1980, 'metal-punk', 'Post-Punk', 44, 'Deepened post-punk with austere synthesizers and hauntingly stark emotional intensity.'],
  ['Computer World', 'Kraftwerk', 1981, 'electronic', 'Electro Pop', 34, 'Prophesied digital life through crisp electronic rhythms sampled across early hip-hop and techno.'],
  ['Thriller', 'Michael Jackson', 1982, 'pop', 'Pop Funk', 42, 'Merged Quincy Jones’s immaculate production with rock, funk, and pop to reshape music history.'],
  ['Nebraska', 'Bruce Springsteen', 1982, 'folk-indie', 'Lo-Fi Folk', 41, 'Recorded stark acoustic character sketches on a 4-track cassette deck, inspiring lo-fi indie.'],
  ['Pornography', 'The Cure', 1982, 'metal-punk', 'Gothic Rock', 43, 'Surrounded pounding tribal drums and swirling guitars in uncompromising gothic atmosphere.'],
  ['Murmur', 'R.E.M.', 1983, 'folk-indie', 'Jangle Pop', 44, 'Launched American college rock with chiming guitars and enigmatic Southern gothic lyricism.'],
  ['Synchronicity', 'The Police', 1983, 'rock', 'New Wave', 44, 'Paired taut reggae-rock musicianship with Jungian themes on a crisp 1980s landmark.'],
  ['Power, Corruption & Lies', 'New Order', 1983, 'electronic', 'Synth-Pop', 43, 'Bridged post-punk melancholy and club-ready sequencers to invent indie dance music.'],
  ['Purple Rain', 'Prince and the Revolution', 1984, 'pop', 'Minneapolis Sound', 44, 'Blended scorching rock guitar, synth funk, and theatrical pop into an electrifying cultural force.'],
  ['Ride the Lightning', 'Metallica', 1984, 'metal-punk', 'Thrash Metal', 47, 'Elevated thrash metal with progressive song structures, acoustic intros, and lyrical depth.'],
  ['Born in the U.S.A.', 'Bruce Springsteen', 1984, 'rock', 'Heartland Rock', 47, 'Wrapped biting working-class critiques inside towering 1980s stadium-rock hooks.'],
  ['Treasure', 'Cocteau Twins', 1984, 'folk-indie', 'Dream Pop', 42, 'Constructed shimmering reverb cathedrals and glossolalic vocals that birthed dream pop.'],
  ['Hounds of Love', 'Kate Bush', 1985, 'pop', 'Art Pop', 47, 'Paired soaring Fairlight synth singles with an ambitious theatrical side-two concept suite.'],
  ['Rain Dogs', 'Tom Waits', 1985, 'folk-indie', 'Experimental Folk', 54, 'Assembled clattering percussion, marimba, and gravelly urban tales into cabaret-blues brilliance.'],
  ['Psychocandy', 'The Jesus and Mary Chain', 1985, 'folk-indie', 'Noise Pop', 39, 'Buried sweet 1960s pop melodies beneath sheets of guitar feedback, sparking shoegaze.'],
  ['The Queen Is Dead', 'The Smiths', 1986, 'folk-indie', 'Indie Pop', 37, 'Matched Johnny Marr’s sparkling guitar interplay with razor-sharp wit and British indie angst.'],
  ['Master of Puppets', 'Metallica', 1986, 'metal-punk', 'Thrash Metal', 55, 'Perfected intricate, relentless thrash metal songwriting with symphonic precision.'],
  ['Graceland', 'Paul Simon', 1986, 'folk-indie', 'Worldbeat Folk', 43, 'Collaborated with South African mbaqanga musicians to craft buoyant, rhythmically rich pop.'],
  ['Licensed to Ill', 'Beastie Boys', 1986, 'hip-hop', 'Old-School Hip-Hop', 44, 'Fused hard-rock guitar samples with booming 808 beats to take hip-hop to the top of the charts.'],
  ['Reign in Blood', 'Slayer', 1986, 'metal-punk', 'Thrash Metal', 29, 'Compressed extreme speed and razor-tight production into 29 minutes of metal history.'],
  ['The Joshua Tree', 'U2', 1987, 'rock', 'Arena Rock', 50, 'Filtered American roots landscapes through echoing delay guitars and widescreen ambition.'],
  ['Sign o\' the Times', 'Prince', 1987, 'soul-rnb', 'Funk Pop', 80, 'Showcased astonishing solo versatility across spare electro-funk, psychedelic pop, and gospel soul.'],
  ['Appetite for Destruction', 'Guns N\' Roses', 1987, 'rock', 'Hard Rock', 54, 'Revitalized sleazy, high-voltage hard rock with twin-guitar grit and arena anthems.'],
  ['Paid in Full', 'Eric B. & Rakim', 1987, 'hip-hop', 'Golden Age Hip-Hop', 45, 'Revolutionized MC lyricism with internal rhymes and calm, jazz-influenced rhythmic flow.'],
  ['It Takes a Nation of Millions to Hold Us Back', 'Public Enemy', 1988, 'hip-hop', 'Political Hip-Hop', 58, 'Turned dense sample collages into urgent, uncompromising sonic activism.'],
  ['Daydream Nation', 'Sonic Youth', 1988, 'rock', 'Alternative Rock', 71, 'Combined alternate-tuned guitar noise with hypnotic grooves across an indie double-LP beacon.'],
  ['Surfer Rosa', 'Pixies', 1988, 'rock', 'Alternative Rock', 33, 'Pioneered the quiet-verse/loud-chorus dynamic and abrasive Steve Albini drum sound.'],
  ['Straight Outta Compton', 'N.W.A', 1988, 'hip-hop', 'Gangsta Rap', 60, 'Brought unfiltered West Coast street journalism and funk-heavy production to hip-hop.'],
  ['Spirit of Eden', 'Talk Talk', 1988, 'classical-ambient', 'Post-Rock', 41, 'Abandoned synth-pop formulas for improvised, hushed chamber textures that seeded post-rock.'],
  ['Disintegration', 'The Cure', 1989, 'rock', 'Gothic Rock', 72, 'Built sprawling, lushly mournful synth-and-guitar epics that defined late-1980s alternative music.'],
  ['Doolittle', 'Pixies', 1989, 'rock', 'Alternative Rock', 39, 'Honed surreal alt-rock hooks and visceral dynamics into a blueprint for 1990s grunge.'],
  ['Paul\'s Boutique', 'Beastie Boys', 1989, 'hip-hop', 'Sampledelic Hip-Hop', 53, 'Crafted a kaleidoscopic crate-digging masterpiece layered with hundreds of inventive samples.'],
  ['3 Feet High and Rising', 'De La Soul', 1989, 'hip-hop', 'Alternative Hip-Hop', 67, 'Expanded hip-hop’s palette with playful skits, eccentric samples, and joyful individuality.'],
  ['The Stone Roses', 'The Stone Roses', 1989, 'rock', 'Madchester Indie', 49, 'Fused 1960s guitar shimmer with baggy dance grooves to ignite Britain’s indie renaissance.'],
  ['Pretty Hate Machine', 'Nine Inch Nails', 1989, 'electronic', 'Industrial Rock', 49, 'Brought fierce industrial synth aggression into hook-laden alternative rock songwriting.'],
  ['Rhythm Nation 1814', 'Janet Jackson', 1989, 'pop', 'New Jack Swing', 65, 'Combined industrial-funk dance beats with socially conscious choreography and concept pacing.'],
  ['Music for 18 Musicians', 'Steve Reich', 1978, 'classical-ambient', 'Minimalism', 56, 'Sustained pulsing acoustic patterns across a continuous hour-long work that shaped electronic music.'],
  ['Koyaanisqatsi', 'Philip Glass', 1983, 'classical-ambient', 'Minimalist Classical', 46, 'Turned cyclical arpeggios and choral grandeur into a hypnotic modern classical score.'],

  // ================= 1990s (44) =================
  ['Violator', 'Depeche Mode', 1990, 'electronic', 'Synth-Pop', 47, 'Melded dark bluesy songwriting with sleek, sensual analog-electronic dance production.'],
  ['Heaven or Las Vegas', 'Cocteau Twins', 1990, 'folk-indie', 'Dream Pop', 37, 'Distilled swirling dream-pop textures into radiant, deeply emotive melodic peaks.'],
  ['Fear of a Black Planet', 'Public Enemy', 1990, 'hip-hop', 'Political Hip-Hop', 63, 'Elevated sample layering into dense orchestral hip-hop confronting race and media power.'],
  ['Nevermind', 'Nirvana', 1991, 'rock', 'Grunge', 49, 'Brought raw Pacific Northwest grunge and punk melody into the center of mainstream culture.'],
  ['Loveless', 'My Bloody Valentine', 1991, 'folk-indie', 'Shoegaze', 49, 'Sculpted glide-guitar feedback and whispered vocals into shoegaze’s ecstatic sonic monument.'],
  ['Blue Lines', 'Massive Attack', 1991, 'electronic', 'Trip-Hop', 45, 'Slowed hip-hop breakbeats with dub bass and smoky soul to launch Bristol trip-hop.'],
  ['The Low End Theory', 'A Tribe Called Quest', 1991, 'hip-hop', 'Jazz Rap', 48, 'Married upright jazz bass and smooth conversational rhymes into golden-age hip-hop bliss.'],
  ['Achtung Baby', 'U2', 1991, 'rock', 'Alternative Rock', 55, 'Reinvented stadium rock through Berlin industrial textures, irony, and electronic grooves.'],
  ['Spiderland', 'Slint', 1991, 'rock', 'Post-Rock', 39, 'Used whispering tension, sudden explosions, and odd meters to blueprint math rock and post-rock.'],
  ['Blood Sugar Sex Magik', 'Red Hot Chili Peppers', 1991, 'rock', 'Funk Rock', 74, 'Locked tight funk-rock grooves and Rick Rubin’s dry, punchy live-room production.'],
  ['Laughing Stock', 'Talk Talk', 1991, 'classical-ambient', 'Post-Rock', 43, 'Pushed silence, dynamics, and organic improvisation into a luminous minimalist triumph.'],
  ['The Chronic', 'Dr. Dre', 1992, 'hip-hop', 'G-Funk', 63, 'Defined West Coast G-Funk with whistling synths, deep P-Funk grooves, and crisp mixing.'],
  ['Automatic for the People', 'R.E.M.', 1992, 'folk-indie', 'Alternative Rock', 49, 'Meditated on memory and mortality through acoustic mandolins and lush string arrangements.'],
  ['Selected Ambient Works 85-92', 'Aphex Twin', 1992, 'electronic', 'IDM Ambient', 74, 'Balanced ghostly tape warmth with breakbeat techno to pioneer intelligent dance music.'],
  ['Rage Against the Machine', 'Rage Against the Machine', 1992, 'metal-punk', 'Rap Metal', 53, 'Fused incendiary political lyricism with heavy funk-metal grooves and turntable-like guitar FX.'],
  ['Enter the Wu-Tang (36 Chambers)', 'Wu-Tang Clan', 1993, 'hip-hop', 'East Coast Hip-Hop', 61, 'Paired dusty kung-fu samples and gritty RZA beats with nine fiercely distinct lyricists.'],
  ['In Utero', 'Nirvana', 1993, 'rock', 'Grunge', 41, 'Answered commercial fame with raw, uncompromising acoustic-and-noise catharsis.'],
  ['Debut', 'Björk', 1993, 'electronic', 'Art Pop', 48, 'Combined Icelandic vocal ecstasy with house beats, harp, and brass in adventurous pop.'],
  ['Siamese Dream', 'The Smashing Pumpkins', 1993, 'rock', 'Alternative Rock', 62, 'Layered towering fuzz-guitar walls over dreamy psychedelia and surging drum grooves.'],
  ['Illmatic', 'Nas', 1994, 'hip-hop', 'East Coast Hip-Hop', 40, 'Distilled Queensbridge street poetry over ten flawless beats into hip-hop’s benchmark LP.'],
  ['Dummy', 'Portishead', 1994, 'electronic', 'Trip-Hop', 49, 'Draped cinematic noir strings and dusty vinyl scratches around Beth Gibbons’s haunting vocals.'],
  ['Grace', 'Jeff Buckley', 1994, 'rock', 'Alternative Rock', 52, 'Showcased an extraordinary multi-octave voice across rock, folk, and soaring soul dynamics.'],
  ['Dookie', 'Green Day', 1994, 'metal-punk', 'Pop Punk', 40, 'Brought snappy three-chord California punk hooks and youthful candor to global radio.'],
  ['Ready to Die', 'The Notorious B.I.G.', 1994, 'hip-hop', 'East Coast Hip-Hop', 69, 'Combined cinematic storytelling and effortless vocal cadence to revive New York rap.'],
  ['Selected Ambient Works Volume II', 'Aphex Twin', 1994, 'classical-ambient', 'Dark Ambient', 157, 'Built beatless, dreamlike electronic environments inspired by lucid-dream imagery.'],
  ['Weezer (Blue Album)', 'Weezer', 1994, 'rock', 'Power Pop', 41, 'Married crunchy distortion guitars with geeky confessionals and airtight Beach Boys hooks.'],
  ['The Downward Spiral', 'Nine Inch Nails', 1994, 'electronic', 'Industrial Rock', 65, 'Crafted a harrowing concept album of layered noise, dissonance, and stark melodic fragility.'],
  ['(What\'s the Story) Morning Glory?', 'Oasis', 1995, 'rock', 'Britpop', 50, 'Crowned 1990s Britpop with sing-along guitar anthems built for roaring festival crowds.'],
  ['Post', 'Björk', 1995, 'electronic', 'Electronic Pop', 46, 'Jumped gleefully across industrial techno, big-band swing, and trip-hop without losing cohesion.'],
  ['Only Built 4 Cuban Linx...', 'Raekwon', 1995, 'hip-hop', 'Mafioso Rap', 70, 'Elevated narrative crime-cinema storytelling over RZA’s soulful, atmospheric production.'],
  ['The Infamous', 'Mobb Deep', 1995, 'hip-hop', 'Hardcore Hip-Hop', 66, 'Chilled East Coast rap with stark minor-key piano loops and unflinching urban realism.'],
  ['Endtroducing.....', 'DJ Shadow', 1996, 'electronic', 'Instrumental Hip-Hop', 63, 'Constructed a moody, wholly sample-based opus dug from thousands of forgotten vinyl crates.'],
  ['ATLiens', 'OutKast', 1996, 'hip-hop', 'Southern Hip-Hop', 58, 'Blended spaced-out dub production and introspective rhymes to expand Southern rap horizons.'],
  ['OK Computer', 'Radiohead', 1997, 'rock', 'Art Rock', 53, 'Captured pre-millennial digital anxiety through ambitious guitar textures and studio craft.'],
  ['Homogenic', 'Björk', 1997, 'electronic', 'Art Pop', 44, 'Paired sweeping Icelandic string arrangements with seismic volcanic electronic beats.'],
  ['The Velvet Rope', 'Janet Jackson', 1997, 'soul-rnb', 'Alternative R&B', 75, 'Explored vulnerability, mental health, and genre-blending textures that shaped modern R&B.'],
  ['Homework', 'Daft Punk', 1997, 'electronic', 'French House', 74, 'Filtered disco loops and acid basslines into gritty club energy that launched French house.'],
  ['Either/Or', 'Elliott Smith', 1997, 'folk-indie', 'Indie Folk', 37, 'Paired intricate fingerpicked guitars with double-tracked whispers of tender indie melancholy.'],
  ['In the Aeroplane Over the Sea', 'Neutral Milk Hotel', 1998, 'folk-indie', 'Indie Folk', 40, 'Fused fuzzy acoustic strums, brass horns, and surreal historical imagery into an indie cult icon.'],
  ['Mezzanine', 'Massive Attack', 1998, 'electronic', 'Trip-Hop', 64, 'Injected dark post-punk guitars and sub-bass menace into shadowy cinematic trip-hop.'],
  ['The Miseducation of Lauryn Hill', 'Lauryn Hill', 1998, 'soul-rnb', 'Neo-Soul Hip-Hop', 77, 'Blended incisive rapping, reggae, and classic soul warmth into a defining late-1990s classic.'],
  ['Music Has the Right to Children', 'Boards of Canada', 1998, 'electronic', 'IDM Downtempo', 70, 'Used warbling analog synths and educational-film samples to conjure nostalgic pastoral ambience.'],
  ['Aquemini', 'OutKast', 1998, 'hip-hop', 'Southern Hip-Hop', 75, 'Combined live instrumentation, funk grooves, and boundless lyrical invention in Southern hip-hop.'],
  ['Ágætis byrjun', 'Sigur Rós', 1999, 'classical-ambient', 'Post-Rock', 72, 'Used bowed electric guitar and soaring falsetto to sculpt glacial, deeply moving soundscapes.'],

  // ================= 2000s (34) =================
  ['Kid A', 'Radiohead', 2000, 'electronic', 'Art Rock Electronic', 50, 'Pivoted rock’s biggest band toward glitchy IDM, ambient synths, and brassy jazz experimentation.'],
  ['Voodoo', 'D\'Angelo', 2000, 'soul-rnb', 'Neo-Soul', 79, 'Anchored neo-soul in off-kilter live grooves, analog warmth, and deep Prince-meets-J Dilla pocket.'],
  ['Stankonia', 'OutKast', 2000, 'hip-hop', 'Southern Hip-Hop', 73, 'Injected hyper-speed funk, punk energy, and psychedelic flair into mainstream hip-hop.'],
  ['Lift Your Skinny Fists Like Antennas to Heaven', 'Godspeed You! Black Emperor', 2000, 'classical-ambient', 'Post-Rock', 87, 'Built four monumental orchestral-rock crescendos brimming with cinematic tension and hope.'],
  ['Discovery', 'Daft Punk', 2001, 'electronic', 'French House', 61, 'Turned nostalgic synth riffs and disco samples into joyful, futuristic electronic pop.'],
  ['Is This It', 'The Strokes', 2001, 'rock', 'Garage Rock Revival', 36, 'Reignited guitar rock with taut interlocking riffs, crisp minimalism, and New York cool.'],
  ['Vespertine', 'Björk', 2001, 'electronic', 'Chamber Electronic', 56, 'Wove music boxes, harps, choirs, and micro-beats into an intimate winter soundworld.'],
  ['The Blueprint', 'Jay-Z', 2001, 'hip-hop', 'East Coast Hip-Hop', 63, 'Popularized sped-up classic soul samples while delivering assured, conversational lyricism.'],
  ['Yankee Hotel Foxtrot', 'Wilco', 2002, 'folk-indie', 'Indie Rock', 52, 'Fractured warm Americana songwriting through static, tape loops, and daring studio collage.'],
  ['Songs for the Deaf', 'Queens of the Stone Age', 2002, 'rock', 'Stoner Rock', 61, 'Framed thunderous desert-rock riffs as a driving radio journey through the Mojave.'],
  ['Turn On the Bright Lights', 'Interpol', 2002, 'rock', 'Post-Punk Revival', 49, 'Revived brooding angular basslines and cavernous guitars for early-2000s New York indie.'],
  ['Elephant', 'The White Stripes', 2003, 'rock', 'Garage Blues', 50, 'Captured raw analog guitar-and-drum urgency recorded entirely on vintage tape equipment.'],
  ['Madvillainy', 'Madvillain', 2004, 'hip-hop', 'Abstract Hip-Hop', 46, 'Paired Madlib’s dusty sample vignettes with MF DOOM’s labyrinthine, witty rhyme craft.'],
  ['Funeral', 'Arcade Fire', 2004, 'folk-indie', 'Chamber Indie Rock', 48, 'Channeled family grief into ecstatic strings, accordions, and anthemic indie-rock choruses.'],
  ['The College Dropout', 'Kanye West', 2004, 'hip-hop', 'Chipmunk Soul Rap', 76, 'Brought self-deprecating middle-class candor and lush gospel-soul sampling to mainstream rap.'],
  ['American Idiot', 'Green Day', 2004, 'metal-punk', 'Punk Rock Opera', 57, 'Revived the concept rock opera with blistering political energy and stadium-sized punk hooks.'],
  ['Illinois', 'Sufjan Stevens', 2005, 'folk-indie', 'Baroque Folk', 74, 'Combined orchestral brass, banjos, and historical storytelling in an ambitious indie tapestry.'],
  ['Demon Days', 'Gorillaz', 2005, 'pop', 'Alternative Hip-Hop Pop', 51, 'Wove hip-hop, dub, gospel choir, and dystopian pop hooks into a seamless virtual-band album.'],
  ['Back to Black', 'Amy Winehouse', 2006, 'soul-rnb', 'Retro Soul', 35, 'Paired 1960s girl-group horns and Dap-Kings grooves with painfully candid modern confessionals.'],
  ['Donuts', 'J Dilla', 2006, 'hip-hop', 'Instrumental Hip-Hop', 43, 'Crafted 31 soulful, off-grid beat miniatures that reshaped hip-hop and lo-fi beatmaking forever.'],
  ['Whatever People Say I Am, That\'s What I\'m Not', 'Arctic Monkeys', 2006, 'rock', 'Indie Rock', 41, 'Chronicled British nightlife with rapid-fire storytelling and razor-sharp garage-indie riffs.'],
  ['In Rainbows', 'Radiohead', 2007, 'rock', 'Art Rock', 43, 'Combined warm organic grooves with a historic pay-what-you-want independent digital release.'],
  ['Sound of Silver', 'LCD Soundsystem', 2007, 'electronic', 'Dance-Punk', 56, 'Blended nostalgic disco-punk percussion with poignant reflections on aging and friendship.'],
  ['Untrue', 'Burial', 2007, 'electronic', 'Future Garage', 50, 'Layered pitch-shifted vocal ghosts and rainy London crackle over shuffling dubstep rhythms.'],
  ['For Emma, Forever Ago', 'Bon Iver', 2007, 'folk-indie', 'Indie Folk', 37, 'Turned winter cabin solitude and falsetto harmonies into a blueprint for modern indie folk.'],
  ['808s & Heartbreak', 'Kanye West', 2008, 'pop', 'Electropop Hip-Hop', 52, 'Used stark Roland TR-808 drums and Auto-Tune vulnerability to reshape 2010s hip-hop and R&B.'],
  ['Fleet Foxes', 'Fleet Foxes', 2008, 'folk-indie', 'Baroque Folk', 40, 'Revived lush pastoral choral harmonies and acoustic folk storytelling for a new generation.'],
  ['Dear Science', 'TV on the Radio', 2008, 'rock', 'Art Rock', 50, 'Fused brassy funk, indie electronics, and urgent vocals into jubilant political art rock.'],
  ['Merriweather Post Pavilion', 'Animal Collective', 2009, 'electronic', 'Psychedelic Pop', 55, 'Immersed Beach Boys-style harmonies inside kaleidoscopic samplers and buoyant club bass.'],
  ['xx', 'The xx', 2009, 'folk-indie', 'Minimalist Indie Pop', 39, 'Proved whisper-quiet guitar minimalism and spacious reverb could command global pop ears.'],
  ['Wolfgang Amadeus Phoenix', 'Phoenix', 2009, 'pop', 'Indie Synth-Pop', 36, 'Polished French indie guitar melodies and shimmering synths into effortless modern pop craft.'],
  ['The Fame Monster', 'Lady Gaga', 2009, 'pop', 'Dance-Pop', 34, 'Paired gothic theatricality with maximalist euro-dance choruses that defined late-2000s pop.'],
  ['The Suburbs', 'Arcade Fire', 2010, 'folk-indie', 'Indie Rock', 64, 'Reflected on suburban nostalgia and urban sprawl across a cohesive indie-rock suite.'],
  ['The Disintegration Loops', 'William Basinski', 2002, 'classical-ambient', 'Tape Ambient', 63, 'Captured decaying analog tape loops dissolving slowly into deeply meditative ambient beauty.'],

  // ================= 2010s (32) =================
  ['My Beautiful Dark Twisted Fantasy', 'Kanye West', 2010, 'hip-hop', 'Maximalist Hip-Hop', 69, 'Pushed orchestral hip-hop production and dramatic self-examination to widescreen excess.'],
  ['Teen Dream', 'Beach House', 2010, 'folk-indie', 'Dream Pop', 49, 'Refined organ swells and slide guitar haze into lush, emotionally enveloping dream pop.'],
  ['Cosmogramma', 'Flying Lotus', 2010, 'electronic', 'Wonky Jazz Beats', 45, 'Fused cosmic jazz improvisation, live harp, and fractured electronic beats into a futuristic trip.'],
  ['21', 'Adele', 2011, 'pop', 'Soul Pop', 48, 'Anchored classic heartbreak ballads in powerhouse vocal phrasing that resonated worldwide.'],
  ['House of Balloons', 'The Weeknd', 2011, 'soul-rnb', 'Alternative R&B', 50, 'Chilled R&B with shadowy indie samples, falsetto detachment, and atmospheric late-night haze.'],
  ['Bon Iver, Bon Iver', 'Bon Iver', 2011, 'folk-indie', 'Chamber Folk', 40, 'Expanded intimate acoustic folk into gleaming brass, pedal steel, and crystalline synth landscapes.'],
  ['good kid, m.A.A.d city', 'Kendrick Lamar', 2012, 'hip-hop', 'West Coast Hip-Hop', 68, 'Structured a coming-of-age Compton screenplay in album form with dazzling lyrical craft.'],
  ['Channel Orange', 'Frank Ocean', 2012, 'soul-rnb', 'Alternative R&B', 62, 'Wove cinematic vignettes, analog synths, and soulful storytelling into a modern R&B classic.'],
  ['Lonerism', 'Tame Impala', 2012, 'rock', 'Psychedelic Pop', 52, 'Revived swirling 1960s psych-rock through glistening bedroom synth production and punchy drums.'],
  ['Random Access Memories', 'Daft Punk', 2013, 'electronic', 'Nu-Disco Electronic', 74, 'Celebrated live session musicianship, analog studio warmth, and timeless disco-funk craft.'],
  ['AM', 'Arctic Monkeys', 2013, 'rock', 'Indie Rock', 42, 'Merged heavy Black Sabbath riffs with hypnotic hip-hop groove minimalism for nocturnal rock.'],
  ['Pure Heroine', 'Lorde', 2013, 'pop', 'Minimalist Electropop', 37, 'Stripped teen pop to cavernous sub-bass, sharp observation, and understated choral hooks.'],
  ['Yeezus', 'Kanye West', 2013, 'hip-hop', 'Industrial Hip-Hop', 40, 'Replaced lush soul warmth with jagged industrial synths, acid house, and abrasive minimalism.'],
  ['Black Messiah', 'D\'Angelo and the Vanguard', 2014, 'soul-rnb', 'Neo-Soul Funk', 56, 'Delivered raw analog funk and urgent protest grooves steeped in live-band warmth.'],
  ['Run the Jewels 2', 'Run the Jewels', 2014, 'hip-hop', 'Hardcore Hip-Hop', 39, 'Unleashed seismic synth beats and fiercely witty tag-team verses with relentless momentum.'],
  ['To Pimp a Butterfly', 'Kendrick Lamar', 2015, 'hip-hop', 'Jazz Rap Funk', 79, 'Fused live jazz, P-Funk, and spoken-word poetry into a towering meditation on identity and power.'],
  ['Currents', 'Tame Impala', 2015, 'electronic', 'Psychedelic Synth-Pop', 51, 'Pivoted psychedelic rock toward glossy R&B-kissed synthesizers and hypnotic dance grooves.'],
  ['Carrie & Lowell', 'Sufjan Stevens', 2015, 'folk-indie', 'Indie Folk', 44, 'Distilled maternal grief into hushed acoustic guitars and devastatingly tender lyricism.'],
  ['E•MO•TION', 'Carly Rae Jepsen', 2015, 'pop', 'Synth-Pop', 44, 'Perfected euphoric 1980s-inspired synth-pop craftsmanship and earned fierce critical devotion.'],
  ['Blonde', 'Frank Ocean', 2016, 'soul-rnb', 'Avant-R&B', 60, 'Dismantled conventional percussion for dreamy guitar loops, pitched vocals, and diary-like intimacy.'],
  ['Blackstar', 'David Bowie', 2016, 'jazz', 'Art Rock Jazz', 41, 'Recruited a fiery jazz quartet for a haunting, visionary farewell released days before his passing.'],
  ['Lemonade', 'Beyoncé', 2016, 'soul-rnb', 'R&B Pop', 46, 'Traversed rock, country, trap, and soul in a bold multimedia meditation on betrayal and resilience.'],
  ['A Seat at the Table', 'Solange', 2016, 'soul-rnb', 'Neo-Soul', 52, 'Paired serene psychedelic soul grooves with candid interludes on heritage, rest, and self-worth.'],
  ['A Moon Shaped Pool', 'Radiohead', 2016, 'rock', 'Art Rock', 53, 'Wove Jonny Greenwood’s sweeping orchestral strings into bruised, atmospheric art-rock reflection.'],
  ['Melodrama', 'Lorde', 2017, 'pop', 'Art Pop', 41, 'Charted the emotional arc of a single house party with theatrical piano ballads and sharp synth-pop.'],
  ['CTRL', 'SZA', 2017, 'soul-rnb', 'Alternative R&B', 49, 'Brought raw diary candor and indie-inflected vocals to the forefront of contemporary R&B.'],
  ['DAMN.', 'Kendrick Lamar', 2017, 'hip-hop', 'Hip-Hop', 55, 'Balanced stark trap minimalism with intricate duality, winning the Pulitzer Prize for Music.'],
  ['Flower Boy', 'Tyler, the Creator', 2017, 'hip-hop', 'Jazz Hip-Hop', 47, 'Bloomed with lush neo-soul chords and candid introspection on loneliness and self-discovery.'],
  ['Golden Hour', 'Kacey Musgraves', 2018, 'folk-indie', 'Country Pop', 45, 'Fused classic Nashville pedal steel with shimmering disco warmth and psychedelic pop serenity.'],
  ['IGOR', 'Tyler, the Creator', 2019, 'hip-hop', 'Neo-Soul Synth-Funk', 40, 'Sculpted a distorted synth-funk breakup narrative playing like a cohesive theatrical suite.'],
  ['Norman Fucking Rockwell!', 'Lana Del Rey', 2019, 'pop', 'Chamber Pop', 68, 'Captured sun-bleached Californian melancholy with piano-driven craft and sharp cultural wit.'],
  ['When We All Fall Asleep, Where Do We Go?', 'Billie Eilish', 2019, 'pop', 'Dark Electropop', 43, 'Proved whisper-close bedroom production and booming sub-bass could redefine global pop.'],

  // ================= 2020s (20) =================
  ['Fetch the Bolt Cutters', 'Fiona Apple', 2020, 'folk-indie', 'Art Pop', 52, 'Turned household percussion, piano, and unfiltered vocal fire into joyful rhythmic liberation.'],
  ['Future Nostalgia', 'Dua Lipa', 2020, 'pop', 'Disco-Pop', 37, 'Delivered crisp, bass-driven disco-pop escapism with relentless retro-modern polish.'],
  ['Folklore', 'Taylor Swift', 2020, 'folk-indie', 'Indie Folk', 63, 'Embraced hushed fictional storytelling and intimate piano-and-guitar arrangements with Aaron Dessner.'],
  ['Punisher', 'Phoebe Bridgers', 2020, 'folk-indie', 'Indie Folk', 41, 'Balanced apocalyptic wit with delicate acoustic melodies and sudden orchestral catharsis.'],
  ['After Hours', 'The Weeknd', 2020, 'pop', 'Synthwave R&B', 56, 'Drenched late-night synthwave nostalgia in cinematic R&B drama and shimmering hooks.'],
  ['What\'s Your Pleasure?', 'Jessie Ware', 2020, 'pop', 'Nu-Disco', 53, 'Revived lush string-soaked club disco with sophisticated grooves and velvet vocals.'],
  ['Sometimes I Might Be Introvert', 'Little Simz', 2021, 'hip-hop', 'UK Hip-Hop', 65, 'Combined sweeping orchestral arrangements, afrobeat rhythms, and razor-sharp British lyricism.'],
  ['Promises', 'Floating Points, Pharoah Sanders & LSO', 2021, 'classical-ambient', 'Spiritual Jazz Ambient', 46, 'Wove a single nine-movement motif across modular synth, tenor saxophone, and symphony strings.'],
  ['Jubilee', 'Japanese Breakfast', 2021, 'folk-indie', 'Indie Pop', 37, 'Celebrated hard-won joy through sparkling synths, strings, and sunlit indie-pop choruses.'],
  ['Renaissance', 'Beyoncé', 2022, 'pop', 'House Dance-Pop', 62, 'Mixed seamless DJ transitions honoring queer ballroom, Chicago house, and classic disco culture.'],
  ['Ants From Up There', 'Black Country, New Road', 2022, 'rock', 'Chamber Art Rock', 59, 'Merged klezmer-tinged brass, violin swells, and breathless indie storytelling into modern post-rock.'],
  ['Mr. Morale & the Big Steppers', 'Kendrick Lamar', 2022, 'hip-hop', 'Conscious Hip-Hop', 73, 'Staged an unflinching therapeutic reckoning backed by piano jazz, tap dancing, and stark beats.'],
  ['SOS', 'SZA', 2022, 'soul-rnb', 'Contemporary R&B', 68, 'Stretched R&B across acoustic folk, pop-punk, and boom-bap while holding emotional intensity.'],
  ['Un Verano Sin Ti', 'Bad Bunny', 2022, 'pop', 'Reggaeton Latin Pop', 82, 'Fused Caribbean reggaeton, merengue, and indie vibes into a globally dominant Spanish-language LP.'],
  ['Desire, I Want to Turn Into You', 'Caroline Polachek', 2023, 'pop', 'Art Pop', 45, 'Blended operatic vocal acrobatics with flamenco guitar, trip-hop, and glistening futuristic pop.'],
  ['The Record', 'boygenius', 2023, 'folk-indie', 'Indie Rock', 42, 'United three acclaimed songwriters in seamless vocal harmonies and tender guitar-driven craft.'],
  ['GUTS', 'Olivia Rodrigo', 2023, 'rock', 'Pop Rock', 39, 'Injected sharp 1990s alt-rock wit and explosive guitar choruses into modern youth songwriting.'],
  ['BRAT', 'Charli xcx', 2024, 'electronic', 'Club Hyperpop', 41, 'Paired raw electroclash club beats with disarmingly candid confessions on fame and insecurity.'],
  ['Hit Me Hard and Soft', 'Billie Eilish', 2024, 'pop', 'Art Pop', 44, 'Crafted a seamless ten-track album experience shifting smoothly from chamber ballads to club surges.'],
  ['Imaginal Disk', 'Magdalena Bay', 2024, 'electronic', 'Psychedelic Synth-Pop', 54, 'Built a surreal sci-fi concept journey bursting with prog-pop twists and gleaming synth textures.'],
];

export const ALBUM_CATALOG: readonly AlbumRecord[] = RAW_ALBUMS.map(
  ([title, artist, year, genre, subgenre, runtimeMin, impact], idx) => {
    const palettes = GENRE_PALETTES[genre];
    const palette = palettes[idx % palettes.length];
    return {
      id: slugifyId(title, artist, year),
      title,
      artist,
      year,
      decade: yearToDecade(year),
      genre,
      subgenre,
      runtimeMin,
      impact,
      palette,
    };
  },
);
