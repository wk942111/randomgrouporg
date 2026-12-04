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


def tool_names(locale: str) -> dict:
    english = load(MESSAGES / 'tools' / 'en.json')['tools']
    localized_path = MESSAGES / 'tools' / f'{locale}.json'
    localized = load(localized_path)['tools'] if localized_path.exists() else {}
    return {
        tool_id: localized.get(tool_id, {}).get('name', value['name'])
        for tool_id, value in english.items()
    }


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
