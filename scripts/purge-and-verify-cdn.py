#!/usr/bin/env python3
"""
Purge Cloudflare cache for randomgroup.org and verify real unparameterized URLs
(HTML + extracted /_next/static/css/*.css + 404 static asset Cache-Control)
using an iPhone Safari mobile User-Agent.

Zero third-party dependencies (Python 3 stdlib only). Never prints secrets.
"""

from __future__ import annotations

import argparse
import gzip
import json
import os
import re
import ssl
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Dict, List, Optional, Sequence, Tuple

DEFAULT_BASE_URL = "https://randomgroup.org"
DEFAULT_PATHS = [
    "/",
    "/zh",
    "/es",
    "/ar",
    "/tools",
    "/dice-roller",
    "/random-number-generator",
]
DEFAULT_ENV_FILES = [
    Path.home() / ".secrets" / "randomgroup-cloudflare.env",
    Path.home() / ".secrets" / "cloudflare.env.deploy",
]
IPHONE_SAFARI_UA = (
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) "
    "AppleWebKit/605.1.15 (KHTML, like Gecko) "
    "Version/17.5 Mobile/15E148 Safari/604.1"
)
FAKE_CSS_PATH = "/_next/static/css/nonexistent-cdn-verify.css"
CSS_LINK_RE = re.compile(r"/_next/static/css/[A-Za-z0-9._-]+\.css")
MAX_AGE_RE = re.compile(r"(?<![a-zA-Z0-9_-])max-age\s*=\s*(\d+)", re.IGNORECASE)
SYSTEM_CA_CANDIDATES = (
    "/etc/ssl/cert.pem",
    "/etc/ssl/certs/ca-certificates.crt",
    "/etc/pki/tls/certs/ca-bundle.crt",
)


def build_ssl_context() -> ssl.SSLContext:
    """Create a verified SSLContext, falling back to system CA bundles on macOS framework Python."""
    defaults = ssl.get_default_verify_paths()
    if defaults.cafile or defaults.capath:
        return ssl.create_default_context()
    for cafile in SYSTEM_CA_CANDIDATES:
        if os.path.isfile(cafile):
            return ssl.create_default_context(cafile=cafile)
    return ssl.create_default_context()


SSL_CONTEXT = build_ssl_context()


def parse_env_file(path: Path) -> Dict[str, str]:
    values: Dict[str, str] = {}
    if not path.is_file():
        return values
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("export "):
            line = line[len("export ") :].strip()
        if "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip()
        if len(val) >= 2 and val[0] == val[-1] and val[0] in ("'", '"'):
            val = val[1:-1]
        if key:
            values[key] = val
    return values


def load_cf_credentials(
    env_file_arg: Optional[str],
) -> Tuple[Optional[str], Optional[str], Optional[str]]:
    """Return (zone_id, api_token, source_description). Never exposes token."""
    env_vars: Dict[str, str] = {}
    source: Optional[str] = None

    explicit_env = env_file_arg or os.environ.get("CF_ENV_FILE")
    if explicit_env:
        candidate = Path(explicit_env).expanduser()
        if not candidate.is_file():
            raise FileNotFoundError(f"Specified env file not found: {candidate}")
        env_vars = parse_env_file(candidate)
        source = str(candidate)
    else:
        for candidate in DEFAULT_ENV_FILES:
            if candidate.is_file():
                env_vars = parse_env_file(candidate)
                source = str(candidate)
                break

    def get_val(*keys: str) -> Optional[str]:
        for k in keys:
            v = env_vars.get(k) or os.environ.get(k)
            if v and v.strip():
                return v.strip()
        return None

    zone_id = get_val("CF_ZONE_ID", "CLOUDFLARE_ZONE_ID")
    api_token = get_val("CF_API_TOKEN", "CLOUDFLARE_API_TOKEN")
    return zone_id, api_token, source


def cf_api_request(
    method: str,
    url: str,
    api_token: str,
    payload: Optional[dict] = None,
    timeout: int = 20,
) -> Tuple[int, dict]:
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {
        "Authorization": f"Bearer {api_token}",
        "Content-Type": "application/json",
        "Accept": "application/json",
    }
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout, context=SSL_CONTEXT) as resp:
            status = resp.getcode()
            body = resp.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as exc:
        status = exc.code
        body = exc.read().decode("utf-8", errors="replace")
    except urllib.error.URLError as exc:
        raise RuntimeError(f"Cloudflare API network error: {exc.reason}") from None

    try:
        parsed = json.loads(body) if body else {}
    except json.JSONDecodeError:
        parsed = {"success": False, "raw": body[:300]}
    return status, parsed


def lookup_zone_id(domain: str, api_token: str, timeout: int = 20) -> str:
    query = urllib.parse.urlencode({"name": domain})
    url = f"https://api.cloudflare.com/client/v4/zones?{query}"
    status, data = cf_api_request("GET", url, api_token, timeout=timeout)
    if status != 200 or not data.get("success"):
        errors = data.get("errors") or []
        raise RuntimeError(
            f"Failed to query Cloudflare zone for {domain} (HTTP {status}): {errors}"
        )
    results = data.get("result") or []
    if not results or not results[0].get("id"):
        raise RuntimeError(f"Cloudflare zone not found for domain: {domain}")
    return str(results[0]["id"])


def purge_cloudflare_cache(
    zone_id: str, api_token: str, timeout: int = 20
) -> None:
    url = f"https://api.cloudflare.com/client/v4/zones/{zone_id}/purge_cache"
    status, data = cf_api_request(
        "POST", url, api_token, payload={"purge_everything": True}, timeout=timeout
    )
    if status != 200 or data.get("success") is not True:
        errors = data.get("errors") or []
        raise RuntimeError(
            f"Cloudflare purge_everything failed (HTTP {status}): {errors}"
        )


def normalize_path(raw: str) -> str:
    item = raw.strip()
    if not item:
        return "/"
    if item.startswith("http://") or item.startswith("https://"):
        parsed = urllib.parse.urlparse(item)
        item = parsed.path or "/"
    # Strip accidental query string or fragment so we always test clean original URLs.
    item = item.split("?", 1)[0].split("#", 1)[0].strip()
    if not item.startswith("/"):
        item = "/" + item
    if len(item) > 1:
        item = item.rstrip("/")
    return item


def build_target_paths(extra_slugs: Sequence[str]) -> List[str]:
    seen = set()
    ordered: List[str] = []
    for raw in list(DEFAULT_PATHS) + list(extra_slugs):
        norm = normalize_path(raw)
        if norm not in seen:
            seen.add(norm)
            ordered.append(norm)
    return ordered


def http_get(
    url: str,
    accept: str,
    timeout: int = 20,
) -> Tuple[int, Dict[str, str], bytes]:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": IPHONE_SAFARI_UA,
            "Accept": accept,
            "Accept-Encoding": "gzip",
        },
        method="GET",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout, context=SSL_CONTEXT) as resp:
            status = resp.getcode()
            headers = {k.lower(): v for k, v in resp.headers.items()}
            raw = resp.read()
    except urllib.error.HTTPError as exc:
        status = exc.code
        headers = {k.lower(): v for k, v in exc.headers.items()} if exc.headers else {}
        raw = exc.read()
    except urllib.error.URLError as exc:
        raise RuntimeError(f"Network error fetching {url}: {exc.reason}") from None

    if headers.get("content-encoding", "").lower() == "gzip" and raw:
        try:
            raw = gzip.decompress(raw)
        except OSError:
            pass
    return status, headers, raw


def check_html_cache_control(cache_control: str) -> Optional[str]:
    if not cache_control:
        return None
    if re.search(r"(?<![a-zA-Z0-9_-])max-age\s*=\s*86400\b", cache_control, re.IGNORECASE):
        return f"forbidden max-age=86400 in Cache-Control: {cache_control!r}"
    for m in MAX_AGE_RE.finditer(cache_control):
        val = int(m.group(1))
        if val > 60:
            return f"HTML browser max-age={val} > 60 in Cache-Control: {cache_control!r}"
    return None


def check_404_cache_control(cache_control: str) -> Optional[str]:
    if not cache_control:
        return None
    lower = cache_control.lower()
    if "immutable" in lower:
        return f"forbidden 'immutable' on 404 response: {cache_control!r}"
    if re.search(r"(?<![a-zA-Z0-9_-])max-age\s*=\s*(?:86400|31536000)\b", lower):
        return f"forbidden long max-age on 404 response: {cache_control!r}"
    for m in MAX_AGE_RE.finditer(cache_control):
        val = int(m.group(1))
        if val > 60:
            return f"unexpected max-age={val} > 60 on 404 response: {cache_control!r}"
    return None


def verify_html_page(
    base_url: str,
    path: str,
    retries: int,
    timeout: int,
) -> Tuple[bool, str, List[str]]:
    url = f"{base_url}{path}"
    last_err = ""
    for attempt in range(1, retries + 1):
        try:
            status, headers, body = http_get(
                url,
                accept="text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                timeout=timeout,
            )
            cc = headers.get("cache-control", "")
            cf_status = headers.get("cf-cache-status", "-")
            if status != 200:
                last_err = f"HTTP {status} (expected 200), Cache-Control={cc!r}, CF={cf_status}"
            else:
                cc_err = check_html_cache_control(cc)
                if cc_err:
                    last_err = f"{cc_err}, CF={cf_status}"
                else:
                    html = body.decode("utf-8", errors="replace")
                    css_links = list(dict.fromkeys(CSS_LINK_RE.findall(html)))
                    if not css_links:
                        last_err = f"no /_next/static/css/*.css link found in HTML (CF={cf_status})"
                    else:
                        summary = (
                            f"[PASS] HTML {path} -> 200 | css={len(css_links)} "
                            f"| CF={cf_status} | Cache-Control={cc or '<none>'}"
                        )
                        return True, summary, css_links
        except Exception as exc:
            last_err = str(exc)

        if attempt < retries:
            time.sleep(2)

    return False, f"[FAIL] HTML {path} -> {last_err}", []


def verify_css_asset(
    base_url: str,
    css_path: str,
    retries: int,
    timeout: int,
) -> Tuple[bool, str]:
    url = f"{base_url}{css_path}"
    last_err = ""
    for attempt in range(1, retries + 1):
        try:
            status, headers, body = http_get(
                url,
                accept="text/css,*/*;q=0.1",
                timeout=timeout,
            )
            ct = headers.get("content-type", "")
            cc = headers.get("cache-control", "")
            cf_status = headers.get("cf-cache-status", "-")
            if status != 200:
                last_err = f"HTTP {status} (expected 200), Content-Type={ct!r}, CF={cf_status}"
            elif "text/css" not in ct.lower():
                last_err = (
                    f"HTTP 200 but Content-Type={ct!r} does not contain 'text/css' "
                    f"(CF={cf_status})"
                )
            else:
                summary = (
                    f"[PASS] CSS  {css_path} -> 200 | {ct} | {len(body)}B "
                    f"| CF={cf_status} | Cache-Control={cc or '<none>'}"
                )
                return True, summary
        except Exception as exc:
            last_err = str(exc)

        if attempt < retries:
            time.sleep(2)

    return False, f"[FAIL] CSS  {css_path} -> {last_err}"


def verify_fake_404_css(
    base_url: str,
    retries: int,
    timeout: int,
) -> Tuple[bool, str]:
    url = f"{base_url}{FAKE_CSS_PATH}"
    last_err = ""
    for attempt in range(1, retries + 1):
        try:
            status, headers, _ = http_get(
                url,
                accept="text/css,*/*;q=0.1",
                timeout=timeout,
            )
            cc = headers.get("cache-control", "")
            cf_status = headers.get("cf-cache-status", "-")
            if status != 404:
                last_err = f"HTTP {status} (expected 404), Cache-Control={cc!r}, CF={cf_status}"
            else:
                cc_err = check_404_cache_control(cc)
                if cc_err:
                    last_err = f"{cc_err}, CF={cf_status}"
                else:
                    summary = (
                        f"[PASS] 404  {FAKE_CSS_PATH} -> 404 "
                        f"| CF={cf_status} | Cache-Control={cc or '<none>'}"
                    )
                    return True, summary
        except Exception as exc:
            last_err = str(exc)

        if attempt < retries:
            time.sleep(2)

    return False, f"[FAIL] 404  {FAKE_CSS_PATH} -> {last_err}"


def parse_args(argv: Sequence[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description=(
            "Purge Cloudflare cache and verify unparameterized HTML, "
            "/_next/static/css/*.css assets, and 404 cache safety using iPhone Safari UA."
        )
    )
    parser.add_argument(
        "slugs",
        nargs="*",
        help="Additional page slugs/paths to verify (e.g. foo, /foo, /zh/foo).",
    )
    parser.add_argument(
        "--base-url",
        default=DEFAULT_BASE_URL,
        help=f"Target site origin (default: {DEFAULT_BASE_URL}).",
    )
    parser.add_argument(
        "--wait-seconds",
        type=float,
        default=5.0,
        help="Seconds to wait after Cloudflare cache purge before verification (default: 5).",
    )
    parser.add_argument(
        "--retries",
        type=int,
        default=3,
        help="Max attempts per HTTP verification check (default: 3).",
    )
    parser.add_argument(
        "--timeout",
        type=int,
        default=20,
        help="HTTP request timeout in seconds (default: 20).",
    )
    parser.add_argument(
        "--env-file",
        default=None,
        help="Path to Cloudflare env file (overrides CF_ENV_FILE and default ~/.secrets path).",
    )
    parser.add_argument(
        "--verify-only",
        action="store_true",
        help="Skip Cloudflare cache purge and run verification checks only.",
    )
    parser.add_argument(
        "--skip-404-check",
        action="store_true",
        help="Skip 404 static CSS probe.",
    )
    return parser.parse_args(argv)


def main(argv: Sequence[str]) -> int:
    args = parse_args(argv)
    base_url = args.base_url.rstrip("/")
    retries = max(1, args.retries)
    target_paths = build_target_paths(args.slugs)

    print(f"=== CDN Purge & Verify ({base_url}) ===")
    print(f"Targets ({len(target_paths)}): {', '.join(target_paths)}")

    # Step 1: Purge Cloudflare cache unless --verify-only
    if args.verify_only:
        print("[SKIP] --verify-only enabled; skipping Cloudflare cache purge.")
    else:
        try:
            zone_id, api_token, source = load_cf_credentials(args.env_file)
            if not api_token:
                print(
                    "[FAIL] Missing CF_API_TOKEN / CLOUDFLARE_API_TOKEN "
                    "(checked env file and process environment).",
                    file=sys.stderr,
                )
                return 1
            if not zone_id:
                host = urllib.parse.urlparse(base_url).hostname or "randomgroup.org"
                zone_id = lookup_zone_id(host, api_token, timeout=args.timeout)
            purge_cloudflare_cache(zone_id, api_token, timeout=args.timeout)
            zone_hint = f"{zone_id[:6]}...{zone_id[-4:]}" if len(zone_id) > 10 else zone_id
            src_hint = source or "environment"
            print(f"[PASS] Cloudflare purge_everything succeeded (zone={zone_hint}, source={src_hint}).")
        except Exception as exc:
            print(f"[FAIL] Cloudflare purge failed: {exc}", file=sys.stderr)
            return 1

        if args.wait_seconds > 0:
            print(f"[WAIT] Sleeping {args.wait_seconds:g}s for edge propagation...")
            time.sleep(args.wait_seconds)

    failures: List[str] = []
    discovered_css: List[str] = []
    seen_css = set()

    # Step 2: Verify HTML pages (unparameterized original URLs)
    print("\n--- HTML Checks (iPhone Safari UA) ---")
    for path in target_paths:
        ok, msg, css_links = verify_html_page(base_url, path, retries=retries, timeout=args.timeout)
        print(msg)
        if not ok:
            failures.append(msg)
        for css in css_links:
            if css not in seen_css:
                seen_css.add(css)
                discovered_css.append(css)

    # Step 3: Verify all extracted CSS assets
    print(f"\n--- CSS Asset Checks ({len(discovered_css)} unique) ---")
    if not discovered_css:
        msg = "[FAIL] No /_next/static/css/*.css assets extracted from any HTML page."
        print(msg)
        failures.append(msg)
    else:
        for css_path in discovered_css:
            ok, msg = verify_css_asset(base_url, css_path, retries=retries, timeout=args.timeout)
            print(msg)
            if not ok:
                failures.append(msg)

    # Step 4: Verify fake 404 static CSS path is never cached as immutable/long-TTL
    if not args.skip_404_check:
        print("\n--- 404 Static Asset Cache-Safety Check ---")
        ok, msg = verify_fake_404_css(base_url, retries=retries, timeout=args.timeout)
        print(msg)
        if not ok:
            failures.append(msg)

    print("\n=== Summary ===")
    if failures:
        print(f"FAILED ({len(failures)} check(s) failed):")
        for item in failures:
            print(f"  - {item}")
        return 1

    print(
        f"ALL PASSED: {len(target_paths)} HTML page(s), {len(discovered_css)} unique CSS asset(s)"
        + ("" if args.skip_404_check else ", 1 static 404 safety probe")
        + "."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
