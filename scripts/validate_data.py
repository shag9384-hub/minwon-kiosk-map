#!/usr/bin/env python3
"""정제 데이터 검증: 건수·지역 수·태그 수·깨진 문자·중복 슬러그·시간 정합성."""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
kiosks = json.load(open(os.path.join(ROOT, "data", "kiosks.json"), encoding="utf-8"))
regions = json.load(open(os.path.join(ROOT, "data", "regions.json"), encoding="utf-8"))
meta = json.load(open(os.path.join(ROOT, "data", "meta.json"), encoding="utf-8"))

problems = []

# 1) 건수
assert len(kiosks) == meta["total"], "total mismatch"
assert sum(r["count"] for r in regions) == len(kiosks), "region count mismatch"
assert sum(len(r["sigungu"]) for r in regions) == meta["sigunguCount"]

# 2) 중복 슬러그·빈 값
slugs = [k["slug"] for k in kiosks]
dups = {s for s in slugs if slugs.count(s) > 1}
if dups:
    problems.append(f"중복 슬러그 {len(dups)}")

for k in kiosks:
    for field in ("name", "org", "address", "sido", "sigungu"):
        if not k.get(field):
            problems.append(f"빈 {field}: {k['slug']}")
            break

# 3) 깨진 문자
bad = [k["slug"] for k in kiosks if "\ufffd" in json.dumps(k, ensure_ascii=False) or "???" in k["name"]]
if bad:
    problems.append(f"깨진 문자 {len(bad)}건: {bad[:3]}")

# 4) 시간 정합성
for k in kiosks:
    wd = k["weekday"]
    for label, span in (("평일", wd), ("공휴일", k["holiday"])):
        if span is None:
            continue
        if span["start"] is None or span["end"] is None:
            problems.append(f"{label} 운영시간 없음: {k['slug']}")
        elif span["end"] == span["start"] and span["start"] != 0:
            problems.append(f"{label} 시작=종료: {k['slug']} {span}")
    if wd is None:
        problems.append(f"평일 운영시간 없음: {k['slug']}")

# 5) 시도 분포·태그
print("총 발급기:", len(kiosks))
print("상세 페이지:", sum(1 for k in kiosks if k["detail_page"]), "(meta", meta["detail"], ")")
print("24시간:", sum(1 for k in kiosks if k["is24"]), "| 주말·공휴일:", sum(1 for k in kiosks if k["weekend"]),
      "| 평일 21시 이후:", sum(1 for k in kiosks if k["night"]), "| 가족관계:", sum(1 for k in kiosks if k["fam"]),
      "| 등기:", sum(1 for k in kiosks if k["reg"]))
print("시·도:", len(regions), "| 시·군·구:", sum(len(r["sigungu"]) for r in regions))
print("발급 가능 서류 보유 기기:", sum(1 for k in kiosks if k["docCount"] > 0))
print("시도별:", ", ".join(f"{r['name']} {r['count']}/{r['is24']}" for r in regions))
print("문제:", len(problems))
for p in problems[:10]:
    print("  -", p)
sys.exit(1 if problems else 0)
