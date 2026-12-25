import type { Metadata } from 'next';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { ToolPage } from '@/components/tools/ToolPage';
import { DiceRoller } from '@/components/tools/dice-roller/DiceRoller';
import { DiceRollerGuide } from '@/components/tools/dice-roller/DiceRollerGuide';
import {
  D100_PATH,
  D20_PATH,
  FIVE_DICE_PATH,
  FOUR_DICE_PATH,
  THREE_DICE_PATH,
  TWO_DICE_PATH,
} from '@/config/tools';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'diceRoller';
const TOOL_PATH = '/dice-roller';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default async function DiceRollerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const tD20 = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.d20` });
  const tD100 = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.d100` });
  const tTwoDice = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.twoDice` });
  const tThreeDice = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.threeDice` });
  const tFourDice = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.fourDice` });
  const tFiveDice = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.fiveDice` });

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<DiceRollerGuide locale={locale} />}>
      <DiceRoller />
      {/* 快捷预设子页面入口（保留的 6 组头部骰子预设页） */}
      <div className="mt-4 flex flex-wrap gap-2">
        <LocalizedLink
          href={D20_PATH}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-sm text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {tD20('title')}
        </LocalizedLink>
        <LocalizedLink
          href={D100_PATH}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-sm text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {tD100('title')}
        </LocalizedLink>
        <LocalizedLink
          href={TWO_DICE_PATH}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-sm text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {tTwoDice('title')}
        </LocalizedLink>
        <LocalizedLink
          href={THREE_DICE_PATH}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-sm text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {tThreeDice('title')}
        </LocalizedLink>
        <LocalizedLink
          href={FOUR_DICE_PATH}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-sm text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {tFourDice('title')}
        </LocalizedLink>
        <LocalizedLink
          href={FIVE_DICE_PATH}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-sm text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {tFiveDice('title')}
        </LocalizedLink>
      </div>
    </ToolPage>
  );
}
