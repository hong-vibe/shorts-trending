# 🎬 K-Shorts Trending Hub

한국에서 가장 인기 있는 쇼츠 영상 TOP 10을 실시간으로 추천하는 반응형 웹앱입니다.

## ✨ 주요 기능

- **실시간 인기 쇼츠**: YouTube Data API v3를 활용한 한국 지역 인기 영상 조회
- **60초 이하 필터링**: 쇼츠 영상만 선별하여 표시
- **반응형 디자인**: 데스크톱 5열/태블릿 3열/모바일 2열 그리드 레이아웃
- **다크모드 지원**: 라이트/다크 테마 전환 가능
- **현대적 UI/UX**: 부드러운 애니메이션과 트렌디한 디자인
- **에러 처리**: 로딩 인디케이터 및 사용자 친화적 에러 메시지
- **접근성**: 키보드 네비게이션 및 스크린 리더 지원

## 🚀 시작하기

### 1. YouTube Data API 키 발급

1. [Google Cloud Console](https://console.cloud.google.com/)에 접속
2. 새 프로젝트 생성 또는 기존 프로젝트 선택
3. "API 및 서비스" → "라이브러리"에서 "YouTube Data API v3" 검색 후 활성화
4. "사용자 인증 정보" → "사용자 인증 정보 만들기" → "API 키" 선택
5. 생성된 API 키 복사

### 2. 프로젝트 실행

#### 방법 1: Live Server (VS Code)
1. VS Code에서 Live Server 확장 프로그램 설치
2. `index.html` 파일에서 우클릭 → "Open with Live Server"

#### 방법 2: Python HTTP 서버
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```
브라우저에서 `http://localhost:8000` 접속

#### 방법 3: Node.js http-server
```bash
npm install -g http-server
http-server
```
브라우저에서 `http://localhost:8080` 접속

### 3. API 키 설정

1. 웹앱 실행 후 API 키 입력 필드에 발급받은 키 입력
2. "저장" 버튼 클릭
3. 자동으로 인기 쇼츠 영상이 로드됩니다

## 📁 프로젝트 구조

```
v0-youtube-shorts-trending/
├── index.html          # 메인 HTML 파일
├── css/
│   └── style.css       # 스타일시트
├── js/
│   ├── api.js          # YouTube API 연동 모듈
│   └── app.js          # 메인 애플리케이션 로직
└── README.md           # 프로젝트 문서
```

## 🛠 기술 스택

- **HTML5**: 시맨틱 마크업
- **CSS3**: Flexbox, Grid, CSS Variables, 애니메이션
- **Vanilla JavaScript**: ES6+ 모듈, Fetch API, DOM 조작
- **YouTube Data API v3**: 영상 데이터 조회
- **Google Fonts**: Noto Sans KR 폰트

## 🎨 디자인 특징

- **그라데이션 헤더**: YouTube 브랜드 컬러 활용
- **카드 기반 레이아웃**: 깔끔한 영상 카드 디자인
- **호버 효과**: 부드러운 트랜지션과 변형 효과
- **반응형 그리드**: 다양한 화면 크기에 최적화
- **다크모드**: 시스템 설정에 따른 자동 테마 전환

## 🔧 주요 기능 설명

### 영상 필터링
- 60초 이하 영상만 선별
- 세로 비율(9:16) 영상 우선 표시
- 조회수 기준 TOP 10 정렬

### 반응형 디자인
- **데스크톱 (1200px+)**: 5열 그리드
- **태블릿 (768px-1199px)**: 3열 그리드
- **모바일 (480px-767px)**: 2열 그리드
- **소형 모바일 (480px 미만)**: 1열 그리드

### 에러 처리
- API 키 유효성 검사
- 네트워크 오류 처리
- 사용자 친화적 에러 메시지
- 재시도 기능

## 🌐 CORS 문제 해결

개발 환경에서 CORS 문제를 해결하는 방법:

1. **Live Server 사용** (권장)
2. **로컬 HTTP 서버 실행**
3. **프록시 서버 사용**

프로덕션 환경에서는 반드시 서버 사이드에서 API 호출을 처리해야 합니다.

## 📱 브라우저 지원

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 🔒 보안 고려사항

- API 키는 클라이언트 사이드에 저장되므로 프로덕션 환경에서는 서버 사이드 API 호출 권장
- 브라우저 제한 설정으로 API 키 보안 강화 가능
- HTTPS 환경에서만 API 키 사용 권장

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📞 문의

프로젝트에 대한 문의사항이 있으시면 이슈를 생성해주세요.

---

**주의**: 이 프로젝트는 교육 및 포트폴리오 목적으로 제작되었습니다. 상업적 사용 시 YouTube API 사용 정책을 확인해주세요.
