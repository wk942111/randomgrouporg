'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { NumberStepper } from '@/components/tools/shared/NumberStepper';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import { randomInt, shuffle } from '@/utils/random';

type IpVersion = 'ipv4' | 'ipv6';
type Ipv4Scope = 'rfc5737' | 'rfc1918' | 'publicUnicast' | 'customCidr';
type Ipv6Scope = 'rfc3849' | 'ula' | 'globalUnicast';
type Ipv6Format = 'compressed' | 'full';
type Ipv6PrefixMode = '64' | '128' | 'block';

interface ParsedCidr {
  network: number;
  prefix: number;
  hostBits: number;
  totalAddresses: number;
  normalizedCidr: string;
}

interface GeneratedIpItem {
  address: string;
  rawIp: string;
  version: IpVersion;
  cidr: string;
}

interface CappedNotice {
  requested: number;
  generated: number;
  poolSize: number;
}

const MIN_COUNT = 1;
const MAX_COUNT = 100;
const DEFAULT_COUNT = 10;
const DEFAULT_CUSTOM_CIDR = '10.20.0.0/16';
const LIVE_MAX_COUNT = 10;
const ENUMERATE_DEDUP_LIMIT = 1024;
const FILE_NAME = 'random_ip_addresses';

const IPV4_SCOPES: readonly Ipv4Scope[] = [
  'rfc5737',
  'rfc1918',
  'publicUnicast',
  'customCidr',
];

const IPV6_SCOPES: readonly Ipv6Scope[] = ['rfc3849', 'ula', 'globalUnicast'];

const CIDR_QUICK_EXAMPLES = [
  '10.20.0.0/16',
  '192.168.1.0/24',
  '172.16.0.0/20',
  '192.0.2.0/29',
] as const;

const RFC5737_BLOCKS = [
  { network: 0xc0000200, prefix: 24, label: '192.0.2.0/24' },
  { network: 0xc6336400, prefix: 24, label: '198.51.100.0/24' },
  { network: 0xcb007100, prefix: 24, label: '203.0.113.0/24' },
] as const;

const RFC1918_BLOCKS = [
  { network: 0x0a000000, prefix: 8, size: 16_777_216, label: '10.0.0.0/8' },
  { network: 0xac100000, prefix: 12, size: 1_048_576, label: '172.16.0.0/12' },
  { network: 0xc0a80000, prefix: 16, size: 65_536, label: '192.168.0.0/16' },
] as const;

const EXCLUDED_PUBLIC_IPV4_CIDRS: ReadonlyArray<{ network: number; mask: number }> = [
  [0x00000000, 8],
  [0x0a000000, 8],
  [0x64400000, 10],
  [0x7f000000, 8],
  [0xa9fe0000, 16],
  [0xac100000, 12],
  [0xc0000000, 24],
  [0xc0000200, 24],
  [0xc0a80000, 16],
  [0xc6120000, 15],
  [0xc6336400, 24],
  [0xcb007100, 24],
  [0xe0000000, 4],
  [0xf0000000, 4],
].map(([network, prefix]) => ({
  network: network >>> 0,
  mask: (0xffffffff << (32 - prefix)) >>> 0,
}));

function intToIpv4(ip: number): string {
  return [(ip >>> 24) & 0xff, (ip >>> 16) & 0xff, (ip >>> 8) & 0xff, ip & 0xff].join('.');
}

function randomUint32(): number {
  return ((randomInt(0x10000) << 16) | randomInt(0x10000)) >>> 0;
}

function isExcludedPublicIpv4(ip: number): boolean {
  for (const block of EXCLUDED_PUBLIC_IPV4_CIDRS) {
    if (((ip & block.mask) >>> 0) === block.network) {
      return true;
    }
  }
  return false;
}

function parseIpv4Cidr(raw: string): ParsedCidr | null {
  const trimmed = raw.trim();
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/.exec(trimmed);
  if (!match) return null;

  const octets: number[] = [];
  for (let i = 1; i <= 4; i++) {
    const part = match[i];
    if (part.length > 1 && part.startsWith('0')) return null;
    const num = Number(part);
    if (!Number.isInteger(num) || num < 0 || num > 255) return null;
    octets.push(num);
  }

  const prefixPart = match[5];
  if (prefixPart.length > 1 && prefixPart.startsWith('0')) return null;
  const prefix = Number(prefixPart);
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;

  const rawIp =
    ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const network = (rawIp & mask) >>> 0;
  const hostBits = 32 - prefix;
  const totalAddresses = 2 ** hostBits;

  return {
    network,
    prefix,
    hostBits,
    totalAddresses,
    normalizedCidr: `${intToIpv4(network)}/${prefix}`,
  };
}

function formatIpv6(groups: readonly number[], format: Ipv6Format): string {
  if (format === 'full') {
    return groups.map((g) => g.toString(16).padStart(4, '0')).join(':');
  }

  let bestStart = -1;
  let bestLen = 0;
  let curStart = -1;
  let curLen = 0;

  for (let i = 0; i < groups.length; i++) {
    if (groups[i] === 0) {
      if (curStart === -1) curStart = i;
      curLen += 1;
      if (curLen > bestLen) {
        bestStart = curStart;
        bestLen = curLen;
      }
    } else {
      curStart = -1;
      curLen = 0;
    }
  }

  if (bestLen < 2) {
    return groups.map((g) => g.toString(16)).join(':');
  }

  const left = groups
    .slice(0, bestStart)
    .map((g) => g.toString(16))
    .join(':');
  const right = groups
    .slice(bestStart + bestLen)
    .map((g) => g.toString(16))
    .join(':');
  return `${left}::${right}`;
}

function drawIpv4(
  scope: Ipv4Scope,
  parsedCidr: ParsedCidr | null
): { ipInt: number; prefix: number; range: string } {
  if (scope === 'rfc5737') {
    const block = RFC5737_BLOCKS[randomInt(RFC5737_BLOCKS.length)];
    const hostOffset = 1 + randomInt(254);
    return {
      ipInt: (block.network | hostOffset) >>> 0,
      prefix: block.prefix,
      range: block.label,
    };
  }

  if (scope === 'rfc1918') {
    const block = RFC1918_BLOCKS[randomInt(RFC1918_BLOCKS.length)];
    const hostOffset = 1 + randomInt(block.size - 2);
    return {
      ipInt: (block.network + hostOffset) >>> 0,
      prefix: block.prefix,
      range: block.label,
    };
  }

  if (scope === 'publicUnicast') {
    let ipInt = 0;
    do {
      ipInt = randomUint32();
    } while (isExcludedPublicIpv4(ipInt));
    return {
      ipInt,
      prefix: 32,
      range: '0.0.0.0/0 (Public)',
    };
  }

  if (!parsedCidr) {
    return { ipInt: 0, prefix: 32, range: '' };
  }

  const hostMask =
    parsedCidr.prefix === 0
      ? 0xffffffff
      : parsedCidr.prefix === 32
        ? 0
        : (0xffffffff >>> parsedCidr.prefix) >>> 0;
  const ipInt = (parsedCidr.network | (randomUint32() & hostMask)) >>> 0;
  return {
    ipInt,
    prefix: parsedCidr.prefix,
    range: parsedCidr.normalizedCidr,
  };
}

function drawIpv6(
  scope: Ipv6Scope,
  format: Ipv6Format,
  prefixMode: Ipv6PrefixMode
): { rawIp: string; prefix: number; range: string } {
  const rand16 = () => randomInt(0x10000);
  let groups: number[];
  let blockPrefix: number;
  let range: string;

  if (scope === 'rfc3849') {
    groups = [0x2001, 0x0db8, rand16(), rand16(), rand16(), rand16(), rand16(), rand16()];
    blockPrefix = 32;
    range = '2001:db8::/32';
  } else if (scope === 'ula') {
    groups = [0xfc00 | randomInt(0x0200), rand16(), rand16(), rand16(), rand16(), rand16(), rand16(), rand16()];
    blockPrefix = 7;
    range = 'fc00::/7';
  } else {
    let g0 = 0;
    let g1 = 0;
    do {
      g0 = 0x2000 | randomInt(0x2000);
      g1 = rand16();
    } while (g0 === 0x2001 && g1 === 0x0db8);
    groups = [g0, g1, rand16(), rand16(), rand16(), rand16(), rand16(), rand16()];
    blockPrefix = 3;
    range = '2000::/3';
  }

  const suffixPrefix =
    prefixMode === 'block' ? blockPrefix : prefixMode === '128' ? 128 : 64;

  return {
    rawIp: formatIpv6(groups, format),
    prefix: suffixPrefix,
    range,
  };
}

function generateIpBatch(params: {
  version: IpVersion;
  ipv4Scope: Ipv4Scope;
  ipv6Scope: Ipv6Scope;
  ipv6Format: Ipv6Format;
  ipv6PrefixMode: Ipv6PrefixMode;
  parsedCidr: ParsedCidr | null;
  count: number;
  unique: boolean;
  includeCidr: boolean;
}): { items: GeneratedIpItem[]; cappedNotice: CappedNotice | null } {
  const {
    version,
    ipv4Scope,
    ipv6Scope,
    ipv6Format,
    ipv6PrefixMode,
    parsedCidr,
    count,
    unique,
    includeCidr,
  } = params;

  if (version === 'ipv4' && ipv4Scope === 'customCidr' && !parsedCidr) {
    return { items: [], cappedNotice: null };
  }

  // 对小网段（<= 1024 主机地址）启用精确全量洗牌，既彻底去重又能在主机数不足时安全降级提示
  if (
    version === 'ipv4' &&
    ipv4Scope === 'customCidr' &&
    parsedCidr &&
    unique &&
    parsedCidr.totalAddresses <= ENUMERATE_DEDUP_LIMIT
  ) {
    const pool: GeneratedIpItem[] = [];
    for (let offset = 0; offset < parsedCidr.totalAddresses; offset++) {
      const rawIp = intToIpv4((parsedCidr.network + offset) >>> 0);
      pool.push({
        address: includeCidr ? `${rawIp}/${parsedCidr.prefix}` : rawIp,
        rawIp,
        version: 'ipv4',
        cidr: parsedCidr.normalizedCidr,
      });
    }
    const shuffled = shuffle(pool);
    const actualCount = Math.min(count, parsedCidr.totalAddresses);
    const items = shuffled.slice(0, actualCount);
    const cappedNotice =
      count > parsedCidr.totalAddresses
        ? {
            requested: count,
            generated: actualCount,
            poolSize: parsedCidr.totalAddresses,
          }
        : null;
    return { items, cappedNotice };
  }

  const items: GeneratedIpItem[] = [];
  const seen = new Set<string>();
  const maxAttempts = count * 20;
  let attempts = 0;

  while (items.length < count && attempts < maxAttempts) {
    attempts += 1;
    if (version === 'ipv4') {
      const drawn = drawIpv4(ipv4Scope, parsedCidr);
      const rawIp = intToIpv4(drawn.ipInt);
      if (unique && seen.has(rawIp)) continue;
      seen.add(rawIp);
      items.push({
        address: includeCidr ? `${rawIp}/${drawn.prefix}` : rawIp,
        rawIp,
        version: 'ipv4',
        cidr: drawn.range,
      });
    } else {
      const drawn = drawIpv6(ipv6Scope, ipv6Format, ipv6PrefixMode);
      if (unique && seen.has(drawn.rawIp)) continue;
      seen.add(drawn.rawIp);
      items.push({
        address: includeCidr ? `${drawn.rawIp}/${drawn.prefix}` : drawn.rawIp,
        rawIp: drawn.rawIp,
        version: 'ipv6',
        cidr: drawn.range,
      });
    }
  }

  return { items, cappedNotice: null };
}

export function IpGenerator() {
  const t = useTranslations('tools.ipGenerator.ui');
  const locale = useLocale();
  const cidrInputId = useId();

  const [version, setVersion] = useState<IpVersion>('ipv4');
  const [ipv4Scope, setIpv4Scope] = useState<Ipv4Scope>('rfc5737');
  const [ipv6Scope, setIpv6Scope] = useState<Ipv6Scope>('rfc3849');
  const [ipv6Format, setIpv6Format] = useState<Ipv6Format>('compressed');
  const [ipv6PrefixMode, setIpv6PrefixMode] = useState<Ipv6PrefixMode>('64');
  const [customCidr, setCustomCidr] = useState<string>(DEFAULT_CUSTOM_CIDR);
  const [count, setCount] = useState<number>(DEFAULT_COUNT);
  const [unique, setUnique] = useState<boolean>(true);
  const [includeCidr, setIncludeCidr] = useState<boolean>(false);

  const [results, setResults] = useState<GeneratedIpItem[]>([]);
  const [cappedNotice, setCappedNotice] = useState<CappedNotice | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const parsedCidr = useMemo(() => parseIpv4Cidr(customCidr), [customCidr]);
  const isCustomCidrActive = version === 'ipv4' && ipv4Scope === 'customCidr';
  const cidrError = isCustomCidrActive && parsedCidr === null;

  const runGenerate = () => {
    setCopiedIndex(null);
    if (cidrError) {
      setResults([]);
      setCappedNotice(null);
      return;
    }
    const next = generateIpBatch({
      version,
      ipv4Scope,
      ipv6Scope,
      ipv6Format,
      ipv6PrefixMode,
      parsedCidr,
      count,
      unique,
      includeCidr,
    });
    setResults(next.items);
    setCappedNotice(next.cappedNotice);
  };

  // 客户端挂载与合法配置变更时更新列表，保证 SSR/CSR 水合一致
  useEffect(() => {
    runGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    version,
    ipv4Scope,
    ipv6Scope,
    ipv6Format,
    ipv6PrefixMode,
    customCidr,
    count,
    unique,
    includeCidr,
  ]);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    },
    []
  );

  const handleCopyOne = async (index: number) => {
    const target = results[index];
    if (!target) return;
    const ok = await copyText(target.address);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopiedIndex(ok ? index : null);
    if (ok) {
      copyTimerRef.current = window.setTimeout(() => setCopiedIndex(null), 2000);
    }
  };

  const getText = () => results.map((item) => item.address).join('\n');
  const getCsv = () =>
    [
      [t('csvIndex'), t('csvAddress'), t('csvVersion'), t('csvRange')].map(csvCell).join(','),
      ...results.map((item, idx) =>
        [String(idx + 1), item.address, item.version.toUpperCase(), item.cidr]
          .map(csvCell)
          .join(',')
      ),
    ].join('\n');

  const poolSizeDisplay = useMemo(() => {
    const fmt = (val: number) => new Intl.NumberFormat(locale).format(val);
    if (version === 'ipv4') {
      if (ipv4Scope === 'rfc5737') return fmt(762);
      if (ipv4Scope === 'rfc1918') return fmt(17_891_322);
      if (ipv4Scope === 'publicUnicast') return fmt(3_702_258_688);
      return parsedCidr ? fmt(parsedCidr.totalAddresses) : '—';
    }
    if (ipv6Scope === 'rfc3849') return '2^96';
    if (ipv6Scope === 'ula') return '2^121';
    return '2^125';
  }, [locale, version, ipv4Scope, ipv6Scope, parsedCidr]);

  const activeRangeDisplay = useMemo(() => {
    if (version === 'ipv4') {
      if (ipv4Scope === 'rfc5737') return 'RFC 5737 (/24 × 3)';
      if (ipv4Scope === 'rfc1918') return 'RFC 1918 (10/8, 172.16/12, 192.168/16)';
      if (ipv4Scope === 'publicUnicast') return t('publicBadge');
      return parsedCidr ? parsedCidr.normalizedCidr : '—';
    }
    if (ipv6Scope === 'rfc3849') return '2001:db8::/32';
    if (ipv6Scope === 'ula') return 'fc00::/7';
    return '2000::/3';
  }, [version, ipv4Scope, ipv6Scope, parsedCidr, t]);

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧配置面板 */}
        <div className="w-full lg:w-2/5 space-y-5 min-w-0">
          <OptionToggle
            label={t('versionLabel')}
            value={version}
            options={[
              { value: 'ipv4', label: t('versions.ipv4') },
              { value: 'ipv6', label: t('versions.ipv6') },
            ]}
            onChange={setVersion}
          />

          {version === 'ipv4' ? (
            <fieldset className="space-y-2 min-w-0">
              <legend className="block text-sm font-medium text-neutral-700 break-words">
                {t('ipv4ScopeLabel')}
              </legend>
              <div className="grid grid-cols-1 gap-2 min-w-0">
                {IPV4_SCOPES.map((scope) => {
                  const isActive = scope === ipv4Scope;
                  return (
                    <button
                      key={scope}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setIpv4Scope(scope)}
                      className={`min-w-0 w-full rounded-lg border px-3 py-2.5 text-start transition-colors ${
                        isActive
                          ? 'border-primary-600 bg-primary-50 text-primary-800'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                      }`}
                    >
                      <span dir="auto" className="block text-sm font-medium break-words">
                        {t(`ipv4Scopes.${scope}.title`)}
                      </span>
                      <span
                        dir="auto"
                        className="mt-0.5 block text-xs text-neutral-500 break-words"
                      >
                        {t(`ipv4Scopes.${scope}.hint`)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ) : (
            <fieldset className="space-y-2 min-w-0">
              <legend className="block text-sm font-medium text-neutral-700 break-words">
                {t('ipv6ScopeLabel')}
              </legend>
              <div className="grid grid-cols-1 gap-2 min-w-0">
                {IPV6_SCOPES.map((scope) => {
                  const isActive = scope === ipv6Scope;
                  return (
                    <button
                      key={scope}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setIpv6Scope(scope)}
                      className={`min-w-0 w-full rounded-lg border px-3 py-2.5 text-start transition-colors ${
                        isActive
                          ? 'border-primary-600 bg-primary-50 text-primary-800'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                      }`}
                    >
                      <span dir="auto" className="block text-sm font-medium break-words">
                        {t(`ipv6Scopes.${scope}.title`)}
                      </span>
                      <span
                        dir="auto"
                        className="mt-0.5 block text-xs text-neutral-500 break-words"
                      >
                        {t(`ipv6Scopes.${scope}.hint`)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {isCustomCidrActive && (
            <div className="space-y-2 min-w-0 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3.5">
              <label
                htmlFor={cidrInputId}
                dir="auto"
                className="block text-sm font-medium text-neutral-700 break-words"
              >
                {t('customCidrLabel')}
              </label>
              <input
                id={cidrInputId}
                type="text"
                dir="ltr"
                value={customCidr}
                onChange={(event) => setCustomCidr(event.target.value)}
                placeholder="10.20.0.0/16"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-invalid={cidrError}
                className={`input-field font-mono text-sm bg-white ${
                  cidrError ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : ''
                }`}
              />
              {cidrError ? (
                <p role="alert" dir="auto" className="text-xs text-red-700 break-words">
                  {t('cidrInvalidError')}
                </p>
              ) : (
                parsedCidr && (
                  <p dir="auto" className="text-xs text-neutral-600 break-words">
                    {t('cidrInfo', {
                      network: parsedCidr.normalizedCidr,
                      hosts: new Intl.NumberFormat(locale).format(parsedCidr.totalAddresses),
                    })}
                  </p>
                )
              )}

              <div className="flex flex-wrap gap-1.5 pt-1">
                {CIDR_QUICK_EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    dir="ltr"
                    onClick={() => setCustomCidr(example)}
                    className={`rounded-md border px-2 py-1 font-mono text-xs transition-colors ${
                      customCidr.trim() === example
                        ? 'border-primary-600 bg-primary-50 text-primary-700 font-medium'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-primary-300'
                    }`}
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          )}

          {version === 'ipv6' && (
            <OptionToggle
              label={t('ipv6FormatLabel')}
              value={ipv6Format}
              options={[
                { value: 'compressed', label: t('ipv6Formats.compressed') },
                { value: 'full', label: t('ipv6Formats.full') },
              ]}
              onChange={setIpv6Format}
            />
          )}

          <NumberStepper
            label={t('countLabel', { max: MAX_COUNT })}
            value={count}
            onChange={(val) => setCount(Math.round(val))}
            min={MIN_COUNT}
            max={MAX_COUNT}
            hint={t('countHint')}
          />

          <div className="space-y-2.5 min-w-0">
            <label className="flex items-start gap-2 text-sm text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={unique}
                onChange={(event) => setUnique(event.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 accent-primary-600"
              />
              <span dir="auto" className="min-w-0 break-words">
                {t('uniqueLabel')}
              </span>
            </label>

            <label className="flex items-start gap-2 text-sm text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includeCidr}
                onChange={(event) => setIncludeCidr(event.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 accent-primary-600"
              />
              <span dir="auto" className="min-w-0 break-words">
                {t('includeCidrLabel')}
              </span>
            </label>

            {version === 'ipv6' && includeCidr && (
              <div className="ps-6 min-w-0">
                <OptionToggle
                  label={t('ipv6PrefixLabel')}
                  value={ipv6PrefixMode}
                  options={[
                    { value: '64', label: '/64' },
                    { value: '128', label: '/128' },
                    { value: 'block', label: t('ipv6PrefixBlock') },
                  ]}
                  onChange={setIpv6PrefixMode}
                />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={runGenerate}
            disabled={cidrError}
            className="btn btn-primary w-full disabled:opacity-50"
          >
            {t('generateButton')}
          </button>

          <p
            dir="auto"
            className="text-xs sm:text-sm text-neutral-500 pt-2 border-t border-neutral-100 break-words"
          >
            {t('clusterHint')}{' '}
            <LocalizedLink
              href="/random-mac-address-generator"
              className="text-primary-700 underline underline-offset-2"
            >
              {t('clusterMacLink')}
            </LocalizedLink>
            {' · '}
            <LocalizedLink
              href="/random-uuid-generator"
              className="text-primary-700 underline underline-offset-2"
            >
              {t('clusterUuidLink')}
            </LocalizedLink>
          </p>
        </div>

        {/* 右侧结果展示面板 */}
        <div className="w-full lg:w-3/5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}{' '}
              {results.length > 0 && (
                <span dir="ltr" className="text-sm font-normal text-neutral-500">
                  ({results.length})
                </span>
              )}
            </h2>
            {results.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <ResultToolbar
                  getText={getText}
                  getCsv={getCsv}
                  fileName={FILE_NAME}
                  labels={{
                    copy: t('copyAll'),
                    copied: t('copied'),
                    exportTxt: t('exportTxt'),
                    exportCsv: t('exportCsv'),
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    setResults([]);
                    setCappedNotice(null);
                  }}
                  className="btn btn-secondary text-sm py-2 px-4 hover:text-red-600"
                >
                  {t('clearButton')}
                </button>
              </div>
            )}
          </div>

          {cappedNotice && (
            <p
              role="status"
              dir="auto"
              className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs sm:text-sm text-amber-900 break-words"
            >
              {t('dedupCappedNotice', {
                requested: cappedNotice.requested,
                generated: cappedNotice.generated,
                poolSize: cappedNotice.poolSize,
              })}
            </p>
          )}

          <div
            className="max-h-[420px] min-h-[260px] overflow-y-auto rounded-lg bg-neutral-50 p-3 border border-neutral-100"
            aria-live={results.length <= LIVE_MAX_COUNT ? 'polite' : 'off'}
          >
            {results.length > 0 ? (
              <ol className="space-y-2 min-w-0">
                {results.map((item, index) => (
                  <li
                    key={`${item.address}-${index}`}
                    className="flex items-start gap-2 rounded-lg bg-white px-3 py-2 shadow-sm min-w-0"
                  >
                    <span
                      dir="ltr"
                      className="mt-0.5 shrink-0 w-6 text-xs font-mono tabular-nums text-neutral-400 select-none"
                    >
                      {index + 1}.
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyOne(index)}
                      title={t('copyOneHint')}
                      className="min-w-0 flex-1 text-start rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                    >
                      <code
                        dir="ltr"
                        className="block w-full break-all font-mono text-sm sm:text-base text-neutral-900 text-start"
                      >
                        {item.address}
                      </code>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyOne(index)}
                      aria-label={
                        copiedIndex === index
                          ? undefined
                          : t('copyItemLabel', { number: index + 1 })
                      }
                      className="shrink-0 rounded-md px-2 py-1 text-xs sm:text-sm font-medium text-primary-700 hover:bg-primary-50"
                    >
                      {copiedIndex === index ? t('copied') : t('copyOne')}
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <p
                dir="auto"
                className="flex min-h-[236px] items-center justify-center text-center text-sm text-neutral-500 px-4 break-words"
              >
                {cidrError ? t('cidrInvalidError') : t('empty')}
              </p>
            )}
          </div>

          <dl className="grid grid-cols-1 min-[360px]:grid-cols-3 gap-3 min-w-0">
            <div className="min-w-0 rounded-lg border border-neutral-200 px-3 py-2">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('statVersion')}
              </dt>
              <dd className="font-semibold text-sm text-neutral-900">
                <bdi dir="ltr">{version.toUpperCase()}</bdi>
              </dd>
            </div>
            <div className="min-w-0 rounded-lg border border-neutral-200 px-3 py-2">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('statScope')}
              </dt>
              <dd dir="auto" className="font-semibold text-sm text-neutral-900 break-words">
                <bdi dir="ltr">{activeRangeDisplay}</bdi>
              </dd>
            </div>
            <div className="min-w-0 rounded-lg border border-neutral-200 px-3 py-2">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('statPoolSize')}
              </dt>
              <dd className="font-semibold text-sm tabular-nums text-neutral-900 break-words">
                <bdi dir="ltr">{poolSizeDisplay}</bdi>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
