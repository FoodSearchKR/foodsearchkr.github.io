# 전국 맛집 지도 + 유튜브 쇼츠 자동 업로드

## 폴더 구성
| 파일 | 역할 |
|---|---|
| index.html | 맛집 지도 사이트 본체 (왼쪽 지역 검색 + 목록, 오른쪽 한국 지도) |
| picks.js | 내가 직접 추천하는 맛집 (★ 표시로 목록 맨 위에 나옴) |
| privacy.html | 개인정보처리방침 (AdSense 신청 시 필요, [ ] 부분 채우기) |
| youtube-auto/daily_short.py | 매일 "오늘의 ○○ 음식점 5곳" 쇼츠를 만들어 업로드 |
| youtube-auto/get_refresh_token.py | 유튜브 업로드 권한을 처음 한 번 받는 스크립트 |
| .github/workflows/daily-short.yml | 위 스크립트를 매일 18시(한국시간)에 자동 실행 |

## 1단계: 사이트 공개 (무료, 약 10분)
1. github.com 가입 후 새 저장소(public) 만들기 → 이 폴더 전체를 업로드 (`.github` 폴더 포함)
2. 저장소 Settings → Pages → Branch: main / root → Save
3. `https://아이디.github.io/저장소이름/` 에서 확인
4. (권장) 도메인 구매(연 1~2만원) 후 Pages에 연결. AdSense 승인에 유리함

## 2단계: 수익화
- **Google AdSense**: 사이트 공개 후 신청 → 승인되면 index.html의 주석 처리된 스크립트와 "광고 영역" 칸에 코드 붙여넣기
  - 승인 팁: picks.js에 직접 다녀온 곳 + 직접 쓴 한줄평을 꾸준히 추가 (자동 목록만 있으면 "가치 없는 콘텐츠"로 거절되기 쉬움)
- **제휴 마케팅(쿠팡파트너스 등)** 넣을 경우: 링크 옆에 "이 링크로 구매 시 수수료를 받을 수 있습니다" 문구 필수
- **유튜브 수익**: 구독자 1,000명 + 시청시간 4,000시간 또는 쇼츠 조회수 1,000만회(90일) 필요

## 3단계: 유튜브 매일 자동 업로드
1. console.cloud.google.com → 새 프로젝트 → "YouTube Data API v3" 사용 설정
2. OAuth 동의 화면 → 외부 → 테스트 사용자에 내 유튜브 계정 이메일 추가 → **게시 상태를 "프로덕션"으로** (테스트 상태면 토큰이 7일 뒤 만료됨)
3. 사용자 인증 정보 → OAuth 클라이언트 ID → "데스크톱 앱" → JSON 다운로드 → `youtube-auto/client_secret.json`으로 저장 (**GitHub에는 올리지 말 것**)
4. 내 PC에서: `pip install google-auth-oauthlib` → `python get_refresh_token.py` → 로그인/허용
5. GitHub 저장소 Settings → Secrets and variables → Actions
   - Secrets: `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`
   - Variables: `SITE_URL` (예: https://아이디.github.io/저장소이름), `YT_PRIVACY` (처음엔 `private`로 테스트 권장)
6. Actions 탭 → daily-short → Run workflow 로 테스트. 이후 매일 자동 실행
7. **중요**: 검증 안 된 API 프로젝트로 올린 영상은 유튜브가 자동으로 "비공개"로 잠급니다. 공개 업로드를 하려면 Google의 "YouTube API Services 감사(Audit)" 신청이 필요합니다 (무료, 몇 주 걸림).
   감사 전 대안: 스크립트가 만든 영상(Actions 실행 결과 → Artifacts의 short.mp4)을 받아 YouTube Studio에서 "예약 업로드"로 일주일치를 한 번에 올리기

## 법적으로 지킨 것 / 지켜야 할 것
- ✅ 네이버·카카오 지도 크롤링 안 함 (이용약관 위반 + 데이터베이스 제작자 권리 침해 소지). 공개 라이선스인 OpenStreetMap 데이터만 쓰고 출처를 사이트·영상·설명란에 표기
- ✅ 다른 사람 리뷰·사진 복사 안 함. 네이버/카카오는 "검색 링크"로만 연결
- ✅ 개인정보 수집 안 함 + 개인정보처리방침 페이지 제공 (광고 쿠키 고지)
- ✅ 영상은 저작권 음악 없이 무음, 폰트는 오픈 라이선스(Noto Sans KR)
- ⚠️ 가게에서 돈·식사를 받고 소개하면 "광고/협찬" 표시 필수 (공정위 추천·보증 심사지침), 유튜브에서는 "유료 프로모션" 체크
- ⚠️ 한줄평은 사실 위주로. 근거 없는 비방은 명예훼손·업무방해 소지
- ⚠️ 같은 틀의 영상을 대량으로 올리면 유튜브 "스팸/반복 콘텐츠" 정책으로 수익화가 거절될 수 있음 → 주 1~2회는 직접 촬영·리뷰 영상 섞기 권장
- ⚠️ 광고 수익이 생기면 종합소득세 신고 대상 (규모가 커지면 사업자등록 검토)
- ⚠️ 사이트 이름에 "네이버", "망고플레이트" 같은 남의 상표 쓰지 않기
