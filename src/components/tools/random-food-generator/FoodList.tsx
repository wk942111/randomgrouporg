import { getTranslations } from 'next-intl/server';
import { FOODS, MEALS } from './foods';

interface FoodListProps {
  locale: string;
}

/**
 * 「全部食物」列表（服务端组件）：按餐类分组输出完整食物库，
 * 不依赖 JavaScript，方便搜索引擎收录。
 */
export async function FoodList({ locale }: FoodListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.foodGenerator.ui' });

  return (
    <section aria-labelledby="food-all-list" className="card p-6 bg-white mt-8">
      <h2 id="food-all-list" className="text-2xl font-bold text-neutral-900">
        {t('allFoodsTitle')}
      </h2>
      <p className="mt-2 text-neutral-600">{t('allFoodsIntro', { total: FOODS.length })}</p>

      <div className="mt-6 space-y-8">
        {MEALS.map((meal) => {
          const foods = FOODS.filter((food) => food.meal === meal);
          return (
            <div key={meal}>
              <h3 className="text-lg font-semibold text-neutral-900">
                {t(`meals.${meal}`)}{' '}
                <span className="font-normal text-neutral-500">({foods.length})</span>
              </h3>
              <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                {foods.map((food) => (
                  <li key={food.id} className="flex min-w-0 items-start gap-2">
                    <span aria-hidden="true">{food.emoji}</span>
                    <span className="min-w-0 break-words text-neutral-800">
                      <bdi>{t(`foods.${food.id}`)}</bdi>
                      {/* 水果蔬菜没有菜系之分，且都是纯素，不逐项重复 */}
                      {meal !== 'produce' && (
                        <span className="block text-xs text-neutral-500">
                          {t(`cuisines.${food.cuisine}`)}
                          {food.diet && ` · ${t(`diets.${food.diet}`)}`}
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <p className="mt-6 text-sm text-neutral-500">{t('dietNote')}</p>
    </section>
  );
}
