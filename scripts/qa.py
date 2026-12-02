#!/usr/bin/env python3
"""로컬 빌드 검수: 모바일 390x844 / 데스크톱 1440x900 렌더링·가로 오버플로·콘솔 에러 확인."""
import json
import os
import sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get("QA_BASE", "http://localhost:3007")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "qa")
os.makedirs(OUT, exist_ok=True)

VIEWPORTS = [("mobile", 390, 844), ("desktop", 1440, 900)]


def find_overflow(page):
    return page.evaluate(
        """() => {
      const w = document.documentElement.clientWidth;
      const bad = [];
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0) continue;
        if (r.right > w + 1 || r.left < -1) {
          bad.push({tag: el.tagName, cls: (el.className||'').toString().slice(0,60), left: Math.round(r.left), right: Math.round(r.right)});
        }
      }
      return {clientWidth: w, scrollWidth: document.documentElement.scrollWidth, offenders: bad.slice(0, 6)};
    }"""
    )


def main():
    urls = sys.argv[1:] or ["/"]
    report = []
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--no-sandbox"])
        for name, w, h in VIEWPORTS:
            ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, locale="ko-KR")
            for path in urls:
                page = ctx.new_page()
                errors = []
                page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.goto(BASE + path, wait_until="networkidle")
                page.wait_for_timeout(700)
                ov = find_overflow(page)
                shot = os.path.join(OUT, f"{name}_{path.strip('/').replace('/', '_') or 'home'}.png")
                page.screenshot(path=shot, full_page=True)
                report.append(
                    {
                        "viewport": name,
                        "path": path,
                        "title": page.title(),
                        "h1": page.eval_on_selector_all("h1", "els => els.map(e => e.innerText)"),
                        "overflow": ov["scrollWidth"] > ov["clientWidth"] + 1,
                        "offenders": ov["offenders"],
                        "console": [e for e in errors if "favicon" not in e][:5],
                        "shot": shot,
                    }
                )
                page.close()
            ctx.close()
        browser.close()
    print(json.dumps(report, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
