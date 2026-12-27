"""
매일 '오늘의 ○○ 음식점 5곳' 유튜브 쇼츠를 만들어 업로드하는 스크립트.
- 데이터: OpenStreetMap (ODbL, 출처 표기 필수 -> 영상/설명란에 표기)
- 이미지: Pillow, 영상: ffmpeg, 업로드: YouTube Data API v3
- 실행: GitHub Actions 가 매일 자동 실행 (.github/workflows/daily-short.yml)
필요 환경변수: SITE_URL, YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN
선택: YT_PRIVACY (public / unlisted / private, 기본 private, 공개 전환은 사용자 확인 후), DRY_RUN=1 이면 업로드 없이 영상만 생성
"""
import datetime, json, os, random, subprocess, time, urllib.parse, urllib.request
from PIL import Image, ImageDraw, ImageFont

SITE_URL = os.environ.get("SITE_URL", "https://example.com").rstrip("/")
FONT = os.environ.get("FONT_PATH", "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc")
W, H = 1080, 1920
OUT = "out"

# (지역 이름, 위도, 경도) - 매일 순서대로 돌아감. 자유롭게 추가/수정하세요.
REGIONS = [
    ("강남역", 37.4979, 127.0276), ("홍대입구", 37.5572, 126.9245), ("성수동", 37.5446, 127.0557),
    ("명동", 37.5636, 126.9826), ("이태원", 37.5345, 126.9946), ("익선동", 37.5740, 126.9895),
    ("여의도", 37.5219, 126.9245), ("잠실", 37.5133, 127.1001), ("해운대", 35.1631, 129.1636),
    ("서면", 35.1578, 129.0600), ("광안리", 35.1532, 129.1186), ("남포동", 35.0979, 129.0310),
    ("전주 한옥마을", 35.8150, 127.1530), ("경주 황리단길", 35.8380, 129.2100), ("강릉", 37.7519, 128.8761),
    ("속초", 38.2070, 128.5918), ("대구 동성로", 35.8690, 128.5960), ("대전 은행동", 36.3290, 127.4270),
    ("광주 충장로", 35.1490, 126.9160), ("인천 송도", 37.3890, 126.6430), ("수원 행궁동", 37.2830, 127.0150),
    ("제주시", 33.4996, 126.5312), ("서귀포", 33.2530, 126.5600), ("여수", 34.7400, 127.7370),
    ("춘천", 37.8813, 127.7298), ("청주", 36.6424, 127.4890), ("포항", 36.0190, 129.3435),
    ("목포", 34.8118, 126.3922), ("안동", 36.5684, 128.7294), ("울산 삼산동", 35.5390, 129.3380),
]
OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter",
            "https://maps.mail.ru/osm/tools/overpass/api/interpreter"]
CUISINE_KO = {"korean": "한식", "chinese": "중식", "japanese": "일식", "sushi": "초밥", "ramen": "라멘",
              "italian": "이탈리안", "pizza": "피자", "burger": "버거", "chicken": "치킨", "coffee_shop": "카페",
              "barbecue": "고기구이", "noodle": "면요리", "seafood": "해산물", "bakery": "베이커리", "dessert": "디저트"}


def fetch_places(lat, lon):
    q = (f'[out:json][timeout:60];nwr["amenity"~"^(restaurant|cafe|fast_food)$"]["name"](around:1200,{lat},{lon});'
         'out center 200;')
    data = urllib.parse.urlencode({"data": q}).encode()
    for attempt in range(4):
        for url in OVERPASS:
            try:
                req = urllib.request.Request(url, data=data, headers={"User-Agent": "matjip-daily-short/1.0"})
                with urllib.request.urlopen(req, timeout=90) as r:
                    return json.load(r)["elements"]
            except Exception as e:
                print("overpass fail", url, e)
        time.sleep(10 * 2 ** attempt)
    raise RuntimeError("Overpass 서버 응답 없음")


def pick_five(elements, seed):
    rows = []
    for e in elements:
        t = e.get("tags", {})
        name = t.get("name:ko") or t.get("name")
        if not name:
            continue
        c = (t.get("cuisine") or "").split(";")[0]
        kind = CUISINE_KO.get(c, "카페" if t.get("amenity") == "cafe" else "음식점")
        rows.append({"name": name, "kind": kind, "hours": t.get("opening_hours", ""), "score": bool(t.get("cuisine")) + bool(t.get("opening_hours"))})
    # 정보가 많은 곳 우선, 같은 점수 안에서는 날짜 기반 랜덤 (매일 다르게, 같은 날 재실행해도 같게)
    rnd = random.Random(seed)
    rnd.shuffle(rows)
    rows.sort(key=lambda r: -r["score"])
    seen, out = set(), []
    for r in rows:
        if r["name"] not in seen:
            seen.add(r["name"]); out.append(r)
        if len(out) == 5:
            break
    return out


def font(size):
    return ImageFont.truetype(FONT, size, index=1)  # index 1 = Noto Sans CJK KR


def slide(path, lines, sub=None, bg=(232, 89, 12)):
    img = Image.new("RGB", (W, H), bg)
    d = ImageDraw.Draw(img)
    y = 700
    for text, size in lines:
        f = font(size)
        tw = d.textlength(text, font=f)
        while tw > W - 120 and size > 40:  # 긴 이름 자동 축소
            size -= 6; f = font(size); tw = d.textlength(text, font=f)
        d.text(((W - tw) / 2, y), text, font=f, fill="white")
        y += size + 40
    if sub:
        f = font(38)
        d.text(((W - d.textlength(sub, font=f)) / 2, H - 260), sub, font=f, fill=(255, 236, 220))
    f = font(28)
    credit = "데이터 © OpenStreetMap contributors"
    d.text(((W - d.textlength(credit, font=f)) / 2, H - 120), credit, font=f, fill=(255, 220, 200))
    img.save(path)


def make_video(region, places):
    os.makedirs(OUT, exist_ok=True)
    frames = []
    p = f"{OUT}/00.png"; slide(p, [("오늘의", 70), (f"{region}", 110), ("음식점 5곳", 90)], "지도에서 바로 찾기 ▶ 설명란 링크"); frames.append((p, 3))
    for i, pl in enumerate(places, 1):
        p = f"{OUT}/{i:02d}.png"
        meta = pl["kind"] + (f" · {pl['hours']}" if pl["hours"] and len(pl["hours"]) < 30 else "")
        slide(p, [(f"{i}", 120), (pl["name"], 84), (meta, 46)], region, bg=(33, 37, 41)); frames.append((p, 3))
    domain = SITE_URL.replace("https://", "").replace("http://", "")
    p = f"{OUT}/99.png"; slide(p, [("전국 맛집 지도", 90), (domain, 60), ("지역만 검색하면 끝", 56)]); frames.append((p, 4))
    with open(f"{OUT}/list.txt", "w", encoding="utf-8") as f:
        for path, dur in frames:
            f.write(f"file '{os.path.basename(path)}'\nduration {dur}\n")
        f.write(f"file '{os.path.basename(frames[-1][0])}'\n")
    video = f"{OUT}/short.mp4"
    subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", f"{OUT}/list.txt",
                    "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-shortest",
                    "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-c:a", "aac", video], check=True)
    return video


def upload(video, region, places):
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload
    creds = Credentials(None, refresh_token=os.environ["YT_REFRESH_TOKEN"], token_uri="https://oauth2.googleapis.com/token",
                        client_id=os.environ["YT_CLIENT_ID"], client_secret=os.environ["YT_CLIENT_SECRET"],
                        scopes=["https://www.googleapis.com/auth/youtube.upload"])
    yt = build("youtube", "v3", credentials=creds)
    link = f"{SITE_URL}/?q={urllib.parse.quote(region)}"
    desc = "\n".join([
        f"오늘의 {region} 음식점 5곳", "",
        *[f"{i}. {p['name']} ({p['kind']})" for i, p in enumerate(places, 1)], "",
        f"▶ {region} 음식점 전체 목록을 지도에서 보기: {link}", "",
        "※ 영업시간·정보는 바뀔 수 있으니 방문 전 확인하세요. 특정 가게의 광고·협찬이 아닙니다.",
        "음식점 데이터 © OpenStreetMap contributors (ODbL) https://www.openstreetmap.org/copyright",
        "#맛집 #" + region.replace(" ", "") + "맛집 #shorts",
    ])
    body = {
        "snippet": {"title": f"오늘의 {region} 음식점 5곳 #shorts"[:100], "description": desc,
                    "tags": ["맛집", f"{region}맛집", "맛집지도", "shorts"], "categoryId": "19", "defaultLanguage": "ko"},
        "status": {"privacyStatus": (os.environ.get("YT_PRIVACY") or "private"), "selfDeclaredMadeForKids": False},
    }
    req = yt.videos().insert(part="snippet,status", body=body, media_body=MediaFileUpload(video, chunksize=-1, resumable=True))
    resp = None
    while resp is None:
        _, resp = req.next_chunk()
    print("업로드 완료: https://youtu.be/" + resp["id"])


def main():
    if not os.environ.get("YT_REFRESH_TOKEN") and os.environ.get("DRY_RUN") != "1":
        print("유튜브 연결(YT_REFRESH_TOKEN)이 아직 없어서 오늘은 건너뜁니다."); return
    today = datetime.date.today()
    region, lat, lon = REGIONS[today.toordinal() % len(REGIONS)]
    places = pick_five(fetch_places(lat, lon), today.isoformat())
    if len(places) < 3:
        print(f"{region}: 데이터 부족, 오늘은 건너뜀"); return
    video = make_video(region, places)
    if os.environ.get("DRY_RUN") == "1":
        print("DRY_RUN: 업로드 생략", video); return
    upload(video, region, places)


if __name__ == "__main__":
    main()
