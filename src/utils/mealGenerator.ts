import { randomInt, shuffle } from './random';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type DietType =
  | 'regular'
  | 'vegetarian'
  | 'vegan'
  | 'lowCarb'
  | 'glutenFree'
  | 'mediterranean';
export type PrepTimeLimit = 15 | 30 | 60;
export type SlotKey = 'protein' | 'staple' | 'veggie' | 'drink';
export type AisleKey = 'protein' | 'produce' | 'grains' | 'pantry' | 'beverages';
export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export const MEAL_TYPES: readonly MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
export const DIET_TYPES: readonly DietType[] = [
  'regular',
  'vegetarian',
  'vegan',
  'lowCarb',
  'glutenFree',
  'mediterranean',
] as const;
export const PREP_TIME_LIMITS: readonly PrepTimeLimit[] = [15, 30, 60] as const;
export const AISLE_ORDER: readonly AisleKey[] = [
  'protein',
  'produce',
  'grains',
  'pantry',
  'beverages',
] as const;
export const DAY_KEYS: readonly DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

export type IngredientId =
  | 'greekYogurt'
  | 'eggs'
  | 'firmTofu'
  | 'almondButter'
  | 'salmon'
  | 'chickenBreast'
  | 'chickpeas'
  | 'tempeh'
  | 'shrimp'
  | 'whiteBeans'
  | 'lentils'
  | 'turkeyBreast'
  | 'whiteFish'
  | 'leanBeef'
  | 'edamame'
  | 'kefir'
  | 'walnuts'
  | 'hempSeeds'
  | 'pumpkinSeeds'
  | 'almonds'
  | 'rolledOats'
  | 'chiaSeeds'
  | 'wholeGrainBread'
  | 'flaxSeeds'
  | 'riceCakes'
  | 'quinoa'
  | 'brownRice'
  | 'cornTortillas'
  | 'wholeWheatPasta'
  | 'farro'
  | 'mixedBerries'
  | 'spinach'
  | 'tomatoes'
  | 'avocado'
  | 'cucumber'
  | 'broccoli'
  | 'mushrooms'
  | 'kale'
  | 'bellPeppers'
  | 'greenBeans'
  | 'arugula'
  | 'asparagus'
  | 'carrots'
  | 'celery'
  | 'zucchini'
  | 'eggplant'
  | 'cauliflower'
  | 'sweetPotato'
  | 'romaineLettuce'
  | 'lemon'
  | 'garlic'
  | 'ginger'
  | 'herbs'
  | 'freshMint'
  | 'oliveOil'
  | 'sesameOil'
  | 'turmeric'
  | 'olives'
  | 'misoPaste'
  | 'oatMilk'
  | 'greenTea'
  | 'coffeeBeans'
  | 'matcha'
  | 'sparklingWater'
  | 'hibiscusTea'
  | 'chamomileTea';

export const INGREDIENT_AISLE: Record<IngredientId, AisleKey> = {
  greekYogurt: 'protein',
  eggs: 'protein',
  firmTofu: 'protein',
  almondButter: 'protein',
  salmon: 'protein',
  chickenBreast: 'protein',
  chickpeas: 'protein',
  tempeh: 'protein',
  shrimp: 'protein',
  whiteBeans: 'protein',
  lentils: 'protein',
  turkeyBreast: 'protein',
  whiteFish: 'protein',
  leanBeef: 'protein',
  edamame: 'protein',
  kefir: 'protein',
  walnuts: 'pantry',
  hempSeeds: 'pantry',
  pumpkinSeeds: 'pantry',
  almonds: 'pantry',
  rolledOats: 'grains',
  chiaSeeds: 'grains',
  wholeGrainBread: 'grains',
  flaxSeeds: 'grains',
  riceCakes: 'grains',
  quinoa: 'grains',
  brownRice: 'grains',
  cornTortillas: 'grains',
  wholeWheatPasta: 'grains',
  farro: 'grains',
  mixedBerries: 'produce',
  spinach: 'produce',
  tomatoes: 'produce',
  avocado: 'produce',
  cucumber: 'produce',
  broccoli: 'produce',
  mushrooms: 'produce',
  kale: 'produce',
  bellPeppers: 'produce',
  greenBeans: 'produce',
  arugula: 'produce',
  asparagus: 'produce',
  carrots: 'produce',
  celery: 'produce',
  zucchini: 'produce',
  eggplant: 'produce',
  cauliflower: 'produce',
  sweetPotato: 'produce',
  romaineLettuce: 'produce',
  lemon: 'produce',
  garlic: 'produce',
  ginger: 'produce',
  herbs: 'produce',
  freshMint: 'produce',
  oliveOil: 'pantry',
  sesameOil: 'pantry',
  turmeric: 'pantry',
  olives: 'pantry',
  misoPaste: 'pantry',
  oatMilk: 'beverages',
  greenTea: 'beverages',
  coffeeBeans: 'beverages',
  matcha: 'beverages',
  sparklingWater: 'beverages',
  hibiscusTea: 'beverages',
  chamomileTea: 'beverages',
};

export interface MealComponent<T extends string = string> {
  id: T;
  mealTypes: readonly MealType[];
  diets: readonly DietType[];
  prepMinutes: number;
  ingredients: readonly IngredientId[];
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

const ALL_DIETS: readonly DietType[] = [
  'regular',
  'vegetarian',
  'vegan',
  'lowCarb',
  'glutenFree',
  'mediterranean',
];

export type ProteinId =
  | 'greekYogurt'
  | 'scrambledEggs'
  | 'tofuScramble'
  | 'almondButterSeeds'
  | 'smokedSalmon'
  | 'roastedSeedEdamame'
  | 'grilledChicken'
  | 'panSearedSalmon'
  | 'chickpeaSkillet'
  | 'searedTempeh'
  | 'shrimpSaute'
  | 'crispyTofuBeans'
  | 'herbedLentils'
  | 'roastTurkey'
  | 'bakedCod'
  | 'braisedBeef'
  | 'lentilChickpeaBake'
  | 'hummusEdamame';

export type StapleId =
  | 'rolledOats'
  | 'chiaPudding'
  | 'wholeGrainToast'
  | 'flaxCrispbread'
  | 'riceCakes'
  | 'herbQuinoa'
  | 'cauliflowerRice'
  | 'zucchiniNoodles'
  | 'brownRice'
  | 'cornTortillas'
  | 'wholeWheatPasta'
  | 'roastedSweetPotato'
  | 'farroPilaf'
  | 'lettuceWraps';

export type VeggieId =
  | 'mixedBerries'
  | 'spinachTomato'
  | 'avocadoCucumber'
  | 'roastedBroccoli'
  | 'mushroomKale'
  | 'mediterraneanPeppers'
  | 'garlicGreenBeans'
  | 'arugulaTomato'
  | 'roastedAsparagus'
  | 'crunchyCrudites'
  | 'roastedZucchiniCarrots'
  | 'roastedEggplant';

export type DrinkId =
  | 'greenTea'
  | 'oatLatte'
  | 'matchaOat'
  | 'lemonSparkling'
  | 'mintCucumberWater'
  | 'hibiscusIcedTea'
  | 'misoBroth'
  | 'gingerLemonInfusion'
  | 'chamomileTea'
  | 'berryKefir';

export const PROTEINS: readonly MealComponent<ProteinId>[] = [
  {
    id: 'greekYogurt',
    mealTypes: ['breakfast', 'snack'],
    diets: ['regular', 'vegetarian', 'lowCarb', 'glutenFree', 'mediterranean'],
    prepMinutes: 5,
    ingredients: ['greekYogurt', 'walnuts'],
    kcal: 240,
    proteinG: 20,
    carbsG: 9,
    fatG: 13,
  },
  {
    id: 'scrambledEggs',
    mealTypes: ['breakfast', 'lunch', 'snack'],
    diets: ['regular', 'vegetarian', 'lowCarb', 'glutenFree', 'mediterranean'],
    prepMinutes: 10,
    ingredients: ['eggs', 'oliveOil', 'herbs'],
    kcal: 220,
    proteinG: 16,
    carbsG: 2,
    fatG: 16,
  },
  {
    id: 'tofuScramble',
    mealTypes: ['breakfast', 'lunch', 'dinner'],
    diets: ALL_DIETS,
    prepMinutes: 12,
    ingredients: ['firmTofu', 'turmeric', 'oliveOil'],
    kcal: 210,
    proteinG: 18,
    carbsG: 5,
    fatG: 12,
  },
  {
    id: 'almondButterSeeds',
    mealTypes: ['breakfast', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 5,
    ingredients: ['almondButter', 'hempSeeds'],
    kcal: 260,
    proteinG: 12,
    carbsG: 7,
    fatG: 21,
  },
  {
    id: 'smokedSalmon',
    mealTypes: ['breakfast', 'lunch', 'snack'],
    diets: ['regular', 'lowCarb', 'glutenFree', 'mediterranean'],
    prepMinutes: 5,
    ingredients: ['salmon', 'lemon', 'herbs'],
    kcal: 210,
    proteinG: 24,
    carbsG: 1,
    fatG: 11,
  },
  {
    id: 'roastedSeedEdamame',
    mealTypes: ['breakfast', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 5,
    ingredients: ['edamame', 'pumpkinSeeds'],
    kcal: 230,
    proteinG: 18,
    carbsG: 11,
    fatG: 12,
  },
  {
    id: 'grilledChicken',
    mealTypes: ['lunch', 'dinner'],
    diets: ['regular', 'lowCarb', 'glutenFree', 'mediterranean'],
    prepMinutes: 15,
    ingredients: ['chickenBreast', 'lemon', 'oliveOil', 'garlic'],
    kcal: 265,
    proteinG: 36,
    carbsG: 2,
    fatG: 11,
  },
  {
    id: 'panSearedSalmon',
    mealTypes: ['lunch', 'dinner'],
    diets: ['regular', 'lowCarb', 'glutenFree', 'mediterranean'],
    prepMinutes: 15,
    ingredients: ['salmon', 'garlic', 'lemon', 'oliveOil'],
    kcal: 310,
    proteinG: 32,
    carbsG: 1,
    fatG: 19,
  },
  {
    id: 'chickpeaSkillet',
    mealTypes: ['lunch', 'dinner', 'snack'],
    diets: ['regular', 'vegetarian', 'vegan', 'glutenFree', 'mediterranean'],
    prepMinutes: 12,
    ingredients: ['chickpeas', 'oliveOil', 'garlic', 'herbs'],
    kcal: 255,
    proteinG: 13,
    carbsG: 32,
    fatG: 8,
  },
  {
    id: 'searedTempeh',
    mealTypes: ['lunch', 'dinner'],
    diets: ['regular', 'vegetarian', 'vegan', 'lowCarb', 'glutenFree'],
    prepMinutes: 15,
    ingredients: ['tempeh', 'sesameOil', 'ginger'],
    kcal: 260,
    proteinG: 22,
    carbsG: 9,
    fatG: 15,
  },
  {
    id: 'shrimpSaute',
    mealTypes: ['lunch', 'dinner'],
    diets: ['regular', 'lowCarb', 'glutenFree', 'mediterranean'],
    prepMinutes: 12,
    ingredients: ['shrimp', 'garlic', 'oliveOil', 'lemon'],
    kcal: 215,
    proteinG: 30,
    carbsG: 2,
    fatG: 9,
  },
  {
    id: 'crispyTofuBeans',
    mealTypes: ['lunch', 'dinner'],
    diets: ALL_DIETS,
    prepMinutes: 15,
    ingredients: ['firmTofu', 'whiteBeans', 'oliveOil', 'herbs'],
    kcal: 250,
    proteinG: 20,
    carbsG: 15,
    fatG: 11,
  },
  {
    id: 'herbedLentils',
    mealTypes: ['lunch', 'dinner'],
    diets: ['regular', 'vegetarian', 'vegan', 'glutenFree', 'mediterranean'],
    prepMinutes: 25,
    ingredients: ['lentils', 'garlic', 'oliveOil', 'tomatoes'],
    kcal: 245,
    proteinG: 17,
    carbsG: 34,
    fatG: 5,
  },
  {
    id: 'roastTurkey',
    mealTypes: ['lunch', 'dinner'],
    diets: ['regular', 'lowCarb', 'glutenFree', 'mediterranean'],
    prepMinutes: 30,
    ingredients: ['turkeyBreast', 'herbs', 'oliveOil'],
    kcal: 250,
    proteinG: 35,
    carbsG: 1,
    fatG: 10,
  },
  {
    id: 'bakedCod',
    mealTypes: ['dinner'],
    diets: ['regular', 'lowCarb', 'glutenFree', 'mediterranean'],
    prepMinutes: 25,
    ingredients: ['whiteFish', 'lemon', 'oliveOil', 'tomatoes'],
    kcal: 230,
    proteinG: 31,
    carbsG: 3,
    fatG: 9,
  },
  {
    id: 'braisedBeef',
    mealTypes: ['dinner'],
    diets: ['regular', 'lowCarb', 'glutenFree'],
    prepMinutes: 50,
    ingredients: ['leanBeef', 'garlic', 'herbs', 'oliveOil'],
    kcal: 320,
    proteinG: 36,
    carbsG: 2,
    fatG: 17,
  },
  {
    id: 'lentilChickpeaBake',
    mealTypes: ['dinner'],
    diets: ['regular', 'vegetarian', 'vegan', 'glutenFree', 'mediterranean'],
    prepMinutes: 45,
    ingredients: ['chickpeas', 'lentils', 'tomatoes', 'oliveOil'],
    kcal: 280,
    proteinG: 17,
    carbsG: 38,
    fatG: 7,
  },
  {
    id: 'hummusEdamame',
    mealTypes: ['breakfast', 'lunch', 'dinner', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 5,
    ingredients: ['chickpeas', 'edamame', 'oliveOil', 'lemon'],
    kcal: 225,
    proteinG: 15,
    carbsG: 16,
    fatG: 11,
  },
];

export const STAPLES: readonly MealComponent<StapleId>[] = [
  {
    id: 'rolledOats',
    mealTypes: ['breakfast', 'snack'],
    diets: ['regular', 'vegetarian', 'vegan', 'glutenFree', 'mediterranean'],
    prepMinutes: 10,
    ingredients: ['rolledOats'],
    kcal: 190,
    proteinG: 6,
    carbsG: 33,
    fatG: 3,
  },
  {
    id: 'chiaPudding',
    mealTypes: ['breakfast', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 5,
    ingredients: ['chiaSeeds', 'oatMilk'],
    kcal: 170,
    proteinG: 6,
    carbsG: 13,
    fatG: 10,
  },
  {
    id: 'wholeGrainToast',
    mealTypes: ['breakfast', 'lunch', 'snack'],
    diets: ['regular', 'vegetarian', 'vegan', 'mediterranean'],
    prepMinutes: 5,
    ingredients: ['wholeGrainBread'],
    kcal: 160,
    proteinG: 6,
    carbsG: 29,
    fatG: 2,
  },
  {
    id: 'flaxCrispbread',
    mealTypes: ['breakfast', 'lunch', 'dinner', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 5,
    ingredients: ['flaxSeeds', 'almonds'],
    kcal: 155,
    proteinG: 6,
    carbsG: 8,
    fatG: 11,
  },
  {
    id: 'riceCakes',
    mealTypes: ['breakfast', 'snack'],
    diets: ['regular', 'vegetarian', 'vegan', 'glutenFree'],
    prepMinutes: 5,
    ingredients: ['riceCakes'],
    kcal: 110,
    proteinG: 3,
    carbsG: 23,
    fatG: 1,
  },
  {
    id: 'herbQuinoa',
    mealTypes: ['breakfast', 'lunch', 'dinner'],
    diets: ['regular', 'vegetarian', 'vegan', 'glutenFree', 'mediterranean'],
    prepMinutes: 15,
    ingredients: ['quinoa', 'oliveOil'],
    kcal: 215,
    proteinG: 8,
    carbsG: 36,
    fatG: 4,
  },
  {
    id: 'cauliflowerRice',
    mealTypes: ['breakfast', 'lunch', 'dinner'],
    diets: ALL_DIETS,
    prepMinutes: 12,
    ingredients: ['cauliflower', 'garlic', 'oliveOil'],
    kcal: 95,
    proteinG: 4,
    carbsG: 9,
    fatG: 5,
  },
  {
    id: 'zucchiniNoodles',
    mealTypes: ['lunch', 'dinner', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 10,
    ingredients: ['zucchini', 'oliveOil', 'lemon'],
    kcal: 85,
    proteinG: 3,
    carbsG: 7,
    fatG: 5,
  },
  {
    id: 'brownRice',
    mealTypes: ['lunch', 'dinner'],
    diets: ['regular', 'vegetarian', 'vegan', 'glutenFree', 'mediterranean'],
    prepMinutes: 25,
    ingredients: ['brownRice'],
    kcal: 215,
    proteinG: 5,
    carbsG: 45,
    fatG: 2,
  },
  {
    id: 'cornTortillas',
    mealTypes: ['breakfast', 'lunch', 'dinner'],
    diets: ['regular', 'vegetarian', 'vegan', 'glutenFree'],
    prepMinutes: 5,
    ingredients: ['cornTortillas'],
    kcal: 150,
    proteinG: 4,
    carbsG: 31,
    fatG: 2,
  },
  {
    id: 'wholeWheatPasta',
    mealTypes: ['lunch', 'dinner'],
    diets: ['regular', 'vegetarian', 'vegan', 'mediterranean'],
    prepMinutes: 15,
    ingredients: ['wholeWheatPasta', 'oliveOil'],
    kcal: 220,
    proteinG: 8,
    carbsG: 41,
    fatG: 3,
  },
  {
    id: 'roastedSweetPotato',
    mealTypes: ['breakfast', 'lunch', 'dinner'],
    diets: ['regular', 'vegetarian', 'vegan', 'glutenFree', 'mediterranean'],
    prepMinutes: 35,
    ingredients: ['sweetPotato', 'oliveOil'],
    kcal: 195,
    proteinG: 3,
    carbsG: 37,
    fatG: 4,
  },
  {
    id: 'farroPilaf',
    mealTypes: ['lunch', 'dinner'],
    diets: ['regular', 'vegetarian', 'vegan', 'mediterranean'],
    prepMinutes: 40,
    ingredients: ['farro', 'lemon', 'oliveOil'],
    kcal: 210,
    proteinG: 7,
    carbsG: 38,
    fatG: 4,
  },
  {
    id: 'lettuceWraps',
    mealTypes: ['breakfast', 'lunch', 'dinner', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 5,
    ingredients: ['romaineLettuce'],
    kcal: 45,
    proteinG: 2,
    carbsG: 7,
    fatG: 1,
  },
];

export const VEGGIES: readonly MealComponent<VeggieId>[] = [
  {
    id: 'mixedBerries',
    mealTypes: ['breakfast', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 5,
    ingredients: ['mixedBerries'],
    kcal: 70,
    proteinG: 1,
    carbsG: 16,
    fatG: 0,
  },
  {
    id: 'spinachTomato',
    mealTypes: ['breakfast', 'lunch', 'dinner'],
    diets: ALL_DIETS,
    prepMinutes: 8,
    ingredients: ['spinach', 'tomatoes', 'oliveOil'],
    kcal: 75,
    proteinG: 3,
    carbsG: 7,
    fatG: 4,
  },
  {
    id: 'avocadoCucumber',
    mealTypes: ['breakfast', 'lunch', 'dinner', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 5,
    ingredients: ['avocado', 'cucumber', 'lemon'],
    kcal: 135,
    proteinG: 2,
    carbsG: 9,
    fatG: 11,
  },
  {
    id: 'roastedBroccoli',
    mealTypes: ['lunch', 'dinner'],
    diets: ALL_DIETS,
    prepMinutes: 15,
    ingredients: ['broccoli', 'garlic', 'oliveOil'],
    kcal: 90,
    proteinG: 4,
    carbsG: 9,
    fatG: 5,
  },
  {
    id: 'mushroomKale',
    mealTypes: ['breakfast', 'lunch', 'dinner'],
    diets: ALL_DIETS,
    prepMinutes: 10,
    ingredients: ['mushrooms', 'kale', 'garlic'],
    kcal: 80,
    proteinG: 4,
    carbsG: 9,
    fatG: 3,
  },
  {
    id: 'mediterraneanPeppers',
    mealTypes: ['lunch', 'dinner', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 15,
    ingredients: ['bellPeppers', 'olives', 'oliveOil'],
    kcal: 110,
    proteinG: 2,
    carbsG: 10,
    fatG: 7,
  },
  {
    id: 'garlicGreenBeans',
    mealTypes: ['lunch', 'dinner'],
    diets: ALL_DIETS,
    prepMinutes: 12,
    ingredients: ['greenBeans', 'garlic', 'oliveOil'],
    kcal: 85,
    proteinG: 3,
    carbsG: 10,
    fatG: 4,
  },
  {
    id: 'arugulaTomato',
    mealTypes: ['breakfast', 'lunch', 'dinner', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 5,
    ingredients: ['arugula', 'tomatoes', 'oliveOil'],
    kcal: 70,
    proteinG: 2,
    carbsG: 6,
    fatG: 4,
  },
  {
    id: 'roastedAsparagus',
    mealTypes: ['lunch', 'dinner'],
    diets: ALL_DIETS,
    prepMinutes: 15,
    ingredients: ['asparagus', 'lemon', 'oliveOil'],
    kcal: 85,
    proteinG: 4,
    carbsG: 6,
    fatG: 5,
  },
  {
    id: 'crunchyCrudites',
    mealTypes: ['breakfast', 'lunch', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 5,
    ingredients: ['carrots', 'bellPeppers', 'celery'],
    kcal: 55,
    proteinG: 2,
    carbsG: 12,
    fatG: 0,
  },
  {
    id: 'roastedZucchiniCarrots',
    mealTypes: ['lunch', 'dinner'],
    diets: ALL_DIETS,
    prepMinutes: 30,
    ingredients: ['zucchini', 'carrots', 'herbs', 'oliveOil'],
    kcal: 100,
    proteinG: 2,
    carbsG: 12,
    fatG: 5,
  },
  {
    id: 'roastedEggplant',
    mealTypes: ['dinner'],
    diets: ALL_DIETS,
    prepMinutes: 40,
    ingredients: ['eggplant', 'tomatoes', 'oliveOil'],
    kcal: 115,
    proteinG: 2,
    carbsG: 13,
    fatG: 6,
  },
];

export const DRINKS: readonly MealComponent<DrinkId>[] = [
  {
    id: 'greenTea',
    mealTypes: ['breakfast', 'lunch', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 5,
    ingredients: ['greenTea'],
    kcal: 5,
    proteinG: 0,
    carbsG: 1,
    fatG: 0,
  },
  {
    id: 'oatLatte',
    mealTypes: ['breakfast', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 5,
    ingredients: ['coffeeBeans', 'oatMilk'],
    kcal: 65,
    proteinG: 2,
    carbsG: 9,
    fatG: 2,
  },
  {
    id: 'matchaOat',
    mealTypes: ['breakfast', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 5,
    ingredients: ['matcha', 'oatMilk'],
    kcal: 70,
    proteinG: 2,
    carbsG: 10,
    fatG: 2,
  },
  {
    id: 'lemonSparkling',
    mealTypes: ['breakfast', 'lunch', 'dinner', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 2,
    ingredients: ['sparklingWater', 'lemon'],
    kcal: 5,
    proteinG: 0,
    carbsG: 1,
    fatG: 0,
  },
  {
    id: 'mintCucumberWater',
    mealTypes: ['lunch', 'dinner', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 3,
    ingredients: ['cucumber', 'freshMint'],
    kcal: 5,
    proteinG: 0,
    carbsG: 1,
    fatG: 0,
  },
  {
    id: 'hibiscusIcedTea',
    mealTypes: ['lunch', 'dinner', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 5,
    ingredients: ['hibiscusTea'],
    kcal: 5,
    proteinG: 0,
    carbsG: 1,
    fatG: 0,
  },
  {
    id: 'misoBroth',
    mealTypes: ['lunch', 'dinner'],
    diets: ALL_DIETS,
    prepMinutes: 5,
    ingredients: ['misoPaste'],
    kcal: 35,
    proteinG: 3,
    carbsG: 4,
    fatG: 1,
  },
  {
    id: 'gingerLemonInfusion',
    mealTypes: ['breakfast', 'lunch', 'dinner', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 5,
    ingredients: ['ginger', 'lemon'],
    kcal: 10,
    proteinG: 0,
    carbsG: 2,
    fatG: 0,
  },
  {
    id: 'chamomileTea',
    mealTypes: ['dinner', 'snack'],
    diets: ALL_DIETS,
    prepMinutes: 5,
    ingredients: ['chamomileTea'],
    kcal: 5,
    proteinG: 0,
    carbsG: 1,
    fatG: 0,
  },
  {
    id: 'berryKefir',
    mealTypes: ['breakfast', 'snack'],
    diets: ['regular', 'vegetarian', 'lowCarb', 'glutenFree', 'mediterranean'],
    prepMinutes: 5,
    ingredients: ['kefir', 'mixedBerries'],
    kcal: 110,
    proteinG: 7,
    carbsG: 12,
    fatG: 3,
  },
];

export const PROTEIN_MAP: Record<ProteinId, MealComponent<ProteinId>> = Object.fromEntries(
  PROTEINS.map((item) => [item.id, item]),
) as Record<ProteinId, MealComponent<ProteinId>>;

export const STAPLE_MAP: Record<StapleId, MealComponent<StapleId>> = Object.fromEntries(
  STAPLES.map((item) => [item.id, item]),
) as Record<StapleId, MealComponent<StapleId>>;

export const VEGGIE_MAP: Record<VeggieId, MealComponent<VeggieId>> = Object.fromEntries(
  VEGGIES.map((item) => [item.id, item]),
) as Record<VeggieId, MealComponent<VeggieId>>;

export const DRINK_MAP: Record<DrinkId, MealComponent<DrinkId>> = Object.fromEntries(
  DRINKS.map((item) => [item.id, item]),
) as Record<DrinkId, MealComponent<DrinkId>>;

export interface GeneratedMeal {
  mealType: MealType;
  diet: DietType;
  protein: ProteinId;
  staple: StapleId;
  veggie: VeggieId;
  drink: DrinkId;
  prepMinutes: number;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface SlotLocks {
  protein: boolean;
  staple: boolean;
  veggie: boolean;
  drink: boolean;
}

export interface WeeklyDayPlan {
  day: DayKey;
  meals: GeneratedMeal[];
}

export interface GroceryItem {
  id: IngredientId;
  aisle: AisleKey;
  count: number;
}

function filterPool<T extends string>(
  pool: readonly MealComponent<T>[],
  mealType: MealType,
  diet: DietType,
  maxMinutes: PrepTimeLimit,
): MealComponent<T>[] {
  const strict = pool.filter(
    (item) =>
      item.mealTypes.includes(mealType) &&
      item.diets.includes(diet) &&
      item.prepMinutes <= maxMinutes,
  );
  if (strict.length > 0) return strict;

  const dietAndTime = pool.filter(
    (item) => item.diets.includes(diet) && item.prepMinutes <= maxMinutes,
  );
  if (dietAndTime.length > 0) return dietAndTime;

  return pool.filter((item) => item.diets.includes(diet));
}

export function getEligibleProteins(
  mealType: MealType,
  diet: DietType,
  maxMinutes: PrepTimeLimit,
): MealComponent<ProteinId>[] {
  return filterPool(PROTEINS, mealType, diet, maxMinutes);
}

export function getEligibleStaples(
  mealType: MealType,
  diet: DietType,
  maxMinutes: PrepTimeLimit,
): MealComponent<StapleId>[] {
  return filterPool(STAPLES, mealType, diet, maxMinutes);
}

export function getEligibleVeggies(
  mealType: MealType,
  diet: DietType,
  maxMinutes: PrepTimeLimit,
): MealComponent<VeggieId>[] {
  return filterPool(VEGGIES, mealType, diet, maxMinutes);
}

export function getEligibleDrinks(
  mealType: MealType,
  diet: DietType,
  maxMinutes: PrepTimeLimit,
): MealComponent<DrinkId>[] {
  return filterPool(DRINKS, mealType, diet, maxMinutes);
}

export function assembleMeal(
  mealType: MealType,
  diet: DietType,
  proteinId: ProteinId,
  stapleId: StapleId,
  veggieId: VeggieId,
  drinkId: DrinkId,
): GeneratedMeal {
  const p = PROTEIN_MAP[proteinId];
  const s = STAPLE_MAP[stapleId];
  const v = VEGGIE_MAP[veggieId];
  const d = DRINK_MAP[drinkId];

  const prepMinutes = Math.max(p.prepMinutes, s.prepMinutes, v.prepMinutes, d.prepMinutes);
  return {
    mealType,
    diet,
    protein: proteinId,
    staple: stapleId,
    veggie: veggieId,
    drink: drinkId,
    prepMinutes,
    kcal: p.kcal + s.kcal + v.kcal + d.kcal,
    proteinG: p.proteinG + s.proteinG + v.proteinG + d.proteinG,
    carbsG: p.carbsG + s.carbsG + v.carbsG + d.carbsG,
    fatG: p.fatG + s.fatG + v.fatG + d.fatG,
  };
}

/** 确定性初始单餐（SSR 安全，不调用随机数） */
export function createDefaultSingleMeal(
  mealType: MealType,
  diet: DietType,
  maxMinutes: PrepTimeLimit,
): GeneratedMeal {
  const proteins = getEligibleProteins(mealType, diet, maxMinutes);
  const staples = getEligibleStaples(mealType, diet, maxMinutes);
  const veggies = getEligibleVeggies(mealType, diet, maxMinutes);
  const drinks = getEligibleDrinks(mealType, diet, maxMinutes);

  return assembleMeal(
    mealType,
    diet,
    proteins[0].id,
    staples[0].id,
    veggies[0].id,
    drinks[0].id,
  );
}

function pickRandomAvoid<T extends string>(
  pool: readonly MealComponent<T>[],
  avoidId?: T,
): T {
  if (pool.length <= 1) return pool[0].id;
  const filtered = avoidId ? pool.filter((item) => item.id !== avoidId) : pool;
  const source = filtered.length > 0 ? filtered : pool;
  return source[randomInt(source.length)].id;
}

/** 使用 Web Crypto 随机生成单餐，支持按槽位锁定重摇 */
export function generateSingleMeal(
  mealType: MealType,
  diet: DietType,
  maxMinutes: PrepTimeLimit,
  current?: GeneratedMeal,
  locks?: SlotLocks,
): GeneratedMeal {
  const proteins = getEligibleProteins(mealType, diet, maxMinutes);
  const staples = getEligibleStaples(mealType, diet, maxMinutes);
  const veggies = getEligibleVeggies(mealType, diet, maxMinutes);
  const drinks = getEligibleDrinks(mealType, diet, maxMinutes);

  const keepProtein =
    locks?.protein && current && proteins.some((item) => item.id === current.protein);
  const keepStaple =
    locks?.staple && current && staples.some((item) => item.id === current.staple);
  const keepVeggie =
    locks?.veggie && current && veggies.some((item) => item.id === current.veggie);
  const keepDrink =
    locks?.drink && current && drinks.some((item) => item.id === current.drink);

  const proteinId = keepProtein ? current.protein : pickRandomAvoid(proteins, current?.protein);
  const stapleId = keepStaple ? current.staple : pickRandomAvoid(staples, current?.staple);
  const veggieId = keepVeggie ? current.veggie : pickRandomAvoid(veggies, current?.veggie);
  const drinkId = keepDrink ? current.drink : pickRandomAvoid(drinks, current?.drink);

  return assembleMeal(mealType, diet, proteinId, stapleId, veggieId, drinkId);
}

/** 单槽位独立换菜 */
export function swapSingleSlot(
  current: GeneratedMeal,
  slot: SlotKey,
  mealType: MealType,
  diet: DietType,
  maxMinutes: PrepTimeLimit,
): GeneratedMeal {
  if (slot === 'protein') {
    const pool = getEligibleProteins(mealType, diet, maxMinutes);
    return assembleMeal(
      mealType,
      diet,
      pickRandomAvoid(pool, current.protein),
      current.staple,
      current.veggie,
      current.drink,
    );
  }
  if (slot === 'staple') {
    const pool = getEligibleStaples(mealType, diet, maxMinutes);
    return assembleMeal(
      mealType,
      diet,
      current.protein,
      pickRandomAvoid(pool, current.staple),
      current.veggie,
      current.drink,
    );
  }
  if (slot === 'veggie') {
    const pool = getEligibleVeggies(mealType, diet, maxMinutes);
    return assembleMeal(
      mealType,
      diet,
      current.protein,
      current.staple,
      pickRandomAvoid(pool, current.veggie),
      current.drink,
    );
  }
  const pool = getEligibleDrinks(mealType, diet, maxMinutes);
  return assembleMeal(
    mealType,
    diet,
    current.protein,
    current.staple,
    current.veggie,
    pickRandomAvoid(pool, current.drink),
  );
}

/** 确定性初始一周 7 天膳食计划（SSR 安全，不调用随机数） */
export function createDefaultWeeklyPlan(
  mealTypes: readonly MealType[],
  diet: DietType,
  maxMinutes: PrepTimeLimit,
): WeeklyDayPlan[] {
  const activeTypes = mealTypes.length > 0 ? mealTypes : (['breakfast', 'lunch', 'dinner'] as const);

  return DAY_KEYS.map((day, dayIndex) => {
    const meals = activeTypes.map((mealType, slotIndex) => {
      const proteins = getEligibleProteins(mealType, diet, maxMinutes);
      const staples = getEligibleStaples(mealType, diet, maxMinutes);
      const veggies = getEligibleVeggies(mealType, diet, maxMinutes);
      const drinks = getEligibleDrinks(mealType, diet, maxMinutes);

      const p = proteins[(dayIndex + slotIndex) % proteins.length].id;
      const s = staples[(dayIndex + slotIndex * 2) % staples.length].id;
      const v = veggies[(dayIndex + slotIndex) % veggies.length].id;
      const d = drinks[(dayIndex + slotIndex) % drinks.length].id;
      return assembleMeal(mealType, diet, p, s, v, d);
    });
    return { day, meals };
  });
}

function buildCyclicShuffledSequence<T extends string>(
  pool: readonly MealComponent<T>[],
  needed: number,
  avoidFirst?: T,
): T[] {
  const result: T[] = [];
  let prev: T | undefined = avoidFirst;
  while (result.length < needed) {
    let deck = shuffle(pool).map((item) => item.id);
    if (deck.length > 1 && prev && deck[0] === prev) {
      [deck[0], deck[deck.length - 1]] = [deck[deck.length - 1], deck[0]];
    }
    for (const id of deck) {
      if (result.length < needed) {
        result.push(id);
        prev = id;
      }
    }
  }
  return result;
}

/**
 * 使用 Web Crypto Fisher-Yates 洗牌生成 7 天去重膳食计划，
 * 支持单天锁定与单道餐次锁定。
 */
export function generateWeeklyPlan(
  mealTypes: readonly MealType[],
  diet: DietType,
  maxMinutes: PrepTimeLimit,
  current?: WeeklyDayPlan[],
  lockedDays?: Partial<Record<DayKey, boolean>>,
  lockedMeals?: Record<string, boolean>,
): WeeklyDayPlan[] {
  const activeTypes = mealTypes.length > 0 ? mealTypes : (['breakfast', 'lunch', 'dinner'] as const);

  const decksByMealType: Record<
    MealType,
    { proteins: ProteinId[]; staples: StapleId[]; veggies: VeggieId[]; drinks: DrinkId[] }
  > = {
    breakfast: {
      proteins: buildCyclicShuffledSequence(getEligibleProteins('breakfast', diet, maxMinutes), 7),
      staples: buildCyclicShuffledSequence(getEligibleStaples('breakfast', diet, maxMinutes), 7),
      veggies: buildCyclicShuffledSequence(getEligibleVeggies('breakfast', diet, maxMinutes), 7),
      drinks: buildCyclicShuffledSequence(getEligibleDrinks('breakfast', diet, maxMinutes), 7),
    },
    lunch: {
      proteins: buildCyclicShuffledSequence(getEligibleProteins('lunch', diet, maxMinutes), 7),
      staples: buildCyclicShuffledSequence(getEligibleStaples('lunch', diet, maxMinutes), 7),
      veggies: buildCyclicShuffledSequence(getEligibleVeggies('lunch', diet, maxMinutes), 7),
      drinks: buildCyclicShuffledSequence(getEligibleDrinks('lunch', diet, maxMinutes), 7),
    },
    dinner: {
      proteins: buildCyclicShuffledSequence(getEligibleProteins('dinner', diet, maxMinutes), 7),
      staples: buildCyclicShuffledSequence(getEligibleStaples('dinner', diet, maxMinutes), 7),
      veggies: buildCyclicShuffledSequence(getEligibleVeggies('dinner', diet, maxMinutes), 7),
      drinks: buildCyclicShuffledSequence(getEligibleDrinks('dinner', diet, maxMinutes), 7),
    },
    snack: {
      proteins: buildCyclicShuffledSequence(getEligibleProteins('snack', diet, maxMinutes), 7),
      staples: buildCyclicShuffledSequence(getEligibleStaples('snack', diet, maxMinutes), 7),
      veggies: buildCyclicShuffledSequence(getEligibleVeggies('snack', diet, maxMinutes), 7),
      drinks: buildCyclicShuffledSequence(getEligibleDrinks('snack', diet, maxMinutes), 7),
    },
  };

  return DAY_KEYS.map((day, dayIndex) => {
    const existingDay = current?.[dayIndex];
    const isDayLocked = Boolean(lockedDays?.[day]);

    const meals = activeTypes.map((mealType) => {
      const existingMeal = existingDay?.meals.find((m) => m.mealType === mealType);
      const isMealLocked = Boolean(lockedMeals?.[`${day}:${mealType}`]);

      if ((isDayLocked || isMealLocked) && existingMeal && existingMeal.diet === diet) {
        return existingMeal;
      }

      const deck = decksByMealType[mealType];
      return assembleMeal(
        mealType,
        diet,
        deck.proteins[dayIndex],
        deck.staples[dayIndex],
        deck.veggies[dayIndex],
        deck.drinks[dayIndex],
      );
    });

    return { day, meals };
  });
}

/** 重摇单天内所有未锁定的餐次 */
export function rerollWeeklyDay(
  plan: readonly WeeklyDayPlan[],
  dayIndex: number,
  diet: DietType,
  maxMinutes: PrepTimeLimit,
  lockedMeals: Record<string, boolean>,
): WeeklyDayPlan[] {
  return plan.map((dayPlan, idx) => {
    if (idx !== dayIndex) return dayPlan;
    const meals = dayPlan.meals.map((meal) => {
      if (lockedMeals[`${dayPlan.day}:${meal.mealType}`]) return meal;
      return generateSingleMeal(meal.mealType, diet, maxMinutes, meal);
    });
    return { ...dayPlan, meals };
  });
}

/** 重摇周计划中的单道餐次 */
export function rerollWeeklyMeal(
  plan: readonly WeeklyDayPlan[],
  dayIndex: number,
  mealType: MealType,
  diet: DietType,
  maxMinutes: PrepTimeLimit,
): WeeklyDayPlan[] {
  return plan.map((dayPlan, idx) => {
    if (idx !== dayIndex) return dayPlan;
    const meals = dayPlan.meals.map((meal) => {
      if (meal.mealType !== mealType) return meal;
      return generateSingleMeal(mealType, diet, maxMinutes, meal);
    });
    return { ...dayPlan, meals };
  });
}

/** 汇总一餐或整周计划的去重采购食材清单（按超市分区排序） */
export function buildGroceryList(meals: readonly GeneratedMeal[]): GroceryItem[] {
  const counts = new Map<IngredientId, number>();

  for (const meal of meals) {
    const components = [
      PROTEIN_MAP[meal.protein],
      STAPLE_MAP[meal.staple],
      VEGGIE_MAP[meal.veggie],
      DRINK_MAP[meal.drink],
    ];
    const mealUnique = new Set<IngredientId>();
    for (const comp of components) {
      for (const ing of comp.ingredients) {
        mealUnique.add(ing);
      }
    }
    for (const ing of mealUnique) {
      counts.set(ing, (counts.get(ing) ?? 0) + 1);
    }
  }

  const aisleRank = new Map<AisleKey, number>(AISLE_ORDER.map((aisle, index) => [aisle, index]));

  return Array.from(counts.entries())
    .map(([id, count]) => ({
      id,
      aisle: INGREDIENT_AISLE[id],
      count,
    }))
    .sort((a, b) => {
      const rankDiff = (aisleRank.get(a.aisle) ?? 0) - (aisleRank.get(b.aisle) ?? 0);
      if (rankDiff !== 0) return rankDiff;
      if (b.count !== a.count) return b.count - a.count;
      return a.id.localeCompare(b.id);
    });
}
