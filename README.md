# 🚀 JARVIS Academy - Vercel 배포 가이드

## 준비물
- GitHub 계정 (없으면 https://github.com 에서 무료 가입)
- Vercel 계정 (없으면 https://vercel.com 에서 GitHub으로 가입)

---

## 📌 방법 A: 가장 쉬운 방법 (GitHub 경유)

### Step 1. GitHub에 올리기

1. https://github.com 로그인
2. 우측 상단 **+** 버튼 → **New repository** 클릭
3. Repository name: `jarvis-academy` 입력
4. **Create repository** 클릭
5. 이 폴더의 모든 파일을 업로드:
   - 저장소 페이지에서 **"uploading an existing file"** 클릭
   - 이 프로젝트 폴더 안의 모든 파일/폴더를 드래그 앤 드롭
   - **Commit changes** 클릭

### Step 2. Vercel에 배포

1. https://vercel.com 접속 → **GitHub으로 로그인**
2. **"Add New Project"** 클릭
3. **Import Git Repository** 에서 `jarvis-academy` 선택
4. Framework Preset이 **Vite**로 자동 감지됨 → 그대로 두기
5. **Deploy** 클릭
6. 2~3분 기다리면 끝! URL이 생성됩니다 (예: `jarvis-academy.vercel.app`)

### Step 3. 핸드폰에 앱으로 설치

**아이폰:**
1. Safari로 배포된 URL 접속
2. 하단 공유 버튼 (□↑) 탭
3. **"홈 화면에 추가"** 탭
4. **"추가"** 탭

**안드로이드:**
1. Chrome으로 배포된 URL 접속
2. 주소창 아래 **"앱 설치"** 배너 탭 (또는 메뉴 ⋮ → "홈 화면에 추가")
3. **"설치"** 탭

---

## 📌 방법 B: 터미널 사용 (개발자용)

```bash
# 1. 프로젝트 폴더에서
npm install

# 2. 로컬 테스트
npm run dev

# 3. Vercel CLI 설치 & 배포
npm i -g vercel
vercel login
vercel --prod
```

---

## ❓ FAQ

**Q: 무료인가요?**
A: 네, GitHub과 Vercel 모두 개인 사용은 완전 무료입니다.

**Q: 데이터는 어디 저장되나요?**
A: 각 기기의 브라우저(localStorage)에 저장됩니다. 기기마다 데이터가 별도입니다.

**Q: 커스텀 도메인 연결 가능한가요?**
A: Vercel 대시보드 → Settings → Domains에서 자신의 도메인을 연결할 수 있습니다.

**Q: 업데이트는 어떻게 하나요?**
A: GitHub 저장소에 파일을 수정/업로드하면 Vercel이 자동으로 재배포합니다.
