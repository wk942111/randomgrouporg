export type CollegeRegion = 'northeast' | 'midwest' | 'south' | 'west' | 'international';
export type CollegeControl = 'public' | 'private';
export type CollegeSize = 'small' | 'medium' | 'large';
export type CollegeConference =
  | 'sec'
  | 'bigTen'
  | 'acc'
  | 'big12'
  | 'ivy'
  | 'ncaaOther'
  | 'liberalArtsD3'
  | 'international';

export type CollegeSpecialtyKey =
  | 'engineeringTech'
  | 'businessFinance'
  | 'liberalArts'
  | 'medicineLifeSci'
  | 'computerAi'
  | 'lawPolicy'
  | 'artsDesign'
  | 'researchGeneral'
  | 'agricultureEnv'
  | 'educationComm';

export interface CollegeRecord {
  id: string;
  name: string;
  city: string;
  stateOrCountry: string;
  region: CollegeRegion;
  control: CollegeControl;
  size: CollegeSize;
  conference: CollegeConference;
  founded: number;
  specialty: CollegeSpecialtyKey;
  mascot: string;
}

export interface CollegeFilters {
  region: 'all' | CollegeRegion;
  control: 'all' | CollegeControl;
  size: 'all' | CollegeSize;
  conference: 'all' | CollegeConference;
}

type RawCollegeTuple = readonly [
  id: string,
  name: string,
  city: string,
  stateOrCountry: string,
  region: CollegeRegion,
  control: CollegeControl,
  size: CollegeSize,
  conference: CollegeConference,
  founded: number,
  specialty: CollegeSpecialtyKey,
  mascot: string,
];

const RAW_COLLEGES: readonly RawCollegeTuple[] = [
  // ======================== NORTHEAST (CT, ME, MA, NH, NJ, NY, PA, RI, VT) ========================
  ['harvard', 'Harvard University', 'Cambridge', 'MA', 'northeast', 'private', 'large', 'ivy', 1636, 'lawPolicy', 'Crimson'],
  ['mit', 'Massachusetts Institute of Technology', 'Cambridge', 'MA', 'northeast', 'private', 'medium', 'liberalArtsD3', 1861, 'engineeringTech', 'Engineers'],
  ['tufts', 'Tufts University', 'Medford', 'MA', 'northeast', 'private', 'medium', 'liberalArtsD3', 1852, 'lawPolicy', 'Jumbos'],
  ['bc', 'Boston College', 'Chestnut Hill', 'MA', 'northeast', 'private', 'large', 'acc', 1863, 'businessFinance', 'Eagles'],
  ['bu', 'Boston University', 'Boston', 'MA', 'northeast', 'private', 'large', 'ncaaOther', 1839, 'educationComm', 'Terriers'],
  ['northeastern', 'Northeastern University', 'Boston', 'MA', 'northeast', 'private', 'large', 'ncaaOther', 1898, 'computerAi', 'Huskies'],
  ['umass-amherst', 'University of Massachusetts Amherst', 'Amherst', 'MA', 'northeast', 'public', 'large', 'ncaaOther', 1863, 'computerAi', 'Minutemen'],
  ['williams', 'Williams College', 'Williamstown', 'MA', 'northeast', 'private', 'small', 'liberalArtsD3', 1793, 'liberalArts', 'Ephs'],
  ['amherst', 'Amherst College', 'Amherst', 'MA', 'northeast', 'private', 'small', 'liberalArtsD3', 1821, 'liberalArts', 'Mammoths'],
  ['wellesley', 'Wellesley College', 'Wellesley', 'MA', 'northeast', 'private', 'small', 'liberalArtsD3', 1870, 'liberalArts', 'Blue'],
  ['smith', 'Smith College', 'Northampton', 'MA', 'northeast', 'private', 'small', 'liberalArtsD3', 1871, 'liberalArts', 'Pioneers'],
  ['yale', 'Yale University', 'New Haven', 'CT', 'northeast', 'private', 'medium', 'ivy', 1701, 'lawPolicy', 'Bulldogs'],
  ['uconn', 'University of Connecticut', 'Storrs', 'CT', 'northeast', 'public', 'large', 'ncaaOther', 1881, 'medicineLifeSci', 'Huskies'],
  ['wesleyan', 'Wesleyan University', 'Middletown', 'CT', 'northeast', 'private', 'small', 'liberalArtsD3', 1831, 'artsDesign', 'Cardinals'],
  ['trinity-ct', 'Trinity College', 'Hartford', 'CT', 'northeast', 'private', 'small', 'liberalArtsD3', 1823, 'liberalArts', 'Bantams'],
  ['brown', 'Brown University', 'Providence', 'RI', 'northeast', 'private', 'medium', 'ivy', 1764, 'liberalArts', 'Bears'],
  ['risd', 'Rhode Island School of Design', 'Providence', 'RI', 'northeast', 'private', 'small', 'liberalArtsD3', 1877, 'artsDesign', 'Nads'],
  ['uri', 'University of Rhode Island', 'Kingston', 'RI', 'northeast', 'public', 'large', 'ncaaOther', 1892, 'agricultureEnv', 'Rams'],
  ['dartmouth', 'Dartmouth College', 'Hanover', 'NH', 'northeast', 'private', 'medium', 'ivy', 1769, 'businessFinance', 'Big Green'],
  ['unh', 'University of New Hampshire', 'Durham', 'NH', 'northeast', 'public', 'large', 'ncaaOther', 1866, 'agricultureEnv', 'Wildcats'],
  ['bowdoin', 'Bowdoin College', 'Brunswick', 'ME', 'northeast', 'private', 'small', 'liberalArtsD3', 1794, 'liberalArts', 'Polar Bears'],
  ['colby', 'Colby College', 'Waterville', 'ME', 'northeast', 'private', 'small', 'liberalArtsD3', 1813, 'liberalArts', 'Mules'],
  ['bates', 'Bates College', 'Lewiston', 'ME', 'northeast', 'private', 'small', 'liberalArtsD3', 1855, 'liberalArts', 'Bobcats'],
  ['umaine', 'University of Maine', 'Orono', 'ME', 'northeast', 'public', 'medium', 'ncaaOther', 1865, 'agricultureEnv', 'Black Bears'],
  ['uvm', 'University of Vermont', 'Burlington', 'VT', 'northeast', 'public', 'medium', 'ncaaOther', 1791, 'agricultureEnv', 'Catamounts'],
  ['middlebury', 'Middlebury College', 'Middlebury', 'VT', 'northeast', 'private', 'small', 'liberalArtsD3', 1800, 'liberalArts', 'Panthers'],
  ['princeton', 'Princeton University', 'Princeton', 'NJ', 'northeast', 'private', 'medium', 'ivy', 1746, 'researchGeneral', 'Tigers'],
  ['rutgers', 'Rutgers University–New Brunswick', 'New Brunswick', 'NJ', 'northeast', 'public', 'large', 'bigTen', 1766, 'medicineLifeSci', 'Scarlet Knights'],
  ['stevens', 'Stevens Institute of Technology', 'Hoboken', 'NJ', 'northeast', 'private', 'medium', 'liberalArtsD3', 1870, 'engineeringTech', 'Ducks'],
  ['columbia', 'Columbia University', 'New York', 'NY', 'northeast', 'private', 'large', 'ivy', 1754, 'lawPolicy', 'Lions'],
  ['cornell', 'Cornell University', 'Ithaca', 'NY', 'northeast', 'private', 'large', 'ivy', 1865, 'engineeringTech', 'Big Red'],
  ['nyu', 'New York University', 'New York', 'NY', 'northeast', 'private', 'large', 'liberalArtsD3', 1831, 'artsDesign', 'Violets'],
  ['syracuse', 'Syracuse University', 'Syracuse', 'NY', 'northeast', 'private', 'large', 'acc', 1870, 'educationComm', 'Orange'],
  ['rochester', 'University of Rochester', 'Rochester', 'NY', 'northeast', 'private', 'medium', 'liberalArtsD3', 1850, 'medicineLifeSci', 'Yellowjackets'],
  ['rpi', 'Rensselaer Polytechnic Institute', 'Troy', 'NY', 'northeast', 'private', 'medium', 'liberalArtsD3', 1824, 'engineeringTech', 'Engineers'],
  ['stony-brook', 'Stony Brook University', 'Stony Brook', 'NY', 'northeast', 'public', 'large', 'ncaaOther', 1957, 'computerAi', 'Seawolves'],
  ['ubuffalo', 'University at Buffalo', 'Buffalo', 'NY', 'northeast', 'public', 'large', 'ncaaOther', 1846, 'engineeringTech', 'Bulls'],
  ['binghamton', 'Binghamton University', 'Vestal', 'NY', 'northeast', 'public', 'large', 'ncaaOther', 1946, 'businessFinance', 'Bearcats'],
  ['vassar', 'Vassar College', 'Poughkeepsie', 'NY', 'northeast', 'private', 'small', 'liberalArtsD3', 1861, 'liberalArts', 'Brewers'],
  ['colgate', 'Colgate University', 'Hamilton', 'NY', 'northeast', 'private', 'small', 'ncaaOther', 1819, 'liberalArts', 'Raiders'],
  ['hamilton', 'Hamilton College', 'Clinton', 'NY', 'northeast', 'private', 'small', 'liberalArtsD3', 1812, 'liberalArts', 'Continentals'],
  ['fordham', 'Fordham University', 'Bronx', 'NY', 'northeast', 'private', 'large', 'ncaaOther', 1841, 'businessFinance', 'Rams'],
  ['upenn', 'University of Pennsylvania', 'Philadelphia', 'PA', 'northeast', 'private', 'large', 'ivy', 1740, 'businessFinance', 'Quakers'],
  ['cmu', 'Carnegie Mellon University', 'Pittsburgh', 'PA', 'northeast', 'private', 'large', 'liberalArtsD3', 1900, 'computerAi', 'Tartans'],
  ['penn-state', 'Pennsylvania State University', 'University Park', 'PA', 'northeast', 'public', 'large', 'bigTen', 1855, 'engineeringTech', 'Nittany Lions'],
  ['pitt', 'University of Pittsburgh', 'Pittsburgh', 'PA', 'northeast', 'public', 'large', 'acc', 1787, 'medicineLifeSci', 'Panthers'],
  ['swarthmore', 'Swarthmore College', 'Swarthmore', 'PA', 'northeast', 'private', 'small', 'liberalArtsD3', 1864, 'liberalArts', 'Garnet'],
  ['haverford', 'Haverford College', 'Haverford', 'PA', 'northeast', 'private', 'small', 'liberalArtsD3', 1833, 'liberalArts', 'Fords'],
  ['lehigh', 'Lehigh University', 'Bethlehem', 'PA', 'northeast', 'private', 'medium', 'ncaaOther', 1865, 'engineeringTech', 'Mountain Hawks'],
  ['villanova', 'Villanova University', 'Villanova', 'PA', 'northeast', 'private', 'medium', 'ncaaOther', 1842, 'businessFinance', 'Wildcats'],
  ['drexel', 'Drexel University', 'Philadelphia', 'PA', 'northeast', 'private', 'large', 'ncaaOther', 1891, 'engineeringTech', 'Dragons'],

  // ======================== MIDWEST (IL, IN, IA, KS, MI, MN, MO, NE, ND, OH, SD, WI) ========================
  ['uchicago', 'University of Chicago', 'Chicago', 'IL', 'midwest', 'private', 'large', 'liberalArtsD3', 1890, 'businessFinance', 'Maroons'],
  ['northwestern', 'Northwestern University', 'Evanston', 'IL', 'midwest', 'private', 'large', 'bigTen', 1851, 'educationComm', 'Wildcats'],
  ['uiuc', 'University of Illinois Urbana-Champaign', 'Champaign', 'IL', 'midwest', 'public', 'large', 'bigTen', 1867, 'computerAi', 'Fighting Illini'],
  ['uic', 'University of Illinois Chicago', 'Chicago', 'IL', 'midwest', 'public', 'large', 'ncaaOther', 1982, 'medicineLifeSci', 'Flames'],
  ['notre-dame', 'University of Notre Dame', 'Notre Dame', 'IN', 'midwest', 'private', 'medium', 'acc', 1842, 'businessFinance', 'Fighting Irish'],
  ['purdue', 'Purdue University', 'West Lafayette', 'IN', 'midwest', 'public', 'large', 'bigTen', 1869, 'engineeringTech', 'Boilermakers'],
  ['iu-bloomington', 'Indiana University Bloomington', 'Bloomington', 'IN', 'midwest', 'public', 'large', 'bigTen', 1820, 'businessFinance', 'Hoosiers'],
  ['rose-hulman', 'Rose-Hulman Institute of Technology', 'Terre Haute', 'IN', 'midwest', 'private', 'small', 'liberalArtsD3', 1874, 'engineeringTech', 'Fightin Engineers'],
  ['umich', 'University of Michigan', 'Ann Arbor', 'MI', 'midwest', 'public', 'large', 'bigTen', 1817, 'researchGeneral', 'Wolverines'],
  ['msu', 'Michigan State University', 'East Lansing', 'MI', 'midwest', 'public', 'large', 'bigTen', 1855, 'agricultureEnv', 'Spartans'],
  ['michigan-tech', 'Michigan Technological University', 'Houghton', 'MI', 'midwest', 'public', 'medium', 'ncaaOther', 1885, 'engineeringTech', 'Huskies'],
  ['osu', 'The Ohio State University', 'Columbus', 'OH', 'midwest', 'public', 'large', 'bigTen', 1870, 'researchGeneral', 'Buckeyes'],
  ['case-western', 'Case Western Reserve University', 'Cleveland', 'OH', 'midwest', 'private', 'medium', 'liberalArtsD3', 1826, 'medicineLifeSci', 'Spartans'],
  ['cincinnati', 'University of Cincinnati', 'Cincinnati', 'OH', 'midwest', 'public', 'large', 'big12', 1819, 'artsDesign', 'Bearcats'],
  ['oberlin', 'Oberlin College', 'Oberlin', 'OH', 'midwest', 'private', 'small', 'liberalArtsD3', 1833, 'artsDesign', 'Yeomen'],
  ['kenyon', 'Kenyon College', 'Gambier', 'OH', 'midwest', 'private', 'small', 'liberalArtsD3', 1824, 'liberalArts', 'Owls'],
  ['miami-oh', 'Miami University', 'Oxford', 'OH', 'midwest', 'public', 'large', 'ncaaOther', 1809, 'businessFinance', 'RedHawks'],
  ['uw-madison', 'University of Wisconsin–Madison', 'Madison', 'WI', 'midwest', 'public', 'large', 'bigTen', 1848, 'researchGeneral', 'Badgers'],
  ['marquette', 'Marquette University', 'Milwaukee', 'WI', 'midwest', 'private', 'medium', 'ncaaOther', 1881, 'medicineLifeSci', 'Golden Eagles'],
  ['umn', 'University of Minnesota Twin Cities', 'Minneapolis', 'MN', 'midwest', 'public', 'large', 'bigTen', 1851, 'engineeringTech', 'Golden Gophers'],
  ['carleton', 'Carleton College', 'Northfield', 'MN', 'midwest', 'private', 'small', 'liberalArtsD3', 1866, 'liberalArts', 'Knights'],
  ['macalester', 'Macalester College', 'Saint Paul', 'MN', 'midwest', 'private', 'small', 'liberalArtsD3', 1874, 'lawPolicy', 'Scots'],
  ['uiowa', 'University of Iowa', 'Iowa City', 'IA', 'midwest', 'public', 'large', 'bigTen', 1847, 'artsDesign', 'Hawkeyes'],
  ['iastate', 'Iowa State University', 'Ames', 'IA', 'midwest', 'public', 'large', 'big12', 1858, 'agricultureEnv', 'Cyclones'],
  ['grinnell', 'Grinnell College', 'Grinnell', 'IA', 'midwest', 'private', 'small', 'liberalArtsD3', 1846, 'liberalArts', 'Pioneers'],
  ['washu', 'Washington University in St. Louis', 'St. Louis', 'MO', 'midwest', 'private', 'large', 'liberalArtsD3', 1853, 'medicineLifeSci', 'Bears'],
  ['mizzou', 'University of Missouri', 'Columbia', 'MO', 'midwest', 'public', 'large', 'sec', 1839, 'educationComm', 'Tigers'],
  ['ku', 'University of Kansas', 'Lawrence', 'KS', 'midwest', 'public', 'large', 'big12', 1865, 'medicineLifeSci', 'Jayhawks'],
  ['ksu', 'Kansas State University', 'Manhattan', 'KS', 'midwest', 'public', 'large', 'big12', 1863, 'agricultureEnv', 'Wildcats'],
  ['unl', 'University of Nebraska–Lincoln', 'Lincoln', 'NE', 'midwest', 'public', 'large', 'bigTen', 1869, 'agricultureEnv', 'Cornhuskers'],
  ['creighton', 'Creighton University', 'Omaha', 'NE', 'midwest', 'private', 'medium', 'ncaaOther', 1878, 'medicineLifeSci', 'Bluejays'],
  ['ndsu', 'North Dakota State University', 'Fargo', 'ND', 'midwest', 'public', 'medium', 'ncaaOther', 1890, 'agricultureEnv', 'Bison'],
  ['und', 'University of North Dakota', 'Grand Forks', 'ND', 'midwest', 'public', 'medium', 'ncaaOther', 1883, 'engineeringTech', 'Fighting Hawks'],
  ['usd', 'University of South Dakota', 'Vermillion', 'SD', 'midwest', 'public', 'medium', 'ncaaOther', 1862, 'lawPolicy', 'Coyotes'],
  ['sdsu-sd', 'South Dakota State University', 'Brookings', 'SD', 'midwest', 'public', 'medium', 'ncaaOther', 1881, 'agricultureEnv', 'Jackrabbits'],

  // ======================== SOUTH (AL, AR, DE, DC, FL, GA, KY, LA, MD, MS, NC, OK, SC, TN, TX, VA, WV) ========================
  ['jhu', 'Johns Hopkins University', 'Baltimore', 'MD', 'south', 'private', 'large', 'liberalArtsD3', 1876, 'medicineLifeSci', 'Blue Jays'],
  ['umd', 'University of Maryland, College Park', 'College Park', 'MD', 'south', 'public', 'large', 'bigTen', 1856, 'computerAi', 'Terrapins'],
  ['usna', 'United States Naval Academy', 'Annapolis', 'MD', 'south', 'public', 'small', 'ncaaOther', 1845, 'engineeringTech', 'Midshipmen'],
  ['udel', 'University of Delaware', 'Newark', 'DE', 'south', 'public', 'large', 'ncaaOther', 1743, 'engineeringTech', 'Fightin Blue Hens'],
  ['georgetown', 'Georgetown University', 'Washington', 'DC', 'south', 'private', 'large', 'ncaaOther', 1789, 'lawPolicy', 'Hoyas'],
  ['gwu', 'George Washington University', 'Washington', 'DC', 'south', 'private', 'large', 'ncaaOther', 1821, 'lawPolicy', 'Revolutionaries'],
  ['howard', 'Howard University', 'Washington', 'DC', 'south', 'private', 'medium', 'ncaaOther', 1867, 'lawPolicy', 'Bison'],
  ['uva', 'University of Virginia', 'Charlottesville', 'VA', 'south', 'public', 'large', 'acc', 1819, 'businessFinance', 'Cavaliers'],
  ['vt', 'Virginia Tech', 'Blacksburg', 'VA', 'south', 'public', 'large', 'acc', 1872, 'engineeringTech', 'Hokies'],
  ['wm', 'William & Mary', 'Williamsburg', 'VA', 'south', 'public', 'medium', 'ncaaOther', 1693, 'lawPolicy', 'Tribe'],
  ['wash-lee', 'Washington and Lee University', 'Lexington', 'VA', 'south', 'private', 'small', 'liberalArtsD3', 1749, 'liberalArts', 'Generals'],
  ['wvu', 'West Virginia University', 'Morgantown', 'WV', 'south', 'public', 'large', 'big12', 1867, 'engineeringTech', 'Mountaineers'],
  ['duke', 'Duke University', 'Durham', 'NC', 'south', 'private', 'large', 'acc', 1838, 'medicineLifeSci', 'Blue Devils'],
  ['unc', 'University of North Carolina at Chapel Hill', 'Chapel Hill', 'NC', 'south', 'public', 'large', 'acc', 1789, 'medicineLifeSci', 'Tar Heels'],
  ['ncsu', 'North Carolina State University', 'Raleigh', 'NC', 'south', 'public', 'large', 'acc', 1887, 'engineeringTech', 'Wolfpack'],
  ['wake-forest', 'Wake Forest University', 'Winston-Salem', 'NC', 'south', 'private', 'medium', 'acc', 1834, 'businessFinance', 'Demon Deacons'],
  ['davidson', 'Davidson College', 'Davidson', 'NC', 'south', 'private', 'small', 'ncaaOther', 1837, 'liberalArts', 'Wildcats'],
  ['clemson', 'Clemson University', 'Clemson', 'SC', 'south', 'public', 'large', 'acc', 1889, 'engineeringTech', 'Tigers'],
  ['usc-sc', 'University of South Carolina', 'Columbia', 'SC', 'south', 'public', 'large', 'sec', 1801, 'businessFinance', 'Gamecocks'],
  ['gatech', 'Georgia Institute of Technology', 'Atlanta', 'GA', 'south', 'public', 'large', 'acc', 1885, 'engineeringTech', 'Yellow Jackets'],
  ['emory', 'Emory University', 'Atlanta', 'GA', 'south', 'private', 'large', 'liberalArtsD3', 1836, 'medicineLifeSci', 'Eagles'],
  ['uga', 'University of Georgia', 'Athens', 'GA', 'south', 'public', 'large', 'sec', 1785, 'businessFinance', 'Bulldogs'],
  ['spelman', 'Spelman College', 'Atlanta', 'GA', 'south', 'private', 'small', 'liberalArtsD3', 1881, 'liberalArts', 'Jaguars'],
  ['uf', 'University of Florida', 'Gainesville', 'FL', 'south', 'public', 'large', 'sec', 1853, 'researchGeneral', 'Gators'],
  ['fsu', 'Florida State University', 'Tallahassee', 'FL', 'south', 'public', 'large', 'acc', 1851, 'artsDesign', 'Seminoles'],
  ['umiami', 'University of Miami', 'Coral Gables', 'FL', 'south', 'private', 'large', 'acc', 1925, 'medicineLifeSci', 'Hurricanes'],
  ['ucf', 'University of Central Florida', 'Orlando', 'FL', 'south', 'public', 'large', 'big12', 1963, 'engineeringTech', 'Knights'],
  ['usf', 'University of South Florida', 'Tampa', 'FL', 'south', 'public', 'large', 'ncaaOther', 1956, 'medicineLifeSci', 'Bulls'],
  ['vanderbilt', 'Vanderbilt University', 'Nashville', 'TN', 'south', 'private', 'medium', 'sec', 1873, 'medicineLifeSci', 'Commodores'],
  ['utk', 'University of Tennessee, Knoxville', 'Knoxville', 'TN', 'south', 'public', 'large', 'sec', 1794, 'businessFinance', 'Volunteers'],
  ['rhodes', 'Rhodes College', 'Memphis', 'TN', 'south', 'private', 'small', 'liberalArtsD3', 1848, 'liberalArts', 'Lynx'],
  ['uky', 'University of Kentucky', 'Lexington', 'KY', 'south', 'public', 'large', 'sec', 1865, 'medicineLifeSci', 'Wildcats'],
  ['louisville', 'University of Louisville', 'Louisville', 'KY', 'south', 'public', 'large', 'acc', 1798, 'medicineLifeSci', 'Cardinals'],
  ['bama', 'University of Alabama', 'Tuscaloosa', 'AL', 'south', 'public', 'large', 'sec', 1831, 'businessFinance', 'Crimson Tide'],
  ['auburn', 'Auburn University', 'Auburn', 'AL', 'south', 'public', 'large', 'sec', 1856, 'engineeringTech', 'Tigers'],
  ['ole-miss', 'University of Mississippi', 'Oxford', 'MS', 'south', 'public', 'large', 'sec', 1848, 'lawPolicy', 'Rebels'],
  ['msstate', 'Mississippi State University', 'Starkville', 'MS', 'south', 'public', 'large', 'sec', 1878, 'agricultureEnv', 'Bulldogs'],
  ['lsu', 'Louisiana State University', 'Baton Rouge', 'LA', 'south', 'public', 'large', 'sec', 1860, 'agricultureEnv', 'Tigers'],
  ['tulane', 'Tulane University', 'New Orleans', 'LA', 'south', 'private', 'medium', 'ncaaOther', 1834, 'medicineLifeSci', 'Green Wave'],
  ['uark', 'University of Arkansas', 'Fayetteville', 'AR', 'south', 'public', 'large', 'sec', 1871, 'businessFinance', 'Razorbacks'],
  ['ou', 'University of Oklahoma', 'Norman', 'OK', 'south', 'public', 'large', 'sec', 1890, 'engineeringTech', 'Sooners'],
  ['okstate', 'Oklahoma State University', 'Stillwater', 'OK', 'south', 'public', 'large', 'big12', 1890, 'agricultureEnv', 'Cowboys'],
  ['rice', 'Rice University', 'Houston', 'TX', 'south', 'private', 'medium', 'ncaaOther', 1912, 'engineeringTech', 'Owls'],
  ['ut-austin', 'University of Texas at Austin', 'Austin', 'TX', 'south', 'public', 'large', 'sec', 1883, 'computerAi', 'Longhorns'],
  ['tamu', 'Texas A&M University', 'College Station', 'TX', 'south', 'public', 'large', 'sec', 1876, 'engineeringTech', 'Aggies'],
  ['baylor', 'Baylor University', 'Waco', 'TX', 'south', 'private', 'large', 'big12', 1845, 'medicineLifeSci', 'Bears'],
  ['tcu', 'Texas Christian University', 'Fort Worth', 'TX', 'south', 'private', 'medium', 'big12', 1873, 'businessFinance', 'Horned Frogs'],
  ['smu', 'Southern Methodist University', 'Dallas', 'TX', 'south', 'private', 'medium', 'acc', 1911, 'businessFinance', 'Mustangs'],
  ['uhouston', 'University of Houston', 'Houston', 'TX', 'south', 'public', 'large', 'big12', 1927, 'engineeringTech', 'Cougars'],
  ['ttu', 'Texas Tech University', 'Lubbock', 'TX', 'south', 'public', 'large', 'big12', 1923, 'agricultureEnv', 'Red Raiders'],

  // ======================== WEST (AK, AZ, CA, CO, HI, ID, MT, NV, NM, OR, UT, WA, WY) ========================
  ['stanford', 'Stanford University', 'Stanford', 'CA', 'west', 'private', 'large', 'acc', 1885, 'computerAi', 'Cardinal'],
  ['caltech', 'California Institute of Technology', 'Pasadena', 'CA', 'west', 'private', 'small', 'liberalArtsD3', 1891, 'engineeringTech', 'Beavers'],
  ['ucb', 'University of California, Berkeley', 'Berkeley', 'CA', 'west', 'public', 'large', 'acc', 1868, 'computerAi', 'Golden Bears'],
  ['ucla', 'University of California, Los Angeles', 'Los Angeles', 'CA', 'west', 'public', 'large', 'bigTen', 1919, 'researchGeneral', 'Bruins'],
  ['usc-ca', 'University of Southern California', 'Los Angeles', 'CA', 'west', 'private', 'large', 'bigTen', 1880, 'artsDesign', 'Trojans'],
  ['ucsd', 'University of California, San Diego', 'La Jolla', 'CA', 'west', 'public', 'large', 'ncaaOther', 1960, 'medicineLifeSci', 'Tritons'],
  ['ucd', 'University of California, Davis', 'Davis', 'CA', 'west', 'public', 'large', 'ncaaOther', 1905, 'agricultureEnv', 'Aggies'],
  ['ucsb', 'University of California, Santa Barbara', 'Santa Barbara', 'CA', 'west', 'public', 'large', 'ncaaOther', 1891, 'researchGeneral', 'Gauchos'],
  ['uci', 'University of California, Irvine', 'Irvine', 'CA', 'west', 'public', 'large', 'ncaaOther', 1965, 'computerAi', 'Anteaters'],
  ['pomona', 'Pomona College', 'Claremont', 'CA', 'west', 'private', 'small', 'liberalArtsD3', 1887, 'liberalArts', 'Sagehens'],
  ['hmc', 'Harvey Mudd College', 'Claremont', 'CA', 'west', 'private', 'small', 'liberalArtsD3', 1955, 'engineeringTech', 'Stags & Athenas'],
  ['cmc', 'Claremont McKenna College', 'Claremont', 'CA', 'west', 'private', 'small', 'liberalArtsD3', 1946, 'businessFinance', 'Stags & Athenas'],
  ['calpoly', 'Cal Poly, San Luis Obispo', 'San Luis Obispo', 'CA', 'west', 'public', 'large', 'ncaaOther', 1901, 'engineeringTech', 'Mustangs'],
  ['sdsu-ca', 'San Diego State University', 'San Diego', 'CA', 'west', 'public', 'large', 'ncaaOther', 1897, 'businessFinance', 'Aztecs'],
  ['santa-clara', 'Santa Clara University', 'Santa Clara', 'CA', 'west', 'private', 'medium', 'ncaaOther', 1851, 'businessFinance', 'Broncos'],
  ['pepperdine', 'Pepperdine University', 'Malibu', 'CA', 'west', 'private', 'medium', 'ncaaOther', 1937, 'lawPolicy', 'Waves'],
  ['uw', 'University of Washington', 'Seattle', 'WA', 'west', 'public', 'large', 'bigTen', 1861, 'computerAi', 'Huskies'],
  ['wsu', 'Washington State University', 'Pullman', 'WA', 'west', 'public', 'large', 'ncaaOther', 1890, 'agricultureEnv', 'Cougars'],
  ['gonzaga', 'Gonzaga University', 'Spokane', 'WA', 'west', 'private', 'medium', 'ncaaOther', 1887, 'businessFinance', 'Bulldogs'],
  ['whitman', 'Whitman College', 'Walla Walla', 'WA', 'west', 'private', 'small', 'liberalArtsD3', 1859, 'liberalArts', 'Blues'],
  ['uo', 'University of Oregon', 'Eugene', 'OR', 'west', 'public', 'large', 'bigTen', 1876, 'educationComm', 'Ducks'],
  ['oregon-state', 'Oregon State University', 'Corvallis', 'OR', 'west', 'public', 'large', 'ncaaOther', 1868, 'agricultureEnv', 'Beavers'],
  ['reed', 'Reed College', 'Portland', 'OR', 'west', 'private', 'small', 'liberalArtsD3', 1908, 'liberalArts', 'Griffins'],
  ['cu-boulder', 'University of Colorado Boulder', 'Boulder', 'CO', 'west', 'public', 'large', 'big12', 1876, 'engineeringTech', 'Buffaloes'],
  ['mines', 'Colorado School of Mines', 'Golden', 'CO', 'west', 'public', 'medium', 'ncaaOther', 1874, 'engineeringTech', 'Orediggers'],
  ['colorado-college', 'Colorado College', 'Colorado Springs', 'CO', 'west', 'private', 'small', 'liberalArtsD3', 1874, 'liberalArts', 'Tigers'],
  ['csu', 'Colorado State University', 'Fort Collins', 'CO', 'west', 'public', 'large', 'ncaaOther', 1870, 'agricultureEnv', 'Rams'],
  ['utah', 'University of Utah', 'Salt Lake City', 'UT', 'west', 'public', 'large', 'big12', 1850, 'medicineLifeSci', 'Utes'],
  ['byu', 'Brigham Young University', 'Provo', 'UT', 'west', 'private', 'large', 'big12', 1875, 'businessFinance', 'Cougars'],
  ['asu', 'Arizona State University', 'Tempe', 'AZ', 'west', 'public', 'large', 'big12', 1885, 'computerAi', 'Sun Devils'],
  ['uarizona', 'University of Arizona', 'Tucson', 'AZ', 'west', 'public', 'large', 'big12', 1885, 'researchGeneral', 'Wildcats'],
  ['unm', 'University of New Mexico', 'Albuquerque', 'NM', 'west', 'public', 'large', 'ncaaOther', 1889, 'researchGeneral', 'Lobos'],
  ['unlv', 'University of Nevada, Las Vegas', 'Las Vegas', 'NV', 'west', 'public', 'large', 'ncaaOther', 1957, 'businessFinance', 'Rebels'],
  ['unr', 'University of Nevada, Reno', 'Reno', 'NV', 'west', 'public', 'large', 'ncaaOther', 1874, 'engineeringTech', 'Wolf Pack'],
  ['boise-state', 'Boise State University', 'Boise', 'ID', 'west', 'public', 'large', 'ncaaOther', 1932, 'educationComm', 'Broncos'],
  ['uidaho', 'University of Idaho', 'Moscow', 'ID', 'west', 'public', 'medium', 'ncaaOther', 1889, 'agricultureEnv', 'Vandals'],
  ['umt', 'University of Montana', 'Missoula', 'MT', 'west', 'public', 'medium', 'ncaaOther', 1893, 'agricultureEnv', 'Grizzlies'],
  ['montana-state', 'Montana State University', 'Bozeman', 'MT', 'west', 'public', 'large', 'ncaaOther', 1893, 'engineeringTech', 'Bobcats'],
  ['uwyo', 'University of Wyoming', 'Laramie', 'WY', 'west', 'public', 'medium', 'ncaaOther', 1886, 'agricultureEnv', 'Cowboys'],
  ['uh-manoa', 'University of Hawaiʻi at Mānoa', 'Honolulu', 'HI', 'west', 'public', 'large', 'ncaaOther', 1907, 'agricultureEnv', 'Rainbow Warriors'],
  ['uaf', 'University of Alaska Fairbanks', 'Fairbanks', 'AK', 'west', 'public', 'medium', 'ncaaOther', 1917, 'agricultureEnv', 'Nanooks'],
  ['uaa', 'University of Alaska Anchorage', 'Anchorage', 'AK', 'west', 'public', 'medium', 'ncaaOther', 1954, 'educationComm', 'Seawolves'],

  // ======================== INTERNATIONAL (UK, CA, EU, ASIA, OCEANIA, LATAM, AFRICA) ========================
  ['oxford', 'University of Oxford', 'Oxford', 'United Kingdom', 'international', 'public', 'large', 'international', 1096, 'researchGeneral', 'Dark Blues'],
  ['cambridge', 'University of Cambridge', 'Cambridge', 'United Kingdom', 'international', 'public', 'large', 'international', 1209, 'researchGeneral', 'Light Blues'],
  ['imperial', 'Imperial College London', 'London', 'United Kingdom', 'international', 'public', 'large', 'international', 1907, 'engineeringTech', 'Imperials'],
  ['ucl', 'University College London', 'London', 'United Kingdom', 'international', 'public', 'large', 'international', 1826, 'researchGeneral', 'Phineas'],
  ['lse', 'London School of Economics', 'London', 'United Kingdom', 'international', 'public', 'medium', 'international', 1895, 'lawPolicy', 'Beavers'],
  ['edinburgh', 'University of Edinburgh', 'Edinburgh', 'United Kingdom', 'international', 'public', 'large', 'international', 1583, 'computerAi', 'Edinburgh'],
  ['st-andrews', 'University of St Andrews', 'St Andrews', 'United Kingdom', 'international', 'public', 'medium', 'international', 1413, 'liberalArts', 'Saints'],
  ['manchester', 'University of Manchester', 'Manchester', 'United Kingdom', 'international', 'public', 'large', 'international', 1824, 'researchGeneral', 'Purple Wave'],
  ['tcd', 'Trinity College Dublin', 'Dublin', 'Ireland', 'international', 'public', 'large', 'international', 1592, 'liberalArts', 'Trinity'],
  ['utoronto', 'University of Toronto', 'Toronto', 'Canada', 'international', 'public', 'large', 'international', 1827, 'computerAi', 'Varsity Blues'],
  ['mcgill', 'McGill University', 'Montreal', 'Canada', 'international', 'public', 'large', 'international', 1821, 'medicineLifeSci', 'Redbirds & Martlets'],
  ['ubc', 'University of British Columbia', 'Vancouver', 'Canada', 'international', 'public', 'large', 'international', 1908, 'agricultureEnv', 'Thunderbirds'],
  ['waterloo', 'University of Waterloo', 'Waterloo', 'Canada', 'international', 'public', 'large', 'international', 1957, 'computerAi', 'Warriors'],
  ['eth-zurich', 'ETH Zurich', 'Zurich', 'Switzerland', 'international', 'public', 'large', 'international', 1855, 'engineeringTech', 'Polytechnikum'],
  ['epfl', 'EPFL', 'Lausanne', 'Switzerland', 'international', 'public', 'medium', 'international', 1853, 'engineeringTech', 'EPFL'],
  ['sorbonne', 'Sorbonne University', 'Paris', 'France', 'international', 'public', 'large', 'international', 1257, 'liberalArts', 'Sorbonne'],
  ['sciences-po', 'Sciences Po', 'Paris', 'France', 'international', 'public', 'medium', 'international', 1872, 'lawPolicy', 'Renards'],
  ['tum', 'Technical University of Munich', 'Munich', 'Germany', 'international', 'public', 'large', 'international', 1868, 'engineeringTech', 'TUM'],
  ['heidelberg', 'Heidelberg University', 'Heidelberg', 'Germany', 'international', 'public', 'large', 'international', 1386, 'medicineLifeSci', 'Ruperto Carola'],
  ['lmu-munich', 'LMU Munich', 'Munich', 'Germany', 'international', 'public', 'large', 'international', 1472, 'researchGeneral', 'LMU'],
  ['uva-nl', 'University of Amsterdam', 'Amsterdam', 'Netherlands', 'international', 'public', 'large', 'international', 1632, 'educationComm', 'UvA'],
  ['tu-delft', 'Delft University of Technology', 'Delft', 'Netherlands', 'international', 'public', 'large', 'international', 1842, 'engineeringTech', 'TU Delft'],
  ['ku-leuven', 'KU Leuven', 'Leuven', 'Belgium', 'international', 'public', 'large', 'international', 1425, 'researchGeneral', 'KU Leuven'],
  ['bologna', 'University of Bologna', 'Bologna', 'Italy', 'international', 'public', 'large', 'international', 1088, 'lawPolicy', 'Alma Mater'],
  ['bocconi', 'Bocconi University', 'Milan', 'Italy', 'international', 'private', 'medium', 'international', 1902, 'businessFinance', 'Pellicani'],
  ['uppsala', 'Uppsala University', 'Uppsala', 'Sweden', 'international', 'public', 'large', 'international', 1477, 'researchGeneral', 'Uppsala'],
  ['karolinska', 'Karolinska Institutet', 'Stockholm', 'Sweden', 'international', 'public', 'medium', 'international', 1810, 'medicineLifeSci', 'KI'],
  ['ie-madrid', 'IE University', 'Madrid', 'Spain', 'international', 'private', 'medium', 'international', 1973, 'businessFinance', 'IE'],
  ['u-tokyo', 'University of Tokyo', 'Tokyo', 'Japan', 'international', 'public', 'large', 'international', 1877, 'researchGeneral', 'Todai'],
  ['kyoto', 'Kyoto University', 'Kyoto', 'Japan', 'international', 'public', 'large', 'international', 1897, 'researchGeneral', 'Kyodai'],
  ['waseda', 'Waseda University', 'Tokyo', 'Japan', 'international', 'private', 'large', 'international', 1882, 'lawPolicy', 'Waseda Bear'],
  ['snu', 'Seoul National University', 'Seoul', 'South Korea', 'international', 'public', 'large', 'international', 1946, 'researchGeneral', 'SNU'],
  ['kaist', 'KAIST', 'Daejeon', 'South Korea', 'international', 'public', 'medium', 'international', 1971, 'engineeringTech', 'Nupjuk'],
  ['yonsei', 'Yonsei University', 'Seoul', 'South Korea', 'international', 'private', 'large', 'international', 1885, 'medicineLifeSci', 'Eagles'],
  ['tsinghua', 'Tsinghua University', 'Beijing', 'China', 'international', 'public', 'large', 'international', 1911, 'engineeringTech', 'Tsinghua'],
  ['peking', 'Peking University', 'Beijing', 'China', 'international', 'public', 'large', 'international', 1898, 'researchGeneral', 'PKU'],
  ['fudan', 'Fudan University', 'Shanghai', 'China', 'international', 'public', 'large', 'international', 1905, 'researchGeneral', 'Fudan'],
  ['hku', 'University of Hong Kong', 'Hong Kong', 'Hong Kong', 'international', 'public', 'large', 'international', 1911, 'medicineLifeSci', 'HKU'],
  ['nus', 'National University of Singapore', 'Singapore', 'Singapore', 'international', 'public', 'large', 'international', 1905, 'computerAi', 'Lions'],
  ['ntu-sg', 'Nanyang Technological University', 'Singapore', 'Singapore', 'international', 'public', 'large', 'international', 1981, 'engineeringTech', 'NTU'],
  ['melbourne', 'University of Melbourne', 'Melbourne', 'Australia', 'international', 'public', 'large', 'international', 1853, 'researchGeneral', 'Melbourne'],
  ['sydney', 'University of Sydney', 'Sydney', 'Australia', 'international', 'public', 'large', 'international', 1850, 'medicineLifeSci', 'Lions'],
  ['anu', 'Australian National University', 'Canberra', 'Australia', 'international', 'public', 'large', 'international', 1946, 'lawPolicy', 'ANU'],
  ['auckland', 'University of Auckland', 'Auckland', 'New Zealand', 'international', 'public', 'large', 'international', 1883, 'researchGeneral', 'Auckland'],
  ['unam', 'UNAM', 'Mexico City', 'Mexico', 'international', 'public', 'large', 'international', 1551, 'researchGeneral', 'Pumas'],
  ['usp', 'University of São Paulo', 'São Paulo', 'Brazil', 'international', 'public', 'large', 'international', 1934, 'researchGeneral', 'USP'],
  ['uct', 'University of Cape Town', 'Cape Town', 'South Africa', 'international', 'public', 'large', 'international', 1829, 'medicineLifeSci', 'Ikey Tigers'],
];

export const COLLEGES: readonly CollegeRecord[] = RAW_COLLEGES.map(
  ([id, name, city, stateOrCountry, region, control, size, conference, founded, specialty, mascot]) => ({
    id,
    name,
    city,
    stateOrCountry,
    region,
    control,
    size,
    conference,
    founded,
    specialty,
    mascot,
  }),
);

export function filterColleges(filters: CollegeFilters): CollegeRecord[] {
  return COLLEGES.filter((college) => {
    if (filters.region !== 'all' && college.region !== filters.region) return false;
    if (filters.control !== 'all' && college.control !== filters.control) return false;
    if (filters.size !== 'all' && college.size !== filters.size) return false;
    if (filters.conference !== 'all' && college.conference !== filters.conference) return false;
    return true;
  });
}
