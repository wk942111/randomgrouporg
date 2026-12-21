import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { OtpPromptGenerator } from '@/components/tools/otp-prompt-generator/OtpPromptGenerator';
import { OtpPromptGuide } from '@/components/tools/otp-prompt-generator/OtpPromptGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';
import { otpPromptShareHash } from '@/utils/otpPrompts';

const TOOL_ID = 'otpPromptGenerator';
const TOOL_PATH = '/otp-prompt-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function OtpPromptGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: otpPromptShareHash.captureScript }} />
      <ToolPage
        toolId={TOOL_ID}
        locale={locale}
        reference={<OtpPromptGuide locale={locale} />}
      >
        <OtpPromptGenerator />
      </ToolPage>
    </>
  );
}
