#!/usr/bin/env python3
"""
행정안전부 「전국무인민원발급정보표준데이터」 원본 → 사이트용 정제 데이터.

입력
  raw/install_raw.csv  무인민원발급기 설치정보(전국, CP949→UTF-8 변환본)
  raw/cert_dl.bin      무인민원발급기 발급제증명(기기별 발급 가능 민원 목록, CP949 원본)

출력
  data/kiosks.json       사용 중인 무인민원발급기 전체
  data/regions.json      시·도 / 시·군·구 트리와 집계
  data/meta.json         수록 현황·출처·기준일
  public/data/kiosk-index.json  브라우저 검색용 압축 색인

규칙
  - 원본 값은 그대로 옮긴다. 운영시간이 비어 있는 칸은 '미운영'으로 단정하지 않고 원본 표기(빈 값)를 따른다.
  - 좌표는 원본에 없다. 추정 좌표를 만들지 않는다.
  - 시·군·구는 도로명주소 기준 두 번째 토큰(시/군/구)을 쓴다. 세종은 '세종시' 하나로 묶는다.
"""
import csv
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "raw")
DATA = os.path.join(ROOT, "data")
PUBLIC = os.path.join(ROOT, "public", "data")
os.makedirs(DATA, exist_ok=True)
os.makedirs(PUBLIC, exist_ok=True)

CHO = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"]
JUNG = ["a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa", "wae", "oe", "yo", "u", "wo", "we", "wi", "yu", "eu", "ui", "i"]
JONG = ["", "k", "k", "ks", "n", "nj", "nh", "t", "l", "lk", "lm", "lb", "ls", "lt", "lp", "lh", "m", "p", "ps", "t", "t", "ng", "t", "t", "k", "t", "p", "t"]


def romanize(text):
    out = []
    for ch in text:
        code = ord(ch)
        if 0xAC00 <= code <= 0xD7A3:
            idx = code - 0xAC00
            out.append(CHO[idx // 588] + JUNG[(idx % 588) // 28] + JONG[idx % 28])
        elif ch.isalnum() and ch.isascii():
            out.append(ch.lower())
        else:
            out.append(" ")
    return re.sub(r"\s+", " ", "".join(out)).strip()


def slugify(text, maxlen=40):
    s = romanize(text).replace(" ", "-")
    s = re.sub(r"[^a-z0-9-]", "", s)
    s = re.sub(r"-+", "-", s).strip("-")
    return s[:maxlen].strip("-")


def place_slug(text, maxlen=40):
    parts = []
    for token in text.split():
        m = re.match(r"^(.*?)(구|시|군|동|읍|면|리)$", token)
        if m and m.group(1):
            parts.append(slugify(m.group(1), maxlen) + "-" + romanize(m.group(2)))
        else:
            parts.append(slugify(token, maxlen))
    s = "-".join(p for p in parts if p)
    return re.sub(r"-+", "-", s)[:maxlen].strip("-")


# 공식 시·도 표기 → (짧은 이름, 슬러그)
SIDO = [
    ("서울특별시", "서울", "seoul"),
    ("부산광역시", "부산", "busan"),
    ("대구광역시", "대구", "daegu"),
    ("인천광역시", "인천", "incheon"),
    ("대전광역시", "대전", "daejeon"),
    ("울산광역시", "울산", "ulsan"),
    ("세종특별자치시", "세종", "sejong"),
    ("경기도", "경기", "gyeonggi"),
    ("강원특별자치도", "강원", "gangwon"),
    ("충청북도", "충북", "chungbuk"),
    ("충청남도", "충남", "chungnam"),
    ("전북특별자치도", "전북", "jeonbuk"),
    ("전남광주통합특별시", "전남광주", "jeonnam-gwangju"),
    ("경상북도", "경북", "gyeongbuk"),
    ("경상남도", "경남", "gyeongnam"),
    ("제주특별자치도", "제주", "jeju"),
]
SIDO_INFO = {full: (short, slug) for full, short, slug in SIDO}
SIDO_ALIAS = {
    "전라남도": "전남광주통합특별시",
    "광주광역시": "전남광주통합특별시",
    "강원도": "강원특별자치도",
    "전라북도": "전북특별자치도",
    "제주도": "제주특별자치도",
}

# 시·도 접두어가 빠진 주소 보정 (원본에 '강진군 ...'처럼 도가 생략된 행)
SIGUNGU_SIDO = {
    "강진군": "전남광주통합특별시",
    "고흥군": "전남광주통합특별시",
    "곡성군": "전남광주통합특별시",
    "구례군": "전남광주통합특별시",
    "담양군": "전남광주통합특별시",
    "보성군": "전남광주통합특별시",
    "완도군": "전남광주통합특별시",
    "장성군": "전남광주통합특별시",
    "장흥군": "전남광주통합특별시",
    "진도군": "전남광주통합특별시",
    "함평군": "전남광주통합특별시",
    "해남군": "전남광주통합특별시",
    "화순군": "전남광주통합특별시",
}


def clean_address(raw: str) -> str:
    a = (raw or "").replace("\xa0", " ")
    a = re.sub(r"\[[^\]]*\]", "", a)          # [지번] 블록 제거
    a = re.sub(r"\s+", " ", a).strip()
    a = a.strip(", ")
    return a


def to_minutes(value: str):
    v = (value or "").strip()
    if not v:
        return None
    if v in {"2400", "24:00"}:
        return 1440
    v = v.replace(":", "")
    if len(v) != 4 or not v.isdigit():
        return None
    h, m = int(v[:2]), int(v[2:])
    if h > 24 or m > 59:
        return None
    return h * 60 + m


def hhmm(minutes):
    if minutes is None:
        return ""
    if minutes >= 1440:
        return "24:00"
    return f"{minutes // 60:02d}:{minutes % 60:02d}"


def flag(value: str) -> bool:
    return (value or "").strip() == "발급"


def main():
    with open(os.path.join(RAW, "install_raw.csv"), encoding="utf-8") as f:
        rows = list(csv.DictReader(f))

    # 기기별 발급 가능 민원 목록 (부분 커버리지: 전국 230개 기관 중 77개 기관분)
    docs = {}
    cert_path = os.path.join(RAW, "cert_dl.bin")
    if os.path.exists(cert_path):
        with open(cert_path, encoding="cp949", errors="replace") as f:
            for r in csv.DictReader(f):
                if not r.get("발급기번호") or not r.get("개방자치단체코드"):
                    continue  # 원본 마지막 줄 잘림
                key = (r["개방자치단체코드"].strip(), r["발급기번호"].strip())
                name = (r["민원사무분류명"] or "").strip()
                if not name:
                    continue
                docs.setdefault(key, set()).add(name)

    kiosks = []
    closed_count = 0
    used_slugs = {}
    updated_max = ""

    for r in rows:
        raw_addr = r["설치장소주소"]
        addr = clean_address(raw_addr)
        if not addr:
            continue
        tokens = addr.split()
        sido_full = None
        for full, _short, _slug in SIDO:
            if addr.startswith(full):
                sido_full = full
                break
        if sido_full is None:
            for alias, full in SIDO_ALIAS.items():
                if addr.startswith(alias):
                    sido_full = full
                    break
        if sido_full is None:
            first = tokens[0]
            if first in SIGUNGU_SIDO:
                sido_full = SIGUNGU_SIDO[first]
                addr = f"{sido_full} {addr}"
                tokens = addr.split()
            else:
                sido_full = "서울특별시"  # 최후의 기본값(현재 데이터에서는 발생하지 않음)
        sido_short, sido_slug = SIDO_INFO[sido_full]

        if sido_full == "세종특별자치시":
            sigungu = "세종시"
        else:
            sigungu = tokens[1] if len(tokens) > 1 else sido_short
            if not re.search(r"(시|군|구)$", sigungu):
                sigungu = sido_short
        sigungu_slug = place_slug(sigungu) or "all"

        if (r.get("사용여부명") or "").strip() == "미사용":
            closed_count += 1
            continue

        name = (r.get("발급기명") or "").strip() or "무인민원발급기"
        org = (r.get("관리기관명") or "").strip()
        detail = re.sub(r"\s+", " ", (r.get("설치장소상세위치") or "")).strip()
        place = (r.get("설치장소위치") or "").strip()
        homepage = (r.get("설치운영URL") or "").strip()

        wd_start = to_minutes(r.get("평일운영시작시각"))
        wd_end = to_minutes(r.get("평일운영종료시각"))
        hd_start = to_minutes(r.get("공휴일운영시작시각"))
        hd_end = to_minutes(r.get("공휴일운영종료시각"))
        note = re.sub(r"\s+", " ", (r.get("운영시간참고내용") or "")).strip()

        weekday = {"start": wd_start, "end": wd_end} if wd_start is not None and wd_end is not None else None
        holiday = {"start": hd_start, "end": hd_end} if hd_start is not None and hd_end is not None else None

        is_24 = bool(weekday and weekday["start"] == 0 and (weekday["end"] >= 1440 or weekday["end"] == 0))
        weekend = holiday is not None
        night = bool(weekday and weekday["end"] is not None and (weekday["end"] >= 21 * 60 or weekday["end"] < weekday["start"]))
        late = bool(weekday and weekday["end"] is not None and (weekday["end"] >= 22 * 60 or weekday["end"] < weekday["start"]))

        reg_doc = flag(r.get("등기사항증명서발급구분"))
        fam_doc = flag(r.get("가족관계삭제발급구분"))

        key = ((r.get("개방자치단체코드") or "").strip(), (r.get("관리번호") or "").strip())
        doc_list = sorted(docs.get(key, []))
        doc_count = len(doc_list)

        updated = (r.get("최종수정시점") or "")[:10]
        if updated > updated_max:
            updated_max = updated

        slug_base = f"{sigungu_slug}-{slugify(name) or 'kiosk'}-{key[1] or '0'}"
        slug = slug_base
        if slug in used_slugs:
            used_slugs[slug] += 1
            slug = f"{slug_base}-{used_slugs[slug]}"
        else:
            used_slugs[slug] = 0

        barrier = {
            "keypad": (r.get("시각장애인용키패드") or "") == "제공",
            "voice": (r.get("시각장애인용음성안내") or "") == "제공",
            "screen": (r.get("청각장애인용화면안내") or "") == "제공",
            "braille": (r.get("점자라벨부착") or "") == "부착",
            "earphone": (r.get("이어폰소켓") or "") == "제공",
            "tactile": (r.get("촉각(전자)모니터") or "") == "제공",
            "zoom": (r.get("화면확대기능") or "") == "제공",
            "wheelchair": (r.get("휠체어사용자조작") or "") == "가능",
        }

        kiosks.append(
            {
                "slug": slug,
                "code": f"{key[0]}-{key[1]}",
                "orgCode": key[0],
                "manageNo": key[1],
                "name": name,
                "org": org,
                "sido": sido_short,
                "sidoFull": sido_full,
                "sidoSlug": sido_slug,
                "sigungu": sigungu,
                "sigunguSlug": sigungu_slug,
                "address": addr,
                "detail": detail,
                "place": place,
                "homepage": homepage,
                "weekday": weekday,
                "holiday": holiday,
                "note": note,
                "is24": is_24,
                "weekend": weekend,
                "night": night,
                "late": late,
                "fam": fam_doc,
                "reg": reg_doc,
                "docs": doc_list,
                "docCount": doc_count,
                "barrier": barrier,
                "updated": updated,
                "detail_page": False,
            }
        )

    # 상세 페이지 대상: 24시간 운영 전체 + (주말·공휴일 운영 중 평일 마감이 늦은 순) 채우기
    DETAIL_CAP = 2400
    by_name = lambda k: (k["sido"], k["sigungu"], k["name"])
    chosen = [k for k in kiosks if k["is24"]]
    rest = [k for k in kiosks if not k["is24"]]
    rest.sort(key=lambda k: (-((k["weekday"] or {}).get("end") or 0), -int(k["weekend"]), by_name(k)))
    for k in rest:
        if len(chosen) >= DETAIL_CAP:
            break
        chosen.append(k)
    chosen_slugs = {k["slug"] for k in chosen}
    for k in kiosks:
        k["detail_page"] = k["slug"] in chosen_slugs
        if not k["detail_page"]:
            # 상세 페이지가 없는 기기는 목록에서 개수만 쓰므로 문서명 배열을 비워 파일 크기를 줄인다.
            k["docs"] = []

    # 지역 트리
    regions = {}
    for k in kiosks:
        r = regions.setdefault(
            k["sidoSlug"],
            {
                "name": k["sido"],
                "fullName": k["sidoFull"],
                "slug": k["sidoSlug"],
                "count": 0,
                "is24": 0,
                "weekend": 0,
                "night": 0,
                "fam": 0,
                "reg": 0,
                "sigungu": {},
            },
        )
        sg = r["sigungu"].setdefault(
            k["sigunguSlug"],
            {"name": k["sigungu"], "slug": k["sigunguSlug"], "count": 0, "is24": 0, "weekend": 0, "night": 0, "fam": 0, "reg": 0},
        )
        for target in (r, sg):
            target["count"] += 1
            target["is24"] += int(k["is24"])
            target["weekend"] += int(k["weekend"])
            target["night"] += int(k["night"])
            target["fam"] += int(k["fam"])
            target["reg"] += int(k["reg"])

    region_list = []
    order = {slug: i for i, (_f, _s, slug) in enumerate(SIDO)}
    for r in sorted(regions.values(), key=lambda x: order.get(x["slug"], 99)):
        r["sigungu"] = sorted(r["sigungu"].values(), key=lambda s: (-s["count"], s["name"]))
        region_list.append(r)

    # 검색 색인 (압축)
    index = []
    for k in kiosks:
        wd = k["weekday"]
        hd = k["holiday"]
        index.append(
            {
                "s": k["slug"],
                "n": k["name"],
                "o": k["sidoSlug"],
                "g": f'{k["sido"]} {k["sigungu"]}',
                "a": k["address"],
                "w": f'{hhmm(wd["start"])}-{hhmm(wd["end"])}' if wd else "",
                "h": f'{hhmm(hd["start"])}-{hhmm(hd["end"])}' if hd else "",
                "f": ("1" if k["is24"] else "0") + ("1" if k["weekend"] else "0") + ("1" if k["fam"] else "0") + ("1" if k["reg"] else "0"),
                "d": 1 if k["detail_page"] else 0,
                "p": k["place"],
            }
        )

    meta = {
        "source": "행정안전부 전국무인민원발급정보표준데이터 (지방행정 인허가·생활편의정보 파일)",
        "sourceUrl": "https://www.data.go.kr/data/15012893/standard.do",
        "sourceFileUrl": "https://file.localdata.go.kr/file/kiosk_info/installation_info",
        "certFileUrl": "https://file.localdata.go.kr/file/kiosk_info/certificate_info",
        "sourceDate": "2026-12-02",
        "collectedAt": "2026-12-02 KST",
        "rawUpdatedMax": updated_max,
        "total": len(kiosks),
        "closed": closed_count,
        "detail": sum(1 for k in kiosks if k["detail_page"]),
        "is24": sum(1 for k in kiosks if k["is24"]),
        "weekend": sum(1 for k in kiosks if k["weekend"]),
        "night": sum(1 for k in kiosks if k["night"]),
        "late": sum(1 for k in kiosks if k["late"]),
        "fam": sum(1 for k in kiosks if k["fam"]),
        "reg": sum(1 for k in kiosks if k["reg"]),
        "withDocs": sum(1 for k in kiosks if k["docCount"] > 0),
        "sidoCount": len(region_list),
        "sigunguCount": sum(len(r["sigungu"]) for r in region_list),
        "withCoords": 0,
        "docNote": "기기별 발급 가능 민원 목록은 원본 발급제증명 자료의 부분 커버리지(전국 230개 기관 중 77개 기관)입니다.",
    }

    with open(os.path.join(DATA, "kiosks.json"), "w", encoding="utf-8") as f:
        json.dump(kiosks, f, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(DATA, "regions.json"), "w", encoding="utf-8") as f:
        json.dump(region_list, f, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(DATA, "meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)
    with open(os.path.join(PUBLIC, "kiosk-index.json"), "w", encoding="utf-8") as f:
        json.dump(index, f, ensure_ascii=False, separators=(",", ":"))

    print(json.dumps(meta, ensure_ascii=False, indent=1))
    print("regions:", [(r["name"], r["count"], len(r["sigungu"])) for r in region_list])


if __name__ == "__main__":
    main()
