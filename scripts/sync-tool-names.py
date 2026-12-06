#!/usr/bin/env python3
"""
把 src/messages/tools/<locale>.json 中各工具的 name 与分类名同步到
src/messages/<locale>.json 的 common.toolNames / common.toolCategories / common.toolCategoriesNav
（页眉、页脚等客户端组件使用）。

只做文本级插入/替换，不重新格式化原文件，避免产生无关 diff。
用法：python3 scripts/sync-tool-names.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MESSAGES = ROOT / 'src' / 'messages'


def load(path: Path) -> dict:
    return json.loads(path.read_text(encoding='utf-8'))


def tool_name(tool_id: str, locale: str) -> str | None:
    """优先读工具独立文案 tools/<id>/<locale>.json，其次读共享文案 tools/<locale>.json"""
    own = MESSAGES / 'tools' / tool_id / f'{locale}.json'
    if own.exists():
        return load(own).get('name')
    shared = MESSAGES / 'tools' / f'{locale}.json'
    if shared.exists():
        return load(shared).get('tools', {}).get(tool_id, {}).get('name')
    return None


def tool_names(locale: str) -> dict:
    shared_ids = list(load(MESSAGES / 'tools' / 'en.json')['tools'].keys())
    own_ids = sorted(p.name for p in (MESSAGES / 'tools').iterdir() if p.is_dir())
    names = {}
    for tool_id in shared_ids + own_ids:
        name = tool_name(tool_id, locale) or tool_name(tool_id, 'en')
        if name:
            names[tool_id] = name
    return names


def category_names(locale: str, field: str = 'categories') -> dict:
    """field: categories（完整分类名）或 categoriesNav（顶部导航用的短名称）"""
    english = load(MESSAGES / 'tools' / 'en.json')['toolsIndex'][field]
    localized_path = MESSAGES / 'tools' / f'{locale}.json'
    localized = load(localized_path).get('toolsIndex', {}).get(field, {}) if localized_path.exists() else {}
    return {key: localized.get(key, value) for key, value in english.items()}


def render_block(key: str, names: dict, indent: str, newline: str) -> str:
    inner = indent + '  '
    lines = [f'{inner}{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in names.items()]
    return f'{indent}"{key}": {{{newline}' + f',{newline}'.join(lines) + f'{newline}{indent}}}'


def upsert(text: str, key: str, names: dict, newline: str, path: Path) -> str:
    existing = re.search(rf'^([ \t]*)"{key}": \{{[^{{}}]*\}}', text, re.M)
    if existing:
        return text[: existing.start()] + render_block(key, names, existing.group(1), newline) + text[existing.end():]
    # 插入到 common.nav 块之后
    nav = re.search(r'("common": \{\s*\n)([ \t]*)"nav": \{[^{}]*\}', text)
    if not nav:
        raise SystemExit(f'{path.name}: common.nav not found')
    return text[: nav.end()] + ',' + newline + render_block(key, names, nav.group(2), newline) + text[nav.end():]


def sync(path: Path) -> None:
    locale = path.stem
    # 按字节读写，保留原文件的换行符（部分文件为 CRLF）
    text = path.read_bytes().decode('utf-8')
    newline = '\r\n' if '\r\n' in text else '\n'
    names = tool_names(locale)

    # 先处理分类名再处理工具名：新插入时 toolNames 会排在 toolCategories 前面
    text = upsert(text, 'toolCategoriesNav', category_names(locale, 'categoriesNav'), newline, path)
    text = upsert(text, 'toolCategories', category_names(locale), newline, path)
    text = upsert(text, 'toolNames', names, newline, path)

    json.loads(text)  # 校验
    path.write_bytes(text.encode('utf-8'))
    print(f'{path.name}: {names}')


if __name__ == '__main__':
    for file in sorted(MESSAGES.glob('*.json')):
        sync(file)
