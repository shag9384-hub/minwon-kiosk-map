# 🪪 민원발급기찾기 (무인민원발급기 찾기)

전국 무인민원발급기의 위치·운영시간·발급 가능 서류를 시·도·시·군·구별로 정리한 정적 SEO 사이트입니다.
`https://minwon.gonggongmap.com` (공공맵 6호)

- 사용 중인 발급기 **5,811곳** (원본에서 ‘미사용’ 5곳 제외)
- 24시간 운영 **2,090곳** · 주말·공휴일 운영 **3,915곳** · 가족관계증명서 **4,818곳** · 등기사항증명서 **3,197곳**
- 16개 시·도 / 232개 시·군·구 · 정적 페이지 **2,659개**(사이트맵 2,657 URL)

## 데이터

| 항목 | 값 |
| --- | --- |
| 원본 | 행정안전부 「전국무인민원발급정보표준데이터」 (공공데이터포털 15012893) |
| 설치정보 파일 | `https://file.localdata.go.kr/file/kiosk_info/installation_info` |
| 발급제증명 파일 | `https://file.localdata.go.kr/file/kiosk_info/certificate_info` |
| 수집일 | 2026-12-02 (원본 최종 수정 시점 최대 2026-11-30) |

`raw/` 폴더(원본 CSV)는 저장소에 넣지 않습니다. `npm run data`로 `data/*.json`과 검색 색인을 다시 만듭니다.

```bash
# 1) 원본 내려받기 (Referer 헤더 필요)
curl -sL -A "Mozilla/5.0" -e "https://file.localdata.go.kr/file/kiosk_info/installation_info" \
  "https://file.localdata.go.kr/file/download/kiosk_info/installation_info" -o raw/install_dl.bin
iconv -f CP949 -t UTF-8 raw/install_dl.bin > raw/install_raw.csv
curl -sL -A "Mozilla/5.0" -e "https://file.localdata.go.kr/file/kiosk_info/installation_info" \
  "https://file.localdata.go.kr/file/download/kiosk_info/certificate_info" -o raw/cert_dl.bin

# 2) 정제
npm run data
```

### 가공 규칙

- 주소는 `[지번]` 블록을 제거하고 도로명주소만 남깁니다. 시·도 표기가 빠진 행은 관리기관 정보로 보정합니다.
- 운영시간은 원본의 **평일 / 공휴일** 시작·종료 시각을 분 단위로 옮깁니다. 종료 `2400`은 24시간 운영으로 표시합니다.
  원본의 ‘공휴일 운영시간’ 칸은 토요일·일요일·공휴일에 공통 적용되는 시간표입니다.
- `가족관계삭제발급구분`(원본 컬럼)이 `발급`이면 가족관계증명서 발급 가능으로 표시합니다. 발급제증명 파일의
  기기별 민원 목록과 대조해 이 해석이 맞는 것을 확인했습니다(불일치 3% 미만).
- `등기사항증명서발급구분`이 `발급`이면 등기사항증명서 발급 가능으로 표시합니다.
- 발급제증명 파일은 기기 코드(`개방자치단체코드`+`관리번호`)로 연결하며, 일부 기관만 포함된 부분 커버리지입니다.
- **좌표는 원본에 없습니다.** 추정 좌표를 만들지 않고, 지도는 네이버·카카오 지도 주소 검색 링크로 연결합니다.
- **관리기관 전화번호도 원본에 없습니다.** 관리기관 이름과 기관 누리집(`설치운영URL`)으로 안내합니다.

## 사이트 구성

| 경로 | 내용 |
| --- | --- |
| `/` | 현재 시각 기준 ‘지금 이용 가능’ 검색 + 24시간·주말·공휴일·가족관계증명서·등기부등본 필터, 시·도 카드 |
| `/region/[시도]` | 시·도 요약(24시간·주말·가족관계 수), 시·군·구 목록, 24시간·주말 운영 발급기 카드 |
| `/region/[시도]/[시군구]` | 지역 발급기 전체 목록(운영시간·서류 배지), FAQ |
| `/kiosk/[slug]` | 운영시간표, 발급 가능 서류, 장애인 편의 기능, 같은 지역 다른 발급기 (2,400곳) |
| `/guide` | 가이드 4편 — 주말·야간 발급, 지문인식, 서류·수수료, 처음 이용하기 |
| `/about` `/privacy` `/contact` | 서비스 소개·데이터 출처, 개인정보처리방침, 문의·오류 제보 |

## 개발

```bash
npm install
npm run dev        # 개발 서버
npm run build      # 정적 생성 (2,659페이지)
npm run qa         # (선택) 브라우저 검수 — playwright 필요
python3 scripts/qa_html.py http://127.0.0.1:3007 / /region/seoul   # 브라우저 없이 HTML 검수
```

## 광고

- 애드센스 게시자 ID `ca-pub-6276301031742679` — `<head>` 스크립트, `google-adsense-account` 메타, `/ads.txt` 포함
- 광고 슬롯은 `NEXT_PUBLIC_ADSENSE_UNIT_CLIENT`를 설정했을 때만 렌더링합니다(미설정 시 레이아웃만 유지).

## 배포

Vercel 프로젝트에 `minwon.gonggongmap.com` 도메인을 추가하고, 호스팅케이알 DNS에 `minwon` CNAME을 등록합니다.
