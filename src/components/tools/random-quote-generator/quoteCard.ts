/** 图片背景（上下渐变）与文字颜色 */
export const CARD_THEMES = {
  cream: { from: '#FDF8EE', to: '#F5E9D3', text: '#3B2F20', muted: '#7A6548', accent: '#C08A3E' },
  blue: { from: '#2563EB', to: '#1E3A8A', text: '#FFFFFF', muted: '#DBEAFE', accent: '#93C5FD' },
  green: { from: '#E6F4EC', to: '#C9E6D5', text: '#14402B', muted: '#39694F', accent: '#2F9663' },
  rose: { from: '#FFF1F2', to: '#FBD5DC', text: '#5B1526', muted: '#8E3F53', accent: '#E0567A' },
  dark: { from: '#1F2937', to: '#0B1120', text: '#F9FAFB', muted: '#CBD5E1', accent: '#FBBF24' },
  white: { from: '#FFFFFF', to: '#FFFFFF', text: '#111827', muted: '#4B5563', accent: '#2563EB' },
} as const;
export type CardTheme = keyof typeof CARD_THEMES;

export const CARD_SIZES = {
  square: { width: 1080, height: 1080 },
  portrait: { width: 1080, height: 1350 },
  landscape: { width: 1600, height: 900 },
} as const;
export type CardSize = keyof typeof CARD_SIZES;

export interface CardContent {
  /** 已带引号的名言，诗句用换行分行 */
  text: string;
  author: string;
  source: string;
  locale: string;
  theme: CardTheme;
  size: CardSize;
}

const SITE_LABEL = 'randomgroup.org';

/** 中日韩、泰语、阿拉伯语各自指定字体，避免同一汉字用错地区字形 */
const FONTS: Record<string, string> = {
  zh: '"Songti SC", "Noto Serif SC", "Noto Serif CJK SC", "SimSun", "PingFang SC", "Microsoft YaHei", serif',
  'zh-Hant':
    '"Songti TC", "Noto Serif TC", "Noto Serif CJK TC", "PMingLiU", "PingFang TC", "Microsoft JhengHei", serif',
  ja: '"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", "Noto Serif CJK JP", "MS PMincho", serif',
  ko: '"AppleMyungjo", "Noto Serif KR", "Noto Serif CJK KR", "Batang", "Malgun Gothic", serif',
  th: '"Thonburi", "Noto Serif Thai", "Noto Sans Thai", "Leelawadee UI", "Tahoma", sans-serif',
  ar: '"Geeza Pro", "Noto Naskh Arabic", "Traditional Arabic", "Segoe UI", "Tahoma", serif',
};
const DEFAULT_FONT = 'Georgia, "Times New Roman", "Noto Serif", serif';

/** 行首不能出现的空格、标点和泰语叠字符 ๆ：并到前一个字；行尾不能出现的前引号、前括号：并到后一个字 */
const NO_LINE_START = /^[\sๆ、。，．！？；：・…—」』）》〉】”’»,.!?;:)\]％ーぁぃぅぇぉっゃゅょァィゥェォッャュョ]/;
const NO_LINE_END = /[「『（《〈【“‘«(\[]$/;

/** 泰语没有空格分词，用浏览器的分词器；不支持时按“字母 + 上下标符号”断开 */
function splitThai(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('th', { granularity: 'word' });
    return Array.from(segmenter.segment(text), ({ segment }) => segment);
  }
  return text.match(/[เแโใไ]?[^ัำ-ฺ็-๎][ัำ-ฺ็-๎]*/g) ?? [text];
}

/** 把一段文字拆成可以换行的最小单位 */
export function splitForWrap(text: string, locale: string): string[] {
  let parts: string[];
  if (locale === 'zh' || locale === 'zh-Hant' || locale === 'ja') {
    // 汉字和假名逐字可断，夹杂的拉丁字母、数字整体保留
    parts = text.match(/[A-Za-z0-9À-ɏ'’.-]+|\s+|[\s\S]/gu) ?? [text];
  } else if (locale === 'th') {
    parts = splitThai(text);
  } else {
    // 只在普通空格处换行，法语标点前的不换行空格要保留
    return text.match(/[^ ]+ */g) ?? [text];
  }

  const units: string[] = [];
  parts.forEach((part) => {
    const previous = units[units.length - 1];
    if (previous !== undefined && (NO_LINE_START.test(part) || NO_LINE_END.test(previous))) {
      units[units.length - 1] = previous + part;
    } else {
      units.push(part);
    }
  });
  return units;
}

type Measure = (text: string) => number;

/** 单个单位就超宽时（极长的单词）按字符硬拆 */
function breakLongUnit(unit: string, maxWidth: number, measure: Measure): string[] {
  if (measure(unit.trimEnd()) <= maxWidth) return [unit];
  const pieces: string[] = [];
  let piece = '';
  Array.from(unit).forEach((char) => {
    if (piece && measure(piece + char) > maxWidth) {
      pieces.push(piece);
      piece = '';
    }
    piece += char;
  });
  return [...pieces, piece];
}

function fillLines(units: string[], maxWidth: number, measure: Measure): string[] {
  const lines: string[] = [];
  let line = '';
  units.forEach((unit) => {
    if (line && measure((line + unit).trimEnd()) > maxWidth) {
      lines.push(line.trimEnd());
      line = unit.trimStart();
    } else {
      line += unit;
    }
  });
  if (line.trim()) lines.push(line.trimEnd());
  return lines;
}

/** 自动换行；在行数不变的前提下收窄宽度，让各行长短均匀，避免最后一行只剩一两个字 */
export function wrapText(text: string, locale: string, maxWidth: number, measure: Measure): string[] {
  return text.split('\n').flatMap((paragraph) => {
    const units = splitForWrap(paragraph, locale).flatMap((unit) =>
      breakLongUnit(unit, maxWidth, measure)
    );
    const lines = fillLines(units, maxWidth, measure);
    if (lines.length < 2) return lines;
    let low = maxWidth / 2;
    let high = maxWidth;
    while (high - low > 8) {
      const middle = (low + high) / 2;
      const isFitting =
        units.every((unit) => measure(unit.trimEnd()) <= middle) &&
        fillLines(units, middle, measure).length === lines.length;
      if (isFitting) high = middle;
      else low = middle;
    }
    return fillLines(units, high, measure);
  });
}

/** 把名言画到画布上，画布尺寸按所选比例设置 */
export function drawQuoteCard(canvas: HTMLCanvasElement, content: CardContent): void {
  const context = canvas.getContext('2d');
  if (!context) return;
  const { width, height } = CARD_SIZES[content.size];
  const theme = CARD_THEMES[content.theme];
  const font = FONTS[content.locale] ?? DEFAULT_FONT;
  const isTall = content.locale === 'th' || content.locale === 'ar';
  canvas.width = width;
  canvas.height = height;

  const background = context.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, theme.from);
  background.addColorStop(1, theme.to);
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  // 居中对齐时 direction 决定标点和混排数字的先后顺序
  context.direction = content.locale === 'ar' ? 'rtl' : 'ltr';
  context.textAlign = 'center';
  context.textBaseline = 'middle';

  const centerX = width / 2;
  const maxWidth = width * 0.8;
  const measure: Measure = (text) => context.measureText(text).width;

  const authorFont = `600 40px ${font}`;
  const sourceFont = `400 28px ${font}`;
  const sourceLineHeight = isTall ? 46 : 40;
  context.font = authorFont;
  const authorLines = wrapText(content.author, content.locale, maxWidth, measure);
  context.font = sourceFont;
  const sourceLines = wrapText(content.source, content.locale, maxWidth, measure);
  const authorLineHeight = isTall ? 62 : 54;
  const creditHeight = authorLines.length * authorLineHeight + 10 + sourceLines.length * sourceLineHeight;

  // 上下留白、分隔线和页脚之外的高度都给名言，从大字号往下试，直到放得下
  const top = 90;
  const bottom = height - 120;
  const gap = 90;
  const available = bottom - top - gap - creditHeight;
  const lineRatio = isTall ? 1.7 : 1.45;
  let fontSize = 84;
  let lines: string[] = [];
  for (; fontSize >= 26; fontSize -= 2) {
    context.font = `500 ${fontSize}px ${font}`;
    lines = wrapText(content.text, content.locale, maxWidth, measure);
    const paragraphs = content.text.split('\n').length;
    // 诗句尽量不折行：每句一行放得下就继续缩小，但不小于 46
    const isFolded = paragraphs > 1 && lines.length > paragraphs && fontSize > 46;
    if (!isFolded && lines.length * fontSize * lineRatio <= available) break;
  }

  const lineHeight = fontSize * lineRatio;
  const blockHeight = lines.length * lineHeight + gap + creditHeight;
  let y = top + (bottom - top - blockHeight) / 2;

  context.fillStyle = theme.text;
  lines.forEach((line) => {
    context.fillText(line, centerX, y + lineHeight / 2);
    y += lineHeight;
  });

  context.fillStyle = theme.accent;
  context.fillRect(centerX - 48, y + gap / 2 - 2, 96, 4);
  y += gap;

  context.fillStyle = theme.text;
  context.font = authorFont;
  authorLines.forEach((line) => {
    context.fillText(line, centerX, y + authorLineHeight / 2);
    y += authorLineHeight;
  });
  y += 10;

  context.fillStyle = theme.muted;
  context.font = sourceFont;
  sourceLines.forEach((line) => {
    context.fillText(line, centerX, y + sourceLineHeight / 2);
    y += sourceLineHeight;
  });

  context.direction = 'ltr';
  context.font = '400 24px system-ui, -apple-system, sans-serif';
  context.fillText(SITE_LABEL, centerX, height - 56);
}

/** 在本地生成 PNG 并下载，返回是否成功 */
export function downloadQuoteCard(content: CardContent, fileName: string): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const canvas = document.createElement('canvas');
      drawQuoteCard(canvas, content);
      canvas.toBlob((blob) => {
        if (!blob) {
          resolve(false);
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        // 部分浏览器在点击后才开始读取，稍后再释放
        window.setTimeout(() => URL.revokeObjectURL(url), 10000);
        resolve(true);
      }, 'image/png');
    } catch {
      resolve(false);
    }
  });
}
