"""
딱 한 번, 내 PC에서 실행해서 유튜브 업로드 권한(refresh token)을 받는 스크립트.
1) pip install google-auth-oauthlib
2) Google Cloud 콘솔에서 받은 OAuth 클라이언트 파일(데스크톱 앱)을 client_secret.json 으로 이 폴더에 저장
3) python get_refresh_token.py  -> 브라우저가 열리면 내 유튜브 채널 계정으로 로그인/허용
4) 출력된 값 3개를 GitHub 저장소 Settings > Secrets 에 등록 (절대 다른 사람에게 공유 금지)
"""
import json
from google_auth_oauthlib.flow import InstalledAppFlow

flow = InstalledAppFlow.from_client_secrets_file("client_secret.json", ["https://www.googleapis.com/auth/youtube.upload"])
creds = flow.run_local_server(port=0, access_type="offline", prompt="consent")
info = json.load(open("client_secret.json"))["installed"]
print("\nYT_CLIENT_ID =", info["client_id"])
print("YT_CLIENT_SECRET =", info["client_secret"])
print("YT_REFRESH_TOKEN =", creds.refresh_token)
