"""지역별 인기 맛집 TOP10(한국관광공사 맛집차트, 티맵 내비 검색 순위)을 받아 data/top10.json 으로 저장.
매월 10일 GitHub Actions(.github/workflows/update-top10.yml)가 실행. 실패하면 기존 파일을 그대로 둡니다."""
import datetime, json, math, re, sys, time, urllib.parse, urllib.request

URL = "https://korean.visitkorea.or.kr/call"
SH = {"서울특별시": "서울", "부산광역시": "부산", "대구광역시": "대구", "인천광역시": "인천", "광주광역시": "광주",
      "대전광역시": "대전", "울산광역시": "울산", "세종특별자치시": "세종", "경기도": "경기", "강원특별자치도": "강원",
      "충청북도": "충북", "충청남도": "충남", "전북특별자치도": "전북", "전라남도": "전남", "경상북도": "경북",
      "경상남도": "경남", "제주특별자치도": "제주"}


def call(**data):
    req = urllib.request.Request(URL, data=urllib.parse.urlencode(data).encode(), headers={
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8", "X-Requested-With": "XMLHttpRequest",
        "User-Agent": "foodsearchkr.github.io monthly update"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def rows(lst):
    return [{"n": x.get("ENT_NM1", ""), "a": x.get("ROAD_NM_ADDR", ""), "c": x.get("SE_CD", ""),
             "lat": float(x["LAT"]) if x.get("LAT") else None, "lng": float(x["LON"]) if x.get("LON") else None,
             "u": x.get("INFO_URL_ADDR", "") if x.get("CONTENT_STATUS") == 2 else ""} for x in lst]


def clean(s):
    s = re.sub(r"<br\s*/?>", "\n", str(s or ""), flags=re.I)
    s = re.sub(r"<[^>]+>", "", s).replace("&nbsp;", " ").replace("&amp;", "&")
    parts = [re.sub(r"\s+", " ", re.sub(r"^\s*[-·※*]\s*", "", p)).strip() for p in s.split("\n")]
    return " / ".join(p for p in parts if p)


def hav(a, b, c, d):
    t = math.radians
    x = math.sin(t(c - a) / 2) ** 2 + math.cos(t(a)) * math.cos(t(c)) * math.sin(t(d - b) / 2) ** 2
    return 2 * 6371000 * math.asin(math.sqrt(x))


DETAIL = {}


def enrich(item, park):
    """한국관광공사 상세(대표메뉴·취급메뉴·영업시간·쉬는날·주차)와 가장 가까운 주차장(공공데이터, 1km 이내)을 붙임"""
    m = re.search(r"cotid=([^&]+)", item.get("u") or "")
    if m:
        c = m.group(1)
        if c not in DETAIL:
            try:
                DETAIL[c] = call(cmd="TOUR_CONTENT_BODY_DETAIL", cotId=c, locationx="0", locationy="0", stampId="").get("body", {}).get("detail") or {}
            except Exception as e:  # 상세 실패해도 순위 갱신은 계속
                print("detail fail", c, e)
                DETAIL[c] = {}
            time.sleep(0.2)
        d = DETAIL[c]
        fm, tm = clean(d.get("firstMenu")), clean(d.get("treatMenu"))
        if fm:
            item["m"] = fm
        if tm and tm != fm:
            item["tm"] = tm
        h = re.sub(r"\[([^\]]+)\] / ", r"\1 ", clean(d.get("openTime")))
        if h:
            item["h"] = h
        for src, dst in (("restDate", "off"), ("parking", "pk")):
            v = clean(d.get(src))
            if v:
                item[dst] = v
    if item.get("lat") and item.get("lng") and park:
        best, bd = None, 1e18
        free, fd = None, 1e18
        for p in park:
            try:
                dd = hav(item["lat"], item["lng"], float(p[1]), float(p[2]))
            except (TypeError, ValueError, IndexError):
                continue
            if dd < bd:
                best, bd = p, dd
            if len(p) > 6 and p[6] == "무료" and dd < fd:
                free, fd = p, dd
        if best is not None and bd <= 1000:
            item.update(pn=best[0], pd=round(bd), pf=best[6] or "", pt=best[3] or "")
            # 가장 가까운 곳이 유료면, 1km 안의 가장 가까운 무료 주차장도 함께 표시
            if item["pf"] != "무료" and free is not None and fd <= 1000:
                item.update(fn=free[0], fd=round(fd))
    return item


def load_park(k):
    try:
        with open(f"data/parking/{k}.json", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return []


out = {}
for nm, k in SH.items():
    out[k] = {}
    for t, key in (("1", "local"), ("2", "visitor")):
        lst = call(cmd="AREA_CHART_LIST", ctpvNm=nm, sggCds="[]", categories="[]", type=t).get("body", {}).get("chartList") or []
        if not lst:  # 일부 지역은 시군구 코드를 함께 보내야 결과가 나옴
            cds = [s["SGG_CD"] for s in call(cmd="AREA_CHART_SGG_INFO", ctpvNm=nm, sggNmList="[]").get("body", {}).get("sggList", [])]
            lst = call(cmd="AREA_CHART_LIST", ctpvNm=nm, sggCds=json.dumps(cds), categories="[]", type=t).get("body", {}).get("chartList") or []
        park = load_park(k)
        out[k][key] = [enrich(x, park) for x in rows(lst)]
        time.sleep(0.5)

if sum(len(v["visitor"]) for v in out.values()) < 50:
    sys.exit("결과가 너무 적어서 저장하지 않음")
kst = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9)))
with open("data/top10.json", "w", encoding="utf-8") as f:
    json.dump({"updated": kst.date().isoformat(), "source": "한국관광공사 대한민국 구석구석 맛집차트 (티맵 내비게이션 음식점 검색 순위, 직전월 기준)",
               "regions": out}, f, ensure_ascii=False)
print("saved", kst.date())
