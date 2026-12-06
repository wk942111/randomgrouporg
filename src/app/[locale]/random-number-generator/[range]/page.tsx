import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { NumberGenerator } from '@/components/tools/random-number-generator/NumberGenerator';
import { NUMBER_PRESETS, getNumberPresetPath } from '@/config/tools';
import { buildCustomMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'numberGenerator';

type Props = { params: { locale: string; range: string } };

/** 解析 “1-100” 形式的范围，只接受 NUMBER_PRESETS 中登记的预设 */
function findPreset(range: string) {
  const match = /^(\d+)-(\d+)$/.exec(range);
  if (!match) return null;
  const min = Number(match[1]);
  const max = Number(match[2]);
  return NUMBER_PRESETS.find((preset) => preset.min === min && preset.max === max) ?? null;
}

async function getPresetCopy(locale: string, preset: { min: number; max: number }) {
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.preset` });
  const values = { min: preset.min, max: preset.max };
  return {
    path: getNumberPresetPath(preset),
    name: t('name', values),
    title: t('title', values),
    subtitle: t('subtitle', values),
    metaTitle: t('metaTitle', values),
    metaDescription: t('metaDescription', values),
  };
}

export async function generateMetadata({ params: { locale, range } }: Props): Promise<Metadata> {
  const preset = findPreset(range);
  if (!preset) notFound();
  const copy = await getPresetCopy(locale, preset);
  return buildCustomMetadata({
    locale,
    path: copy.path,
    title: copy.metaTitle,
    description: copy.metaDescription,
  });
}

export default async function RandomNumberPresetPage({ params: { locale, range } }: Props) {
  unstable_setRequestLocale(locale);
  const preset = findPreset(range);
  if (!preset) notFound();
  const copy = await getPresetCopy(locale, preset);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      variant={{
        path: copy.path,
        name: copy.name,
        title: copy.title,
        subtitle: copy.subtitle,
        description: copy.metaDescription,
      }}
    >
      <NumberGenerator key={range} initialMin={preset.min} initialMax={preset.max} />
    </ToolPage>
  );
}
