export type ElementCategory =
  | 'alkaliMetal'
  | 'alkalineEarth'
  | 'transitionMetal'
  | 'postTransition'
  | 'metalloid'
  | 'reactiveNonmetal'
  | 'halogen'
  | 'nobleGas'
  | 'lanthanide'
  | 'actinide';

export type ElementState = 'solid' | 'liquid' | 'gas';

export interface ChemicalElement {
  /** IUPAC atomic number (1–118) */
  atomicNumber: number;
  /** Standard IUPAC chemical symbol */
  symbol: string;
  /** Standard IUPAC English element name */
  name: string;
  /** Standard atomic weight (bracketed mass number for elements without stable isotopes) */
  atomicMass: string;
  /** Periodic table period (1–7) */
  period: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  /** IUPAC group (1–18), null for lanthanides (57–71) and actinides (89–103) */
  group: number | null;
  /** One of the 10 standard chemical family categories */
  category: ElementCategory;
  /** Standard phase at 298 K and 100 kPa */
  state: ElementState;
}

export const ELEMENT_CATEGORIES: readonly ElementCategory[] = [
  'alkaliMetal',
  'alkalineEarth',
  'transitionMetal',
  'postTransition',
  'metalloid',
  'reactiveNonmetal',
  'halogen',
  'nobleGas',
  'lanthanide',
  'actinide',
] as const;

export const ELEMENT_STATES: readonly ElementState[] = ['gas', 'liquid', 'solid'] as const;

export const ELEMENT_PERIODS: readonly (1 | 2 | 3 | 4 | 5 | 6 | 7)[] = [1, 2, 3, 4, 5, 6, 7] as const;

/**
 * Complete IUPAC dataset of all 118 chemical elements (Z = 1 to 118).
 *
 * Category totals (sum = 118):
 * - alkaliMetal: 6 (Li, Na, K, Rb, Cs, Fr)
 * - alkalineEarth: 6 (Be, Mg, Ca, Sr, Ba, Ra)
 * - transitionMetal: 38 (Sc–Zn, Y–Cd, Hf–Hg, Rf–Cn)
 * - postTransition: 11 (Al, Ga, In, Sn, Tl, Pb, Bi, Nh, Fl, Mc, Lv)
 * - metalloid: 7 (B, Si, Ge, As, Sb, Te, Po)
 * - reactiveNonmetal: 7 (H, C, N, O, P, S, Se)
 * - halogen: 6 (F, Cl, Br, I, At, Ts)
 * - nobleGas: 7 (He, Ne, Ar, Kr, Xe, Rn, Og)
 * - lanthanide: 15 (La–Lu)
 * - actinide: 15 (Ac–Lr)
 *
 * Standard state totals at 298 K (sum = 118):
 * - gas: 11 (H, He, N, O, F, Ne, Cl, Ar, Kr, Xe, Rn)
 * - liquid: 2 (Br, Hg)
 * - solid: 105 (remaining elements and standard solid-classified superheavy elements)
 */
export const PERIODIC_ELEMENTS: readonly ChemicalElement[] = [
  // Period 1 (2)
  { atomicNumber: 1, symbol: 'H', name: 'Hydrogen', atomicMass: '1.008', period: 1, group: 1, category: 'reactiveNonmetal', state: 'gas' },
  { atomicNumber: 2, symbol: 'He', name: 'Helium', atomicMass: '4.0026', period: 1, group: 18, category: 'nobleGas', state: 'gas' },

  // Period 2 (8)
  { atomicNumber: 3, symbol: 'Li', name: 'Lithium', atomicMass: '6.94', period: 2, group: 1, category: 'alkaliMetal', state: 'solid' },
  { atomicNumber: 4, symbol: 'Be', name: 'Beryllium', atomicMass: '9.0122', period: 2, group: 2, category: 'alkalineEarth', state: 'solid' },
  { atomicNumber: 5, symbol: 'B', name: 'Boron', atomicMass: '10.81', period: 2, group: 13, category: 'metalloid', state: 'solid' },
  { atomicNumber: 6, symbol: 'C', name: 'Carbon', atomicMass: '12.011', period: 2, group: 14, category: 'reactiveNonmetal', state: 'solid' },
  { atomicNumber: 7, symbol: 'N', name: 'Nitrogen', atomicMass: '14.007', period: 2, group: 15, category: 'reactiveNonmetal', state: 'gas' },
  { atomicNumber: 8, symbol: 'O', name: 'Oxygen', atomicMass: '15.999', period: 2, group: 16, category: 'reactiveNonmetal', state: 'gas' },
  { atomicNumber: 9, symbol: 'F', name: 'Fluorine', atomicMass: '18.998', period: 2, group: 17, category: 'halogen', state: 'gas' },
  { atomicNumber: 10, symbol: 'Ne', name: 'Neon', atomicMass: '20.180', period: 2, group: 18, category: 'nobleGas', state: 'gas' },

  // Period 3 (8)
  { atomicNumber: 11, symbol: 'Na', name: 'Sodium', atomicMass: '22.990', period: 3, group: 1, category: 'alkaliMetal', state: 'solid' },
  { atomicNumber: 12, symbol: 'Mg', name: 'Magnesium', atomicMass: '24.305', period: 3, group: 2, category: 'alkalineEarth', state: 'solid' },
  { atomicNumber: 13, symbol: 'Al', name: 'Aluminium', atomicMass: '26.982', period: 3, group: 13, category: 'postTransition', state: 'solid' },
  { atomicNumber: 14, symbol: 'Si', name: 'Silicon', atomicMass: '28.085', period: 3, group: 14, category: 'metalloid', state: 'solid' },
  { atomicNumber: 15, symbol: 'P', name: 'Phosphorus', atomicMass: '30.974', period: 3, group: 15, category: 'reactiveNonmetal', state: 'solid' },
  { atomicNumber: 16, symbol: 'S', name: 'Sulfur', atomicMass: '32.06', period: 3, group: 16, category: 'reactiveNonmetal', state: 'solid' },
  { atomicNumber: 17, symbol: 'Cl', name: 'Chlorine', atomicMass: '35.45', period: 3, group: 17, category: 'halogen', state: 'gas' },
  { atomicNumber: 18, symbol: 'Ar', name: 'Argon', atomicMass: '39.948', period: 3, group: 18, category: 'nobleGas', state: 'gas' },

  // Period 4 (18)
  { atomicNumber: 19, symbol: 'K', name: 'Potassium', atomicMass: '39.098', period: 4, group: 1, category: 'alkaliMetal', state: 'solid' },
  { atomicNumber: 20, symbol: 'Ca', name: 'Calcium', atomicMass: '40.078', period: 4, group: 2, category: 'alkalineEarth', state: 'solid' },
  { atomicNumber: 21, symbol: 'Sc', name: 'Scandium', atomicMass: '44.956', period: 4, group: 3, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 22, symbol: 'Ti', name: 'Titanium', atomicMass: '47.867', period: 4, group: 4, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 23, symbol: 'V', name: 'Vanadium', atomicMass: '50.942', period: 4, group: 5, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 24, symbol: 'Cr', name: 'Chromium', atomicMass: '51.996', period: 4, group: 6, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 25, symbol: 'Mn', name: 'Manganese', atomicMass: '54.938', period: 4, group: 7, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 26, symbol: 'Fe', name: 'Iron', atomicMass: '55.845', period: 4, group: 8, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 27, symbol: 'Co', name: 'Cobalt', atomicMass: '58.933', period: 4, group: 9, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 28, symbol: 'Ni', name: 'Nickel', atomicMass: '58.693', period: 4, group: 10, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 29, symbol: 'Cu', name: 'Copper', atomicMass: '63.546', period: 4, group: 11, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 30, symbol: 'Zn', name: 'Zinc', atomicMass: '65.38', period: 4, group: 12, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 31, symbol: 'Ga', name: 'Gallium', atomicMass: '69.723', period: 4, group: 13, category: 'postTransition', state: 'solid' },
  { atomicNumber: 32, symbol: 'Ge', name: 'Germanium', atomicMass: '72.630', period: 4, group: 14, category: 'metalloid', state: 'solid' },
  { atomicNumber: 33, symbol: 'As', name: 'Arsenic', atomicMass: '74.922', period: 4, group: 15, category: 'metalloid', state: 'solid' },
  { atomicNumber: 34, symbol: 'Se', name: 'Selenium', atomicMass: '78.971', period: 4, group: 16, category: 'reactiveNonmetal', state: 'solid' },
  { atomicNumber: 35, symbol: 'Br', name: 'Bromine', atomicMass: '79.904', period: 4, group: 17, category: 'halogen', state: 'liquid' },
  { atomicNumber: 36, symbol: 'Kr', name: 'Krypton', atomicMass: '83.798', period: 4, group: 18, category: 'nobleGas', state: 'gas' },

  // Period 5 (18)
  { atomicNumber: 37, symbol: 'Rb', name: 'Rubidium', atomicMass: '85.468', period: 5, group: 1, category: 'alkaliMetal', state: 'solid' },
  { atomicNumber: 38, symbol: 'Sr', name: 'Strontium', atomicMass: '87.62', period: 5, group: 2, category: 'alkalineEarth', state: 'solid' },
  { atomicNumber: 39, symbol: 'Y', name: 'Yttrium', atomicMass: '88.906', period: 5, group: 3, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 40, symbol: 'Zr', name: 'Zirconium', atomicMass: '91.224', period: 5, group: 4, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 41, symbol: 'Nb', name: 'Niobium', atomicMass: '92.906', period: 5, group: 5, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 42, symbol: 'Mo', name: 'Molybdenum', atomicMass: '95.95', period: 5, group: 6, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 43, symbol: 'Tc', name: 'Technetium', atomicMass: '[98]', period: 5, group: 7, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 44, symbol: 'Ru', name: 'Ruthenium', atomicMass: '101.07', period: 5, group: 8, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 45, symbol: 'Rh', name: 'Rhodium', atomicMass: '102.91', period: 5, group: 9, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 46, symbol: 'Pd', name: 'Palladium', atomicMass: '106.42', period: 5, group: 10, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 47, symbol: 'Ag', name: 'Silver', atomicMass: '107.87', period: 5, group: 11, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 48, symbol: 'Cd', name: 'Cadmium', atomicMass: '112.41', period: 5, group: 12, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 49, symbol: 'In', name: 'Indium', atomicMass: '114.82', period: 5, group: 13, category: 'postTransition', state: 'solid' },
  { atomicNumber: 50, symbol: 'Sn', name: 'Tin', atomicMass: '118.71', period: 5, group: 14, category: 'postTransition', state: 'solid' },
  { atomicNumber: 51, symbol: 'Sb', name: 'Antimony', atomicMass: '121.76', period: 5, group: 15, category: 'metalloid', state: 'solid' },
  { atomicNumber: 52, symbol: 'Te', name: 'Tellurium', atomicMass: '127.60', period: 5, group: 16, category: 'metalloid', state: 'solid' },
  { atomicNumber: 53, symbol: 'I', name: 'Iodine', atomicMass: '126.90', period: 5, group: 17, category: 'halogen', state: 'solid' },
  { atomicNumber: 54, symbol: 'Xe', name: 'Xenon', atomicMass: '131.29', period: 5, group: 18, category: 'nobleGas', state: 'gas' },

  // Period 6 (32)
  { atomicNumber: 55, symbol: 'Cs', name: 'Caesium', atomicMass: '132.91', period: 6, group: 1, category: 'alkaliMetal', state: 'solid' },
  { atomicNumber: 56, symbol: 'Ba', name: 'Barium', atomicMass: '137.33', period: 6, group: 2, category: 'alkalineEarth', state: 'solid' },
  { atomicNumber: 57, symbol: 'La', name: 'Lanthanum', atomicMass: '138.91', period: 6, group: null, category: 'lanthanide', state: 'solid' },
  { atomicNumber: 58, symbol: 'Ce', name: 'Cerium', atomicMass: '140.12', period: 6, group: null, category: 'lanthanide', state: 'solid' },
  { atomicNumber: 59, symbol: 'Pr', name: 'Praseodymium', atomicMass: '140.91', period: 6, group: null, category: 'lanthanide', state: 'solid' },
  { atomicNumber: 60, symbol: 'Nd', name: 'Neodymium', atomicMass: '144.24', period: 6, group: null, category: 'lanthanide', state: 'solid' },
  { atomicNumber: 61, symbol: 'Pm', name: 'Promethium', atomicMass: '[145]', period: 6, group: null, category: 'lanthanide', state: 'solid' },
  { atomicNumber: 62, symbol: 'Sm', name: 'Samarium', atomicMass: '150.36', period: 6, group: null, category: 'lanthanide', state: 'solid' },
  { atomicNumber: 63, symbol: 'Eu', name: 'Europium', atomicMass: '151.96', period: 6, group: null, category: 'lanthanide', state: 'solid' },
  { atomicNumber: 64, symbol: 'Gd', name: 'Gadolinium', atomicMass: '157.25', period: 6, group: null, category: 'lanthanide', state: 'solid' },
  { atomicNumber: 65, symbol: 'Tb', name: 'Terbium', atomicMass: '158.93', period: 6, group: null, category: 'lanthanide', state: 'solid' },
  { atomicNumber: 66, symbol: 'Dy', name: 'Dysprosium', atomicMass: '162.50', period: 6, group: null, category: 'lanthanide', state: 'solid' },
  { atomicNumber: 67, symbol: 'Ho', name: 'Holmium', atomicMass: '164.93', period: 6, group: null, category: 'lanthanide', state: 'solid' },
  { atomicNumber: 68, symbol: 'Er', name: 'Erbium', atomicMass: '167.26', period: 6, group: null, category: 'lanthanide', state: 'solid' },
  { atomicNumber: 69, symbol: 'Tm', name: 'Thulium', atomicMass: '168.93', period: 6, group: null, category: 'lanthanide', state: 'solid' },
  { atomicNumber: 70, symbol: 'Yb', name: 'Ytterbium', atomicMass: '173.05', period: 6, group: null, category: 'lanthanide', state: 'solid' },
  { atomicNumber: 71, symbol: 'Lu', name: 'Lutetium', atomicMass: '174.97', period: 6, group: null, category: 'lanthanide', state: 'solid' },
  { atomicNumber: 72, symbol: 'Hf', name: 'Hafnium', atomicMass: '178.49', period: 6, group: 4, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 73, symbol: 'Ta', name: 'Tantalum', atomicMass: '180.95', period: 6, group: 5, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 74, symbol: 'W', name: 'Tungsten', atomicMass: '183.84', period: 6, group: 6, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 75, symbol: 'Re', name: 'Rhenium', atomicMass: '186.21', period: 6, group: 7, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 76, symbol: 'Os', name: 'Osmium', atomicMass: '190.23', period: 6, group: 8, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 77, symbol: 'Ir', name: 'Iridium', atomicMass: '192.22', period: 6, group: 9, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 78, symbol: 'Pt', name: 'Platinum', atomicMass: '195.08', period: 6, group: 10, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 79, symbol: 'Au', name: 'Gold', atomicMass: '196.97', period: 6, group: 11, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 80, symbol: 'Hg', name: 'Mercury', atomicMass: '200.59', period: 6, group: 12, category: 'transitionMetal', state: 'liquid' },
  { atomicNumber: 81, symbol: 'Tl', name: 'Thallium', atomicMass: '204.38', period: 6, group: 13, category: 'postTransition', state: 'solid' },
  { atomicNumber: 82, symbol: 'Pb', name: 'Lead', atomicMass: '207.2', period: 6, group: 14, category: 'postTransition', state: 'solid' },
  { atomicNumber: 83, symbol: 'Bi', name: 'Bismuth', atomicMass: '208.98', period: 6, group: 15, category: 'postTransition', state: 'solid' },
  { atomicNumber: 84, symbol: 'Po', name: 'Polonium', atomicMass: '[209]', period: 6, group: 16, category: 'metalloid', state: 'solid' },
  { atomicNumber: 85, symbol: 'At', name: 'Astatine', atomicMass: '[210]', period: 6, group: 17, category: 'halogen', state: 'solid' },
  { atomicNumber: 86, symbol: 'Rn', name: 'Radon', atomicMass: '[222]', period: 6, group: 18, category: 'nobleGas', state: 'gas' },

  // Period 7 (32)
  { atomicNumber: 87, symbol: 'Fr', name: 'Francium', atomicMass: '[223]', period: 7, group: 1, category: 'alkaliMetal', state: 'solid' },
  { atomicNumber: 88, symbol: 'Ra', name: 'Radium', atomicMass: '[226]', period: 7, group: 2, category: 'alkalineEarth', state: 'solid' },
  { atomicNumber: 89, symbol: 'Ac', name: 'Actinium', atomicMass: '[227]', period: 7, group: null, category: 'actinide', state: 'solid' },
  { atomicNumber: 90, symbol: 'Th', name: 'Thorium', atomicMass: '232.04', period: 7, group: null, category: 'actinide', state: 'solid' },
  { atomicNumber: 91, symbol: 'Pa', name: 'Protactinium', atomicMass: '231.04', period: 7, group: null, category: 'actinide', state: 'solid' },
  { atomicNumber: 92, symbol: 'U', name: 'Uranium', atomicMass: '238.03', period: 7, group: null, category: 'actinide', state: 'solid' },
  { atomicNumber: 93, symbol: 'Np', name: 'Neptunium', atomicMass: '[237]', period: 7, group: null, category: 'actinide', state: 'solid' },
  { atomicNumber: 94, symbol: 'Pu', name: 'Plutonium', atomicMass: '[244]', period: 7, group: null, category: 'actinide', state: 'solid' },
  { atomicNumber: 95, symbol: 'Am', name: 'Americium', atomicMass: '[243]', period: 7, group: null, category: 'actinide', state: 'solid' },
  { atomicNumber: 96, symbol: 'Cm', name: 'Curium', atomicMass: '[247]', period: 7, group: null, category: 'actinide', state: 'solid' },
  { atomicNumber: 97, symbol: 'Bk', name: 'Berkelium', atomicMass: '[247]', period: 7, group: null, category: 'actinide', state: 'solid' },
  { atomicNumber: 98, symbol: 'Cf', name: 'Californium', atomicMass: '[251]', period: 7, group: null, category: 'actinide', state: 'solid' },
  { atomicNumber: 99, symbol: 'Es', name: 'Einsteinium', atomicMass: '[252]', period: 7, group: null, category: 'actinide', state: 'solid' },
  { atomicNumber: 100, symbol: 'Fm', name: 'Fermium', atomicMass: '[257]', period: 7, group: null, category: 'actinide', state: 'solid' },
  { atomicNumber: 101, symbol: 'Md', name: 'Mendelevium', atomicMass: '[258]', period: 7, group: null, category: 'actinide', state: 'solid' },
  { atomicNumber: 102, symbol: 'No', name: 'Nobelium', atomicMass: '[259]', period: 7, group: null, category: 'actinide', state: 'solid' },
  { atomicNumber: 103, symbol: 'Lr', name: 'Lawrencium', atomicMass: '[266]', period: 7, group: null, category: 'actinide', state: 'solid' },
  { atomicNumber: 104, symbol: 'Rf', name: 'Rutherfordium', atomicMass: '[267]', period: 7, group: 4, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 105, symbol: 'Db', name: 'Dubnium', atomicMass: '[268]', period: 7, group: 5, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 106, symbol: 'Sg', name: 'Seaborgium', atomicMass: '[269]', period: 7, group: 6, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 107, symbol: 'Bh', name: 'Bohrium', atomicMass: '[270]', period: 7, group: 7, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 108, symbol: 'Hs', name: 'Hassium', atomicMass: '[277]', period: 7, group: 8, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 109, symbol: 'Mt', name: 'Meitnerium', atomicMass: '[278]', period: 7, group: 9, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 110, symbol: 'Ds', name: 'Darmstadtium', atomicMass: '[281]', period: 7, group: 10, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 111, symbol: 'Rg', name: 'Roentgenium', atomicMass: '[282]', period: 7, group: 11, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 112, symbol: 'Cn', name: 'Copernicium', atomicMass: '[285]', period: 7, group: 12, category: 'transitionMetal', state: 'solid' },
  { atomicNumber: 113, symbol: 'Nh', name: 'Nihonium', atomicMass: '[286]', period: 7, group: 13, category: 'postTransition', state: 'solid' },
  { atomicNumber: 114, symbol: 'Fl', name: 'Flerovium', atomicMass: '[289]', period: 7, group: 14, category: 'postTransition', state: 'solid' },
  { atomicNumber: 115, symbol: 'Mc', name: 'Moscovium', atomicMass: '[290]', period: 7, group: 15, category: 'postTransition', state: 'solid' },
  { atomicNumber: 116, symbol: 'Lv', name: 'Livermorium', atomicMass: '[293]', period: 7, group: 16, category: 'postTransition', state: 'solid' },
  { atomicNumber: 117, symbol: 'Ts', name: 'Tennessine', atomicMass: '[294]', period: 7, group: 17, category: 'halogen', state: 'solid' },
  { atomicNumber: 118, symbol: 'Og', name: 'Oganesson', atomicMass: '[294]', period: 7, group: 18, category: 'nobleGas', state: 'solid' },
] as const;

export interface ElementCategorySummary {
  key: ElementCategory;
  count: number;
  examples: string;
}

export const ELEMENT_CATEGORY_SUMMARIES: readonly ElementCategorySummary[] = [
  { key: 'alkaliMetal', count: 6, examples: 'Li, Na, K, Cs' },
  { key: 'alkalineEarth', count: 6, examples: 'Be, Mg, Ca, Ba' },
  { key: 'transitionMetal', count: 38, examples: 'Fe, Cu, Ag, Au, Hg' },
  { key: 'postTransition', count: 11, examples: 'Al, Ga, Sn, Pb, Bi' },
  { key: 'metalloid', count: 7, examples: 'B, Si, Ge, As, Te' },
  { key: 'reactiveNonmetal', count: 7, examples: 'H, C, N, O, P, S' },
  { key: 'halogen', count: 6, examples: 'F, Cl, Br, I, At' },
  { key: 'nobleGas', count: 7, examples: 'He, Ne, Ar, Xe, Og' },
  { key: 'lanthanide', count: 15, examples: 'La, Ce, Nd, Gd, Lu' },
  { key: 'actinide', count: 15, examples: 'Ac, Th, U, Pu, Lr' },
] as const;

export const ELEMENT_CATEGORY_COUNTS: Record<ElementCategory, number> = ELEMENT_CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat] = PERIODIC_ELEMENTS.filter((el) => el.category === cat).length;
    return acc;
  },
  {} as Record<ElementCategory, number>
);
