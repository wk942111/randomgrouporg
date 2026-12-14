'use client';

import { useTranslations } from 'next-intl';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import {
  EIGHT_DIGIT_PATH,
  FIVE_DIGIT_PATH,
  FOUR_DIGIT_PATH,
  NUMBER_PRESETS,
  SIX_DIGIT_PATH,
  THREE_DIGIT_PATH,
  TWO_DIGIT_PATH,
  getNumberPresetPath,
} from '@/config/tools';

const TOOL_PATH = '/random-number-generator';

interface NumberRangeNavProps {
  /** 当前页面的站内路径；不传表示自定义范围主页面 */
  currentPath?: string;
}

/** 随机数各页面共用的「常用范围」快捷入口：预设范围、2/3/4/5/6/8 位数和自定义范围 */
export function NumberRangeNav({ currentPath = TOOL_PATH }: NumberRangeNavProps) {
  const t = useTranslations('tools.numberGenerator.ui');
  const links = [
    ...NUMBER_PRESETS.map((preset) => ({
      href: getNumberPresetPath(preset),
      label: t('presetLink', { min: preset.min, max: preset.max }),
    })),
    { href: TWO_DIGIT_PATH, label: t('twoDigitNavLink') },
    { href: THREE_DIGIT_PATH, label: t('threeDigitNavLink') },
    { href: FOUR_DIGIT_PATH, label: t('fourDigit.navLink') },
    { href: FIVE_DIGIT_PATH, label: t('fiveDigitNavLink') },
    { href: SIX_DIGIT_PATH, label: t('sixDigitNavLink') },
    { href: EIGHT_DIGIT_PATH, label: t('eightDigitNavLink') },
    { href: TOOL_PATH, label: t('customLink') },
  ];

  return (
    <nav aria-label={t('presetsLabel')} className="mt-8 pt-6 border-t border-neutral-100">
      <p className="text-sm font-medium text-neutral-700 mb-3">{t('presetsLabel')}</p>
      <ul className="flex flex-wrap gap-2">
        {links.map(({ href, label }) => {
          const isCurrent = href === currentPath;
          return (
            <li key={href}>
              <LocalizedLink
                href={href}
                aria-current={isCurrent ? 'page' : undefined}
                className={`inline-block rounded-full border px-4 py-1.5 text-sm transition-colors ${
                  isCurrent
                    ? 'border-primary-600 bg-primary-600 text-white'
                    : 'border-neutral-200 text-neutral-700 hover:border-primary-300 hover:text-primary-700'
                }`}
              >
                {label}
              </LocalizedLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
