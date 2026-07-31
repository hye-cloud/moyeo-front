# 모여 프론트엔드 VS Code 실행 가이드

## 1. 먼저 설치할 프로그램

### 필수

- [Node.js 22 LTS](https://nodejs.org/)
- [Visual Studio Code](https://code.visualstudio.com/)

`npm`은 Node.js를 설치할 때 함께 설치됩니다.

### 선택

- Git
- VS Code 확장 프로그램
  - Prettier - Code formatter
  - ES7+ React/Redux/React-Native snippets

## 2. 설치 확인

VS Code에서 `터미널 → 새 터미널`을 연 다음 실행합니다.

```bash
node -v
npm -v
```

Node.js 버전과 npm 버전이 표시되면 준비가 완료된 것입니다.

`node` 또는 `npm` 명령을 찾을 수 없다는 오류가 나오면 Node.js 설치 후
VS Code를 완전히 종료했다가 다시 실행합니다.

## 3. 프로젝트 열기

1. 내려받은 `moyeo-frontend.zip`의 압축을 풉니다.
2. VS Code에서 `파일 → 폴더 열기`를 선택합니다.
3. 압축을 푼 `moyeo-frontend` 폴더를 선택합니다.
4. VS Code 터미널을 엽니다.

터미널의 현재 위치가 프로젝트 폴더가 아니라면 이동합니다.

```bash
cd moyeo-frontend
```

## 4. 필요한 모듈 설치

```bash
npm install
```

이 명령 하나로 `package.json`에 등록된 다음 모듈이 모두 설치됩니다.

### 화면 실행에 사용하는 모듈

| 모듈 | 용도 |
|---|---|
| `react` | React 컴포넌트 작성 |
| `react-dom` | React 화면을 브라우저에 렌더링 |
| `react-router-dom` | 페이지 라우팅 |
| `axios` | Spring Boot REST API 요청 |
| `lucide-react` | 화면 아이콘 |

### 개발·빌드에 사용하는 모듈

| 모듈 | 용도 |
|---|---|
| `vite` | 개발 서버 실행과 프로덕션 빌드 |
| `@vitejs/plugin-react` | Vite에서 React JSX 처리 |

모듈을 하나씩 직접 설치할 필요는 없습니다. `npm install`을 사용하세요.

## 5. 환경 변수 파일 만들기

Spring Boot의 기본 실행 주소를 사용한다면 `.env.example`을 복사해
`.env` 파일을 만듭니다.

### Windows PowerShell

```powershell
Copy-Item .env.example .env
```

### Windows 명령 프롬프트

```bat
copy .env.example .env
```

생성된 `.env`의 기본 내용은 다음과 같습니다.

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

현재 프로젝트의 데모 화면은 브라우저 `localStorage`로 동작하므로
Spring Boot 서버가 없어도 실행할 수 있습니다. 실제 백엔드를 연결할 때
API 주소를 맞춰 주면 됩니다.

## 6. 개발 서버 실행

```bash
npm run dev
```

터미널에 표시되는 주소를 `Ctrl`을 누른 상태로 클릭합니다.

일반적으로 다음 주소에서 실행됩니다.

```text
http://localhost:5173
```

개발 서버를 종료하려면 터미널에서 `Ctrl + C`를 누릅니다.

## 7. 자주 사용하는 명령어

| 명령어 | 설명 |
|---|---|
| `npm install` | 필요한 모듈 설치 |
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 배포용 파일을 `dist` 폴더에 생성 |
| `npm run preview` | 빌드 결과를 로컬에서 확인 |

## 8. 처음 실행할 때 입력할 명령어만 모아보기

```bash
npm install
npm run dev
```

환경 변수 파일까지 만들려면 Windows PowerShell에서 다음 순서로
실행합니다.

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

## 9. 데모 정보

- 모임 코드: `AB12CD`
- 관리자 비밀번호: `1234`

메인 화면의 `데모 결과 화면 둘러보기`를 선택하면 백엔드 없이 주요
기능을 확인할 수 있습니다.
