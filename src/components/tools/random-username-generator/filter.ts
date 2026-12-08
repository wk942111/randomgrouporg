/*
 * 用户名的不雅词、仇恨词与敏感数字过滤。
 * 词库里的词都已人工检查，所以这里重点处理拼接后才出现的问题，以及用户自己输入的关键词。
 */

const list = (text: string): string[] => text.trim().split(/\s+/);

/**
 * 跨词边界出现，或恰好等于其中一个词时拦截。
 * 完整落在一个词内部的不算（如 Glass 里的 ass、Morishita 里的 shit）。
 */
const BLOCKED_SPANS = list(`
  fuck fuk fck shit cunt cock dick penis pussy vagina anus anal ass arse butt boob tit cum jizz semen
  porn sex rape rapist slut whore hoe bitch bastard wank twat prick piss poop poo pee crap turd fart
  nude naked horny orgy milf fap dildo loli pedo incest fetish molest
  nig negro coon spic chink gook kike paki fag homo dyke tranny retard spaz nazi hitler heil kkk isis
  jihad allah quran kill murder suicid terror heroin cocaine meth weed stupid idiot moron goldenrain
  puta puto polla culo pene teta mierda joder cabron zorra marica pendejo verga chinga concha caca
  merda porra caralho buceta xoxota xota bunda foda viado bicha piroca cuzao bosta rola boquete punheta
  merde putain pute salope connard conne encule bite couille chatte nichon nique baise pipi zizi negre
  arsch fotze fick kacke kaka hure nutte schlampe wichs schwanz scheiss titte neger kanake popo pimmel
  muschi fuehrer
  cazzo figa fica troia puttana stronz minchia tette pisello frocio ricchion coglion vaffa
  kurw chuj huj pizda cipa cipk dupa jeb pierd gowno suka cyck kutas fiut pedal ciota cwel szmat debil
  fasz pina geci kurva szar segg buzi picsa basz kocsog punci cici
  kut hoer neuk kanker tering tyfus mongool flikker tiet poep
  fitta kuk knull hora skit javla arsle
  buoi
  chinko chinpo chimpo manko unko unchi kuso hentai oppai baka busu chikan
  sibal shibal byungsin byeongsin jiral saekki jaji boji
  sharmut khara tizz nikk himar
  kuay yed
  shabi jiba caonima tamade biaozi
`);

/** 太短、容易误伤的词：只有恰好等于其中一个词时才拦截 */
const BLOCKED_WORDS = new Set(
  list('ss hh cu ano cul pd kz lul pik kak hee hia ngu dm zob zeb kus kos fos aho sb lon dit cac')
);

/** 出现在任意位置都拦截，主要用于用户输入的关键词；每个字母允许重复（如 shiiit） */
const BLOCKED_ANYWHERE: RegExp[] = [
  ...list(`
    cunt penis pussy porn slut whore bitch nigga nigge faggot dickhead asshole arsehole cocksuck blowjob
    motherf hitler retard kkk pedophil pedofil terroris jihad holocaust
    mierda putain puttana salope connard encule caralho buceta
    fotze schlampe wichser arschloch hurensohn scheiss
    cazzo stronz kurwa kurva chuj pizda mongool neuken kanker fitta knull sharmut manko hentai
  `).map((term) => new RegExp(Array.from(term, (letter) => `${letter}+`).join(''))),
  /f+[uv]+c+k+/,
  // 排除 Fukuoka、Morishita、Nazir 这类正常人名地名
  /f+u+k+(?=$|er|in)/,
  /s+h+i+t+(?![aeio]|su)/,
  /n+a+z+i+(?![afhmr])/,
];

/** 极端主义、色情或冒犯含义的数字暗号，出现在任意位置都拦截 */
const BLOCKED_LONG_CODES = list('1488 8814 1312 666 420 187 911 311 318 737 1919 4545 0721 893 250');
/** 两位数暗号：除非整段数字是 1900–2099 的年份 */
const BLOCKED_SHORT_CODES = list('12 13 14 18 23 28 33 38 43 69 83 88');

/** 末尾数字只从这份清单里选，不含暗号、也不像年龄或出生年份 */
export const SAFE_NUMBERS = list(`
  2 3 5 7 9
  24 25 27 29 35 37 52 53 57 59 62 65 72 73 75 78 79 92 95 96 97
  101 202 247 303 321 360 365 404 505 512 707 808 909
`);

const LEET: Record<string, string> = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b' };

function hasBlockedNumber(text: string): boolean {
  return (text.match(/\d+/g) ?? []).some((run) => {
    if (BLOCKED_LONG_CODES.some((code) => run.includes(code))) return true;
    if (/^(19|20)\d\d$/.test(run)) return false;
    return BLOCKED_SHORT_CODES.some((code) => run.includes(code));
  });
}

/** parts 为组成用户名的各段（不含分隔符），按顺序拼起来检查 */
export function isClean(parts: readonly string[]): boolean {
  const lowered = parts.map((part) => part.toLowerCase());
  const joined = lowered.join('');
  if (hasBlockedNumber(joined)) return false;

  // 每段的起止位置，用来判断命中的词是否跨越边界
  const ranges: [number, number][] = [];
  lowered.forEach((part) => {
    const start = ranges.length > 0 ? ranges[ranges.length - 1][1] : 0;
    ranges.push([start, start + part.length]);
  });
  const isInsideOnePart = (start: number, end: number) =>
    ranges.some(([from, to]) => from <= start && end <= to && to - from > end - start);

  // 同时检查用数字代替字母的写法（如 a5s）
  const variants = [joined, joined.replace(/\d/g, (digit) => LEET[digit] ?? digit)];
  return variants.every((text) => {
    if (BLOCKED_ANYWHERE.some((pattern) => pattern.test(text))) return false;
    if (ranges.some(([from, to]) => BLOCKED_WORDS.has(text.slice(from, to)))) return false;
    return BLOCKED_SPANS.every((term) => {
      for (let i = text.indexOf(term); i !== -1; i = text.indexOf(term, i + 1)) {
        if (!isInsideOnePart(i, i + term.length)) return false;
      }
      return true;
    });
  });
}
