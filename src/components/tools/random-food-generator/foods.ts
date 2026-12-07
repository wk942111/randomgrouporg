export const MEALS = ['breakfast', 'main', 'snack', 'dessert', 'produce'] as const;
export type Meal = (typeof MEALS)[number];

export const CUISINES = [
  'italian',
  'french',
  'mediterranean',
  'middleEastern',
  'indian',
  'thai',
  'chinese',
  'japanese',
  'korean',
  'mexican',
  'american',
  'international',
] as const;
export type Cuisine = (typeof CUISINES)[number];

/** 筛选用；vegetarian 包含 vegan */
export const DIETS = ['any', 'vegetarian', 'vegan'] as const;
export type DietFilter = (typeof DIETS)[number];

export interface Food {
  /** 对应文案 ui.foods.<id> */
  id: string;
  emoji: string;
  meal: Meal;
  /** 归属有争议的菜归到更宽的分类（mediterranean / international） */
  cuisine: Cuisine;
  /**
   * 按传统做法标记，从严处理，不确定就不标：
   * vegetarian 不含肉和鱼；vegan 还不含蛋、奶、蜂蜜等动物制品。
   */
  diet?: 'vegetarian' | 'vegan';
}

export const FOODS: Food[] = [
  // 早餐
  { id: 'omelette', emoji: '🍳', meal: 'breakfast', cuisine: 'french', diet: 'vegetarian' },
  { id: 'croissant', emoji: '🥐', meal: 'breakfast', cuisine: 'french', diet: 'vegetarian' },
  { id: 'pancakes', emoji: '🥞', meal: 'breakfast', cuisine: 'american', diet: 'vegetarian' },
  { id: 'eggsBenedict', emoji: '🍳', meal: 'breakfast', cuisine: 'american' },
  {
    id: 'bagelCreamCheese',
    emoji: '🥯',
    meal: 'breakfast',
    cuisine: 'american',
    diet: 'vegetarian',
  },
  { id: 'breakfastBurrito', emoji: '🌯', meal: 'breakfast', cuisine: 'american' },
  { id: 'baconEggs', emoji: '🥓', meal: 'breakfast', cuisine: 'american' },
  { id: 'huevosRancheros', emoji: '🍳', meal: 'breakfast', cuisine: 'mexican' },
  { id: 'congee', emoji: '🥣', meal: 'breakfast', cuisine: 'chinese' },
  { id: 'youtiao', emoji: '🥖', meal: 'breakfast', cuisine: 'chinese', diet: 'vegan' },
  { id: 'masalaDosa', emoji: '🫓', meal: 'breakfast', cuisine: 'indian', diet: 'vegetarian' },
  { id: 'shakshuka', emoji: '🍳', meal: 'breakfast', cuisine: 'middleEastern', diet: 'vegetarian' },
  {
    id: 'greekYogurtHoney',
    emoji: '🍯',
    meal: 'breakfast',
    cuisine: 'mediterranean',
    diet: 'vegetarian',
  },
  { id: 'waffles', emoji: '🧇', meal: 'breakfast', cuisine: 'international', diet: 'vegetarian' },
  {
    id: 'frenchToast',
    emoji: '🍞',
    meal: 'breakfast',
    cuisine: 'international',
    diet: 'vegetarian',
  },
  {
    id: 'scrambledEggs',
    emoji: '🍳',
    meal: 'breakfast',
    cuisine: 'international',
    diet: 'vegetarian',
  },
  { id: 'oatmeal', emoji: '🥣', meal: 'breakfast', cuisine: 'international', diet: 'vegetarian' },
  {
    id: 'granolaYogurt',
    emoji: '🥣',
    meal: 'breakfast',
    cuisine: 'international',
    diet: 'vegetarian',
  },
  {
    id: 'avocadoToast',
    emoji: '🥑',
    meal: 'breakfast',
    cuisine: 'international',
    diet: 'vegetarian',
  },
  { id: 'englishBreakfast', emoji: '🍳', meal: 'breakfast', cuisine: 'international' },
  // 正餐
  { id: 'pizzaMargherita', emoji: '🍕', meal: 'main', cuisine: 'italian', diet: 'vegetarian' },
  { id: 'spaghettiBolognese', emoji: '🍝', meal: 'main', cuisine: 'italian' },
  { id: 'carbonara', emoji: '🍝', meal: 'main', cuisine: 'italian' },
  { id: 'lasagna', emoji: '🍝', meal: 'main', cuisine: 'italian' },
  { id: 'aglioOlio', emoji: '🍝', meal: 'main', cuisine: 'italian', diet: 'vegan' },
  { id: 'mushroomRisotto', emoji: '🍄', meal: 'main', cuisine: 'italian' },
  { id: 'gnocchiTomato', emoji: '🥔', meal: 'main', cuisine: 'italian', diet: 'vegetarian' },
  { id: 'eggplantParmesan', emoji: '🍆', meal: 'main', cuisine: 'italian' },
  { id: 'tacos', emoji: '🌮', meal: 'main', cuisine: 'mexican' },
  { id: 'burrito', emoji: '🌯', meal: 'main', cuisine: 'mexican' },
  { id: 'enchiladas', emoji: '🌯', meal: 'main', cuisine: 'mexican' },
  { id: 'tamales', emoji: '🫔', meal: 'main', cuisine: 'mexican' },
  { id: 'chickenMole', emoji: '🍗', meal: 'main', cuisine: 'mexican' },
  { id: 'sushi', emoji: '🍣', meal: 'main', cuisine: 'japanese' },
  { id: 'ramen', emoji: '🍜', meal: 'main', cuisine: 'japanese' },
  { id: 'katsuCurry', emoji: '🍛', meal: 'main', cuisine: 'japanese' },
  { id: 'tempura', emoji: '🍤', meal: 'main', cuisine: 'japanese' },
  { id: 'okonomiyaki', emoji: '🥞', meal: 'main', cuisine: 'japanese' },
  { id: 'teriyakiChicken', emoji: '🍗', meal: 'main', cuisine: 'japanese' },
  { id: 'eggFriedRice', emoji: '🍚', meal: 'main', cuisine: 'chinese', diet: 'vegetarian' },
  { id: 'hotPot', emoji: '🍲', meal: 'main', cuisine: 'chinese' },
  { id: 'kungPaoChicken', emoji: '🥜', meal: 'main', cuisine: 'chinese' },
  { id: 'mapoTofu', emoji: '🌶️', meal: 'main', cuisine: 'chinese' },
  { id: 'pekingDuck', emoji: '🦆', meal: 'main', cuisine: 'chinese' },
  { id: 'sweetSourPork', emoji: '🍖', meal: 'main', cuisine: 'chinese' },
  { id: 'dumplings', emoji: '🥟', meal: 'main', cuisine: 'chinese' },
  { id: 'beefNoodleSoup', emoji: '🍜', meal: 'main', cuisine: 'chinese' },
  { id: 'buddhasDelight', emoji: '🥬', meal: 'main', cuisine: 'chinese', diet: 'vegan' },
  { id: 'tomatoEgg', emoji: '🍅', meal: 'main', cuisine: 'chinese', diet: 'vegetarian' },
  { id: 'bibimbap', emoji: '🍚', meal: 'main', cuisine: 'korean' },
  { id: 'bulgogi', emoji: '🥩', meal: 'main', cuisine: 'korean' },
  { id: 'kimchiStew', emoji: '🍲', meal: 'main', cuisine: 'korean' },
  { id: 'japchae', emoji: '🍜', meal: 'main', cuisine: 'korean' },
  { id: 'koreanFriedChicken', emoji: '🍗', meal: 'main', cuisine: 'korean' },
  { id: 'butterChicken', emoji: '🍛', meal: 'main', cuisine: 'indian' },
  { id: 'chanaMasala', emoji: '🍛', meal: 'main', cuisine: 'indian', diet: 'vegan' },
  { id: 'palakPaneer', emoji: '🍛', meal: 'main', cuisine: 'indian', diet: 'vegetarian' },
  { id: 'chickenBiryani', emoji: '🍚', meal: 'main', cuisine: 'indian' },
  { id: 'dalTadka', emoji: '🍲', meal: 'main', cuisine: 'indian', diet: 'vegetarian' },
  { id: 'tandooriChicken', emoji: '🍗', meal: 'main', cuisine: 'indian' },
  { id: 'alooGobi', emoji: '🥔', meal: 'main', cuisine: 'indian', diet: 'vegan' },
  { id: 'padThai', emoji: '🍜', meal: 'main', cuisine: 'thai' },
  { id: 'greenCurry', emoji: '🍛', meal: 'main', cuisine: 'thai' },
  { id: 'massamanCurry', emoji: '🍛', meal: 'main', cuisine: 'thai' },
  { id: 'tomYum', emoji: '🍲', meal: 'main', cuisine: 'thai' },
  { id: 'padKraPao', emoji: '🌶️', meal: 'main', cuisine: 'thai' },
  { id: 'cheeseburger', emoji: '🍔', meal: 'main', cuisine: 'american' },
  { id: 'bbqRibs', emoji: '🍖', meal: 'main', cuisine: 'american' },
  { id: 'macAndCheese', emoji: '🧀', meal: 'main', cuisine: 'american', diet: 'vegetarian' },
  { id: 'friedChicken', emoji: '🍗', meal: 'main', cuisine: 'american' },
  { id: 'ratatouille', emoji: '🍆', meal: 'main', cuisine: 'french', diet: 'vegan' },
  { id: 'quicheLorraine', emoji: '🥧', meal: 'main', cuisine: 'french' },
  { id: 'bouillabaisse', emoji: '🍲', meal: 'main', cuisine: 'french' },
  { id: 'saladeNicoise', emoji: '🥗', meal: 'main', cuisine: 'french' },
  { id: 'falafel', emoji: '🧆', meal: 'main', cuisine: 'middleEastern', diet: 'vegan' },
  { id: 'shawarma', emoji: '🥙', meal: 'main', cuisine: 'middleEastern' },
  { id: 'shishKebab', emoji: '🍢', meal: 'main', cuisine: 'middleEastern' },
  { id: 'mujaddara', emoji: '🍚', meal: 'main', cuisine: 'middleEastern', diet: 'vegan' },
  { id: 'moussaka', emoji: '🍆', meal: 'main', cuisine: 'mediterranean' },
  { id: 'gyros', emoji: '🥙', meal: 'main', cuisine: 'mediterranean' },
  { id: 'paella', emoji: '🥘', meal: 'main', cuisine: 'mediterranean' },
  { id: 'greekSalad', emoji: '🥗', meal: 'main', cuisine: 'mediterranean', diet: 'vegetarian' },
  { id: 'pho', emoji: '🍜', meal: 'main', cuisine: 'international' },
  { id: 'nasiGoreng', emoji: '🍚', meal: 'main', cuisine: 'international' },
  { id: 'fishAndChips', emoji: '🍟', meal: 'main', cuisine: 'international' },
  { id: 'roastChicken', emoji: '🍗', meal: 'main', cuisine: 'international' },
  { id: 'goulash', emoji: '🍲', meal: 'main', cuisine: 'international' },
  { id: 'swedishMeatballs', emoji: '🍽️', meal: 'main', cuisine: 'international' },
  { id: 'grilledSalmon', emoji: '🐟', meal: 'main', cuisine: 'international' },
  { id: 'steak', emoji: '🥩', meal: 'main', cuisine: 'international' },
  // 小吃与轻食
  { id: 'bruschetta', emoji: '🍅', meal: 'snack', cuisine: 'italian', diet: 'vegan' },
  { id: 'capreseSalad', emoji: '🍅', meal: 'snack', cuisine: 'italian', diet: 'vegetarian' },
  { id: 'nachos', emoji: '🧀', meal: 'snack', cuisine: 'mexican', diet: 'vegetarian' },
  { id: 'guacamole', emoji: '🥑', meal: 'snack', cuisine: 'mexican', diet: 'vegan' },
  { id: 'elote', emoji: '🌽', meal: 'snack', cuisine: 'mexican', diet: 'vegetarian' },
  { id: 'onigiri', emoji: '🍙', meal: 'snack', cuisine: 'japanese' },
  { id: 'edamame', emoji: '🌱', meal: 'snack', cuisine: 'japanese', diet: 'vegan' },
  { id: 'takoyaki', emoji: '🐙', meal: 'snack', cuisine: 'japanese' },
  { id: 'misoSoup', emoji: '🥣', meal: 'snack', cuisine: 'japanese' },
  { id: 'springRolls', emoji: '🥢', meal: 'snack', cuisine: 'chinese' },
  { id: 'steamedBuns', emoji: '🥟', meal: 'snack', cuisine: 'chinese' },
  { id: 'tteokbokki', emoji: '🌶️', meal: 'snack', cuisine: 'korean' },
  { id: 'gimbap', emoji: '🍙', meal: 'snack', cuisine: 'korean' },
  { id: 'samosa', emoji: '🥟', meal: 'snack', cuisine: 'indian', diet: 'vegetarian' },
  { id: 'pakora', emoji: '🧅', meal: 'snack', cuisine: 'indian', diet: 'vegan' },
  { id: 'naan', emoji: '🫓', meal: 'snack', cuisine: 'indian', diet: 'vegetarian' },
  { id: 'papayaSalad', emoji: '🥗', meal: 'snack', cuisine: 'thai' },
  { id: 'thaiFishCakes', emoji: '🐟', meal: 'snack', cuisine: 'thai' },
  { id: 'hotDog', emoji: '🌭', meal: 'snack', cuisine: 'american' },
  { id: 'grilledCheese', emoji: '🥪', meal: 'snack', cuisine: 'american', diet: 'vegetarian' },
  { id: 'popcorn', emoji: '🍿', meal: 'snack', cuisine: 'american', diet: 'vegetarian' },
  { id: 'croqueMonsieur', emoji: '🥪', meal: 'snack', cuisine: 'french' },
  { id: 'hummus', emoji: '🫓', meal: 'snack', cuisine: 'middleEastern', diet: 'vegan' },
  { id: 'tabbouleh', emoji: '🌿', meal: 'snack', cuisine: 'middleEastern', diet: 'vegan' },
  { id: 'stuffedVineLeaves', emoji: '🍃', meal: 'snack', cuisine: 'mediterranean' },
  { id: 'gazpacho', emoji: '🍅', meal: 'snack', cuisine: 'mediterranean', diet: 'vegan' },
  {
    id: 'spanishTortilla',
    emoji: '🥔',
    meal: 'snack',
    cuisine: 'mediterranean',
    diet: 'vegetarian',
  },
  { id: 'summerRolls', emoji: '🥬', meal: 'snack', cuisine: 'international' },
  { id: 'banhMi', emoji: '🥖', meal: 'snack', cuisine: 'international' },
  { id: 'mixedNuts', emoji: '🥜', meal: 'snack', cuisine: 'international', diet: 'vegan' },
  // 甜点
  { id: 'tiramisu', emoji: '🍰', meal: 'dessert', cuisine: 'italian', diet: 'vegetarian' },
  { id: 'gelato', emoji: '🍨', meal: 'dessert', cuisine: 'italian', diet: 'vegetarian' },
  { id: 'dango', emoji: '🍡', meal: 'dessert', cuisine: 'japanese', diet: 'vegan' },
  { id: 'dorayaki', emoji: '🥞', meal: 'dessert', cuisine: 'japanese', diet: 'vegetarian' },
  { id: 'mooncake', emoji: '🥮', meal: 'dessert', cuisine: 'chinese' },
  { id: 'bingsu', emoji: '🍧', meal: 'dessert', cuisine: 'korean', diet: 'vegetarian' },
  { id: 'gulabJamun', emoji: '🍯', meal: 'dessert', cuisine: 'indian', diet: 'vegetarian' },
  { id: 'mangoStickyRice', emoji: '🥭', meal: 'dessert', cuisine: 'thai', diet: 'vegan' },
  { id: 'cheesecake', emoji: '🍰', meal: 'dessert', cuisine: 'american', diet: 'vegetarian' },
  { id: 'brownies', emoji: '🍫', meal: 'dessert', cuisine: 'american', diet: 'vegetarian' },
  {
    id: 'chocolateChipCookies',
    emoji: '🍪',
    meal: 'dessert',
    cuisine: 'american',
    diet: 'vegetarian',
  },
  { id: 'cupcakes', emoji: '🧁', meal: 'dessert', cuisine: 'american', diet: 'vegetarian' },
  { id: 'cremeBrulee', emoji: '🍮', meal: 'dessert', cuisine: 'french', diet: 'vegetarian' },
  { id: 'crepes', emoji: '🥞', meal: 'dessert', cuisine: 'french', diet: 'vegetarian' },
  { id: 'halva', emoji: '🍬', meal: 'dessert', cuisine: 'middleEastern', diet: 'vegetarian' },
  { id: 'baklava', emoji: '🍯', meal: 'dessert', cuisine: 'mediterranean', diet: 'vegetarian' },
  { id: 'applePie', emoji: '🥧', meal: 'dessert', cuisine: 'international' },
  {
    id: 'pasteisDeNata',
    emoji: '🥧',
    meal: 'dessert',
    cuisine: 'international',
    diet: 'vegetarian',
  },
  { id: 'churros', emoji: '🍩', meal: 'dessert', cuisine: 'international', diet: 'vegetarian' },
  { id: 'flan', emoji: '🍮', meal: 'dessert', cuisine: 'international', diet: 'vegetarian' },
  // 水果与蔬菜
  { id: 'apple', emoji: '🍎', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'banana', emoji: '🍌', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'orange', emoji: '🍊', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'grapes', emoji: '🍇', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'strawberries', emoji: '🍓', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'blueberries', emoji: '🫐', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'watermelon', emoji: '🍉', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'pineapple', emoji: '🍍', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'mango', emoji: '🥭', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'kiwi', emoji: '🥝', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'peach', emoji: '🍑', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'pear', emoji: '🍐', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'cherries', emoji: '🍒', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'coconut', emoji: '🥥', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'carrots', emoji: '🥕', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'cucumber', emoji: '🥒', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'cherryTomatoes', emoji: '🍅', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'cornOnTheCob', emoji: '🌽', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'broccoli', emoji: '🥦', meal: 'produce', cuisine: 'international', diet: 'vegan' },
  { id: 'sweetPotato', emoji: '🍠', meal: 'produce', cuisine: 'international', diet: 'vegan' },
];

export const FOODS_BY_ID = new Map(FOODS.map((food) => [food.id, food]));

export interface FoodFilters {
  /** 空数组表示不限 */
  meals: Meal[];
  cuisines: Cuisine[];
  diet: DietFilter;
}

export function filterFoods({ meals, cuisines, diet }: FoodFilters): Food[] {
  return FOODS.filter(
    (food) =>
      (meals.length === 0 || meals.includes(food.meal)) &&
      (cuisines.length === 0 || cuisines.includes(food.cuisine)) &&
      (diet === 'any' || food.diet === 'vegan' || food.diet === diet)
  );
}
