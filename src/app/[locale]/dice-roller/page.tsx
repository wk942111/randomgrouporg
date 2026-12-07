import type { Metadata } from 'next';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { ToolPage } from '@/components/tools/ToolPage';
import { DiceRoller } from '@/components/tools/dice-roller/DiceRoller';
import { D20_PATH } from '@/config/tools';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'diceRoller';
const TOOL_PATH = '/dice-roller';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default async function DiceRollerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.d20` });

  return (
    <ToolPage toolId={TOOL_ID} locale={locale}>
      <DiceRoller />
      {/* d20 子页面入口 */}
      <p className="mt-4">
        <LocalizedLink
          href={D20_PATH}
          className="inline-block rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-sm text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('title')}
        </LocalizedLink>
      </p>
    </ToolPage>
  );
}
