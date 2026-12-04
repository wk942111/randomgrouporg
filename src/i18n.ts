import {getRequestConfig} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {locales} from './i18n/locales';
import {loadMessages} from './i18n/messages';

export default getRequestConfig(async ({locale}) => {
  // 验证语言环境是否受支持
  if (!locales[locale as keyof typeof locales]) notFound();

  return {
    // 站点主文案 + 工具页文案（工具文案缺失时回退英文）
    messages: await loadMessages(locale),
    timeZone: 'Asia/Shanghai'
  };
});
