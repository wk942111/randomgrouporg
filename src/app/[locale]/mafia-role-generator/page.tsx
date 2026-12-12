import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { MafiaRoleGenerator } from '@/components/tools/mafia-role-generator/MafiaRoleGenerator';
import { MafiaRoleGuide } from '@/components/tools/mafia-role-generator/MafiaRoleGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'mafiaRoleGenerator';
const TOOL_PATH = '/mafia-role-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function MafiaRoleGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<MafiaRoleGuide locale={locale} />}>
      <MafiaRoleGenerator />
    </ToolPage>
  );
}
