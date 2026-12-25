import { shuffle } from '@/utils/random';

export type EraId =
  | 'colonial'
  | 'revolution'
  | 'civilWar'
  | 'gilded'
  | 'worldWars'
  | 'coldWar';

export type QuizMode = 'standard' | 'yearMatch';

export const QUIZ_LENGTHS = [5, 10, 15, 20] as const;
export type QuizLength = (typeof QUIZ_LENGTHS)[number];

export interface EraMeta {
  id: EraId;
  range: string;
}

export const ERA_LIST: readonly EraMeta[] = [
  { id: 'colonial', range: '1607–1763' },
  { id: 'revolution', range: '1764–1800' },
  { id: 'civilWar', range: '1801–1877' },
  { id: 'gilded', range: '1878–1913' },
  { id: 'worldWars', range: '1914–1945' },
  { id: 'coldWar', range: '1946–Present' },
] as const;

export interface HistoryQuestion {
  id: string;
  era: EraId;
  year: string;
  topic: string;
  prompt: string;
  options: readonly [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface DocumentMatchItem {
  id: string;
  era: EraId;
  year: string;
  title: string;
  clue: string;
  distractorYears: readonly [string, string, string];
  explanation: string;
}

export interface ActiveQuestion {
  id: string;
  era: EraId;
  year: string;
  topic: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  mode: QuizMode;
}

export const HISTORY_QUESTIONS: readonly HistoryQuestion[] = [
  // 1. Colonial Era (1607–1763)
  {
    id: 'col-1',
    era: 'colonial',
    year: '1607',
    topic: 'Jamestown Settlement',
    prompt: 'Which colony became the first permanent English settlement in North America in 1607?',
    options: ['Jamestown, Virginia', 'Plymouth, Massachusetts', 'Roanoke, North Carolina', 'St. Mary’s City, Maryland'],
    correctIndex: 0,
    explanation:
      'Founded by the Virginia Company of London in 1607, Jamestown survived early famine and conflict to become England’s first permanent North American settlement, later stabilized by tobacco cultivation.',
  },
  {
    id: 'col-2',
    era: 'colonial',
    year: '1619',
    topic: 'House of Burgesses',
    prompt: 'What made the Virginia House of Burgesses, convened in 1619, historically significant?',
    options: [
      'It was the first elected representative legislature in British North America',
      'It drafted the first written colonial constitution banning monarchy',
      'It negotiated a unified trade pact among all thirteen colonies',
      'It established the first colonial supreme court with jury trials',
    ],
    correctIndex: 0,
    explanation:
      'Meeting in Jamestown in July 1619, the House of Burgesses introduced elected representative self-government in England’s American colonies, setting a precedent for later colonial assemblies.',
  },
  {
    id: 'col-3',
    era: 'colonial',
    year: '1620',
    topic: 'Mayflower Compact',
    prompt: 'Why did the Pilgrims sign the Mayflower Compact before disembarking at Plymouth in 1620?',
    options: [
      'To establish a civil body politic governed by majority consent outside Virginia’s charter',
      'To purchase land directly from the Wampanoag Confederacy',
      'To declare formal independence from the English Crown',
      'To guarantee full religious toleration for all European faiths',
    ],
    correctIndex: 0,
    explanation:
      'Because the Mayflower landed north of the Virginia Company’s jurisdiction, 41 male passengers signed the Mayflower Compact to bind themselves to self-governance and mutually agreed laws.',
  },
  {
    id: 'col-4',
    era: 'colonial',
    year: '1649',
    topic: 'Maryland Toleration Act',
    prompt: 'What principle did the Maryland Toleration Act of 1649 enact for colonial settlers?',
    options: [
      'Religious freedom for all Trinitarian Christians, including Catholics and Protestants',
      'Complete separation of church and state across New England',
      'Voting rights for all propertyless laborers in the Chesapeake',
      'Exemption of Quaker merchants from British Navigation Acts',
    ],
    correctIndex: 0,
    explanation:
      'Passed to protect Maryland’s Catholic minority as Protestant settlers grew in number, the 1649 Act was an early landmark in statutory religious toleration in colonial America.',
  },
  {
    id: 'col-5',
    era: 'colonial',
    year: '1676',
    topic: 'Bacon’s Rebellion',
    prompt: 'What long-term labor shift in Virginia accelerated after Bacon’s Rebellion in 1676?',
    options: [
      'Planters shifted away from white indentured servants toward enslaved African labor',
      'Virginia abolished large tobacco plantations in favor of small yeoman farms',
      'Parliament outlawed the importation of indentured laborers from England',
      'Colonial governors granted frontier settlers equal voting power in London',
    ],
    correctIndex: 0,
    explanation:
      'Alarmed by an armed uprising uniting landless former indentured servants and enslaved people against Virginia’s elite, Chesapeake planters increasingly relied on racialized chattel slavery.',
  },
  {
    id: 'col-6',
    era: 'colonial',
    year: '1741',
    topic: 'First Great Awakening',
    prompt: 'How did the First Great Awakening of the 1730s–1740s reshape colonial society?',
    options: [
      'It fostered emotional religious revivals that challenged established church hierarchy and encouraged individual conscience',
      'It united all colonies under a single state-sponsored Anglican Church',
      'It discouraged founding new colonial colleges in favor of English universities',
      'It ended trade ties between New England and the British West Indies',
    ],
    correctIndex: 0,
    explanation:
      'Preachers like Jonathan Edwards and George Whitefield sparked intercolonial revivals that weakened deference to traditional elites and laid cultural groundwork for questioning political authority.',
  },
  {
    id: 'col-7',
    era: 'colonial',
    year: '1754',
    topic: 'Albany Plan of Union',
    prompt: 'Who drafted the 1754 Albany Plan of Union proposing a unified colonial council for common defense?',
    options: ['Benjamin Franklin', 'Samuel Adams', 'Patrick Henry', 'John Dickinson'],
    correctIndex: 0,
    explanation:
      'Benjamin Franklin proposed the Albany Plan alongside his "Join, or Die" cartoon at the 1754 Albany Congress. Although rejected by both colonial assemblies and Britain, it foreshadowed later union.',
  },
  {
    id: 'col-8',
    era: 'colonial',
    year: '1763',
    topic: 'Proclamation of 1763',
    prompt: 'What did Britain’s Royal Proclamation of 1763 forbid colonists from doing after the French and Indian War?',
    options: [
      'Settling west of the Appalachian Mountains on Native American lands',
      'Exporting tobacco and rice directly to British ports',
      'Operating printing presses without a royal governor’s license',
      'Enlisting in provincial militias during peacetime',
    ],
    correctIndex: 0,
    explanation:
      'Issued after Pontiac’s Rebellion to avoid costly frontier wars, the Proclamation Line of 1763 angered land-hungry colonists who had fought to secure the Ohio River Valley.',
  },

  // 2. American Revolution & Constitution (1764–1800)
  {
    id: 'rev-1',
    era: 'revolution',
    year: '1765',
    topic: 'Stamp Act Crisis',
    prompt: 'Why did the Stamp Act of 1765 trigger unprecedented coordinated protests across the thirteen colonies?',
    options: [
      'It imposed Britain’s first direct internal tax on colonial printed documents without colonial legislative consent',
      'It closed Boston Harbor permanently to all Atlantic shipping',
      'It forced colonial merchants to pay customs duties exclusively in French currency',
      'It dissolved all colonial town meetings across New England',
    ],
    correctIndex: 0,
    explanation:
      'Taxing newspapers, legal deeds, and almanacs affected broad social classes and prompted the Stamp Act Congress and nonimportation boycotts asserting "no taxation without representation."',
  },
  {
    id: 'rev-2',
    era: 'revolution',
    year: '1775',
    topic: 'Lexington and Concord',
    prompt: 'Which April 1775 engagements marked the opening battles of the American Revolutionary War?',
    options: [
      'Battles of Lexington and Concord',
      'Battle of Bunker Hill',
      'Battle of Trenton',
      'Battle of Saratoga',
    ],
    correctIndex: 0,
    explanation:
      'On April 19, 1775, British troops marching from Boston to seize colonial military supplies clashed with Massachusetts minutemen at Lexington and Concord, igniting armed revolution.',
  },
  {
    id: 'rev-3',
    era: 'revolution',
    year: '1776',
    topic: 'Declaration of Independence',
    prompt: 'Which Enlightenment political philosophy primarily shaped Thomas Jefferson’s 1776 Declaration of Independence?',
    options: [
      'John Locke’s theory of natural rights and government by consent of the governed',
      'Thomas Hobbes’s argument for absolute royal sovereignty',
      'Mercantilist doctrines favoring strict royal trade monopolies',
      'Feudal charters granting hereditary parliamentary seats',
    ],
    correctIndex: 0,
    explanation:
      'Adopted July 4, 1776, the Declaration grounded American independence in unalienable rights—life, liberty, and the pursuit of happiness—and the right to alter or abolish destructive governments.',
  },
  {
    id: 'rev-4',
    era: 'revolution',
    year: '1777',
    topic: 'Battle of Saratoga',
    prompt: 'Why is the 1777 American victory at the Battle of Saratoga considered a pivotal turning point of the Revolution?',
    options: [
      'It persuaded France to enter a formal military and financial alliance with the United States',
      'It immediately ended British occupation of New York City',
      'It forced King George III to sign the Treaty of Paris the same winter',
      'It secured Spanish control over all British forts in Canada',
    ],
    correctIndex: 0,
    explanation:
      'General Horatio Gates and Benedict Arnold’s defeat of Burgoyne’s army proved the Patriots could win major field battles, unlocking decisive French troops, funds, and naval power in 1778.',
  },
  {
    id: 'rev-5',
    era: 'revolution',
    year: '1781',
    topic: 'Articles of Confederation',
    prompt: 'Which structural weakness most crippled the national government under the Articles of Confederation (1781–1789)?',
    options: [
      'Congress lacked the authority to levy taxes or regulate interstate commerce',
      'The president held unilateral veto power over state legislatures',
      'Federal courts could overturn state laws without congressional approval',
      'A standing national army consumed over half of state revenues',
    ],
    correctIndex: 0,
    explanation:
      'Designed to avoid centralized tyranny, the Articles left Congress dependent on voluntary state requisitions, exposing fiscal and security vulnerabilities highlighted by Shays’s Rebellion.',
  },
  {
    id: 'rev-6',
    era: 'revolution',
    year: '1787',
    topic: 'Great Compromise',
    prompt: 'How did the Great Compromise (Connecticut Compromise) of 1787 resolve representation at the Constitutional Convention?',
    options: [
      'It created a bicameral Congress with a population-based House and equal two-seat representation per state in the Senate',
      'It gave every state one vote in both legislative chambers',
      'It allowed states to choose between unicameral and bicameral delegations',
      'It apportioned congressional seats strictly by total state tax revenue',
    ],
    correctIndex: 0,
    explanation:
      'Bridging the large-state Virginia Plan and small-state New Jersey Plan, the Great Compromise secured ratification support across states of differing population sizes.',
  },
  {
    id: 'rev-7',
    era: 'revolution',
    year: '1788',
    topic: 'The Federalist Papers',
    prompt: 'Who co-authored The Federalist Papers (1787–1788) to build public support for ratifying the U.S. Constitution?',
    options: [
      'Alexander Hamilton, James Madison, and John Jay',
      'Thomas Jefferson, Patrick Henry, and George Mason',
      'John Adams, Benjamin Franklin, and Thomas Paine',
      'George Washington, Aaron Burr, and Samuel Adams',
    ],
    correctIndex: 0,
    explanation:
      'Writing under the pseudonym "Publius," Hamilton, Madison, and Jay published 85 essays explaining federalism, separation of powers, and checks and balances to win New York’s ratification.',
  },
  {
    id: 'rev-8',
    era: 'revolution',
    year: '1791',
    topic: 'Bill of Rights',
    prompt: 'Why were the first ten amendments—the Bill of Rights—ratified in 1791 shortly after the Constitution took effect?',
    options: [
      'To fulfill promises made to Anti-Federalists demanding explicit protections for individual liberties and state powers',
      'To replace the Electoral College with direct presidential elections',
      'To establish the First Bank of the United States under Treasury authority',
      'To admit Vermont and Kentucky into the Union as original signatories',
    ],
    correctIndex: 0,
    explanation:
      'Drafted largely by James Madison, the Bill of Rights safeguarded speech, religion, press, due process, and reserved powers, consolidating broad legitimacy for the new federal Constitution.',
  },

  // 3. Westward Expansion & Civil War (1801–1877)
  {
    id: 'civ-1',
    era: 'civilWar',
    year: '1803',
    topic: 'Marbury v. Madison',
    prompt: 'What foundational constitutional doctrine did Chief Justice John Marshall establish in Marbury v. Madison (1803)?',
    options: [
      'Judicial review—the Supreme Court’s power to strike down laws violating the Constitution',
      'Executive privilege shielding presidents from congressional subpoenas',
      'Implied federal authority to charter a national bank',
      'State nullification of unpopular federal tariffs',
    ],
    correctIndex: 0,
    explanation:
      'By declaring part of the Judiciary Act of 1789 unconstitutional, Marbury v. Madison elevated the Supreme Court into a coequal branch guarding constitutional supremacy.',
  },
  {
    id: 'civ-2',
    era: 'civilWar',
    year: '1803',
    topic: 'Louisiana Purchase',
    prompt: 'From which nation did President Thomas Jefferson purchase the Louisiana Territory for $15 million in 1803?',
    options: ['France', 'Spain', 'Great Britain', 'Mexico'],
    correctIndex: 0,
    explanation:
      'Napoleon’s France sold roughly 828,000 square miles of territory to the United States, securing New Orleans and the Mississippi River while doubling the nation’s geographic size.',
  },
  {
    id: 'civ-3',
    era: 'civilWar',
    year: '1820',
    topic: 'Missouri Compromise',
    prompt: 'How did the Missouri Compromise of 1820 attempt to preserve sectional balance in the U.S. Senate?',
    options: [
      'By admitting Missouri as a slave state, Maine as a free state, and banning slavery north of the 36°30′ line in the Louisiana Purchase',
      'By allowing every western territory to vote immediately on slavery via popular sovereignty',
      'By outlawing the domestic slave trade in Washington, D.C., while annexing Texas',
      'By requiring two free states to enter the Union for every new slave state',
    ],
    correctIndex: 0,
    explanation:
      'Brokered by Henry Clay, the Missouri Compromise temporarily defused sectional crisis for three decades until new western acquisitions and the 1854 Kansas-Nebraska Act reopened the conflict.',
  },
  {
    id: 'civ-4',
    era: 'civilWar',
    year: '1823',
    topic: 'Monroe Doctrine',
    prompt: 'What core foreign-policy warning did the Monroe Doctrine of 1823 issue to European powers?',
    options: [
      'The Western Hemisphere was closed to further European colonization or political intervention',
      'The United States would join European alliances to defend Latin American monarchies',
      'European ships were barred from trading in North American coastal ports',
      'Britain and France had to cede Canada and the Caribbean within ten years',
    ],
    correctIndex: 0,
    explanation:
      'Drafted largely by Secretary of State John Quincy Adams, the Monroe Doctrine asserted distinct American and European spheres of influence and became a cornerstone of U.S. diplomacy.',
  },
  {
    id: 'civ-5',
    era: 'civilWar',
    year: '1848',
    topic: 'Seneca Falls Convention',
    prompt: 'Which landmark document was issued at the 1848 Seneca Falls Convention in New York?',
    options: [
      'The Declaration of Sentiments calling for women’s equal rights and suffrage',
      'The Wilmot Proviso barring slavery from lands won in the Mexican-American War',
      'The Homestead Act offering 160 acres to western frontier families',
      'The Liberator manifesto demanding immediate federal abolition',
    ],
    correctIndex: 0,
    explanation:
      'Organized by Elizabeth Cady Stanton and Lucretia Mott, Seneca Falls modeled its Declaration of Sentiments on the 1776 Declaration, launching the organized U.S. women’s rights movement.',
  },
  {
    id: 'civ-6',
    era: 'civilWar',
    year: '1854',
    topic: 'Kansas-Nebraska Act',
    prompt: 'What immediate political consequence followed the passage of the Kansas-Nebraska Act of 1854?',
    options: [
      'It repealed the Missouri Compromise line via popular sovereignty, sparking "Bleeding Kansas" and the rise of the Republican Party',
      'It permanently abolished slavery in all territories west of the Mississippi River',
      'It unified Northern and Southern Whigs behind a single compromise presidential ticket',
      'It prompted South Carolina to secede immediately in 1854',
    ],
    correctIndex: 0,
    explanation:
      'Stephen Douglas’s bill opened formerly free territory to potential slavery expansion, igniting violent clashes in Kansas and realigning American party politics around antislavery opposition.',
  },
  {
    id: 'civ-7',
    era: 'civilWar',
    year: '1863',
    topic: 'Emancipation Proclamation',
    prompt: 'To which enslaved people did Abraham Lincoln’s Emancipation Proclamation of January 1, 1863 directly apply?',
    options: [
      'Enslaved people living in Confederate states still in rebellion against the Union',
      'All enslaved people across every U.S. state, including Union border states',
      'Only enslaved laborers escaping to federal forts in Virginia',
      'Enslaved people in western federal territories acquired after 1848',
    ],
    correctIndex: 0,
    explanation:
      'Issued as a war measure, the Proclamation exempted loyal border states like Maryland and Kentucky, yet transformed the Civil War into a struggle for freedom and opened Union ranks to Black soldiers.',
  },
  {
    id: 'civ-8',
    era: 'civilWar',
    year: '1868',
    topic: '14th Amendment',
    prompt: 'Which constitutional protections were enshrined by the 14th Amendment during Reconstruction in 1868?',
    options: [
      'Birthright citizenship, due process, and equal protection of the laws for all persons',
      'Abolition of slavery and involuntary servitude nationwide',
      'Protection of voting rights regardless of race, color, or previous servitude',
      'Direct federal income taxation to finance Freedmen’s Bureau schools',
    ],
    correctIndex: 0,
    explanation:
      'Overturning the 1857 Dred Scott decision, the 14th Amendment guaranteed citizenship to formerly enslaved people and became the foundation for modern civil rights and constitutional incorporation.',
  },

  // 4. Gilded Age & Progressive Era (1878–1913)
  {
    id: 'gil-1',
    era: 'gilded',
    year: '1882',
    topic: 'Chinese Exclusion Act',
    prompt: 'Why was the Chinese Exclusion Act of 1882 a watershed moment in U.S. immigration law?',
    options: [
      'It was the first major federal statute barring immigration based explicitly on nationality and race',
      'It created the Ellis Island inspection station in New York Harbor',
      'It granted automatic U.S. citizenship to transcontinental railroad workers',
      'It established annual numerical quotas for immigrants from every European nation',
    ],
    correctIndex: 0,
    explanation:
      'Driven by anti-Chinese nativism and labor competition in the American West, the 1882 Act suspended Chinese labor immigration and barred Chinese nationals from naturalization until 1943.',
  },
  {
    id: 'gil-2',
    era: 'gilded',
    year: '1887',
    topic: 'Interstate Commerce Act',
    prompt: 'Which industry was targeted by the Interstate Commerce Act of 1887, creating the first federal regulatory agency?',
    options: ['Railroads', 'Steel mills', 'Commercial airlines', 'Telegraph networks'],
    correctIndex: 0,
    explanation:
      'Responding to farmers’ protests against discriminatory short-haul rates and secret rebates, Congress established the Interstate Commerce Commission (ICC) to oversee interstate railroad pricing.',
  },
  {
    id: 'gil-3',
    era: 'gilded',
    year: '1890',
    topic: 'Sherman Antitrust Act',
    prompt: 'What was the stated goal of the Sherman Antitrust Act enacted by Congress in 1890?',
    options: [
      'To outlaw business trusts and monopolies restraining interstate trade or commerce',
      'To set a national eight-hour workday for industrial factory employees',
      'To replace protective tariffs with a graduated federal income tax',
      'To nationalize private oil refineries and coal mines',
    ],
    correctIndex: 0,
    explanation:
      'Although initially weakened by narrow court rulings and used against labor unions, the Sherman Act became a potent Progressive Era weapon under Presidents Theodore Roosevelt and William Howard Taft.',
  },
  {
    id: 'gil-4',
    era: 'gilded',
    year: '1896',
    topic: 'Plessy v. Ferguson',
    prompt: 'What legal doctrine did the U.S. Supreme Court uphold in Plessy v. Ferguson (1896)?',
    options: [
      '"Separate but equal" racial segregation in public facilities',
      'Mandatory federal enforcement of voting rights in Southern primaries',
      'State authority to set maximum working hours for bakers',
      'Federal preemption over state railroad safety laws',
    ],
    correctIndex: 0,
    explanation:
      'With Justice John Marshall Harlan delivering the lone dissent, Plessy v. Ferguson legitimized Jim Crow segregation laws for nearly six decades until Brown v. Board of Education (1954).',
  },
  {
    id: 'gil-5',
    era: 'gilded',
    year: '1898',
    topic: 'Spanish-American War',
    prompt: 'Which overseas territories did Spain cede to the United States in the 1898 Treaty of Paris ending the Spanish-American War?',
    options: [
      'Puerto Rico, Guam, and the Philippines',
      'Cuba, Panama, and the U.S. Virgin Islands',
      'Hawaii, American Samoa, and Alaska',
      'Guam, Midway Atoll, and the Dominican Republic',
    ],
    correctIndex: 0,
    explanation:
      'Victory in 1898 marked the emergence of the United States as an overseas imperial power, sparking fierce domestic debate between expansionists and the Anti-Imperialist League.',
  },
  {
    id: 'gil-6',
    era: 'gilded',
    year: '1906',
    topic: 'Pure Food and Drug Act',
    prompt: 'Which muckraking novel helped spur passage of the Meat Inspection Act and Pure Food and Drug Act of 1906?',
    options: [
      'The Jungle by Upton Sinclair',
      'How the Other Half Lives by Jacob Riis',
      'The History of the Standard Oil Company by Ida Tarbell',
      'The Shame of the Cities by Lincoln Steffens',
    ],
    correctIndex: 0,
    explanation:
      'Though Sinclair aimed to highlight immigrant workers’ exploitation in Chicago’s stockyards, readers’ horror at unsanitary meatpacking prompted Theodore Roosevelt to push landmark consumer safety laws.',
  },
  {
    id: 'gil-7',
    era: 'gilded',
    year: '1913',
    topic: '17th Amendment',
    prompt: 'How did the Progressive-era 17th Amendment (1913) reform the structure of American democracy?',
    options: [
      'It established the direct popular election of U.S. Senators by voters in each state',
      'It authorized Congress to collect a federal income tax',
      'It prohibited the manufacture and sale of intoxicating liquors',
      'It granted women the constitutional right to vote in federal elections',
    ],
    correctIndex: 0,
    explanation:
      'Previously chosen by state legislatures—often amid lobbying scandals and deadlocks—U.S. Senators became directly accountable to state voters under the 17th Amendment.',
  },
  {
    id: 'gil-8',
    era: 'gilded',
    year: '1913',
    topic: 'Federal Reserve Act',
    prompt: 'Why did Congress pass the Federal Reserve Act under President Woodrow Wilson in 1913?',
    options: [
      'To create a central banking system capable of stabilizing currency, credit, and banking panics',
      'To insure individual checking deposits up to $250,000 through the FDIC',
      'To tie the U.S. dollar permanently to bimetallic silver coinage',
      'To abolish private commercial banks in favor of postal savings accounts',
    ],
    correctIndex: 0,
    explanation:
      'Following the Panic of 1907, the Federal Reserve established twelve regional reserve banks and a national board to provide an elastic currency and serve as lender of last resort.',
  },

  // 5. World Wars & Great Depression (1914–1945)
  {
    id: 'ww-1',
    era: 'worldWars',
    year: '1917',
    topic: 'U.S. Entry into WWI',
    prompt: 'Which two immediate triggers pushed the United States to declare war on Germany in April 1917?',
    options: [
      'Unrestricted German submarine warfare and the intercepted Zimmermann Telegram',
      'The invasion of Poland and the Tripartite Pact with Japan',
      'The sinking of the USS Maine and the Boxer Rebellion',
      'The Bolshevik Revolution and Germany’s blockade of New York Harbor',
    ],
    correctIndex: 0,
    explanation:
      'Germany’s resumption of unrestricted U-boat attacks on merchant shipping and its secret offer encouraging Mexico to reclaim U.S. territory galvanized Congress to enter World War I.',
  },
  {
    id: 'ww-2',
    era: 'worldWars',
    year: '1920',
    topic: '19th Amendment',
    prompt: 'What constitutional right did the 19th Amendment secure upon ratification in August 1920?',
    options: [
      'Women’s right to vote nationwide, barring sex-based voter disenfranchisement',
      'Prohibition of alcohol across all states and territories',
      'Abolition of poll taxes in federal presidential elections',
      'Lowering the national voting age from 21 to 18',
    ],
    correctIndex: 0,
    explanation:
      'Capping more than seven decades of suffrage activism led by generations from Elizabeth Cady Stanton to Carrie Chapman Catt and Alice Paul, the 19th Amendment enfranchised millions of women.',
  },
  {
    id: 'ww-3',
    era: 'worldWars',
    year: '1925',
    topic: 'Harlem Renaissance',
    prompt: 'Which demographic movement directly fueled the 1920s Harlem Renaissance in New York City?',
    options: [
      'The Great Migration of African Americans from the rural South to Northern and Midwestern cities',
      'The Dust Bowl migration of Great Plains farmers to California',
      'Postwar European immigration under the 1924 National Origins Act',
      'Suburban expansion funded by the postwar GI Bill',
    ],
    correctIndex: 0,
    explanation:
      'Seeking industrial jobs and refuge from Jim Crow violence, hundreds of thousands of Black Americans moved north, nurturing an extraordinary flowering of jazz, poetry, fiction, and visual art in Harlem.',
  },
  {
    id: 'ww-4',
    era: 'worldWars',
    year: '1929',
    topic: 'Great Depression Onset',
    prompt: 'Which event on October 29, 1929 ("Black Tuesday") signaled the onset of the Great Depression?',
    options: [
      'The Wall Street stock market crash following years of speculative margin buying',
      'The passage of the Glass-Steagall Banking Act',
      'The collapse of the Bretton Woods currency system',
      'The nationwide railroad strike during the Red Scare',
    ],
    correctIndex: 0,
    explanation:
      'Though deeper structural weaknesses—overproduction, farm debt, bank failures, and contracting credit—drove the Depression, the 1929 crash shattered investor confidence and triggered severe deflation.',
  },
  {
    id: 'ww-5',
    era: 'worldWars',
    year: '1935',
    topic: 'Social Security Act',
    prompt: 'Which cornerstone Second New Deal law created federal old-age pensions and unemployment insurance in 1935?',
    options: [
      'The Social Security Act',
      'The Civilian Conservation Corps Act',
      'The Tennessee Valley Authority Act',
      'The Emergency Banking Relief Act',
    ],
    correctIndex: 0,
    explanation:
      'Signed by Franklin D. Roosevelt in August 1935, the Social Security Act established a permanent federal social safety net for retirees, unemployed workers, and dependent families.',
  },
  {
    id: 'ww-6',
    era: 'worldWars',
    year: '1941',
    topic: 'Pearl Harbor',
    prompt: 'What event on December 7, 1941 ended American neutrality and brought the United States directly into World War II?',
    options: [
      'Japan’s surprise military attack on the U.S. naval base at Pearl Harbor, Hawaii',
      'Germany’s invasion of France and the evacuation at Dunkirk',
      'The passage of the Lend-Lease Act aiding Great Britain',
      'Italy’s military campaign across North Africa',
    ],
    correctIndex: 0,
    explanation:
      'Killing more than 2,400 Americans and damaging the U.S. Pacific Fleet, the attack on Pearl Harbor prompted Congress to declare war on Japan on December 8, 1941, followed by Germany and Italy’s declarations.',
  },
  {
    id: 'ww-7',
    era: 'worldWars',
    year: '1942',
    topic: 'Battle of Midway',
    prompt: 'Why was the June 1942 Battle of Midway considered the decisive turning point of the Pacific Theater in WWII?',
    options: [
      'U.S. forces sank four Japanese fleet aircraft carriers, halting Japan’s offensive expansion',
      'Allied troops liberated the Philippine archipelago in a single amphibious landing',
      'The Soviet Union opened a second front against Japan in Manchuria',
      'Japan signed an armistice surrendering its outer Pacific islands',
    ],
    correctIndex: 0,
    explanation:
      'Aided by U.S. naval codebreakers who anticipated the ambush, American carrier aircraft crippled Japan’s carrier strike force, shifting strategic initiative in the Pacific to the Allies.',
  },
  {
    id: 'ww-8',
    era: 'worldWars',
    year: '1944',
    topic: 'D-Day & GI Bill',
    prompt: 'What major military operation took place on June 6, 1944, opening the Allied Western Front in Europe?',
    options: [
      'Operation Overlord—the D-Day amphibious landings in Normandy, France',
      'Operation Torch—the Allied invasion of French North Africa',
      'The Battle of the Bulge across Belgium’s Ardennes Forest',
      'Operation Market Garden in the Netherlands',
    ],
    correctIndex: 0,
    explanation:
      'Commanded by General Dwight D. Eisenhower, D-Day was the largest amphibious invasion in history, establishing a Western European foothold that accelerated the defeat of Nazi Germany in May 1945.',
  },

  // 6. Cold War & Modern Era (1946–Present)
  {
    id: 'cw-1',
    era: 'coldWar',
    year: '1948',
    topic: 'Marshall Plan',
    prompt: 'What strategic objective guided the U.S. Marshall Plan (European Recovery Program) launched in 1948?',
    options: [
      'Rebuilding Western European economies to foster stability and contain the spread of communism',
      'Creating a unified European military command under United Nations control',
      'Collecting war reparations from both Axis and Allied European nations',
      'Financing the decolonization of British and French territories in Asia',
    ],
    correctIndex: 0,
    explanation:
      'Channeling over $12 billion in economic assistance to Western Europe, the Marshall Plan revived industrial output, strengthened democratic allies, and anchored America’s Cold War containment strategy.',
  },
  {
    id: 'cw-2',
    era: 'coldWar',
    year: '1954',
    topic: 'Brown v. Board of Education',
    prompt: 'What did the U.S. Supreme Court unanimously rule in Brown v. Board of Education of Topeka (1954)?',
    options: [
      'State-mandated racial segregation in public schools is inherently unequal and unconstitutional',
      'Public schools may remain segregated so long as per-pupil funding is identical',
      'States must provide free university tuition to all low-income students',
      'Federal troops must oversee every local school board election nationwide',
    ],
    correctIndex: 0,
    explanation:
      'Argued by NAACP attorney Thurgood Marshall and authored by Chief Justice Earl Warren, Brown dismantled the legal basis of Plessy v. Ferguson in public education and catalyzed the Civil Rights Movement.',
  },
  {
    id: 'cw-3',
    era: 'coldWar',
    year: '1962',
    topic: 'Cuban Missile Crisis',
    prompt: 'How did President John F. Kennedy respond initially in October 1962 after U.S. reconnaissance discovered Soviet nuclear missiles in Cuba?',
    options: [
      'By imposing a naval "quarantine" (blockade) around Cuba while negotiating missile removal with Moscow',
      'By launching an immediate full-scale amphibious invasion of Havana',
      'By withdrawing U.S. forces from West Berlin to appease Nikita Khrushchev',
      'By severing diplomatic relations with NATO allies in Western Europe',
    ],
    correctIndex: 0,
    explanation:
      'During the 13-day standoff—the closest the Cold War came to nuclear war—Kennedy and Khrushchev reached a settlement removing Soviet missiles from Cuba in exchange for a non-invasion pledge and removal of U.S. Jupiter missiles from Turkey.',
  },
  {
    id: 'cw-4',
    era: 'coldWar',
    year: '1964',
    topic: 'Civil Rights Act of 1964',
    prompt: 'What broad forms of discrimination did the landmark Civil Rights Act of 1964 outlaw?',
    options: [
      'Discrimination in public accommodations and employment based on race, color, religion, sex, or national origin',
      'Only racial segregation on interstate bus and rail lines',
      'Age-based hiring rules for federal civil service workers',
      'State residency requirements for municipal voter registration',
    ],
    correctIndex: 0,
    explanation:
      'Signed by President Lyndon B. Johnson on July 2, 1964, the Civil Rights Act ended legal Jim Crow segregation in public facilities and created the Equal Employment Opportunity Commission (EEOC).',
  },
  {
    id: 'cw-5',
    era: 'coldWar',
    year: '1965',
    topic: 'Voting Rights Act of 1965',
    prompt: 'Which disenfranchising barriers did the Voting Rights Act of 1965 directly abolish?',
    options: [
      'Discriminatory literacy tests and arbitrary local obstacles blocking Black voter registration',
      'The Electoral College allocation of state electors',
      'Party primary elections in states with single-party dominance',
      'Citizenship requirements for local municipal ballots',
    ],
    correctIndex: 0,
    explanation:
      'Inspired by marches from Selma to Montgomery, the Voting Rights Act authorized federal examiners and preclearance oversight, rapidly increasing African American voter registration across the South.',
  },
  {
    id: 'cw-6',
    era: 'coldWar',
    year: '1969',
    topic: 'Apollo 11 Moon Landing',
    prompt: 'Which NASA mission achieved the first crewed landing on the Moon on July 20, 1969?',
    options: ['Apollo 11', 'Gemini 12', 'Apollo 8', 'Mercury-Atlas 6'],
    correctIndex: 0,
    explanation:
      'Astronauts Neil Armstrong and Buzz Aldrin walked on the lunar surface while Michael Collins orbited above, fulfilling President Kennedy’s 1961 Space Race goal before the end of the decade.',
  },
  {
    id: 'cw-7',
    era: 'coldWar',
    year: '1974',
    topic: 'Watergate Scandal',
    prompt: 'What constitutional crisis led President Richard Nixon to become the first U.S. president to resign in August 1974?',
    options: [
      'The Watergate cover-up and Supreme Court ruling requiring release of Oval Office tape recordings',
      'The Senate’s conviction following impeachment over the Iran-Contra affair',
      'A congressional refusal to fund the Vietnam peace accords',
      'A dispute over the ratification of the 26th Amendment',
    ],
    correctIndex: 0,
    explanation:
      'After United States v. Nixon forced disclosure of tapes proving obstruction of justice in the 1972 DNC break-in cover-up, Nixon resigned facing near-certain impeachment and removal.',
  },
  {
    id: 'cw-8',
    era: 'coldWar',
    year: '1991',
    topic: 'End of the Cold War',
    prompt: 'Which December 1991 geopolitical event formally brought the four-decade Cold War to an end?',
    options: [
      'The formal dissolution of the Soviet Union into fifteen independent republics',
      'The signing of the Strategic Arms Limitation Treaty (SALT I)',
      'The reunification of Vietnam under a single government',
      'The formation of the North Atlantic Treaty Organization (NATO)',
    ],
    correctIndex: 0,
    explanation:
      'Following the 1989 fall of the Berlin Wall and Mikhail Gorbachev’s reforms, the USSR dissolved on December 26, 1991, ending the bipolar U.S.–Soviet rivalry that shaped postwar global politics.',
  },
] as const;

export const DOCUMENT_MATCH_ITEMS: readonly DocumentMatchItem[] = [
  // Colonial (4)
  {
    id: 'doc-1',
    era: 'colonial',
    year: '1607',
    title: 'Founding of Jamestown',
    clue: 'Virginia Company settlers establish England’s first permanent North American colony.',
    distractorYears: ['1587', '1619', '1620'],
    explanation: 'Jamestown was established in May 1607 along the James River in Virginia.',
  },
  {
    id: 'doc-2',
    era: 'colonial',
    year: '1620',
    title: 'Mayflower Compact',
    clue: 'Pilgrim settlers draft a self-governance agreement aboard ship before landing at Plymouth.',
    distractorYears: ['1607', '1630', '1649'],
    explanation: 'Signed on November 11, 1620 (Old Style), the Mayflower Compact bound Plymouth colonists to consent-based rule.',
  },
  {
    id: 'doc-3',
    era: 'colonial',
    year: '1754',
    title: 'Albany Plan of Union',
    clue: 'Benjamin Franklin proposes a grand colonial council for shared defense at the Albany Congress.',
    distractorYears: ['1733', '1763', '1774'],
    explanation: 'Proposed in 1754 at the outbreak of the French and Indian War, the plan was the earliest major blueprint for intercolonial union.',
  },
  {
    id: 'doc-4',
    era: 'colonial',
    year: '1763',
    title: 'Treaty of Paris & Royal Proclamation',
    clue: 'Britain wins French mainland territories east of the Mississippi and restricts settlement past the Appalachians.',
    distractorYears: ['1754', '1765', '1783'],
    explanation: 'Both the Treaty of Paris ending the Seven Years’ War and the Royal Proclamation Line took effect in 1763.',
  },

  // Revolution (4)
  {
    id: 'doc-5',
    era: 'revolution',
    year: '1765',
    title: 'Stamp Act',
    clue: 'Parliament levies the first direct internal tax on newspapers, legal forms, and playing cards in the colonies.',
    distractorYears: ['1763', '1770', '1773'],
    explanation: 'Enacted in March 1765, the Stamp Act sparked the Stamp Act Congress and widespread colonial boycotts.',
  },
  {
    id: 'doc-6',
    era: 'revolution',
    year: '1776',
    title: 'Declaration of Independence',
    clue: 'The Second Continental Congress adopts Thomas Jefferson’s formal assertion of American independence.',
    distractorYears: ['1774', '1775', '1781'],
    explanation: 'Adopted on July 4, 1776 in Philadelphia, the Declaration announced the birth of the United States.',
  },
  {
    id: 'doc-7',
    era: 'revolution',
    year: '1787',
    title: 'Drafting of the U.S. Constitution',
    clue: 'Delegates in Philadelphia replace the Articles of Confederation with a federal constitutional framework.',
    distractorYears: ['1781', '1783', '1791'],
    explanation: 'The Constitutional Convention drafted and signed the U.S. Constitution on September 17, 1787.',
  },
  {
    id: 'doc-8',
    era: 'revolution',
    year: '1791',
    title: 'Ratification of the Bill of Rights',
    clue: 'The first ten constitutional amendments guaranteeing core civil liberties take legal effect.',
    distractorYears: ['1787', '1789', '1798'],
    explanation: 'Proposed by Congress in 1789, the Bill of Rights achieved final state ratification on December 15, 1791.',
  },

  // Westward Expansion & Civil War (4)
  {
    id: 'doc-9',
    era: 'civilWar',
    year: '1803',
    title: 'Louisiana Purchase & Marbury v. Madison',
    clue: 'The U.S. doubles its territory from France in the same year the Supreme Court affirms judicial review.',
    distractorYears: ['1800', '1812', '1820'],
    explanation: 'Both the landmark Marbury v. Madison ruling (February) and the Louisiana Purchase treaty (April) occurred in 1803.',
  },
  {
    id: 'doc-10',
    era: 'civilWar',
    year: '1820',
    title: 'Missouri Compromise',
    clue: 'Congress pairs Missouri and Maine’s statehood and draws the 36°30′ slavery boundary line.',
    distractorYears: ['1812', '1830', '1850'],
    explanation: 'Enacted in March 1820, the Missouri Compromise balanced slave and free states in the Senate.',
  },
  {
    id: 'doc-11',
    era: 'civilWar',
    year: '1863',
    title: 'Emancipation Proclamation',
    clue: 'President Abraham Lincoln issues an executive order freeing enslaved people in rebelling Confederate states.',
    distractorYears: ['1861', '1865', '1868'],
    explanation: 'Taking effect on January 1, 1863, the Emancipation Proclamation reshaped Union war goals and enabled Black military enlistment.',
  },
  {
    id: 'doc-12',
    era: 'civilWar',
    year: '1865',
    title: '13th Amendment Ratified',
    clue: 'Constitutional amendment permanently abolishing slavery and involuntary servitude across the entire United States.',
    distractorYears: ['1863', '1868', '1870'],
    explanation: 'Ratified in December 1865 after the Civil War ended, the 13th Amendment completed legal abolition nationwide.',
  },

  // Gilded Age & Progressive Era (4)
  {
    id: 'doc-13',
    era: 'gilded',
    year: '1882',
    title: 'Chinese Exclusion Act',
    clue: 'Congress signs the first major federal immigration ban targeting a specific nationality.',
    distractorYears: ['1877', '1887', '1892'],
    explanation: 'Signed by President Chester A. Arthur on May 6, 1882, the law suspended Chinese labor immigration for ten years and was repeatedly extended.',
  },
  {
    id: 'doc-14',
    era: 'gilded',
    year: '1890',
    title: 'Sherman Antitrust Act',
    clue: 'First federal law prohibiting monopolistic trusts and conspiracies in restraint of interstate commerce.',
    distractorYears: ['1887', '1896', '1906'],
    explanation: 'Enacted in July 1890, the Sherman Antitrust Act laid the legal foundation for modern U.S. competition policy.',
  },
  {
    id: 'doc-15',
    era: 'gilded',
    year: '1896',
    title: 'Plessy v. Ferguson',
    clue: 'Supreme Court decision upholding state segregation laws under the "separate but equal" standard.',
    distractorYears: ['1883', '1890', '1904'],
    explanation: 'Decided in May 1896, Plessy v. Ferguson legally entrenched Jim Crow segregation across the South.',
  },
  {
    id: 'doc-16',
    era: 'gilded',
    year: '1906',
    title: 'Pure Food and Drug Act',
    clue: 'Progressive Era consumer protection law regulating food labeling, sanitation, and patent medicines.',
    distractorYears: ['1898', '1901', '1913'],
    explanation: 'Signed by Theodore Roosevelt on June 30, 1906, the law paved the way for the modern Food and Drug Administration (FDA).',
  },

  // World Wars & Great Depression (4)
  {
    id: 'doc-17',
    era: 'worldWars',
    year: '1917',
    title: 'U.S. Declaration of War in WWI',
    clue: 'Following submarine attacks and the Zimmermann Telegram, Congress declares war on Germany.',
    distractorYears: ['1914', '1915', '1919'],
    explanation: 'Congress formally declared war on April 6, 1917, sending the American Expeditionary Forces to Europe.',
  },
  {
    id: 'doc-18',
    era: 'worldWars',
    year: '1920',
    title: '19th Amendment Ratified',
    clue: 'Constitutional amendment securing women’s voting rights across the United States.',
    distractorYears: ['1913', '1918', '1924'],
    explanation: 'Certified on August 26, 1920 after Tennessee’s decisive vote, the 19th Amendment capped decades of women’s suffrage organizing.',
  },
  {
    id: 'doc-19',
    era: 'worldWars',
    year: '1935',
    title: 'Social Security Act',
    clue: 'Second New Deal statute establishing federal retirement pensions and unemployment insurance.',
    distractorYears: ['1929', '1933', '1938'],
    explanation: 'Signed by President Franklin D. Roosevelt on August 14, 1935, Social Security became the centerpiece of the American welfare state.',
  },
  {
    id: 'doc-20',
    era: 'worldWars',
    year: '1944',
    title: 'D-Day (Operation Overlord)',
    clue: 'Allied forces launch the massive June 6 amphibious invasion on the beaches of Normandy, France.',
    distractorYears: ['1941', '1942', '1945'],
    explanation: 'On June 6, 1944, more than 156,000 Allied troops landed in Normandy, opening the decisive Western Front in Europe.',
  },

  // Cold War & Modern Era (4)
  {
    id: 'doc-21',
    era: 'coldWar',
    year: '1948',
    title: 'Marshall Plan Enacted',
    clue: 'U.S. economic recovery program begins delivering over $12 billion to rebuild Western Europe.',
    distractorYears: ['1945', '1950', '1954'],
    explanation: 'Signed into law by President Harry S. Truman in April 1948, the Marshall Plan accelerated postwar European recovery.',
  },
  {
    id: 'doc-22',
    era: 'coldWar',
    year: '1954',
    title: 'Brown v. Board of Education',
    clue: 'Unanimous Supreme Court ruling declaring racial segregation in public schools unconstitutional.',
    distractorYears: ['1948', '1957', '1964'],
    explanation: 'Decided on May 17, 1954, Brown v. Board overturned "separate but equal" in public education.',
  },
  {
    id: 'doc-23',
    era: 'coldWar',
    year: '1964',
    title: 'Civil Rights Act',
    clue: 'Landmark federal statute banning discrimination by race, color, religion, sex, or national origin.',
    distractorYears: ['1954', '1962', '1968'],
    explanation: 'Signed into law on July 2, 1964, the Civil Rights Act dismantled legal segregation in public accommodations and workplaces.',
  },
  {
    id: 'doc-24',
    era: 'coldWar',
    year: '1969',
    title: 'Apollo 11 Moon Landing',
    clue: 'NASA astronauts Neil Armstrong and Buzz Aldrin become the first humans to walk on the Moon.',
    distractorYears: ['1961', '1965', '1972'],
    explanation: 'Apollo 11 touched down at Tranquility Base on July 20, 1969, achieving a historic milestone of the Space Race.',
  },
] as const;

export function getAvailablePoolCount(selectedEras: readonly EraId[], mode: QuizMode): number {
  const eraSet = new Set(selectedEras);
  if (mode === 'standard') {
    return HISTORY_QUESTIONS.filter((q) => eraSet.has(q.era)).length;
  }
  return DOCUMENT_MATCH_ITEMS.filter((item) => eraSet.has(item.era)).length;
}

export function buildQuizDeck(
  selectedEras: readonly EraId[],
  requestedCount: number,
  mode: QuizMode
): ActiveQuestion[] {
  const eraSet = new Set(selectedEras);

  if (mode === 'standard') {
    const filtered = HISTORY_QUESTIONS.filter((q) => eraSet.has(q.era));
    const picked = shuffle(filtered).slice(0, Math.min(requestedCount, filtered.length));
    return picked.map((q) => {
      const tagged = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
      const shuffledOptions = shuffle(tagged);
      return {
        id: q.id,
        era: q.era,
        year: q.year,
        topic: q.topic,
        prompt: q.prompt,
        options: shuffledOptions.map((o) => o.text),
        correctIndex: shuffledOptions.findIndex((o) => o.isCorrect),
        explanation: q.explanation,
        mode: 'standard',
      };
    });
  }

  const filtered = DOCUMENT_MATCH_ITEMS.filter((item) => eraSet.has(item.era));
  const picked = shuffle(filtered).slice(0, Math.min(requestedCount, filtered.length));
  return picked.map((item) => {
    const tagged = [
      { text: item.year, isCorrect: true },
      ...item.distractorYears.map((yr) => ({ text: yr, isCorrect: false })),
    ];
    const shuffledYears = shuffle(tagged);
    return {
      id: item.id,
      era: item.era,
      year: item.year,
      topic: item.title,
      prompt: `${item.title} — ${item.clue}`,
      options: shuffledYears.map((o) => o.text),
      correctIndex: shuffledYears.findIndex((o) => o.isCorrect),
      explanation: item.explanation,
      mode: 'yearMatch',
    };
  });
}

export function buildReviewDeck(missedQuestions: readonly ActiveQuestion[]): ActiveQuestion[] {
  return shuffle(missedQuestions).map((q) => {
    const tagged = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
    const shuffledOptions = shuffle(tagged);
    return {
      ...q,
      options: shuffledOptions.map((o) => o.text),
      correctIndex: shuffledOptions.findIndex((o) => o.isCorrect),
    };
  });
}
