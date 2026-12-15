"""17개 시도 날씨를 MET Norway(CC BY 4.0)에서 받아 data/weather.json 으로 저장.
GitHub Actions(.github/workflows/update-weather.yml)가 3시간마다 실행합니다."""
import datetime, json, urllib.request

PTS = {"서울": (37.5665, 126.978), "부산": (35.1796, 129.0756), "대구": (35.8714, 128.6014), "인천": (37.4563, 126.7052),
       "광주": (35.1595, 126.8526), "대전": (36.3504, 127.3845), "울산": (35.5384, 129.3114), "세종": (36.48, 127.289),
       "경기": (37.2636, 127.0286), "강원": (37.8813, 127.7298), "충북": (36.6424, 127.489), "충남": (36.6588, 126.6728),
       "전북": (35.8242, 127.148), "전남": (34.8161, 126.4629), "경북": (36.576, 128.5056), "경남": (35.2281, 128.6811),
       "제주": (33.4996, 126.5312)}
UA = {"User-Agent": "foodsearchkr.github.io weather (jhlee871101@gmail.com)"}
KST = datetime.timezone(datetime.timedelta(hours=9))


def one(lat, lon):
    url = f"https://api.met.no/weatherapi/locationforecast/2.0/compact?lat={lat:.4f}&lon={lon:.4f}"
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
        ts = json.load(r)["properties"]["timeseries"]
    now = ts[0]["data"]
    today = datetime.datetime.now(KST).date()
    temps = [t["data"]["instant"]["details"]["air_temperature"] for t in ts
             if datetime.datetime.fromisoformat(t["time"].replace("Z", "+00:00")).astimezone(KST).date() == today] or \
            [now["instant"]["details"]["air_temperature"]]
    nxt = now.get("next_1_hours") or now.get("next_6_hours") or {}
    return {"t": round(now["instant"]["details"]["air_temperature"]), "sym": nxt.get("summary", {}).get("symbol_code", ""),
            "hi": round(max(temps)), "lo": round(min(temps)),
            "rain": now.get("next_6_hours", {}).get("details", {}).get("precipitation_amount", 0)}


out = {"updated": datetime.datetime.now(KST).isoformat(timespec="minutes"), "source": "MET Norway (CC BY 4.0)", "regions": {}}
for k, (la, lo) in PTS.items():
    try:
        out["regions"][k] = one(la, lo)
    except Exception as e:
        print("fail", k, e)
with open("data/weather.json", "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False)
print(out["updated"], len(out["regions"]))
