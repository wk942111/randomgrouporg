import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { BirthdayGenerator } from '@/components/tools/random-birthday-generator/BirthdayGenerator';
import { BirthdayTables } from '@/components/tools/random-birthday-generator/BirthdayTables';
import { SharedBirthday } from '@/components/tools/random-birthday-generator/SharedBirthday';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'birthdayGenerator';
const TOOL_PATH = '/random-birthday-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomBirthdayGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 星座日期表与撞生日概率表：服务端渲染，便于搜索引擎收录
      reference={<BirthdayTables locale={locale} />}
    >
      <BirthdayGenerator />
      <SharedBirthday />
    </ToolPage>
  );
}
