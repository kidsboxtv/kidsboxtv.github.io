# 📺 KIDSBOX (키즈박스) 라이브 TV 포털

`locomotiontv.com/envivo` 스타일의 방송 플레이어 + 실시간 편성표 구조를 참고하여,
더 깔끔하고 아기자기한 UI(다크/라이트 모드, 진행률 바, 편성표 모달, 원클릭 복사)로 제작한 무료 정적 웹사이트입니다.

## 📂 파일 구성
- `index.html` : 메인 페이지
- `styles.css` : 디자인 및 반응형 스타일
- `data.js` : **방송 주소, 편성표, 사이트 문구 설정 파일** (여기만 고치면 됩니다!)
- `app.js` : 플레이어(HLS / MP4 / YouTube) 및 편성표 동작 스크립트

---

## 🚀 GitHub Pages로 무료 사이트 올리기 (`kidsboxtv.github.io`)

> 💡 예전에는 `*.github.com` 주소를 썼지만, 현재 GitHub Pages 기본 주소는 **`https://<계정명>.github.io`** 입니다.

### 방법 1. `https://kidsboxtv.github.io` 처럼 깔끔한 기본 주소 쓰기
1. GitHub에서 계정(또는 Organization) 이름을 `kidsboxtv`로 만듭니다.
2. 저장소(Repository) 이름을 **`kidsboxtv.github.io`** (반드시 `<계정명>.github.io`와 똑같이)로 생성합니다.
3. 이 폴더의 파일(`index.html`, `styles.css`, `data.js`, `app.js`, `img/`, `mov/`)을 저장소에 업로드(Upload files 또는 `git push`)합니다.
4. 저장소 상단 **Settings → Pages → Build and deployment**에서 Branch를 `main` / `/ (root)`로 저장합니다.
5. 1~2분 뒤 `https://kidsboxtv.github.io` 로 접속하면 완료!

### 방법 2. 기존 내 GitHub 계정 그대로 쓰기
1. 기존 계정(예: `myname`)에 저장소 이름을 `kidsbox`로 생성하고 파일들을 업로드합니다.
2. **Settings → Pages**에서 `main` 브랜치를 배포하면 `https://myname.github.io/kidsbox/` 주소로 열립니다.

---

## ⚠️ 운영 시 꼭 알아두실 점
- **HTTPS 필수**: GitHub Pages는 `https://`로 동작하므로, `data.js`에 넣는 영상/스트림 주소도 `https://` 주소여야 브라우저에서 차단되지 않습니다.
- **Google Sites vs GitHub Pages**:
  - Google Sites는 커스텀 비디오 플레이어와 실시간 편성표 위젯을 자유롭게 넣기 어렵습니다.
  - 지금처럼 만든 파일은 **GitHub Pages**에 그대로 올리면 100% 무료로 예쁘게 동작합니다.
