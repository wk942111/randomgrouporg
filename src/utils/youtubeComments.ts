import { csvCell } from '@/utils/download';
import { randomInt, shuffle } from '@/utils/random';

export interface ParsedCommentEntry {
  id: string;
  lineNumber: number;
  author: string;
  authorKey: string;
  comment: string;
  rawLine: string;
}

export interface CommentFilterOptions {
  deduplicateByAuthor: boolean;
  keywordFilter: string;
  blacklistRaw: string;
}

export interface CommentFilterSummary {
  rawCount: number;
  uniqueAuthorsRaw: number;
  removedBlacklist: number;
  removedKeyword: number;
  removedDuplicates: number;
  eligibleCount: number;
  eligibleEntries: ParsedCommentEntry[];
  normalizedKeyword: string;
  blacklistKeys: string[];
}

export interface DrawRecord {
  drawId: string;
  timestampUtc: string;
  winners: ParsedCommentEntry[];
  backups: ParsedCommentEntry[];
  stats: {
    rawCount: number;
    uniqueAuthorsRaw: number;
    removedBlacklist: number;
    removedKeyword: number;
    removedDuplicates: number;
    eligibleCount: number;
  };
  filters: {
    deduplicateByAuthor: boolean;
    keywordFilter: string;
    blacklistCount: number;
    blacklistEntries: string[];
  };
  requestedWinners: number;
  requestedBackups: number;
}

export interface AuditCsvLabels {
  role: string;
  rank: string;
  author: string;
  comment: string;
  rawComments: string;
  uniqueAuthors: string;
  eligiblePool: string;
  deduplicated: string;
  keywordFilter: string;
  excludedBlacklist: string;
  timestampUtc: string;
  drawId: string;
  roleWinner: string;
  roleBackup: string;
  yes: string;
  no: string;
}

const AUTHOR_HEADERS = new Set([
  'author',
  'user',
  'username',
  'handle',
  'channel',
  'name',
  'commenter',
  'user_name',
  'author_name',
  'channel_name',
  'display_name',
]);

const COMMENT_HEADERS = new Set([
  'comment',
  'text',
  'message',
  'body',
  'content',
  'reply',
  'comment_text',
  'text_original',
  'textdisplay',
]);

/** 规范化作者去重键：去空白、转小写、去掉前导 @ */
export function normalizeAuthorKey(author: string): string {
  return author.trim().replace(/^@+/, '').toLowerCase();
}

/** 解析黑名单文本（逗号、中文逗号、分号或换行分隔） */
export function parseBlacklist(raw: string): string[] {
  if (!raw.trim()) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const token of raw.split(/[\r\n,，;；]+/)) {
    const key = normalizeAuthorKey(token);
    if (key && !seen.has(key)) {
      seen.add(key);
      result.push(key);
    }
  }
  return result;
}

/** 解析单行 CSV（支持双引号与 "" 转义） */
function parseCsvRow(line: string, delimiter: ',' | '\t'): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"' && current.length === 0) {
      inQuotes = true;
    } else if (ch === delimiter) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

/** 按 RFC-4180 风格将带引号的多行 CSV 拆分为逻辑记录 */
function splitLogicalLines(rawText: string): string[] {
  const clean = rawText.replace(/^\uFEFF/, '');
  const records: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (ch === '"') {
      if (inQuotes && i + 1 < clean.length && clean[i + 1] === '"') {
        current += '""';
        i += 1;
      } else {
        inQuotes = !inQuotes;
        current += ch;
      }
    } else if (!inQuotes && (ch === '\n' || ch === '\r')) {
      if (ch === '\r' && i + 1 < clean.length && clean[i + 1] === '\n') {
        i += 1;
      }
      const trimmed = current.trim();
      if (trimmed.length > 0) records.push(trimmed);
      current = '';
    } else {
      current += ch;
    }
  }
  const tail = current.trim();
  if (tail.length > 0) records.push(tail);
  return records;
}

function detectHeaderColumns(cells: string[]): { authorIdx: number; commentIdx: number } | null {
  if (cells.length < 2) return null;
  let authorIdx = -1;
  let commentIdx = -1;
  cells.forEach((cell, idx) => {
    const norm = cell.trim().toLowerCase().replace(/\s+/g, '_');
    if (authorIdx === -1 && AUTHOR_HEADERS.has(norm)) authorIdx = idx;
    if (commentIdx === -1 && COMMENT_HEADERS.has(norm)) commentIdx = idx;
  });
  if (authorIdx !== -1 && commentIdx !== -1 && authorIdx !== commentIdx) {
    return { authorIdx, commentIdx };
  }
  return null;
}

function parseSingleLine(line: string): { author: string; comment: string } {
  // 1. 制表符分隔：author\tcomment
  if (line.includes('\t')) {
    const cols = parseCsvRow(line, '\t');
    if (cols.length >= 2 && cols[0].length > 0) {
      return { author: cols[0], comment: cols.slice(1).join(' ').trim() };
    }
  }

  // 2. @handle 前缀格式：@handle: comment / @handle - comment / @handle | comment / @handle comment
  const handleMatch = line.match(/^(@[^\s,:：|\t-]+)\s*(?:[:：|\-–—]\s*|\s+)(.+)$/);
  if (handleMatch) {
    return { author: handleMatch[1].trim(), comment: handleMatch[2].trim() };
  }

  // 3. author: comment 或 author：comment（排除 URL 协议前缀）
  const colonMatch = line.match(/^([^:：\t]{1,50}?)\s*[:：]\s+(.+)$/);
  if (colonMatch && !/^https?$/i.test(colonMatch[1].trim())) {
    return { author: colonMatch[1].trim(), comment: colonMatch[2].trim() };
  }

  // 4. author | comment
  const pipeMatch = line.match(/^([^|\t]{1,50}?)\s*\|\s*(.+)$/);
  if (pipeMatch) {
    return { author: pipeMatch[1].trim(), comment: pipeMatch[2].trim() };
  }

  // 5. author, comment（CSV 逗号分隔）
  if (line.includes(',')) {
    const cols = parseCsvRow(line, ',');
    if (cols.length >= 2 && cols[0].length > 0 && cols[0].length <= 60) {
      return { author: cols[0], comment: cols.slice(1).join(', ').trim() };
    }
  }

  // 6. 纯行文本兜底
  return { author: line.trim(), comment: '' };
}

/**
 * 解析粘贴文本或导入的 CSV/TXT 评论清单，支持：
 * - 带表头的 CSV / TSV（自动识别 author 与 comment 列）
 * - @handle: comment / @handle - comment / @handle comment
 * - author,comment / author\tcomment / author: comment / author | comment
 * - 纯行文本
 */
export function parseCommentEntries(rawText: string): ParsedCommentEntry[] {
  const lines = splitLogicalLines(rawText);
  if (lines.length === 0) return [];

  const firstTabCols = lines[0].includes('\t') ? parseCsvRow(lines[0], '\t') : [];
  const firstCommaCols = lines[0].includes(',') ? parseCsvRow(lines[0], ',') : [];
  const tabHeader = detectHeaderColumns(firstTabCols);
  const commaHeader = !tabHeader ? detectHeaderColumns(firstCommaCols) : null;

  const delimiter: '\t' | ',' | null = tabHeader ? '\t' : commaHeader ? ',' : null;
  const headerMap = tabHeader ?? commaHeader;
  const startIdx = headerMap ? 1 : 0;

  const entries: ParsedCommentEntry[] = [];
  for (let i = startIdx; i < lines.length; i++) {
    const rawLine = lines[i];
    let author = '';
    let comment = '';

    if (delimiter && headerMap) {
      const cols = parseCsvRow(rawLine, delimiter);
      author = (cols[headerMap.authorIdx] ?? '').trim();
      comment = (cols[headerMap.commentIdx] ?? '').trim();
      if (!author && !comment) continue;
      if (!author) author = comment;
    } else {
      const parsed = parseSingleLine(rawLine);
      author = parsed.author;
      comment = parsed.comment;
    }

    const authorKey = normalizeAuthorKey(author);
    if (!authorKey) continue;

    entries.push({
      id: `entry-${i + 1}`,
      lineNumber: i + 1,
      author,
      authorKey,
      comment,
      rawLine,
    });
  }

  return entries;
}

/**
 * 按公平顺序执行过滤与去重：
 * 1. 剔除黑名单作者
 * 2. 按指定关键词或 #Hashtag 筛选（先筛选再按作者去重，避免用户先水评再发有效口令被误杀）
 * 3. 按唯一作者键去重（保留每位作者的首条合规评论）
 */
export function filterCommentEntries(
  entries: readonly ParsedCommentEntry[],
  options: CommentFilterOptions
): CommentFilterSummary {
  const uniqueRawSet = new Set<string>();
  for (const item of entries) uniqueRawSet.add(item.authorKey);

  const blacklistKeys = parseBlacklist(options.blacklistRaw);
  const blacklistSet = new Set(blacklistKeys);
  const normalizedKeyword = options.keywordFilter.trim().toLowerCase();

  let removedBlacklist = 0;
  let removedKeyword = 0;
  let removedDuplicates = 0;

  const afterFilter: ParsedCommentEntry[] = [];
  for (const item of entries) {
    if (blacklistSet.has(item.authorKey)) {
      removedBlacklist += 1;
      continue;
    }
    if (normalizedKeyword.length > 0) {
      const searchable = `${item.comment} ${item.author}`.toLowerCase();
      if (!searchable.includes(normalizedKeyword)) {
        removedKeyword += 1;
        continue;
      }
    }
    afterFilter.push(item);
  }

  let eligibleEntries: ParsedCommentEntry[];
  if (options.deduplicateByAuthor) {
    const seenAuthors = new Set<string>();
    eligibleEntries = [];
    for (const item of afterFilter) {
      if (seenAuthors.has(item.authorKey)) {
        removedDuplicates += 1;
        continue;
      }
      seenAuthors.add(item.authorKey);
      eligibleEntries.push(item);
    }
  } else {
    eligibleEntries = afterFilter;
  }

  return {
    rawCount: entries.length,
    uniqueAuthorsRaw: uniqueRawSet.size,
    removedBlacklist,
    removedKeyword,
    removedDuplicates,
    eligibleCount: eligibleEntries.length,
    eligibleEntries,
    normalizedKeyword: options.keywordFilter.trim(),
    blacklistKeys,
  };
}

const DRAW_ID_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/** 使用安全随机源生成 8 位可公开核验的抽签编号 */
export function generateDrawId(): string {
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += DRAW_ID_ALPHABET[randomInt(DRAW_ID_ALPHABET.length)];
  }
  return `YT-${code}`;
}

/**
 * 使用 Fisher-Yates 洗牌与浏览器 Web Crypto 拒绝采样抽取正选中奖者及顺位候补名单。
 * timestampUtc 仅在用户点击抽签时由调用方传入，避免 SSR 水合不一致。
 */
export function drawCommentWinners(
  summary: CommentFilterSummary,
  deduplicateByAuthor: boolean,
  requestedWinners: number,
  requestedBackups: number,
  timestampUtc: string
): DrawRecord {
  const shuffled = shuffle(summary.eligibleEntries);
  const winnerCount = Math.min(Math.max(1, requestedWinners), shuffled.length);
  const winners = shuffled.slice(0, winnerCount);
  const remaining = shuffled.slice(winnerCount);
  const backupCount = Math.min(Math.max(0, requestedBackups), remaining.length);
  const backups = remaining.slice(0, backupCount);

  return {
    drawId: generateDrawId(),
    timestampUtc,
    winners,
    backups,
    stats: {
      rawCount: summary.rawCount,
      uniqueAuthorsRaw: summary.uniqueAuthorsRaw,
      removedBlacklist: summary.removedBlacklist,
      removedKeyword: summary.removedKeyword,
      removedDuplicates: summary.removedDuplicates,
      eligibleCount: summary.eligibleCount,
    },
    filters: {
      deduplicateByAuthor,
      keywordFilter: summary.normalizedKeyword,
      blacklistCount: summary.blacklistKeys.length,
      blacklistEntries: summary.blacklistKeys,
    },
    requestedWinners,
    requestedBackups,
  };
}

/** 生成结构化 CSV 审计日志 */
export function buildAuditCsv(record: DrawRecord, labels: AuditCsvLabels): string {
  const header = [
    labels.role,
    labels.rank,
    labels.author,
    labels.comment,
    labels.rawComments,
    labels.uniqueAuthors,
    labels.eligiblePool,
    labels.deduplicated,
    labels.keywordFilter,
    labels.excludedBlacklist,
    labels.timestampUtc,
    labels.drawId,
  ];

  const dedupeText = record.filters.deduplicateByAuthor ? labels.yes : labels.no;
  const keywordText = record.filters.keywordFilter || '-';

  const makeRow = (role: string, rank: number, entry: ParsedCommentEntry) =>
    [
      csvCell(role),
      String(rank),
      csvCell(entry.author),
      csvCell(entry.comment),
      String(record.stats.rawCount),
      String(record.stats.uniqueAuthorsRaw),
      String(record.stats.eligibleCount),
      csvCell(dedupeText),
      csvCell(keywordText),
      String(record.stats.removedBlacklist),
      csvCell(record.timestampUtc),
      csvCell(record.drawId),
    ].join(',');

  const rows = [
    ...record.winners.map((entry, idx) => makeRow(labels.roleWinner, idx + 1, entry)),
    ...record.backups.map((entry, idx) => makeRow(labels.roleBackup, idx + 1, entry)),
  ];

  return [header.map(csvCell).join(','), ...rows].join('\n');
}

/** 生成完整 JSON 审计日志 */
export function buildAuditJson(record: DrawRecord): string {
  const payload = {
    tool: 'randomgroup.org/youtube-comment-picker',
    drawId: record.drawId,
    timestampUtc: record.timestampUtc,
    algorithm: 'Fisher-Yates shuffle + Web Crypto getRandomValues() rejection sampling',
    privacy: '100% browser-local execution, zero server upload',
    stats: record.stats,
    filters: record.filters,
    winners: record.winners.map((entry, idx) => ({
      rank: idx + 1,
      author: entry.author,
      comment: entry.comment,
      sourceLine: entry.lineNumber,
    })),
    backups: record.backups.map((entry, idx) => ({
      rank: idx + 1,
      author: entry.author,
      comment: entry.comment,
      sourceLine: entry.lineNumber,
    })),
  };

  return JSON.stringify(payload, null, 2);
}
