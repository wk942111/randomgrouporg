import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { SecretSantaGenerator } from '@/components/tools/secret-santa-generator/SecretSantaGenerator';
import { SecretSantaGuide } from '@/components/tools/secret-santa-generator/SecretSantaGuide';
import { revealHash } from '@/components/tools/secret-santa-generator/secretSanta';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'secretSanta';
const TOOL_PATH = '/secret-santa-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function SecretSantaGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      {/* 在统计脚本执行前把揭晓链接的片段从地址栏取走，避免抽签结果被上报 */}
      <script dangerouslySetInnerHTML={{ __html: revealHash.captureScript }} />
      <ToolPage toolId={TOOL_ID} locale={locale} reference={<SecretSantaGuide locale={locale} />}>
        <SecretSantaGenerator />
      </ToolPage>
    </>
  );
}
