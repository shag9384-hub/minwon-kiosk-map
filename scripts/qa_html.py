#!/usr/bin/env python3
"""렌더링된 HTML 검수(브라우저 없이): 메타·광고코드·문구·깨진 문자·내부 링크 응답 확인.

사용: python3 scripts/qa_html.py http://localhost:3007 / /region/seoul /kiosk/<slug>
"""
import json
import re
import sys
import urllib.error
import urllib.request

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3007"
PATHS = sys.argv[2:] or ["/"]


def get(path):
    try:
        with urllib.request.urlopen(BASE + path, timeout=30) as r:
            return r.status, r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, ""
    except Exception as e:  # noqa: BLE001
        return f"ERR {e}", ""


def check(path):
    status, html = get(path)
    text = re.sub(r"<script.*?</script>", " ", html, flags=re.S)
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\s+", " ", text)
    out = {
        "path": path,
        "status": status,
        "title": (re.search(r"<title>(.*?)</title>", html, re.S) or [None, ""])[1],
        "canonical": (re.search(r'rel="canonical" href="([^"]+)"', html) or [None, ""])[1],
        "h1": re.findall(r"<h1[^>]*>(.*?)</h1>", html, flags=re.S)[:1],
        "adsense_meta": "google-adsense-account" in html,
        "adsense_script": "pagead2.googlesyndication.com" in html,
        "broken_chars": "\ufffd" in html or "??" in text,
        "none_or_undefined": bool(re.search(r"\b(None|undefined|NaN)\b", text)),
        "len_text": len(text),
        "links": sorted(set(re.findall(r'href="(/[^"#]*)"', html))),
    }
    return out


def main():
    report = []
    link_targets = set()
    for p in PATHS:
        r = check(p)
        link_targets.update(r["links"])
        report.append(r)
    # 내부 링크 응답 확인(최대 120개)
    link_status = {}
    for href in sorted(link_targets)[:120]:
        try:
            link_status[href] = get(href)[0]
        except Exception as e:  # noqa: BLE001
            link_status[href] = f"ERR {e}"
    for r in report:
        r.pop("links")
    print(json.dumps({"pages": report, "links": link_status}, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
