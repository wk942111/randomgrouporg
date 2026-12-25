#!/usr/bin/env python3
"""
Automated SEO & GEO quality gate validator for randomgroup.

Zero third-party dependencies (Python 3 standard library only).

Modes:
  --all-new (default when neither --tools nor --structural is passed):
      Auto-discover all tools and subpages containing `seoKeywords` in `en.json`
      and run the full strict SEO/GEO validation suite across all 17 locales.
  --tools <id1,id2,...>:
      Run the full strict SEO/GEO validation suite on specified tool IDs or
      subpage keys (e.g., `rockPaperScissors,planetGenerator,numberGenerator.sixDigit`).
  --structural:
      Run baseline structural checks across all 17-locale tool JSONs,
      `src/config/tools.ts`, `src/messages/*.json`, and TSX engineering redlines.
  --json:
      Emit structured JSON report instead of human-readable output.

Exit code:
  0 when zero ERRORs are found (WARNs do not fail exit code).
  1 when one or more ERRORs are found.
"""

from __future__ import annotations

import argparse
import json
import math
import re
import sys
import unicodedata
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any

LOCALES: tuple[str, ...] = (
    'en',
    'zh',
    'zh-Hant',
    'ko',
    'ja',
    'pt',
    'es',
    'de',
    'fr',
    'vi',
    'ar',
    'hu',
    'nl',
    'pl',
    'it',
    'sv',
    'th',
)

EXPECTED_FIRST_8_TOOLS: tuple[str, ...] = (
    'groupGenerator',
    'pairGenerator',
    'teamGenerator',
    'bracketGenerator',
    'secretSanta',
    'numberGenerator',
    'letterGenerator',
    'countryGenerator',
)

CJK_NO_SPACE_LOCALES = {'zh', 'zh-Hant', 'ja'}
THAI_LOCALES = {'th'}
COMPACT_SCRIPT_LOCALES = CJK_NO_SPACE_LOCALES | THAI_LOCALES

# Technical / proper-noun tokens that are legitimately preserved across languages
ALLOWED_PROPER_TOKENS = {
    'uuid', 'uuidv4', 'uuidv7', 'ipv4', 'ipv6', 'mac', 'chess960', 'dnd', 'd&d',
    'rpg', 'ttrpg', 'd4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100', '2d6', '3d6',
    '4d6', '5d6', '6d6', '2d10', '4d10', '5e', 'cr', 'xp', 'dm', 'npc', 'srd', 'dex', 'hp', 'ac',
    'otp', 'pin', 'rgb', 'rgba', 'hex', 'hsl', 'hsla', 'cmyk', 'wcag',
    'imei', 'tac', 'gsma', 'luhn', 'gamertag', 'xbox', 'psn', 'steam',
    'haiku', 'pmf', 'cdf', 'akc', 'fci', 'tcg', 'mtg',
    'twister', 'paranoia', 'anime', 'youtube', 'blackjack', 'morse', 'itu', 'wav', 'wpm',
    'vin', 'iso', 'sae', 'wmi', 'oc', 'midi', 'bpm', 'zip', 'usps', 'sfw', 'dfs', 'bfs', 'trpg', 'esl', 'ipa',
    'csv', 'txt', 'svg', 'json', 'html', 'css', 'markdown', 'qr', 'api', 'rng',
    'prng', 'csprng', 'url', 'nfl', 'nba', 'mlb', 'nhl', 'eco', 'e164', 'pg', '13', 'ai', 'gpa', 'id',
    'utm', 'cidr', 'ascii', 'utf', 'utf8', 'sha', 'md5', 'hmac', 'crc32',
    'lorem', 'ipsum', 'web', 'crypto', '50/50', 'bye',
    'powerball', 'vtt', 'adp', '3rr', 'ppr', '2d', '3d', 'png', 'dc', 'pb', 'tts', 'gm',
    'roguelike', 'https', 'http', 'nsfw', 'pdf', 'fps', 'mmo', 'mmorpg', 'jrpg', 'rts',
    'moba', 'pc', 'ncaa', 'wnba', 'stem', 'iucn',
    'sudoku', 'scattergories', 'base64', 'base64url', 'base58', 'base32', 'rfc', 'jwt',
    'oauth', 'rest', 'sdk', 'hexcrawl', 'bsp', 'qa', 'pii', 'gdpr', 'ccpa', 'lp', 'ep',
    'cd', 'r&b', 'edm', 'gp',
    'nasa', 'iau', 'cvc', 'cvce', 'fifa', 'uefa', 'ioc', 'f1', 'cm', 'ft',
    'elo', 'uk', 'bs7666', 'sql', 'suv', 'ev', 'awd', 'rwd', 'fwd', 'dolch', 'fry',
    'usa', 'hz', 'bo1', 'bo3', 'bo5', 'bo7', 'gk',
    'dna', 'rna', 'atp', 'ph', 'espn', 'conlang', 'cv', 'ccv', 'db', 'rms', 'osr',
}

# Generic English SEO words used to detect untranslated Latin keywords
EN_GENERIC_TOOL_WORDS = {
    'random', 'generator', 'online', 'free', 'picker', 'wheel', 'roller',
    'maker', 'builder', 'tool', 'tools', 'game', 'games', 'questions',
    'question', 'names', 'name', 'numbers', 'number', 'words', 'word',
    'letters', 'letter', 'without', 'duplicates', 'duplicate', 'list',
    'chart', 'table', 'timer', 'flip', 'coin', 'dice', 'spin', 'spinner',
    'calculator', 'simulator', 'randomizer', 'best', 'custom', 'ideas',
    'prompts', 'prompt', 'facts', 'fact', 'quotes', 'quote', 'topics',
    'topic', 'riddles', 'riddle', 'schedule', 'bracket', 'tournament',
    'team', 'teams', 'pair', 'pairs', 'group', 'groups', 'planet', 'planets',
    'sci', 'fi', 'world', 'worlds', 'rock', 'paper', 'scissors', 'lizard',
    'spock', 'digit', 'digits', 'code', 'codes',
}

STOPWORDS_EN = {
    'a', 'an', 'the', 'and', 'or', 'of', 'for', 'to', 'in', 'on', 'with',
    'by', 'at', 'from', 'as', 'into', 'via', 'vs',
}

STOPWORDS_BY_LOCALE: dict[str, set[str]] = {
    'en': STOPWORDS_EN,
    'pt': {'de', 'da', 'do', 'das', 'dos', 'e', 'ou', 'em', 'no', 'na', 'para', 'com', 'por', 'um', 'uma', 'o', 'a', 'os', 'as'},
    'es': {'de', 'del', 'la', 'el', 'los', 'las', 'y', 'o', 'en', 'para', 'con', 'por', 'un', 'una'},
    'de': {'der', 'die', 'das', 'ein', 'eine', 'einen', 'und', 'oder', 'für', 'fur', 'mit', 'von', 'zu', 'im', 'in', 'auf'},
    'fr': {'de', 'du', 'des', 'la', 'le', 'les', 'et', 'ou', 'en', 'pour', 'avec', 'par', 'un', 'une'},
    'it': {'di', 'del', 'della', 'dei', 'il', 'lo', 'la', 'i', 'gli', 'le', 'e', 'o', 'in', 'per', 'con', 'un', 'una'},
    'nl': {'de', 'het', 'een', 'en', 'of', 'in', 'voor', 'met', 'van', 'op'},
    'sv': {'och', 'eller', 'i', 'på', 'för', 'med', 'av', 'en', 'ett'},
    'pl': {'i', 'w', 'z', 'na', 'do', 'dla', 'od', 'po', 'lub', 'oraz', 'za'},
    'hu': {'és', 'vagy', 'a', 'az', 'egy', 'in', 'be', 'ba', 'ra', 're'},
    'vi': {'và', 'hoặc', 'cho', 'của', 'với', 'trong'},
    'ar': {'و', 'في', 'من', 'على', 'إلى', 'عن', 'مع', 'أو'},
    'ko': {'및', '또는'},
}

# 17-locale blacklist of non-self-contained openings (GEO Standard #1)
BAD_FIRST_SENTENCE_PATTERNS: dict[str, list[str]] = {
    'en': [
        r"it(?:'s|’s|\s)", r"its\s+", r"this\s+tool\b", r"this\s+generator\b",
        r"this\s+page\b", r"the\s+tool\b", r"see\s+above\b", r"above\b",
        r"shown\s+above\b", r"listed\s+above\b", r"click\s+below\b",
    ],
    'zh': [
        r"它", r"本工具", r"该工具", r"此工具", r"这个工具", r"本页面?",
        r"此页面?", r"见上方", r"见上文", r"如上", r"点击下方",
    ],
    'zh-Hant': [
        r"它", r"本工具", r"該工具", r"此工具", r"這個工具", r"本頁面?",
        r"此頁面?", r"見上方", r"見上文", r"如上", r"點擊下方",
    ],
    'ja': [
        r"これ(?:は|が|を|に|も|で)", r"それ(?:は|が|を|に)", r"このツール",
        r"本ツール", r"当ツール", r"このジェネレーター", r"このページ",
        r"上記", r"上図", r"下のボタン",
    ],
    'ko': [
        r"이것", r"그것", r"이\s*도구", r"본\s*도구", r"이\s*생성기",
        r"이\s*페이지", r"위에서", r"위의\s", r"아래\s*버튼",
    ],
    'pt': [
        r"esta\s+ferramenta\b", r"este\s+gerador\b", r"esta\s+página\b",
        r"a\s+ferramenta\b", r"veja\s+acima\b", r"acima\b",
        r"ele\s+(?:funciona|usa|gera|executa)\b",
        r"ela\s+(?:funciona|usa|gera|executa)\b",
        r"isto(?!\s+ou\s+aquilo)\b", r"isso\b",
    ],
    'es': [
        r"esta\s+herramienta\b", r"este\s+generador\b", r"esta\s+página\b",
        r"la\s+herramienta\b", r"ver\s+arriba\b", r"véase\s+arriba\b",
        r"arriba\b", r"esto(?!\s+o\s+aquello)\b", r"ello\b",
    ],
    'de': [
        r"es\s+(?:ist|wird|läuft|verwendet|nutzt|erzeugt|generiert)\b",
        r"dieses\s+tool\b", r"dieser\s+generator\b", r"diese\s+seite\b",
        r"das\s+tool\b", r"siehe\s+oben\b", r"oben\b",
    ],
    'fr': [
        r"cet\s+outil\b", r"ce\s+générateur\b", r"cette\s+page\b",
        r"l['’]outil\b", r"voir\s+ci-dessus\b", r"ci-dessus\b",
        r"il\s+(?:fonctionne|génère|utilise|s['’]exécute|ne\s+collecte)\b",
        r"cela\b",
    ],
    'vi': [
        r"nó\b", r"công\s+cụ\s+này\b", r"trình\s+tạo\s+này\b",
        r"trang\s+này\b", r"xem\s+ở\s+trên\b", r"ở\s+trên\b",
    ],
    'ar': [
        r"هذه\s+الأداة\b", r"هذا\s+المولد\b", r"هذه\s+الصفحة\b",
        r"الأداة\b", r"انظر\s+أعلاه\b", r"أعلاه\b",
        r"(?:إنها|إنه|هي|هو)\s+(?:تعمل|يعمل|تستخدم|يستخدم)\b",
    ],
    'hu': [
        r"ez\s+az\s+eszköz\b", r"ez\s+a\s+generátor\b", r"ez\s+az\s+oldal\b",
        r"az\s+eszköz\b", r"lásd\s+fent\b", r"fent\b",
        r"ez\s+(?:működik|fut|használ)\b",
    ],
    'nl': [
        r"deze\s+tool\b", r"deze\s+generator\b", r"deze\s+pagina\b",
        r"het\s+hulpmiddel\b", r"de\s+tool\b", r"zie\s+hierboven\b",
        r"hierboven\b", r"(?:het|dit)\s+(?:werkt|gebruikt|genereert|draait)\b",
    ],
    'pl': [
        r"to\s+narzędzie\b", r"ten\s+generator\b", r"ta\s+strona\b",
        r"narzędzie\b", r"zobacz\s+powyżej\b", r"powyżej\b", r"ono\b",
    ],
    'it': [
        r"questo\s+strumento\b", r"questo\s+generatore\b", r"questa\s+pagina\b",
        r"lo\s+strumento\b", r"vedi\s+sopra\b", r"sopra\b", r"esso\b", r"ciò\b",
    ],
    'sv': [
        r"detta\s+verktyg\b", r"denna\s+generator\b", r"denna\s+sida\b",
        r"verktyget\b", r"se\s+ovan\b", r"ovan\b",
        r"det\s+(?:fungerar|använder|genererar|körs)\b",
    ],
    'th': [
        r"มัน(?:จะ|ใช้|ทำงาน|สร้าง|ไม่)", r"เครื่องมือนี้", r"ตัวสร้างนี้",
        r"หน้านี้", r"ดูด้านบน", r"ด้านบน", r"ข้างต้น",
    ],
}

# Quantitative, algorithm, and browser-local / zero-upload detectors (GEO Standard #2 & #4)
ALGORITHM_PATTERN = re.compile(
    r'(?:web\s*crypto|getrandomvalues|fisher[–-]yates|berger|csprng|prng|rng|wcag|luhn|'
    r'algorithm|rejection|shuffle|unbiased|uniform|modulo|probabilit|entropy|round-robin|random(?:ly|ness)?|'
    r'算法|演算法|加密随机|加密隨機|拒绝采样|拒絕採樣|洗牌|无偏|無偏|概率|機率|熵|均匀|均勻|随机|隨機|'
    r'アルゴリズム|暗号論|棄却|シャッフル|確率|エントロピー|偏り|一様|ランダム|'
    r'알고리즘|암호화|난수|기각|셔플|확률|엔트로피|균등|무작위|추출|섞어|'
    r'algoritm|amostragem|criptogr|embaralha|viés|uniform|probabilidad|entrop|aleatóri|aleatori|'
    r'muestreo|barajado|sesgo|extrae|sin\s+repeticiones|'
    r'kryptograf|verwerfung|misch|verzerrung|gleichverteil|wahrscheinlichkeit|zufall|'
    r'cryptograph|mélange|biais|rejet|aléatoire|'
    r'thuật\s*toán|mật\s*mã|xáo\s*trộn|xác\s*suất|ngẫu\s*nhiên|không\s*trùng\s*lặp|'
    r'خوارزم|تشفير|خلط|تحيز|عشوائ|احتمال|'
    r'kriptográf|keverés|torzítás|valószínűség|egyenletes|véletlen|sorsol|ismétlődés\s+nélkül|'
    r'afwijzing|schudden|kans|willekeurig|zonder\s+teruglegging|'
    r'odrzuc|tasowan|prawdopodobieństw|równomiern|losow|bez\s+powtórzeń|'
    r'crittograf|mescolament|distorsione|casuale|casuali|senza\s+ripetizioni|'
    r'förkastning|blandning|sannolikhet|slump|'
    r'อัลกอริทึม|เข้ารหัส|สุ่ม|ความน่าจะเป็น|เอนโทรปี)',
    re.I,
)

PRIVACY_PATTERN = re.compile(
    r'(?:local(?:ly)?|browser|no\s+server|never\s+(?:sent|uploaded)|zero\s+upload|'
    r'本地|本机|本機|浏览器|瀏覽器|不上传|不上傳|不发送|不傳送|服务器|伺服器|零上传|'
    r'ローカル|ブラウザ|サーバー|アップロード|送信|'
    r'로컬|브라우저|서버|업로드|전송|내부에서|'
    r'navegador|servidor|localmente|enviad|transmi|'
    r'lokal|übertragen|hochgeladen|gesendet|'
    r'navigateur|serveur|trình\s*duyệt|máy\s*chủ|cục\s*bộ|'
    r'محلي|متصفح|خادم|ترسل|تُرفع|تخزن|'
    r'helyben|helyi|böngésző|szerver|lokaal|lokale|przeglądar|serwer|wysyłan|'
    r'webbläsar|skickas|เบราว์เซอร์|เซิร์ฟเวอร์|ในเครื่อง)',
    re.I,
)


@dataclass
class Issue:
    severity: str  # 'ERROR' | 'WARN'
    target: str
    locale: str  # locale code or 'tsx' / 'structural'
    rule: str
    message: str


@dataclass
class TargetInfo:
    key: str  # e.g. 'rockPaperScissors' or 'numberGenerator.sixDigit'
    tool_id: str
    sub_key: str | None
    slug: str  # e.g. 'rock-paper-scissors' or ''
    url_path: str  # e.g. '/rock-paper-scissors' or '/random-number-generator/6-digit'
    page_tsx: Path | None


@dataclass
class ValidationResult:
    issues: list[Issue] = field(default_factory=list)
    metrics: dict[str, Any] = field(default_factory=dict)

    def add(self, severity: str, target: str, locale: str, rule: str, message: str) -> None:
        self.issues.append(Issue(severity, target, locale, rule, message))

    @property
    def error_count(self) -> int:
        return sum(1 for i in self.issues if i.severity == 'ERROR')

    @property
    def warn_count(self) -> int:
        return sum(1 for i in self.issues if i.severity == 'WARN')


# ---------------------------------------------------------------------------
# Root discovery & TS config / TSX parsing helpers
# ---------------------------------------------------------------------------

def find_repo_root(explicit_root: str | None) -> Path:
    if explicit_root:
        root = Path(explicit_root).resolve()
        if (root / 'src' / 'config' / 'tools.ts').exists():
            return root
        raise SystemExit(f'Invalid --root: {root} (src/config/tools.ts not found)')

    script_parent = Path(__file__).resolve().parent.parent
    if (script_parent / 'src' / 'config' / 'tools.ts').exists():
        return script_parent

    cwd = Path.cwd().resolve()
    for candidate in (cwd, *cwd.parents):
        if (candidate / 'src' / 'config' / 'tools.ts').exists():
            return candidate
    raise SystemExit('Could not locate repository root containing src/config/tools.ts')


def strip_js_comments(code: str) -> str:
    """Strip // line comments and /* */ block comments while preserving string literals."""
    out: list[str] = []
    i = 0
    n = len(code)
    while i < n:
        ch = code[i]
        if ch in ("'", '"', '`'):
            quote = ch
            out.append(ch)
            i += 1
            while i < n:
                c = code[i]
                out.append(c)
                if c == '\\' and i + 1 < n:
                    out.append(code[i + 1])
                    i += 2
                    continue
                if c == quote:
                    i += 1
                    break
                i += 1
            continue
        if ch == '/' and i + 1 < n:
            nxt = code[i + 1]
            if nxt == '/':
                end = code.find('\n', i + 2)
                if end == -1:
                    break
                out.append('\n')
                i = end + 1
                continue
            if nxt == '*':
                end = code.find('*/', i + 2)
                if end == -1:
                    break
                newlines = code[i:end + 2].count('\n')
                out.append('\n' * newlines if newlines else ' ')
                i = end + 2
                continue
        out.append(ch)
        i += 1
    return ''.join(out)


def parse_tools_ts(root: Path) -> tuple[list[dict[str, Any]], dict[str, str]]:
    """Parse HOME_TOOL + TOOLS and exported *_PATH constants from src/config/tools.ts."""
    tools_ts = (root / 'src' / 'config' / 'tools.ts').read_text(encoding='utf-8')
    clean = strip_js_comments(tools_ts)

    path_consts: dict[str, str] = {}
    for m in re.finditer(r"export\s+const\s+([A-Z0-9_]+)\s*=\s*'([^']+)'", clean):
        path_consts[m.group(1)] = m.group(2)

    tools: list[dict[str, Any]] = []
    # Match tool config blocks that have id, slug, category, related
    block_pat = re.compile(
        r"\{\s*"
        r"id:\s*'([^']+)'\s*,\s*"
        r"slug:\s*'([^']*)'\s*,"
        r"(.*?)"
        r"related:\s*\[([^\]]*)\]",
        re.S,
    )
    for m in block_pat.finditer(clean):
        tid = m.group(1)
        slug = m.group(2)
        mid = m.group(3)
        rel_raw = m.group(4)
        cat_m = re.search(r"category:\s*'([^']+)'", mid)
        related = re.findall(r"'([^']+)'", rel_raw)
        tools.append({
            'id': tid,
            'slug': slug,
            'category': cat_m.group(1) if cat_m else '',
            'related': related,
        })
    return tools, path_consts


def discover_subpage_routes(root: Path, path_consts: dict[str, str]) -> dict[tuple[str, str], tuple[str, Path]]:
    """Map (toolId, subKey) -> (url_path, page_tsx_path) by scanning src/app/[locale]/**/page.tsx."""
    mapping: dict[tuple[str, str], tuple[str, Path]] = {}
    app_locale = root / 'src' / 'app' / '[locale]'
    for page_path in sorted(app_locale.rglob('page.tsx')):
        rel = page_path.relative_to(app_locale)
        if len(rel.parts) < 3:
            # Skip top-level tool pages (`<slug>/page.tsx`) and `[locale]/page.tsx`
            continue
        code = strip_js_comments(page_path.read_text(encoding='utf-8'))
        tid_m = re.search(r"const\s+TOOL_ID\s*=\s*'([^']+)'", code)
        if not tid_m:
            tid_m = re.search(r'<ToolPage[^>]*\btoolId\s*=\s*["\']([^"\']+)["\']', code)
        if not tid_m:
            continue
        tool_id = tid_m.group(1)

        # Look for namespace: `tools.${TOOL_ID}.<subKey>` or 'tools.<toolId>.<subKey>'
        ns_m = re.search(
            r"namespace:\s*(?:`tools\.\$\{TOOL_ID\}\.([a-zA-Z0-9_]+)`|['\"]tools\." + re.escape(tool_id) + r"\.([a-zA-Z0-9_]+)['\"])",
            code,
        )
        if not ns_m:
            continue
        sub_key = ns_m.group(1) or ns_m.group(2)

        # Resolve URL path
        url_path = ''
        path_m = re.search(r'\bpath:\s*([A-Z0-9_]+|[\'"][^\'"]+[\'"])', code)
        if path_m:
            raw_p = path_m.group(1)
            if raw_p[0] in ("'", '"'):
                url_path = raw_p[1:-1]
            elif raw_p in path_consts:
                url_path = path_consts[raw_p]
        if not url_path:
            # Derive from directory structure under [locale]
            url_path = '/' + '/'.join(rel.parts[:-1])
        mapping[(tool_id, sub_key)] = (url_path, page_path)
    return mapping


def build_target_registry(root: Path) -> tuple[dict[str, TargetInfo], list[dict[str, Any]], dict[str, str]]:
    tools, path_consts = parse_tools_ts(root)
    subpages = discover_subpage_routes(root, path_consts)
    registry: dict[str, TargetInfo] = {}

    for t in tools:
        tid = t['id']
        slug = t['slug']
        if slug == '':
            page_tsx = root / 'src' / 'app' / '[locale]' / 'page.tsx'
            url_path = '/'
        else:
            page_tsx = root / 'src' / 'app' / '[locale]' / slug / 'page.tsx'
            url_path = f'/{slug}'
        registry[tid] = TargetInfo(
            key=tid,
            tool_id=tid,
            sub_key=None,
            slug=slug,
            url_path=url_path,
            page_tsx=page_tsx if page_tsx.exists() else None,
        )

    for (tid, sub_key), (url_path, page_tsx) in subpages.items():
        key = f'{tid}.{sub_key}'
        registry[key] = TargetInfo(
            key=key,
            tool_id=tid,
            sub_key=sub_key,
            slug=url_path.lstrip('/'),
            url_path=url_path,
            page_tsx=page_tsx,
        )
    return registry, tools, path_consts


# ---------------------------------------------------------------------------
# ICU & JSON structure helpers
# ---------------------------------------------------------------------------

def extract_icu_vars(text: str) -> tuple[set[str], bool]:
    """
    Parse ICU message format placeholders safely with balanced braces.
    Returns (set_of_variable_names, has_unbalanced_braces).
    """
    vars_found: set[str] = set()
    i = 0
    n = len(text)
    unbalanced = False

    while i < n:
        ch = text[i]
        if ch == "'":
            if i + 1 < n and text[i + 1] == "'":
                i += 2
                continue
            if i + 1 < n and text[i + 1] in '{}':
                end = text.find("'", i + 1)
                if end != -1:
                    i = end + 1
                    continue
            i += 1
            continue
        if ch == '}':
            unbalanced = True
            i += 1
            continue
        if ch == '{':
            depth = 1
            j = i + 1
            while j < n and depth > 0:
                if text[j] == '{':
                    depth += 1
                elif text[j] == '}':
                    depth -= 1
                j += 1
            if depth != 0:
                unbalanced = True
                break
            inner = text[i + 1 : j - 1]
            m = re.match(r'^\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*(?:,(.*))?$', inner, re.S)
            if m:
                vars_found.add(m.group(1))
                if m.group(2):
                    # Scan plural/select branches for nested {var}
                    rest = m.group(2)
                    k = 0
                    while k < len(rest):
                        if rest[k] == '{':
                            d = 1
                            p = k + 1
                            while p < len(rest) and d > 0:
                                if rest[p] == '{':
                                    d += 1
                                elif rest[p] == '}':
                                    d -= 1
                                p += 1
                            if d == 0:
                                nested_vars, nested_bad = extract_icu_vars(rest[k + 1 : p - 1])
                                vars_found |= nested_vars
                                if nested_bad:
                                    unbalanced = True
                                k = p
                                continue
                        k += 1
            i = j
            continue
        i += 1
    return vars_found, unbalanced


def check_json_format(path: Path) -> list[str]:
    """Verify UTF-8 encoding, trailing newline, valid JSON, and 2-space indent (no tabs)."""
    issues: list[str] = []
    raw = path.read_bytes()
    if not raw.endswith(b'\n'):
        issues.append('missing trailing newline')
    try:
        text = raw.decode('utf-8')
    except UnicodeDecodeError as exc:
        return [f'invalid UTF-8: {exc}']
    for line_no, line in enumerate(text.splitlines(), 1):
        leading = line[: len(line) - len(line.lstrip(' \t'))]
        if '\t' in leading:
            issues.append(f'tab indentation at line {line_no}')
            break
    try:
        json.loads(text)
    except json.JSONDecodeError as exc:
        issues.append(f'invalid JSON: {exc}')
    return issues


def diff_structure_and_icu(
    en_val: Any,
    loc_val: Any,
    path: str = '',
    *,
    allow_ui_wordbank_len: bool = False,
    allow_secondary_len: bool = True,
) -> tuple[list[str], list[str]]:
    """
    Recursively compare key structure and ICU placeholders against `en_val`.
    Returns (structure_errors, icu_errors).
    """
    struct_errs: list[str] = []
    icu_errs: list[str] = []

    if type(en_val) is not type(loc_val):
        struct_errs.append(
            f'{path or "<root>"}: type mismatch (en={type(en_val).__name__}, loc={type(loc_val).__name__})'
        )
        return struct_errs, icu_errs

    if isinstance(en_val, dict):
        en_keys = set(en_val.keys())
        loc_keys = set(loc_val.keys())
        is_ui_grammar = allow_ui_wordbank_len and (path == 'ui.grammar' or path.startswith('ui.grammar.'))
        if not is_ui_grammar:
            missing = sorted(en_keys - loc_keys)
            extra = sorted(loc_keys - en_keys)
            if missing:
                struct_errs.append(f'{path or "<root>"} missing keys: {missing}')
            if extra:
                struct_errs.append(f'{path or "<root>"} extra keys: {extra}')
        for k in sorted(en_keys & loc_keys):
            sub_path = f'{path}.{k}' if path else k
            s_e, i_e = diff_structure_and_icu(
                en_val[k],
                loc_val[k],
                sub_path,
                allow_ui_wordbank_len=allow_ui_wordbank_len,
                allow_secondary_len=allow_secondary_len,
            )
            struct_errs.extend(s_e)
            icu_errs.extend(i_e)
    elif isinstance(en_val, list):
        is_secondary = allow_secondary_len and (path == 'seoKeywords.secondary' or path.endswith('.seoKeywords.secondary'))
        is_ui_bank = allow_ui_wordbank_len and (path.startswith('ui.') or '.ui.' in path) and len(en_val) >= 10
        is_ui_grammar = allow_ui_wordbank_len and (path == 'ui.grammar' or path.startswith('ui.grammar.'))

        if not is_secondary and not is_ui_bank and not is_ui_grammar:
            if len(en_val) != len(loc_val):
                struct_errs.append(f'{path}: list length mismatch (en={len(en_val)}, loc={len(loc_val)})')
            for i in range(min(len(en_val), len(loc_val))):
                s_e, i_e = diff_structure_and_icu(
                    en_val[i],
                    loc_val[i],
                    f'{path}[{i}]',
                    allow_ui_wordbank_len=allow_ui_wordbank_len,
                    allow_secondary_len=allow_secondary_len,
                )
                struct_errs.extend(s_e)
                icu_errs.extend(i_e)
    elif isinstance(en_val, str):
        ev, e_bad = extract_icu_vars(en_val)
        lv, l_bad = extract_icu_vars(loc_val)
        if l_bad:
            icu_errs.append(f'{path}: unbalanced braces in ICU string')
        if ev != lv:
            icu_errs.append(f'{path}: ICU placeholders mismatch (en={sorted(ev)}, loc={sorted(lv)})')
    return struct_errs, icu_errs


# ---------------------------------------------------------------------------
# Multilingual normalization, stemming, keyword matching & text metrics
# ---------------------------------------------------------------------------

def normalize_base(text: str, locale: str) -> str:
    s = unicodedata.normalize('NFC', text).casefold()
    s = s.replace('\u200b', '' if locale in THAI_LOCALES else ' ')
    s = s.replace('\u00a0', ' ').replace('\ufeff', '')
    if locale == 'ar':
        # Remove Arabic tashkeel/diacritics & tatweel; unify Alef/Ya/Ta-Marbuta variants
        s = re.sub(r'[\u064b-\u065f\u0670\u0640]', '', s)
        s = re.sub(r'[أإآٱ]', 'ا', s)
        s = s.replace('ى', 'ي').replace('ة', 'ه')
    return s


def strip_accents(text: str) -> str:
    return ''.join(
        ch for ch in unicodedata.normalize('NFD', text)
        if unicodedata.category(ch) != 'Mn'
    )


def compact_with_map(text: str, locale: str) -> tuple[str, list[int]]:
    """
    Build whitespace/hyphen-stripped lowercase text for CJK/Thai/Korean compact matching,
    while recording the original character index in `text` for each kept character.
    """
    chars: list[str] = []
    orig_map: list[int] = []
    for idx, raw_ch in enumerate(text):
        if raw_ch.isspace() or raw_ch in ('-', '–', '—', '−', '‐', '·', '\u200b', '\ufeff', '\u00a0'):
            continue
        norm = normalize_base(raw_ch, locale)
        for c in norm:
            chars.append(c)
            orig_map.append(idx)
    return ''.join(chars), orig_map


def tokenize_with_spans(text: str, locale: str) -> list[tuple[str, int, int]]:
    """Extract normalized word tokens with (token, orig_start, orig_end)."""
    spans: list[tuple[str, int, int]] = []
    # Split on whitespace and punctuation/hyphens/apostrophes so hyphenated phrases match naturally
    for m in re.finditer(r"[^\s\-–—−‐/·.,;:!?()\[\]{}<>\"'«»“”‘’\\|`~@#$%^&*_+=]+", text):
        raw_tok = m.group(0)
        tok = normalize_base(raw_tok, locale)
        if tok and any(ch.isalnum() for ch in tok):
            spans.append((tok, m.start(), m.end()))
    return spans


def common_prefix_len(a: str, b: str) -> int:
    limit = min(len(a), len(b))
    i = 0
    while i < limit and a[i] == b[i]:
        i += 1
    return i


def strip_arabic_affixes(tok: str) -> str:
    s = tok
    for prefix in ('وال', 'بال', 'كال', 'فال', 'لل', 'ال'):
        if s.startswith(prefix) and len(s) - len(prefix) >= 3:
            s = s[len(prefix):]
            break
    else:
        if len(s) >= 4 and s[0] in ('و', 'ب', 'ك', 'ف', 'ل'):
            s = s[1:]
    for suffix in ('ات', 'ين', 'ون', 'ان', 'ها', 'هم', 'هن', 'ه'):
        if s.endswith(suffix) and len(s) - len(suffix) >= 3:
            s = s[: -len(suffix)]
            break
    return s


_KO_JOSA_SUFFIXES = (
    '에서는', '으로는', '에서도', '으로도', '에게는', '한테는',
    '입니다', '에서는', '에서', '으로', '부터', '까지', '처럼', '만큼', '보다',
    '에게', '한테', '이다', '이고', '이며', '이나', '에는', '에도',
    '은', '는', '이', '가', '을', '를', '의', '에', '로', '와', '과', '도', '만', '별', '용', '형',
)


def token_matches(kw_tok: str, txt_tok: str, locale: str) -> bool:
    """Multilingual inflection/particle/proclitic tolerant token equality."""
    if kw_tok == txt_tok:
        return True

    if locale == 'vi':
        # Vietnamese is isolating (no morphological inflection)
        return False

    if locale == 'ko':
        if txt_tok.startswith(kw_tok) and len(kw_tok) >= 2:
            rest = txt_tok[len(kw_tok):]
            if rest in _KO_JOSA_SUFFIXES:
                return True
            if len(kw_tok) >= 3 and len(rest) <= 2:
                return True
        return False

    if locale == 'ar':
        return strip_arabic_affixes(kw_tok) == strip_arabic_affixes(txt_tok)

    # European & Latin-script languages
    if len(kw_tok) <= 3:
        if kw_tok.isalpha() and txt_tok in (kw_tok + 's', kw_tok + 'es'):
            return True
        return False

    if len(kw_tok) == 4:
        return txt_tok.startswith(kw_tok) and len(txt_tok) <= 6

    lcp = common_prefix_len(kw_tok, txt_tok)
    max_drop = 3 if (len(kw_tok) >= 9 and locale in ('pl', 'hu', 'de', 'sv')) else 2
    max_add = 6 if locale in ('hu', 'de', 'pl', 'sv') else 4

    if len(kw_tok) == 5:
        min_stem = 4
    else:
        min_stem = max(4, len(kw_tok) - max_drop)

    if lcp >= min_stem and (len(txt_tok) - lcp) <= max_add:
        return True

    # Accent-folded stem check for vowel-lengthening suffixes (e.g. hu kocka -> kockával)
    if locale in ('hu', 'pl', 'de', 'fr', 'es', 'pt', 'it', 'sv', 'nl') and len(kw_tok) >= 5:
        lcp_fold = common_prefix_len(strip_accents(kw_tok), strip_accents(txt_tok))
        if lcp_fold >= min_stem and (len(txt_tok) - lcp_fold) <= max_add:
            return True

    return False


def find_keyword_spans(keyword: str, text: str, locale: str) -> list[tuple[int, int]]:
    """
    Find all non-overlapping matches of `keyword` in `text`, returning list of (start_char, end_char)
    in the original `text` string.
    """
    kw = keyword.strip()
    if not kw or not text:
        return []

    if locale in COMPACT_SCRIPT_LOCALES:
        kw_c, _ = compact_with_map(kw, locale)
        if not kw_c:
            return []
        txt_c, orig_map = compact_with_map(text, locale)
        if not txt_c:
            return []
        matches: list[tuple[int, int]] = []
        pos = 0
        ascii_edge_l = kw_c[0].isascii() and kw_c[0].isalnum()
        ascii_edge_r = kw_c[-1].isascii() and kw_c[-1].isalnum()
        while True:
            idx = txt_c.find(kw_c, pos)
            if idx == -1:
                break
            end_idx = idx + len(kw_c)
            left_ok = not (ascii_edge_l and idx > 0 and txt_c[idx - 1].isascii() and txt_c[idx - 1].isalnum())
            right_ok = not (ascii_edge_r and end_idx < len(txt_c) and txt_c[end_idx].isascii() and txt_c[end_idx].isalnum())
            if left_ok and right_ok:
                matches.append((orig_map[idx], orig_map[end_idx - 1] + 1))
                pos = end_idx
            else:
                pos = idx + 1
        return matches

    kw_spans = tokenize_with_spans(kw, locale)
    kw_tokens = [t for t, _, _ in kw_spans]
    if not kw_tokens:
        return []

    txt_spans = tokenize_with_spans(text, locale)
    if not txt_spans:
        return []

    matches = []
    n_kw = len(kw_tokens)
    n_txt = len(txt_spans)
    kw_joined = ''.join(kw_tokens)

    i = 0
    while i < n_txt:
        # 1) Exact sequence of n_kw tokens
        if i + n_kw <= n_txt:
            if all(token_matches(kw_tokens[k], txt_spans[i + k][0], locale) for k in range(n_kw)):
                matches.append((txt_spans[i][1], txt_spans[i + n_kw - 1][2]))
                i += n_kw
                continue

        # 2) Compound word handling (German / Korean spacing differences):
        #    Multi-token keyword written as 1 joined token (e.g. '랜덤행성생성기' or 'Zufallszahlengenerator')
        if n_kw >= 2 and len(kw_joined) >= 4:
            if token_matches(kw_joined, txt_spans[i][0], locale):
                matches.append((txt_spans[i][1], txt_spans[i][2]))
                i += 1
                continue

        # 3) Single compound keyword written split across 2 adjacent tokens
        if n_kw == 1 and i + 1 < n_txt and len(kw_tokens[0]) >= 6:
            joined_pair = txt_spans[i][0] + txt_spans[i + 1][0]
            if token_matches(kw_tokens[0], joined_pair, locale):
                matches.append((txt_spans[i][1], txt_spans[i + 1][2]))
                i += 2
                continue

        i += 1

    # Fallback for Korean spacing inside long phrases (e.g. 3 words written as 2 words: '랜덤행성 생성기')
    if not matches and locale == 'ko' and n_kw >= 3:
        kw_c, _ = compact_with_map(kw, locale)
        txt_c, orig_map = compact_with_map(text, locale)
        pos = 0
        while len(kw_c) >= 4:
            idx = txt_c.find(kw_c, pos)
            if idx == -1:
                break
            end_idx = idx + len(kw_c)
            matches.append((orig_map[idx], orig_map[end_idx - 1] + 1))
            pos = end_idx

    return matches


def match_secondary_core(
    sec_kw: str,
    text: str,
    primary_kw: str,
    locale: str,
    *,
    require_all_distinctive: bool = False,
) -> tuple[bool, bool]:
    """
    Check if `sec_kw` matches `text`.
    Returns (is_full_match, is_core_root_match).
    """
    if find_keyword_spans(sec_kw, text, locale):
        return True, True

    if not text or not sec_kw.strip():
        return False, False

    stopwords = STOPWORDS_BY_LOCALE.get(locale, set())

    if locale in COMPACT_SCRIPT_LOCALES:
        p_c, _ = compact_with_map(primary_kw, locale)
        s_c, _ = compact_with_map(sec_kw, locale)
        t_c, _ = compact_with_map(text, locale)
        # Subtract primary or generic tool suffixes to find distinctive core part
        distinctive = s_c
        if p_c and p_c in distinctive:
            distinctive = distinctive.replace(p_c, '')
        for suffix in ('生成器', '产生器', '產生器', 'ツール', 'ジェネレーター', 'เครื่องมือ', 'ออนไลน์', 'ฟรี', '在线', '免费', '免費'):
            if len(distinctive) > len(suffix) + 1:
                distinctive = distinctive.replace(suffix, '')
        distinctive = distinctive.strip()
        if len(distinctive) >= 2 and distinctive in t_c:
            return False, True
        if not require_all_distinctive and len(distinctive) >= 4:
            mid = len(distinctive) // 2
            if distinctive[:mid] in t_c and distinctive[mid:] in t_c:
                return False, True
        return False, False

    p_tokens = [t for t, _, _ in tokenize_with_spans(primary_kw, locale)]
    s_tokens = [t for t, _, _ in tokenize_with_spans(sec_kw, locale) if t not in stopwords]
    t_tokens = [t for t, _, _ in tokenize_with_spans(text, locale)]
    if not s_tokens or not t_tokens:
        return False, False

    # All non-stopword tokens appear in text (e.g. reordered or separated)
    if all(any(token_matches(st, tt, locale) for tt in t_tokens) for st in s_tokens):
        return True, True

    # Distinctive core tokens = tokens in secondary NOT already covered by primary
    distinctive_tokens = [
        st for st in s_tokens
        if not any(token_matches(st, pt, locale) or token_matches(pt, st, locale) for pt in p_tokens)
    ]
    if not distinctive_tokens:
        distinctive_tokens = s_tokens

    def core_tok_match(target_tok: str, candidate_tok: str) -> bool:
        if token_matches(target_tok, candidate_tok, locale):
            return True
        if not require_all_distinctive and locale in ('de', 'sv', 'nl', 'hu'):
            if len(candidate_tok) >= 5 and target_tok.startswith(candidate_tok):
                return True
            if len(target_tok) >= 5 and candidate_tok.startswith(target_tok):
                return True
        return False

    matched_distinct = sum(
        1 for dt in distinctive_tokens
        if any(core_tok_match(dt, tt) for tt in t_tokens)
    )
    if require_all_distinctive:
        if matched_distinct == len(distinctive_tokens) and matched_distinct >= 1:
            return False, True
        return False, False

    needed = math.ceil(len(distinctive_tokens) * 0.6) if len(distinctive_tokens) >= 2 else 1
    if matched_distinct >= needed and matched_distinct >= 1:
        return False, True

    # Also allow >= 60% of all secondary tokens when at least 1 non-identical token matched
    non_exact_p = [st for st in s_tokens if st not in p_tokens]
    has_non_primary_hit = any(any(core_tok_match(st, tt) for tt in t_tokens) for st in non_exact_p)
    matched_all = sum(1 for st in s_tokens if any(core_tok_match(st, tt) for tt in t_tokens))
    needed_all = math.ceil(len(s_tokens) * 0.6) if len(s_tokens) >= 2 else 1
    if has_non_primary_hit and matched_all >= needed_all:
        return False, True

    return False, False


def first_sentence(text: str) -> str:
    """Extract the first sentence without breaking on decimals (0.30g, 33.33%) or e.g./i.e."""
    s = text.strip()
    if not s:
        return ''
    # Walk sentence-ending candidates
    for m in re.finditer(r'[.!?]+|[。！？؟]+', s):
        end = m.end()
        punct = m.group(0)
        if punct[0] in '。！？؟':
            return s[:end].strip()
        # Must be followed by whitespace, closing quote/bracket, or end of string
        if end < len(s) and not (s[end].isspace() or s[end] in '”"»\')]'):
            continue
        # Skip decimals like "0.30" or "v1.2"
        before = s[: m.start()]
        # Skip common abbreviations (e.g., i.e., vs., etc., z.B., d.h., u.a., ca., np., t.ex., p.ej.)
        tail_word = re.search(r'([A-Za-zÀ-ÖØ-öø-ÿ.]+)$', before)
        if tail_word:
            tw = tail_word.group(1).casefold()
            if tw in {'e.g', 'i.e', 'vs', 'etc', 'ca', 'approx', 'z.b', 'd.h', 'u.a', 'np', 'm.in', 't.ex', 'bl.a', 'p.ej', 'ej', 'ex', 'nr', 'dr', 'st'}:
                continue
            # Single letter abbreviation like "U." inside "U.S." or "A."
            if len(tw) == 1 and end < len(s) and s[end].isalpha():
                continue
        return s[:end].strip()
    return s


def second_sentence_after_polarity(text: str) -> str:
    """If sentence 1 is a brief Yes/No polarity answer (<=15 chars), return sentence 2."""
    s = text.strip()
    fs = first_sentence(s)
    if not fs or len(fs) > 15 or len(fs) >= len(s):
        return ''
    rest = s[len(fs):].lstrip(' \t\r\n”"»\')]')
    return first_sentence(rest)


def measure_volume(text: str, locale: str) -> int:
    """Measure non-space chars for zh/zh-Hant/ja/th, or whitespace alphanumeric words otherwise."""
    if locale in COMPACT_SCRIPT_LOCALES:
        return len(re.sub(r'\s+', '', text))
    return len([tok for tok in text.split() if any(ch.isalnum() for ch in tok)])


def count_keyword_in_segments(keyword: str, segments: list[str], locale: str) -> int:
    """Count non-overlapping matches of `keyword` across independent text segments."""
    return sum(len(find_keyword_spans(keyword, seg, locale)) for seg in segments if seg)


# ---------------------------------------------------------------------------
# Reference text extraction & TSX static analysis
# ---------------------------------------------------------------------------

_SYSTEM_TOP_KEYS = {
    'name', 'summary', 'meta', 'metaTitle', 'metaDescription', 'seoKeywords',
    'title', 'subtitle', 'directAnswer', 'features', 'quickFacts',
    'howTo', 'useCases', 'faq', 'sectionTitles', 'ui',
}


def extract_reference_texts_from_json(
    node: dict[str, Any],
    sub_keys_to_skip: set[str],
    include_ui_guide: bool = True,
) -> list[str]:
    """
    Extract explanatory strings from non-UI reference sections (e.g. `guide`, `rulesGuide`, `odds`),
    skipping large pure-enumeration arrays (> 15 pure strings or > 25 rows) and UI keys.
    """
    texts: list[str] = []

    def walk(val: Any) -> None:
        if isinstance(val, str):
            s = val.strip()
            if s:
                texts.append(s)
        elif isinstance(val, list):
            if len(val) > 15 and all(isinstance(item, str) for item in val):
                return
            if len(val) > 25 and all(isinstance(item, (list, str)) for item in val):
                return
            for item in val:
                walk(item)
        elif isinstance(val, dict):
            for v in val.values():
                walk(v)

    for k, v in node.items():
        if k in _SYSTEM_TOP_KEYS or k in sub_keys_to_skip:
            continue
        walk(v)

    if include_ui_guide and isinstance(node.get('ui'), dict) and isinstance(node['ui'].get('guide'), dict):
        walk(node['ui']['guide'])

    return texts


def resolve_import_path(root: Path, importer_file: Path, import_spec: str) -> Path | None:
    if import_spec.startswith('@/'):
        base = root / 'src' / import_spec[2:]
    elif import_spec.startswith('.'):
        base = (importer_file.parent / import_spec).resolve()
    else:
        return None
    for candidate in (base, base.with_suffix('.tsx'), base.with_suffix('.ts'), base / 'index.tsx', base / 'index.ts'):
        if candidate.is_file():
            return candidate
    return None


def parse_page_tsx(root: Path, page_path: Path) -> dict[str, Any]:
    """Inspect page.tsx for <ToolPage reference={...}> and imported local components."""
    raw = page_path.read_text(encoding='utf-8')
    clean = strip_js_comments(raw)

    # Parse imports: identifier -> Path
    imports: dict[str, Path] = {}
    for m in re.finditer(r"import\s+(?:\{([^}]+)\}|([A-Za-z0-9_]+))\s+from\s+['\"]([^'\"]+)['\"]", clean):
        spec = m.group(3)
        resolved = resolve_import_path(root, page_path, spec)
        if not resolved:
            continue
        if m.group(1):
            for part in m.group(1).split(','):
                name = part.strip().split(' as ')[-1].strip()
                if name:
                    imports[name] = resolved
        elif m.group(2):
            imports[m.group(2).strip()] = resolved

    # Find <ToolPage ...> opening tag cleanly tracking JSX expression braces
    toolpage_m = re.search(r'<ToolPage\b', clean)
    has_reference_prop = False
    reference_expr = ''
    toolpage_children = ''

    if toolpage_m:
        idx = toolpage_m.end()
        n = len(clean)
        brace_depth = 0
        tag_end = -1
        while idx < n:
            ch = clean[idx]
            if ch in ("'", '"', '`'):
                q = ch
                idx += 1
                while idx < n:
                    if clean[idx] == '\\':
                        idx += 2
                        continue
                    if clean[idx] == q:
                        idx += 1
                        break
                    idx += 1
                continue
            if ch == '{':
                brace_depth += 1
            elif ch == '}':
                brace_depth = max(0, brace_depth - 1)
            elif ch == '>' and brace_depth == 0:
                tag_end = idx
                break
            idx += 1
        if tag_end != -1:
            attrs = clean[toolpage_m.end():tag_end]
            ref_m = re.search(r'\breference\s*=\s*\{', attrs)
            if ref_m:
                has_reference_prop = True
                pos = ref_m.end()
                depth = 1
                start = pos
                while pos < len(attrs) and depth > 0:
                    if attrs[pos] == '{':
                        depth += 1
                    elif attrs[pos] == '}':
                        depth -= 1
                    pos += 1
                reference_expr = attrs[start : max(start, pos - 1)]
            close_m = clean.find('</ToolPage>', tag_end)
            if close_m != -1:
                toolpage_children = clean[tag_end + 1 : close_m]

    ref_files: list[Path] = []
    if reference_expr:
        for tag_name in re.findall(r'<([A-Z][A-Za-z0-9_]*)', reference_expr):
            if tag_name in imports and imports[tag_name] not in ref_files:
                ref_files.append(imports[tag_name])

    # Fallback discovery if reference={...} wasn't used yet (e.g. Batch 8 pages)
    fallback_ref_files: list[Path] = []
    if not ref_files and toolpage_children:
        for tag_name in re.findall(r'<([A-Z][A-Za-z0-9_]*)', toolpage_children):
            fpath = imports.get(tag_name)
            if not fpath or 'components/tools/' not in fpath.as_posix():
                continue
            fcode = strip_js_comments(fpath.read_text(encoding='utf-8'))
            if not re.match(r"^\s*['\"]use client['\"]", fcode):
                if fpath not in fallback_ref_files:
                    fallback_ref_files.append(fpath)

    return {
        'clean': clean,
        'imports': imports,
        'has_toolpage': bool(toolpage_m),
        'has_reference_prop': has_reference_prop,
        'ref_files': ref_files,
        'fallback_ref_files': fallback_ref_files,
    }


def extract_reference_h2_keys(ref_files: list[Path]) -> list[tuple[str, str]]:
    """
    Extract (namespace, key) pairs rendered inside <h2>...</h2> in Server Reference TSX files.
    """
    pairs: list[tuple[str, str]] = []
    for fpath in ref_files:
        if not fpath.exists():
            continue
        code = strip_js_comments(fpath.read_text(encoding='utf-8'))
        # Map translator variable -> namespace
        var_ns: dict[str, str] = {}
        for m in re.finditer(
            r"const\s+([A-Za-z0-9_]+)\s*=\s*(?:await\s+)?getTranslations\(\s*\{[^}]*namespace:\s*['\"]([^'\"]+)['\"]",
            code,
            re.S,
        ):
            var_ns[m.group(1)] = m.group(2)

        for h2_m in re.finditer(r'<h2\b[^>]*>(.*?)</h2>', code, re.S):
            body = h2_m.group(1)
            for call_m in re.finditer(r"([A-Za-z0-9_]+)\(\s*['\"]([^'\"]+)['\"]", body):
                fn_var, key = call_m.group(1), call_m.group(2)
                if fn_var in var_ns:
                    pairs.append((var_ns[fn_var], key))
    return pairs


def resolve_dot_path(data: dict[str, Any], dot_path: str) -> Any:
    cur: Any = data
    for part in dot_path.split('.'):
        if not isinstance(cur, dict) or part not in cur:
            return None
        cur = cur[part]
    return cur


# ---------------------------------------------------------------------------
# Strict SEO/GEO Check Engine (Rule 1-4)
# ---------------------------------------------------------------------------

def is_english_copy(
    kw: str,
    en_keywords_norm: set[str],
    locale: str,
) -> tuple[bool, str]:
    """
    Detect whether a non-English `seoKeywords` entry directly copied English.
    Allows short proper nouns / technical tokens (UUID, IPv4, Chess960, d20, etc.)
    when embedded in localized phrasing.
    """
    kw_norm = normalize_base(kw, locale).strip()
    if kw_norm in en_keywords_norm:
        return True, 'identical to en.json keyword'

    # Non-Latin target scripts must contain native script characters
    script_checks = {
        'zh': r'[\u4e00-\u9fff]',
        'zh-Hant': r'[\u4e00-\u9fff]',
        'ja': r'[\u3040-\u30ff\u4e00-\u9fff]',
        'ko': r'[\uac00-\ud7af]',
        'ar': r'[\u0600-\u06ff]',
        'th': r'[\u0e00-\u0e7f]',
    }
    if locale in script_checks:
        if not re.search(script_checks[locale], kw):
            tokens = [t.lower() for t in re.findall(r'[A-Za-z0-9&/+-]+', kw)]
            non_proper = [t for t in tokens if t not in ALLOWED_PROPER_TOKENS and not t.isdigit()]
            if non_proper:
                return True, f'no native script characters; English tokens={non_proper}'
            if not tokens:
                return True, 'no native script characters'
            return True, 'standalone ASCII/English keyword without localized wording'
        return False, ''

    # Latin-script non-English locales
    tokens = [t.lower() for t in re.findall(r"[^\s\-–—/·.,;:!?()\[\]\"'«»“”‘’\\]+", kw)]
    non_proper = [t for t in tokens if t not in ALLOWED_PROPER_TOKENS and not t.isdigit()]
    if non_proper and all(t in EN_GENERIC_TOOL_WORDS for t in non_proper):
        # Vietnamese almost always uses diacritics or distinct words; hu/pl/de/fr/es/pt/it/nl/sv
        # have occasional borrowed words like "rock", "quiz", "bingo", "online", so require >= 2 generic EN words
        if len(non_proper) >= 2:
            return True, f'all words are generic English keywords ({non_proper})'
    return False, ''


def audit_tsx_for_target(
    root: Path,
    target: TargetInfo,
    result: ValidationResult,
    *,
    strict_new: bool,
) -> list[Path]:
    """
    Run GEO #3 & #5 static TSX checks for a target tool/subpage.
    Returns list of reference component paths found (for H2 extraction).
    """
    if not target.page_tsx or not target.page_tsx.exists():
        result.add('ERROR', target.key, 'tsx', 'page-exists', f'Missing page.tsx for {target.url_path}')
        return []

    parsed = parse_page_tsx(root, target.page_tsx)
    clean_page = parsed['clean']

    # Check page.tsx engineering redlines
    if re.search(r'\bMath\.random\b', clean_page):
        result.add('ERROR', target.key, 'tsx', 'no-math-random', f'{target.page_tsx.relative_to(root)} uses Math.random')
    if re.search(r"from\s+['\"](?:next/link|@/i18n/navigation)['\"]", clean_page):
        result.add('ERROR', target.key, 'tsx', 'localized-link-only', f"{target.page_tsx.relative_to(root)} imports from 'next/link' or '@/i18n/navigation'")

    if parsed['has_toolpage'] and not parsed['has_reference_prop']:
        sev = 'ERROR' if strict_new else 'WARN'
        result.add(
            sev,
            target.key,
            'tsx',
            'toolpage-reference-prop',
            f'{target.page_tsx.relative_to(root)} does not pass reference={{...}} prop to <ToolPage>',
        )

    ref_files = parsed['ref_files'] or parsed['fallback_ref_files']
    if not ref_files:
        result.add(
            'ERROR' if strict_new else 'WARN',
            target.key,
            'tsx',
            'reference-component-missing',
            f'No Server Reference component detected in {target.page_tsx.relative_to(root)}',
        )
    else:
        for ref_path in ref_files:
            rel_ref = ref_path.relative_to(root)
            ref_clean = strip_js_comments(ref_path.read_text(encoding='utf-8'))
            if re.search(r"['\"]use client['\"]", ref_clean):
                result.add('ERROR', target.key, 'tsx', 'reference-server-only', f"{rel_ref} contains 'use client'")
            has_table = bool(re.search(r'<table\b', ref_clean)) and bool(re.search(r'<thead\b|<th\b', ref_clean))
            if not has_table:
                result.add('ERROR', target.key, 'tsx', 'reference-table', f'{rel_ref} must contain at least 1 <table> with <thead>/<th>')
            elif 'overflow-x-auto' not in ref_clean:
                result.add('ERROR', target.key, 'tsx', 'reference-table-overflow', f'{rel_ref} has <table> without overflow-x-auto wrapper')
            link_count = len(re.findall(r'<LocalizedLink\b', ref_clean))
            if link_count < 2:
                result.add('ERROR', target.key, 'tsx', 'reference-cluster-links', f'{rel_ref} has {link_count} <LocalizedLink> tags (requires >= 2)')

    # Scan component directory for this slug (main tool slug)
    slug_dir_name = target.url_path.strip('/').split('/')[0] if target.url_path != '/' else ''
    comp_dir = root / 'src' / 'components' / 'tools' / slug_dir_name if slug_dir_name else None
    if comp_dir and comp_dir.is_dir():
        for ts_file in sorted(list(comp_dir.rglob('*.ts')) + list(comp_dir.rglob('*.tsx'))):
            rel_f = ts_file.relative_to(root)
            code = strip_js_comments(ts_file.read_text(encoding='utf-8'))
            if re.search(r'\bMath\.random\b', code):
                result.add('ERROR', target.key, 'tsx', 'no-math-random', f'{rel_f} uses Math.random')
            if re.search(r"from\s+['\"](?:next/link|@/i18n/navigation)['\"]", code):
                result.add('ERROR', target.key, 'tsx', 'localized-link-only', f"{rel_f} imports from 'next/link' or '@/i18n/navigation'")
            if re.search(r'(?:window\.)?location\.hash\s*=', code):
                result.add('ERROR', target.key, 'tsx', 'private-hash-only', f'{rel_f} assigns location.hash directly instead of @/utils/privateHash')
            if re.search(r"^\s*['\"]use client['\"]", code):
                for ut_m in re.finditer(r"useTranslations\(\s*([^)]+)\s*\)", code):
                    arg = ut_m.group(1)
                    if 'tools.' in arg and '.ui' not in arg:
                        result.add('ERROR', target.key, 'tsx', 'client-ui-namespace-only', f'{rel_f} calls useTranslations({arg}) without .ui')

    return ref_files


def load_target_locale_payload(
    root: Path,
    target: TargetInfo,
    locale: str,
) -> tuple[dict[str, Any] | None, dict[str, Any] | None, Path | None, list[str]]:
    """
    Load (target_node, parent_tool_dict, file_path, format_errors) for a target & locale.
    """
    if target.tool_id == 'groupGenerator' and not target.sub_key:
        path = root / 'src' / 'messages' / 'tools' / f'{locale}.json'
        if not path.exists():
            return None, None, path, ['file missing']
        fmt_errs = check_json_format(path)
        try:
            data = json.loads(path.read_text(encoding='utf-8'))
        except Exception:
            return None, None, path, fmt_errs
        node = data.get('tools', {}).get('groupGenerator')
        return node if isinstance(node, dict) else None, node if isinstance(node, dict) else None, path, fmt_errs

    path = root / 'src' / 'messages' / 'tools' / target.tool_id / f'{locale}.json'
    if not path.exists():
        return None, None, path, ['file missing']
    fmt_errs = check_json_format(path)
    try:
        data = json.loads(path.read_text(encoding='utf-8'))
    except Exception:
        return None, None, path, fmt_errs

    if target.sub_key:
        sub = data.get(target.sub_key)
        return (sub if isinstance(sub, dict) else None), data, path, fmt_errs
    return data, data, path, fmt_errs


def get_meta_fields(node: dict[str, Any]) -> tuple[str, str]:
    if isinstance(node.get('meta'), dict):
        return str(node['meta'].get('title') or ''), str(node['meta'].get('description') or '')
    return str(node.get('metaTitle') or ''), str(node.get('metaDescription') or '')


def check_volume_bounds(count: int, locale: str, kind: str) -> tuple[int, int]:
    """Return (min_bound, max_bound) for `directAnswer` or `page`."""
    if kind == 'directAnswer':
        if locale in CJK_NO_SPACE_LOCALES:
            return (105, 195)
        if locale in THAI_LOCALES:
            return (220, 420)
        if locale in ('de', 'ko'):
            return (35, 65)
        return (40, 60)

    # Full page visible explanatory text
    if locale in ('zh', 'zh-Hant'):
        return (1250, 2400)
    if locale == 'ja':
        return (1400, 2700)
    if locale in THAI_LOCALES:
        return (2400, 5200)
    if locale == 'de':
        return (520, 1000)
    if locale == 'ko':
        return (450, 950)
    return (600, 1000)


def check_description_bounds(locale: str) -> tuple[int, int, int]:
    """Return (min_len, max_len, front_window_chars) for meta.description."""
    if locale in CJK_NO_SPACE_LOCALES:
        return (70, 160, 48)
    if locale == 'ko':
        return (90, 160, 55)
    if locale in THAI_LOCALES:
        return (120, 160, 80)
    return (140, 160, 80)


def _check_structure_and_keywords(
    target: TargetInfo,
    loc: str,
    node: dict[str, Any],
    en_node: dict[str, Any],
    parent_dict: dict[str, Any] | None,
    en_keywords_norm: set[str],
    result: ValidationResult,
) -> tuple[str, list[str], list[Any] | None]:
    """Validate Rule 1: key alignment, ICU placeholders, counts, and seoKeywords."""
    if loc != 'en':
        s_errs, i_errs = diff_structure_and_icu(
            en_node,
            node,
            allow_ui_wordbank_len=False,
            allow_secondary_len=True,
        )
        for se in s_errs:
            result.add('ERROR', target.key, loc, 'key-alignment', se)
        for ie in i_errs:
            result.add('ERROR', target.key, loc, 'icu-placeholder', ie)
    else:
        _, i_errs = diff_structure_and_icu(en_node, node, allow_ui_wordbank_len=False)
        for ie in i_errs:
            result.add('ERROR', target.key, loc, 'icu-placeholder', ie)

    how_to = node.get('howTo')
    if not isinstance(how_to, list) or len(how_to) != 3:
        result.add(
            'ERROR',
            target.key,
            loc,
            'count-howTo',
            f'howTo must have 3 steps (found {len(how_to) if isinstance(how_to, list) else type(how_to).__name__})',
        )

    raw_use_cases = node.get('useCases')
    eff_use_cases = (
        raw_use_cases
        if isinstance(raw_use_cases, list)
        else (parent_dict.get('useCases') if (target.sub_key and parent_dict) else None)
    )
    if not isinstance(eff_use_cases, list) or len(eff_use_cases) != 4:
        result.add(
            'ERROR',
            target.key,
            loc,
            'count-useCases',
            f'useCases must have 4 items (found {len(eff_use_cases) if isinstance(eff_use_cases, list) else 0})',
        )

    faq = node.get('faq')
    if not isinstance(faq, list) or not (5 <= len(faq) <= 6):
        result.add(
            'ERROR',
            target.key,
            loc,
            'count-faq',
            f'faq must have 5-6 items (found {len(faq) if isinstance(faq, list) else 0})',
        )

    features = node.get('features')
    if not isinstance(features, list) or not (4 <= len(features) <= 6):
        result.add(
            'ERROR',
            target.key,
            loc,
            'count-features',
            f'features must have 4-6 items (found {len(features) if isinstance(features, list) else 0})',
        )

    quick_facts = node.get('quickFacts')
    if not isinstance(quick_facts, list) or len(quick_facts) != 4:
        result.add(
            'ERROR',
            target.key,
            loc,
            'count-quickFacts',
            f'quickFacts must have 4 items (found {len(quick_facts) if isinstance(quick_facts, list) else 0})',
        )
    else:
        for idx_qf, qf in enumerate(quick_facts):
            if not isinstance(qf, dict) or not str(qf.get('label', '')).strip() or not str(qf.get('value', '')).strip():
                result.add('ERROR', target.key, loc, 'quickFacts-empty', f'quickFacts[{idx_qf}] must have non-empty label and value')

    seo = node.get('seoKeywords')
    primary = ''
    secondary: list[str] = []
    if not isinstance(seo, dict):
        result.add('ERROR', target.key, loc, 'seoKeywords-missing', 'Missing seoKeywords object {primary, secondary}')
        return primary, secondary, eff_use_cases

    p_raw = seo.get('primary')
    s_raw = seo.get('secondary')
    if not isinstance(p_raw, str) or not p_raw.strip():
        result.add('ERROR', target.key, loc, 'seoKeywords-primary', 'seoKeywords.primary must be a non-empty string')
    else:
        primary = p_raw.strip()

    if not isinstance(s_raw, list) or not (3 <= len(s_raw) <= 5):
        result.add(
            'ERROR',
            target.key,
            loc,
            'seoKeywords-secondary-count',
            f'seoKeywords.secondary must have 3-5 items (found {len(s_raw) if isinstance(s_raw, list) else 0})',
        )
    if isinstance(s_raw, list):
        seen_sec: set[str] = set()
        p_norm = normalize_base(primary, loc).strip()
        for idx_s, item in enumerate(s_raw):
            if not isinstance(item, str) or not item.strip():
                result.add('ERROR', target.key, loc, 'seoKeywords-secondary-empty', f'seoKeywords.secondary[{idx_s}] is empty')
                continue
            s_clean = item.strip()
            s_norm = normalize_base(s_clean, loc).strip()
            if p_norm and s_norm == p_norm:
                result.add('ERROR', target.key, loc, 'seoKeywords-duplicate-primary', f'seoKeywords.secondary[{idx_s}] "{s_clean}" duplicates primary')
            if s_norm in seen_sec:
                result.add('ERROR', target.key, loc, 'seoKeywords-duplicate-secondary', f'seoKeywords.secondary[{idx_s}] "{s_clean}" duplicates another secondary keyword')
            seen_sec.add(s_norm)
            secondary.append(s_clean)

    if loc != 'en':
        if primary:
            bad, reason = is_english_copy(primary, en_keywords_norm, loc)
            if bad:
                result.add('ERROR', target.key, loc, 'seoKeywords-en-copy', f'primary "{primary}" copies English ({reason})')
        for idx_s, s_clean in enumerate(secondary):
            bad, reason = is_english_copy(s_clean, en_keywords_norm, loc)
            if bad:
                result.add('ERROR', target.key, loc, 'seoKeywords-en-copy', f'secondary[{idx_s}] "{s_clean}" copies English ({reason})')

    return primary, secondary, eff_use_cases


def _resolve_effective_h2s(
    target: TargetInfo,
    loc: str,
    node: dict[str, Any],
    parent_dict: dict[str, Any] | None,
    tp_msg: dict[str, str],
    ref_h2_pairs: list[tuple[str, str]],
) -> tuple[list[str], list[str]]:
    """Return (toolpage_4_h2s, reference_h2s)."""
    name = str(node.get('name') or '').strip()
    h1_title = str(node.get('title') or '').strip()
    st = node.get('sectionTitles') if isinstance(node.get('sectionTitles'), dict) else {}

    def resolve_h2(st_key: str, tp_key: str, fallback: str) -> str:
        custom = st.get(st_key)
        if isinstance(custom, str) and custom.strip():
            return custom.strip()
        tpl = tp_msg.get(tp_key, fallback)
        return tpl.replace('{tool}', name or h1_title)

    toolpage_h2s = [
        resolve_h2('quickFacts', 'quickFactsHeading', '{tool} at a Glance'),
        resolve_h2('howTo', 'howToHeading', 'How to Use {tool}'),
        resolve_h2('useCases', 'useCasesHeading', 'Popular Uses for {tool}'),
        resolve_h2('faq', 'faqHeading', '{tool} Frequently Asked Questions'),
    ]

    ref_h2_texts: list[str] = []
    prefix = f'tools.{target.tool_id}'
    for ns, key in ref_h2_pairs:
        if ns == prefix:
            val = resolve_dot_path(parent_dict or node, key)
        elif ns.startswith(prefix + '.'):
            sub_ns = ns[len(prefix) + 1 :]
            sub_obj = resolve_dot_path(parent_dict or node, sub_ns)
            val = resolve_dot_path(sub_obj, key) if isinstance(sub_obj, dict) else None
        else:
            val = None
        if isinstance(val, str) and val.strip():
            ref_h2_texts.append(re.sub(r'\{[^}]+\}', '10', val.strip()))

    if not ref_h2_texts:
        for g_key in ('guide', 'rulesGuide', 'odds'):
            g_obj = node.get(g_key)
            if isinstance(g_obj, dict):
                for k, v in g_obj.items():
                    if isinstance(v, str) and (k == 'title' or k.endswith('Title') or k.endswith('Heading')):
                        if k == 'tableTitle' and 'title' in g_obj:
                            continue
                        ref_h2_texts.append(v.strip())

    return toolpage_h2s, ref_h2_texts


def _check_7_core_positions(
    target: TargetInfo,
    loc: str,
    node: dict[str, Any],
    eff_use_cases: list[Any] | None,
    primary: str,
    secondary: list[str],
    all_h2s: list[str],
    result: ValidationResult,
) -> tuple[int, str, str, str]:
    """Validate Rule 2 (7 core keyword placement rules). Returns (da_vol, meta_title, meta_desc, direct_answer)."""
    h1_title = str(node.get('title') or '').strip()
    meta_title, meta_desc = get_meta_fields(node)
    direct_answer = str(node.get('directAnswer') or '').strip()
    faq = node.get('faq')

    # ① URL Slug (en only)
    if loc == 'en' and primary:
        slug_text = target.url_path.strip('/').replace('/', ' ').replace('-', ' ')
        p_spans = tokenize_with_spans(primary, 'en')
        p_content = [t for t, _, _ in p_spans if t not in STOPWORDS_EN]
        slug_tokens = [t for t, _, _ in tokenize_with_spans(slug_text, 'en')]
        if p_content:
            matched_slug = sum(1 for pt in p_content if any(token_matches(pt, st, 'en') for st in slug_tokens))
            needed_slug = math.ceil(len(p_content) * 0.6) if len(p_content) >= 2 else 1
            if matched_slug < needed_slug and not find_keyword_spans(primary, slug_text, 'en'):
                result.add('ERROR', target.key, 'en', 'pos-1-url-slug', f'URL path "{target.url_path}" does not contain primary "{primary}" or its core stems')

    # ② meta.title
    if not meta_title:
        result.add('ERROR', target.key, loc, 'meta-title-empty', 'meta.title is empty')
    else:
        if len(meta_title) > 60:
            result.add('ERROR', target.key, loc, 'pos-2-meta-title-len', f'meta.title length {len(meta_title)} > 60')
        if primary:
            mt_matches = find_keyword_spans(primary, meta_title, loc)
            if not mt_matches:
                result.add('ERROR', target.key, loc, 'pos-2-meta-title-primary', f'meta.title does not contain primary "{primary}"')
            else:
                front_limit = int(len(meta_title) * 0.55)
                if mt_matches[0][0] > front_limit:
                    result.add('ERROR', target.key, loc, 'pos-2-meta-title-front', f'primary starts at char {mt_matches[0][0]} in meta.title (must be <= {front_limit})')
        if secondary:
            if not any(any(match_secondary_core(sec, meta_title, primary, loc)) for sec in secondary):
                result.add('ERROR', target.key, loc, 'pos-2-meta-title-secondary', 'meta.title must contain at least 1 secondary keyword or core stem')

    # ③ meta.description
    if not meta_desc:
        result.add('ERROR', target.key, loc, 'meta-desc-empty', 'meta.description is empty')
    else:
        d_min, d_max, front_win = check_description_bounds(loc)
        if not (d_min <= len(meta_desc) <= d_max):
            result.add('ERROR', target.key, loc, 'pos-3-meta-desc-len', f'meta.description length {len(meta_desc)} outside [{d_min}, {d_max}]')
        if primary and not find_keyword_spans(primary, meta_desc[:front_win], loc):
            result.add('ERROR', target.key, loc, 'pos-3-meta-desc-front', f'meta.description first {front_win} chars must contain primary "{primary}"')
        if secondary:
            sec_hits_desc = sum(1 for sec in secondary if any(match_secondary_core(sec, meta_desc, primary, loc)))
            if sec_hits_desc == 0:
                result.add('ERROR', target.key, loc, 'pos-3-meta-desc-secondary', 'meta.description must contain at least 1 secondary keyword')
            elif sec_hits_desc > 2:
                result.add('WARN', target.key, loc, 'pos-3-meta-desc-secondary-many', f'meta.description matches {sec_hits_desc} secondary keywords (1-2 recommended)')

    # ④ H1 (title)
    if not h1_title:
        result.add('ERROR', target.key, loc, 'h1-empty', 'title (H1) is empty')
    elif primary and not find_keyword_spans(primary, h1_title, loc):
        result.add('ERROR', target.key, loc, 'pos-4-h1-primary', f'H1 title "{h1_title}" must contain primary "{primary}"')

    # ⑤ directAnswer
    da_vol = measure_volume(direct_answer, loc)
    da_min, da_max = check_volume_bounds(da_vol, loc, 'directAnswer')
    if not direct_answer:
        result.add('ERROR', target.key, loc, 'directAnswer-empty', 'directAnswer is empty')
    else:
        if not (da_min <= da_vol <= da_max):
            unit = 'chars' if loc in COMPACT_SCRIPT_LOCALES else 'words'
            result.add('ERROR', target.key, loc, 'pos-5-directAnswer-len', f'directAnswer volume {da_vol} {unit} outside [{da_min}, {da_max}]')
        da_s1 = first_sentence(direct_answer)
        if primary and not find_keyword_spans(primary, da_s1, loc):
            result.add('ERROR', target.key, loc, 'pos-5-directAnswer-first-sent', f'directAnswer first sentence must contain primary "{primary}"')

    # ⑥ H2 coverage
    if primary:
        h2_kw_hits = sum(
            1 for h2 in all_h2s
            if find_keyword_spans(primary, h2, loc)
            or any(any(match_secondary_core(sec, h2, primary, loc)) for sec in secondary)
        )
        if h2_kw_hits < 2:
            result.add('ERROR', target.key, loc, 'pos-6-h2-coverage', f'Only {h2_kw_hits} H2 headings contain primary/core secondary (requires >= 2)')

    # ⑦ useCases & faq secondary keyword coverage
    if secondary:
        uc_titles = [str(u.get('title', '')) for u in (eff_use_cases or []) if isinstance(u, dict)]
        uc_descs = [str(u.get('description', '')) for u in (eff_use_cases or []) if isinstance(u, dict)]
        faq_qs = [str(f.get('question', '')) for f in (faq or []) if isinstance(f, dict)]
        faq_as = [str(f.get('answer', '')) for f in (faq or []) if isinstance(f, dict)]

        for sec in secondary:
            if any(any(match_secondary_core(sec, txt, primary, loc, require_all_distinctive=True)) for txt in (uc_titles + faq_qs)):
                continue
            if any(any(match_secondary_core(sec, txt, primary, loc, require_all_distinctive=True)) for txt in (uc_descs + faq_as)):
                result.add('WARN', target.key, loc, 'pos-7-secondary-body-only', f'Secondary keyword "{sec}" appears only in description/answer (prefer faq[].question or useCases[].title)')
            else:
                result.add('ERROR', target.key, loc, 'pos-7-secondary-missing', f'Secondary keyword "{sec}" not covered in useCases or faq')

    return da_vol, meta_title, meta_desc, direct_answer


def _check_volume_and_density(
    target: TargetInfo,
    loc: str,
    node: dict[str, Any],
    eff_use_cases: list[Any] | None,
    toolpage_h2s: list[str],
    ref_segments: list[str],
    primary: str,
    result: ValidationResult,
) -> tuple[int, str, int, float]:
    """Validate Rule 3: visible text volume bounds and primary keyword count/density."""
    h1_title = str(node.get('title') or '').strip()
    subtitle = str(node.get('subtitle') or '').strip()
    direct_answer = str(node.get('directAnswer') or '').strip()
    quick_facts = node.get('quickFacts')
    how_to = node.get('howTo')
    faq = node.get('faq')

    segments: list[str] = [h1_title, subtitle, *toolpage_h2s, direct_answer]
    for qf in (quick_facts if isinstance(quick_facts, list) else []):
        if isinstance(qf, dict):
            segments.extend([str(qf.get('label', '')), str(qf.get('value', ''))])
    for step in (how_to if isinstance(how_to, list) else []):
        if isinstance(step, dict):
            segments.extend([str(step.get('title', '')), str(step.get('description', ''))])
    for uc in (eff_use_cases if isinstance(eff_use_cases, list) else []):
        if isinstance(uc, dict):
            segments.extend([str(uc.get('title', '')), str(uc.get('description', ''))])
    for item in (faq if isinstance(faq, list) else []):
        if isinstance(item, dict):
            segments.extend([str(item.get('question', '')), str(item.get('answer', ''))])
    segments.extend(ref_segments)

    clean_segments = [s for s in segments if s and s.strip()]
    total_vol = measure_volume(' '.join(clean_segments), loc)
    vol_min, vol_max = check_volume_bounds(total_vol, loc, 'page')
    unit = 'chars' if loc in COMPACT_SCRIPT_LOCALES else 'words'
    if not (vol_min <= total_vol <= vol_max):
        result.add('ERROR', target.key, loc, 'volume-page-range', f'Full-page explanatory volume {total_vol} {unit} outside [{vol_min}, {vol_max}]')

    kw_count = 0
    density = 0.0
    if primary:
        kw_count = count_keyword_in_segments(primary, clean_segments, loc)
        if total_vol > 0:
            if loc in COMPACT_SCRIPT_LOCALES:
                kw_len = len(re.sub(r'\s+', '', primary))
            else:
                kw_len = max(1, len([t for t in primary.split() if any(ch.isalnum() for ch in t)]))
            density = (kw_count * kw_len) / total_vol * 100.0

        if kw_count < 4:
            result.add('ERROR', target.key, loc, 'keyword-count-low', f'Primary keyword appears {kw_count} times (hard min >= 4, recommended 5-8)')
        elif (kw_count == 4 or kw_count > 8) and density <= 2.2:
            result.add('WARN', target.key, loc, 'keyword-count-warn', f'Primary keyword appears {kw_count} times (recommended 5-8)')

        if density > 2.2:
            result.add('ERROR', target.key, loc, 'keyword-density-high', f'Primary keyword density {density:.2f}% exceeds hard ceiling 2.20% (count={kw_count}, {unit}={total_vol})')
        elif density < 0.7:
            result.add('WARN', target.key, loc, 'keyword-density-low', f'Primary keyword density {density:.2f}% below 0.70% (recommended 0.8%-1.5%)')

    return total_vol, unit, kw_count, density


def _check_geo_standards(
    target: TargetInfo,
    loc: str,
    node: dict[str, Any],
    ref_segments: list[str],
    primary: str,
    result: ValidationResult,
) -> None:
    """Validate Rule 4 (#1 & #2): self-contained first sentences, quantitative params, algorithm & local privacy."""
    name = str(node.get('name') or '').strip()
    direct_answer = str(node.get('directAnswer') or '').strip()
    quick_facts = node.get('quickFacts')
    faq = node.get('faq')

    bad_pats = [re.compile(r'^(?:' + '|'.join(BAD_FIRST_SENTENCE_PATTERNS.get(loc, [])) + r')', re.I)]
    name_norm = normalize_base(name, loc).strip()
    p_norm_check = normalize_base(primary, loc).strip()

    def check_self_contained(text: str, field_label: str) -> None:
        if not text.strip():
            return
        fs = first_sentence(text)
        fs_norm = normalize_base(fs, loc).strip()
        starts_with_title = (name_norm and fs_norm.startswith(name_norm)) or (p_norm_check and fs_norm.startswith(p_norm_check))
        if not starts_with_title:
            for pat in bad_pats:
                if pat.match(fs):
                    result.add('ERROR', target.key, loc, 'geo-self-contained-first-sent', f'{field_label} opens with non-self-contained reference: "{fs[:70]}"')
                    return
        s2 = second_sentence_after_polarity(text)
        if s2:
            s2_norm = normalize_base(s2, loc).strip()
            s2_starts_title = (name_norm and s2_norm.startswith(name_norm)) or (p_norm_check and s2_norm.startswith(p_norm_check))
            if not s2_starts_title:
                for pat in bad_pats:
                    if pat.match(s2):
                        result.add('WARN', target.key, loc, 'geo-self-contained-second-sent', f'{field_label} follow-up sentence after short Yes/No opens with "{s2[:70]}"')
                        return

    check_self_contained(direct_answer, 'directAnswer')
    if isinstance(faq, list):
        for idx_f, item in enumerate(faq):
            if isinstance(item, dict):
                check_self_contained(str(item.get('answer', '')), f'faq[{idx_f}].answer')

    quant_blob = direct_answer + ' ' + ' '.join(
        str(q.get('value', '')) for q in (quick_facts or []) if isinstance(q, dict)
    )
    geo_blob = quant_blob + ' ' + ' '.join(
        f"{f.get('question', '')} {f.get('answer', '')}" for f in (faq or []) if isinstance(f, dict)
    ) + ' ' + ' '.join(ref_segments)

    if not re.search(r'[\d\u0660-\u0669\u0e50-\u0e59]', quant_blob):
        result.add('ERROR', target.key, loc, 'geo-quantitative-params', 'directAnswer and quickFacts lack quantitative digits (\\d+)')
    if not ALGORITHM_PATTERN.search(geo_blob):
        result.add('ERROR', target.key, loc, 'geo-algorithm-mechanism', 'No explicit algorithm / sampling / probability mechanism detected in GEO text')
    if not PRIVACY_PATTERN.search(geo_blob):
        result.add('ERROR', target.key, loc, 'geo-zero-upload-boundary', 'No browser-local / zero-upload privacy boundary statement detected')


def validate_target(
    root: Path,
    target: TargetInfo,
    result: ValidationResult,
    *,
    strict_new: bool = True,
) -> None:
    """Run full SEO & GEO strict validation on a single target across all 17 locales + TSX."""
    ref_files = audit_tsx_for_target(root, target, result, strict_new=strict_new)
    ref_h2_pairs = extract_reference_h2_keys(ref_files)

    en_node, en_parent, en_path, en_fmt = load_target_locale_payload(root, target, 'en')
    for fe in en_fmt:
        result.add('ERROR', target.key, 'en', 'json-format', f'{en_path}: {fe}')
    if en_node is None:
        result.add('ERROR', target.key, 'en', 'locale-missing', f'Missing English JSON node for {target.key}')
        return

    shared_toolpage: dict[str, dict[str, str]] = {}
    for loc in LOCALES:
        sp = root / 'src' / 'messages' / 'tools' / f'{loc}.json'
        try:
            shared_toolpage[loc] = json.loads(sp.read_text(encoding='utf-8')).get('toolPage', {}) if sp.exists() else {}
        except Exception:
            shared_toolpage[loc] = {}

    en_seo = en_node.get('seoKeywords')
    en_keywords_norm: set[str] = set()
    if isinstance(en_seo, dict):
        if isinstance(en_seo.get('primary'), str):
            en_keywords_norm.add(normalize_base(en_seo['primary'], 'en').strip())
        if isinstance(en_seo.get('secondary'), list):
            en_keywords_norm.update(normalize_base(s, 'en').strip() for s in en_seo['secondary'] if isinstance(s, str))

    sub_keys_to_skip: set[str] = set()
    if en_parent:
        for k, v in en_parent.items():
            if isinstance(v, dict) and k not in _SYSTEM_TOP_KEYS and k not in ('guide', 'rulesGuide', 'odds'):
                if any(x in v for x in ('metaTitle', 'meta', 'directAnswer', 'seoKeywords', 'howTo')):
                    sub_keys_to_skip.add(k)

    target_metrics: dict[str, Any] = {}
    for loc in LOCALES:
        node, parent_dict, file_path, fmt_errs = load_target_locale_payload(root, target, loc)
        for fe in fmt_errs:
            result.add('ERROR', target.key, loc, 'json-format', f'{file_path}: {fe}')
        if node is None:
            result.add('ERROR', target.key, loc, 'locale-missing', f'Missing JSON node for {target.key} ({loc})')
            continue

        primary, secondary, eff_use_cases = _check_structure_and_keywords(
            target, loc, node, en_node, parent_dict, en_keywords_norm, result
        )
        toolpage_h2s, ref_h2s = _resolve_effective_h2s(
            target, loc, node, parent_dict, shared_toolpage.get(loc, {}), ref_h2_pairs
        )
        da_vol, meta_title, meta_desc, _ = _check_7_core_positions(
            target, loc, node, eff_use_cases, primary, secondary, toolpage_h2s + ref_h2s, result
        )
        ref_segments = extract_reference_texts_from_json(node, sub_keys_to_skip, include_ui_guide=True)
        total_vol, unit, kw_count, density = _check_volume_and_density(
            target, loc, node, eff_use_cases, toolpage_h2s, ref_segments, primary, result
        )
        _check_geo_standards(target, loc, node, ref_segments, primary, result)

        target_metrics[loc] = {
            'metaTitleLen': len(meta_title),
            'metaDescLen': len(meta_desc),
            'directAnswerVol': da_vol,
            'pageVol': total_vol,
            'unit': unit,
            'primaryCount': kw_count,
            'densityPct': round(density, 2),
        }

    result.metrics[target.key] = target_metrics


# ---------------------------------------------------------------------------
# Baseline Structural Inspection (--structural)
# ---------------------------------------------------------------------------

def run_structural_checks(
    root: Path,
    tools: list[dict[str, Any]],
    registry: dict[str, TargetInfo],
    result: ValidationResult,
) -> None:
    """Full-site 17-locale JSON alignment, tools.ts integrity, and TSX redline checks."""
    # 1. tools.ts order & uniqueness
    ids = [t['id'] for t in tools]
    if tuple(ids[:8]) != EXPECTED_FIRST_8_TOOLS:
        result.add(
            'ERROR',
            'tools.ts',
            'structural',
            'all-tools-first-8',
            f'ALL_TOOLS first 8 order mutated: expected {list(EXPECTED_FIRST_8_TOOLS)}, got {ids[:8]}',
        )
    if len(ids) != len(set(ids)):
        result.add('ERROR', 'tools.ts', 'structural', 'duplicate-tool-id', 'Duplicate tool id in tools.ts')
    non_home_slugs = [t['slug'] for t in tools if t['slug']]
    if len(non_home_slugs) != len(set(non_home_slugs)):
        result.add('ERROR', 'tools.ts', 'structural', 'duplicate-slug', 'Duplicate slug in tools.ts')

    id_set = set(ids)
    for t in tools:
        for rel_id in t['related']:
            if rel_id not in id_set:
                result.add('ERROR', t['id'], 'structural', 'invalid-related-id', f'related tool "{rel_id}" not in ALL_TOOLS')
        if t['slug'] and not re.match(r'^[a-z0-9-]+$', t['slug']):
            result.add('ERROR', t['id'], 'structural', 'invalid-slug-format', f'slug "{t["slug"]}" must be lowercase kebab-case')
        if t['slug'] and not (root / 'src' / 'app' / '[locale]' / t['slug'] / 'page.tsx').exists():
            result.add('ERROR', t['id'], 'structural', 'missing-page-tsx', f'Missing src/app/[locale]/{t["slug"]}/page.tsx')

    # 2. src/messages/<locale>.json common.toolNames & src/messages/tools/<locale>.json
    en_shared_path = root / 'src' / 'messages' / 'tools' / 'en.json'
    en_shared = json.loads(en_shared_path.read_text(encoding='utf-8'))
    for loc in LOCALES:
        # Main message file
        main_p = root / 'src' / 'messages' / f'{loc}.json'
        if not main_p.exists():
            result.add('ERROR', 'messages', loc, 'missing-main-json', f'Missing {main_p.relative_to(root)}')
        else:
            try:
                main_d = json.loads(main_p.read_text(encoding='utf-8'))
                tool_names = set(main_d.get('common', {}).get('toolNames', {}).keys())
                missing_names = id_set - tool_names
                if missing_names:
                    result.add('ERROR', 'messages', loc, 'missing-tool-names', f'common.toolNames missing {sorted(missing_names)} (run sync-tool-names.py)')
            except Exception as exc:
                result.add('ERROR', 'messages', loc, 'invalid-main-json', f'{main_p.name}: {exc}')

        # Shared tools/<locale>.json
        sp = root / 'src' / 'messages' / 'tools' / f'{loc}.json'
        if not sp.exists():
            result.add('ERROR', 'tools-shared', loc, 'missing-shared-tools-json', f'Missing {sp.relative_to(root)}')
        else:
            for fe in check_json_format(sp):
                result.add('ERROR', 'tools-shared', loc, 'json-format', f'{sp.relative_to(root)}: {fe}')
            try:
                sp_d = json.loads(sp.read_text(encoding='utf-8'))
                if loc != 'en':
                    s_errs, i_errs = diff_structure_and_icu(en_shared, sp_d)
                    for se in s_errs:
                        result.add('ERROR', 'tools-shared', loc, 'key-alignment', se)
                    for ie in i_errs:
                        result.add('ERROR', 'tools-shared', loc, 'icu-placeholder', ie)
            except Exception:
                pass

    # 3. All 88 per-tool directories x 17 locales
    tools_msg_dir = root / 'src' / 'messages' / 'tools'
    per_tool_dirs = sorted(p for p in tools_msg_dir.iterdir() if p.is_dir())
    for t in tools:
        if t['id'] != 'groupGenerator' and not (tools_msg_dir / t['id'] / 'en.json').exists():
            result.add('ERROR', t['id'], 'en', 'missing-tool-messages', f'Missing src/messages/tools/{t["id"]}/en.json')

    for tool_dir in per_tool_dirs:
        tid = tool_dir.name
        en_p = tool_dir / 'en.json'
        if not en_p.exists():
            result.add('ERROR', tid, 'en', 'missing-en-json', f'Missing {en_p.relative_to(root)}')
            continue
        for fe in check_json_format(en_p):
            result.add('ERROR', tid, 'en', 'json-format', f'{en_p.relative_to(root)}: {fe}')
        try:
            en_d = json.loads(en_p.read_text(encoding='utf-8'))
        except Exception:
            continue

        for loc in LOCALES[1:]:
            lp = tool_dir / f'{loc}.json'
            if not lp.exists():
                result.add('ERROR', tid, loc, 'missing-locale-json', f'Missing {lp.relative_to(root)}')
                continue
            for fe in check_json_format(lp):
                result.add('ERROR', tid, loc, 'json-format', f'{lp.relative_to(root)}: {fe}')
            try:
                loc_d = json.loads(lp.read_text(encoding='utf-8'))
            except Exception:
                continue
            s_errs, i_errs = diff_structure_and_icu(
                en_d,
                loc_d,
                allow_ui_wordbank_len=True,
                allow_secondary_len=True,
            )
            for se in s_errs:
                result.add('ERROR', tid, loc, 'key-alignment', se)
            for ie in i_errs:
                result.add('ERROR', tid, loc, 'icu-placeholder', ie)

    # 4. TSX / Utils engineering redlines across all tool pages & components
    scan_roots = [
        root / 'src' / 'app' / '[locale]',
        root / 'src' / 'components' / 'tools',
        root / 'src' / 'utils',
    ]
    exempt_files = {
        (root / 'src' / 'utils' / 'random.ts').resolve(),
        (root / 'src' / 'utils' / 'groupGenerator.ts').resolve(),
        (root / 'src' / 'utils' / 'privateHash.ts').resolve(),
    }
    for base_dir in scan_roots:
        for ts_file in sorted(list(base_dir.rglob('*.ts')) + list(base_dir.rglob('*.tsx'))):
            resolved = ts_file.resolve()
            if resolved in exempt_files:
                continue
            rel_f = ts_file.relative_to(root)
            code = strip_js_comments(ts_file.read_text(encoding='utf-8'))
            if re.search(r'\bMath\.random\b', code):
                result.add('ERROR', 'tsx-redlines', 'structural', 'no-math-random', f'{rel_f} uses Math.random')
            if re.search(r"from\s+['\"](?:next/link|@/i18n/navigation)['\"]", code):
                result.add('ERROR', 'tsx-redlines', 'structural', 'localized-link-only', f"{rel_f} imports from 'next/link' or '@/i18n/navigation'")
            if re.search(r'(?:window\.)?location\.hash\s*=', code):
                result.add('ERROR', 'tsx-redlines', 'structural', 'private-hash-only', f'{rel_f} assigns location.hash directly')
            if 'src/components/tools/' in ts_file.as_posix() and re.search(r"^\s*['\"]use client['\"]", code):
                for ut_m in re.finditer(r"useTranslations\(\s*([^)]+)\s*\)", code):
                    arg = ut_m.group(1)
                    if 'tools.' in arg and '.ui' not in arg:
                        result.add('ERROR', 'tsx-redlines', 'structural', 'client-ui-namespace-only', f'{rel_f} calls useTranslations({arg}) without .ui')
            if ts_file.suffix == '.tsx' and 'src/components/tools/' in ts_file.as_posix() and re.search(r'<table\b', code) and 'overflow-x-auto' not in code:
                result.add('WARN', 'tsx-redlines', 'structural', 'table-overflow-x-auto', f'{rel_f} contains <table> without overflow-x-auto')


# ---------------------------------------------------------------------------
# Auto-discovery & CLI
# ---------------------------------------------------------------------------

def discover_new_standard_targets(root: Path, registry: dict[str, TargetInfo]) -> list[str]:
    """Scan all en.json files for tools or subpages containing `seoKeywords`."""
    found: list[str] = []
    tools_dir = root / 'src' / 'messages' / 'tools'
    for tool_dir in sorted(p for p in tools_dir.iterdir() if p.is_dir()):
        en_path = tool_dir / 'en.json'
        if not en_path.exists():
            continue
        try:
            data = json.loads(en_path.read_text(encoding='utf-8'))
        except Exception:
            continue
        tid = tool_dir.name
        if 'seoKeywords' in data and tid in registry:
            found.append(tid)
        for k, v in data.items():
            if isinstance(v, dict) and k not in _SYSTEM_TOP_KEYS and 'seoKeywords' in v:
                found.append(f'{tid}.{k}')
    return found


def print_human_report(result: ValidationResult, checked_targets: list[str], ran_structural: bool) -> None:
    grouped: dict[tuple[str, str], list[Issue]] = {}
    for issue in result.issues:
        grouped.setdefault((issue.target, issue.locale), []).append(issue)

    if not grouped:
        print('PASS: 0 errors, 0 warnings.')
    else:
        for (target, locale), items in sorted(grouped.items()):
            print(f'\n[{target}] ({locale})')
            for item in items:
                print(f'  [{item.severity}] ({item.rule}) {item.message}')

    if result.metrics:
        print('\n--- Metrics Summary (en / zh / ar / de / ja / ko / th sample) ---')
        sample_locs = ('en', 'zh', 'ar', 'de', 'ja', 'ko', 'th')
        for t_key, locs in result.metrics.items():
            print(f'Target: {t_key}')
            for loc in sample_locs:
                m = locs.get(loc)
                if not m:
                    continue
                print(
                    f"  {loc:4s}: title={m['metaTitleLen']:2d}, desc={m['metaDescLen']:3d}, "
                    f"DA={m['directAnswerVol']:3d} {m['unit']}, "
                    f"page={m['pageVol']:4d} {m['unit']}, "
                    f"kw={m['primaryCount']:2d} ({m['densityPct']:.2f}%)"
                )

    print('\n=== Summary ===')
    if checked_targets:
        print(f'Targets checked ({len(checked_targets)}): {", ".join(checked_targets)}')
    else:
        print('Targets checked (0): none')
    if ran_structural:
        print('Structural inspection: enabled')
    print(f'Total Errors: {result.error_count} | Total Warnings: {result.warn_count}')


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description='Validate SEO & GEO quality gates for randomgroup across 17 locales and TSX components.'
    )
    parser.add_argument(
        '--tools',
        action='append',
        default=[],
        help='Comma-separated tool IDs or subpage keys (e.g. rockPaperScissors,numberGenerator.sixDigit)',
    )
    parser.add_argument(
        '--all-new',
        action='store_true',
        help='Auto-scan all tools/subpages with seoKeywords in en.json (default if --tools/--structural omitted)',
    )
    parser.add_argument(
        '--structural',
        action='store_true',
        help='Run baseline structural checks across all 17-locale tool JSONs and TSX redlines',
    )
    parser.add_argument(
        '--json',
        action='store_true',
        help='Output structured JSON report',
    )
    parser.add_argument(
        '--root',
        default=None,
        help='Optional path to randomgroup repository root',
    )

    args = parser.parse_args(argv)
    root = find_repo_root(args.root)
    registry, tools, _ = build_target_registry(root)

    explicit_tools: list[str] = []
    for entry in args.tools:
        for item in entry.split(','):
            cleaned = item.strip()
            if cleaned and cleaned not in explicit_tools:
                explicit_tools.append(cleaned)

    run_all_new = args.all_new or (not explicit_tools and not args.structural)
    run_structural = args.structural

    result = ValidationResult()
    checked_targets: list[str] = []

    if run_structural:
        run_structural_checks(root, tools, registry, result)

    targets_to_check: list[str] = list(explicit_tools)
    if run_all_new:
        for t_key in discover_new_standard_targets(root, registry):
            if t_key not in targets_to_check:
                targets_to_check.append(t_key)

    for t_key in targets_to_check:
        if t_key not in registry:
            result.add('ERROR', t_key, 'config', 'unknown-target', f'Target "{t_key}" not found in src/config/tools.ts or subpage routes')
            checked_targets.append(t_key)
            continue
        validate_target(root, registry[t_key], result, strict_new=True)
        checked_targets.append(t_key)

    if args.json:
        payload = {
            'targetsChecked': checked_targets,
            'structural': run_structural,
            'summary': {
                'errors': result.error_count,
                'warnings': result.warn_count,
                'passed': result.error_count == 0,
            },
            'metrics': result.metrics,
            'issues': [asdict(i) for i in result.issues],
        }
        print(json.dumps(payload, ensure_ascii=False, indent=2))
    else:
        if run_all_new and not targets_to_check and not run_structural:
            print('Info: No tools or subpages with `seoKeywords` found in en.json yet.')
        print_human_report(result, checked_targets, run_structural)

    return 1 if result.error_count > 0 else 0


if __name__ == '__main__':
    sys.exit(main())
