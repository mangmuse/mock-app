# FactChecker Client-v2 구현 Gap 분석

> 이 문서는 현재 client-v2 코드베이스와 기획 스펙 간의 차이점을 정리합니다.
> 새로운 개발자/LLM이 어떤 작업이 필요한지 이해할 수 있도록 작성되었습니다.

---

## 프로젝트 개요

FactChecker Editor는 AI 기반 실시간 팩트체크 웹 에디터입니다. 사용자가 텍스트를 입력하면 문장별로 사실 여부를 검증하고, 시각적 피드백과 수정 제안을 제공합니다.

### 현재 상태 요약

| 영역 | 기획 스펙 | 현재 구현 | 상태 |
|------|-----------|-----------|------|
| UI 컴포넌트 | TipTap 에디터 + 결과 패널 | ✅ 구현됨 | 완료 |
| 상태 관리 | Zustand | ❌ useState 사용 | 미구현 |
| 서버 상태 | TanStack Query | ❌ 미설치 | 미구현 |
| API 클라이언트 | Axios + Interceptors | ❌ 미설치 | 미구현 |
| 라우팅 | React Router | ❌ 미사용 (설치만 됨) | 미구현 |
| 인증 | JWT + Guest Token | ❌ 미구현 | 미구현 |
| 설정 페이지 | 화이트/블랙리스트 관리 | ❌ 미구현 | 미구현 |

---

## 1. 상태 관리 (Critical)

### 현재 문제

`HomePage.tsx`에서 모든 상태를 `useState`로 관리:

```typescript
// 현재 코드 (HomePage.tsx:87-93)
const [text, setText] = useState('');
const [result, setResult] = useState<FactCheckResult | null>(null);
const [activeTab, setActiveTab] = useState<'result' | 'history'>('result');
const [isPreviewMode, setIsPreviewMode] = useState(false);
const [isLoading, setIsLoading] = useState(false);
const [activeSentenceIndex, setActiveSentenceIndex] = useState<number | null>(null);
const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
```

### 필요한 작업

**Zustand 스토어 생성** (`src/stores/factcheck.ts`):

```typescript
interface FactCheckStore {
  // 에디터 상태
  content: string;
  isChecking: boolean;

  // 결과 상태
  sentences: Sentence[];
  activeSentenceId: string | null;

  // 액션
  setContent: (content: string) => void;
  setSentences: (sentences: Sentence[]) => void;
  setActiveSentence: (id: string | null) => void;
  setSentenceStatus: (id: string, status: SentenceStatus) => void;
  updateSentences: (sentences: Sentence[]) => void;
}
```

### 작업 항목

- [ ] `zustand` 패키지 설치
- [ ] `src/stores/factcheck.ts` 생성
- [ ] `HomePage.tsx`의 상태를 스토어로 마이그레이션
- [ ] 컴포넌트들에서 스토어 사용하도록 수정

---

## 2. API 레이어 (Critical)

### 현재 문제

실제 API 호출 없이 `setTimeout`으로 Mock 데이터 반환:

```typescript
// 현재 코드 (HomePage.tsx:97-108)
const handleCheck = () => {
  setIsLoading(true);
  // Simulate API call
  setTimeout(() => {
    const newResult = JSON.parse(JSON.stringify(MOCK_RESULT)) as FactCheckResult;
    newResult.originalText = text;
    setResult(newResult);
    setActiveTab('result');
    setIsLoading(false);
  }, 1000);
};
```

### 필요한 작업

**1. Axios 인스턴스** (`src/lib/api.ts`):

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 30000,
});

// Request interceptor: JWT 토큰 추가
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: 401시 토큰 갱신
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Refresh token logic
    }
    return Promise.reject(error);
  }
);
```

**2. TanStack Query 설정** (`src/lib/query.ts`):

```typescript
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});
```

**3. API 훅** (`src/hooks/useFactCheck.ts`):

```typescript
export function useFactCheck() {
  return useMutation({
    mutationFn: (text: string) => api.post('/factcheck', { text }),
    onSuccess: (data) => {
      // 결과 처리
    },
  });
}
```

### 작업 항목

- [ ] `axios`, `@tanstack/react-query` 패키지 설치
- [ ] `src/lib/api.ts` 생성 (Axios 인스턴스 + Interceptors)
- [ ] `src/lib/query.ts` 생성 (QueryClient)
- [ ] `App.tsx`에 `QueryClientProvider` 추가
- [ ] API 훅 생성:
  - [ ] `useFactCheck` - POST /factcheck
  - [ ] `useFactCheckHistory` - GET /factcheck
  - [ ] `useApplySuggestion` - PATCH /factcheck/:id/claims/:claimId/apply
  - [ ] `useIgnoreClaim` - PATCH /factcheck/:id/claims/:claimId/ignore

---

## 3. 라우팅 (Required)

### 현재 문제

`react-router-dom`이 설치되어 있지만 사용되지 않음:

```typescript
// 현재 App.tsx - 라우팅 없음
function App() {
  return <HomePage />;
}
```

### 필요한 라우트

| 경로 | 컴포넌트 | 설명 |
|------|----------|------|
| `/` | HomePage | 메인 에디터 |
| `/login` | LoginPage | 로그인 페이지 |
| `/settings` | SettingsPage | 설정 페이지 |

### 필요한 작업

```typescript
// App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </BrowserRouter>
  );
}
```

### 작업 항목

- [ ] `App.tsx`에 BrowserRouter 설정
- [ ] `src/pages/LoginPage.tsx` 생성
- [ ] `src/pages/SettingsPage.tsx` 생성
- [ ] Protected Route 구현 (인증 필요 페이지용)

---

## 4. 인증 시스템 (Required)

### 현재 문제

인증 관련 코드가 전혀 없음:

```typescript
// 현재 Header.tsx - 로그인 버튼 없음
export function Header({ isPreviewMode }: HeaderProps) {
  return (
    <header>
      <div>Logo</div>
      <div><ThemeToggle /></div>  {/* 테마 토글만 있음 */}
    </header>
  );
}
```

### 필요한 기능

**1. 로그인 페이지** (`src/pages/LoginPage.tsx`):
- Google OAuth 로그인 버튼
- 게스트로 계속하기 버튼

**2. 게스트 사용자 처리**:
- 3회 무료 사용
- Guest Token (JWT) + IP 기반 식별
- Redis TTL 7일
- 히스토리 저장 안 함

**3. 인증 스토어** (`src/stores/auth.ts`):

```typescript
interface AuthStore {
  user: User | null;
  isGuest: boolean;
  remainingUses: number;  // 게스트용

  login: (provider: 'google') => Promise<void>;
  loginAsGuest: () => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}
```

### 작업 항목

- [ ] `src/stores/auth.ts` 생성
- [ ] `src/pages/LoginPage.tsx` 생성
- [ ] Header에 로그인/로그아웃 버튼 추가
- [ ] 게스트 사용 횟수 표시 UI 추가
- [ ] 게스트 제한 초과 시 로그인 유도 모달

---

## 5. 설정 페이지 (Required)

### 현재 문제

설정 페이지가 없음. Header에 설정 링크도 없음.

### 필요한 기능

**화이트리스트/블랙리스트 관리**:

```
┌─────────────────────────────────────────┐
│ 설정                                     │
├─────────────────────────────────────────┤
│ 신뢰할 수 있는 사이트 (화이트리스트)        │
│ ┌─────────────────────────────────────┐ │
│ │ reuters.com              [x 삭제]   │ │
│ │ apnews.com               [x 삭제]   │ │
│ │ ┌─────────────────┐ [+ 추가]        │ │
│ │ │ 새 도메인 입력    │                │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ 제외할 사이트 (블랙리스트)                 │
│ ┌─────────────────────────────────────┐ │
│ │ fake-news.com            [x 삭제]   │ │
│ │ ┌─────────────────┐ [+ 추가]        │ │
│ │ │ 새 도메인 입력    │                │ │
│ └─────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

### 작업 항목

- [ ] `src/pages/SettingsPage.tsx` 생성
- [ ] 화이트리스트 CRUD API 훅
- [ ] 블랙리스트 CRUD API 훅
- [ ] 도메인 입력 유효성 검사

---

## 6. Header 네비게이션 (Required)

### 현재 문제

```typescript
// 현재 Header.tsx - 네비게이션 없음
export function Header({ isPreviewMode }: HeaderProps) {
  // 로고와 테마 토글만 있음
}
```

### 기획된 Header 레이아웃

```
┌─────────────────────────────────────────────────────────────┐
│ 로고 │ 홈 │ 설정 │                              로그인 버튼  │
└─────────────────────────────────────────────────────────────┘
```

### 작업 항목

- [ ] Header에 네비게이션 링크 추가 (홈, 설정)
- [ ] 로그인/로그아웃 버튼 추가
- [ ] 게스트 사용 시 남은 횟수 표시
- [ ] 로그인 사용자 프로필 드롭다운

---

## 7. 히스토리 기능 개선 (Enhancement)

### 현재 상태

Mock 데이터로만 작동:

```typescript
// 현재 코드 (HomePage.tsx:62-84)
const MOCK_HISTORY: HistoryItem[] = [
  {
    id: '1',
    title: 'GPT-4 관련 문서',
    preview: 'GPT-4는 OpenAI가 2023년 3월에 출시한...',
    // ...
  },
  // ...
];
```

### 필요한 작업

- [ ] GET /factcheck API 연동
- [ ] 히스토리 항목 클릭 시 GET /factcheck/:id 호출
- [ ] 히스토리 삭제 기능 (DELETE /factcheck/:id)
- [ ] 게스트 사용자는 히스토리 비활성화

---

## 8. 에디터-패널 연동 개선 (Enhancement)

### 현재 구현

기본적인 연동은 작동함:
- 하이라이트 클릭 → 카드 스크롤 ✅
- 카드 클릭 → 에디터 스크롤 ✅

### 개선 필요 사항

- [ ] 하이라이트 hover 시 툴팁 표시
- [ ] 무시하기 시 하이라이트 제거 (현재는 status만 변경)

---

## 9. 환경 설정 (Setup)

### 필요한 환경 변수

```bash
# .env
VITE_API_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

### 필요한 패키지 설치

```bash
pnpm add zustand @tanstack/react-query axios
```

---

## 우선순위 정리

### P0 (필수 - 기본 기능 작동에 필요)

1. Zustand 스토어 구현
2. Axios + TanStack Query 설정
3. API 훅 구현 (factcheck CRUD)

### P1 (필수 - 스펙 충족에 필요)

4. React Router 설정
5. 인증 시스템 (로그인 페이지 + 게스트)
6. 설정 페이지
7. Header 네비게이션

### P2 (개선 - 사용성 향상)

8. 히스토리 API 연동
9. 에디터-패널 연동 개선

---

## 파일 구조 (목표)

```
src/
├── components/
│   ├── editor/          # ✅ 구현됨
│   ├── result/          # ✅ 구현됨
│   ├── history/         # ✅ 구현됨
│   ├── layout/          # ⚠️ Header 개선 필요
│   └── auth/            # ❌ 생성 필요
├── pages/
│   ├── HomePage.tsx     # ⚠️ 리팩터링 필요
│   ├── LoginPage.tsx    # ❌ 생성 필요
│   └── SettingsPage.tsx # ❌ 생성 필요
├── stores/
│   ├── factcheck.ts     # ❌ 생성 필요
│   └── auth.ts          # ❌ 생성 필요
├── hooks/
│   ├── useFactCheck.ts  # ❌ 생성 필요
│   ├── useAuth.ts       # ❌ 생성 필요
│   └── useSettings.ts   # ❌ 생성 필요
├── lib/
│   ├── api.ts           # ❌ 생성 필요
│   └── query.ts         # ❌ 생성 필요
└── types/
    └── factcheck.ts     # ✅ 구현됨
```

---

## 참고: API 엔드포인트

| 도메인 | 메서드 | 경로 | 설명 |
|--------|--------|------|------|
| Auth | POST | /auth/login | 로그인 |
| Auth | POST | /auth/logout | 로그아웃 |
| Auth | POST | /auth/refresh | 토큰 갱신 |
| Auth | POST | /auth/guest | 게스트 토큰 발급 |
| Auth | GET | /auth/me | 현재 사용자 정보 |
| Factcheck | POST | /factcheck | 팩트체크 실행 |
| Factcheck | GET | /factcheck | 히스토리 목록 |
| Factcheck | GET | /factcheck/:id | 상세 조회 |
| Factcheck | PATCH | /factcheck/:id/claims/:claimId/apply | 수정 적용 |
| Factcheck | PATCH | /factcheck/:id/claims/:claimId/ignore | 무시하기 |
| Factcheck | DELETE | /factcheck/:id | 삭제 |
| Settings | GET | /settings | 설정 조회 |
| Settings | POST | /settings/whitelist | 화이트리스트 추가 |
| Settings | DELETE | /settings/whitelist | 화이트리스트 삭제 |
| Settings | POST | /settings/blacklist | 블랙리스트 추가 |
| Settings | DELETE | /settings/blacklist | 블랙리스트 삭제 |
