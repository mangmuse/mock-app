import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function LoginPage() {
  const navigate = useNavigate();

  const handleGoogleLogin = () => {
    // Mock: Google OAuth 로그인
    navigate('/');
  };

  const handleGuestContinue = () => {
    // Mock: 게스트로 계속하기
    navigate('/');
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-[var(--background)] to-[var(--muted)]/20">
      {/* Header */}
      <header className="flex h-14 shrink-0 items-center border-b border-[var(--border)] bg-[var(--background)] px-4 lg:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--primary)] to-blue-600 shadow-sm">
            <CheckCircle2 className="h-4.5 w-4.5 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold tracking-tight">FactCheck</span>
            <span className="text-lg font-light text-[var(--muted-foreground)]">Editor</span>
          </div>
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 items-center justify-center p-4">
        <Card className="w-full max-w-md animate-slide-up">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">로그인</CardTitle>
            <CardDescription>
              AI 기반 실시간 팩트체크 서비스를 이용하세요
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Google Login */}
            <Button
              variant="outline"
              className="w-full h-12 text-base"
              onClick={handleGoogleLogin}
            >
              <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Google로 로그인
            </Button>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-[var(--border)]" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[var(--card)] px-2 text-[var(--muted-foreground)]">
                  또는
                </span>
              </div>
            </div>

            {/* Guest Continue */}
            <Button
              variant="secondary"
              className="w-full h-12 text-base"
              onClick={handleGuestContinue}
            >
              <User className="mr-2 h-5 w-5" />
              게스트로 계속하기
            </Button>

            {/* Guest Info */}
            <div className="rounded-lg bg-[var(--muted)]/50 p-4 text-sm text-[var(--muted-foreground)]">
              <p className="font-medium text-[var(--foreground)]">게스트 이용 안내</p>
              <ul className="mt-2 list-inside list-disc space-y-1">
                <li>3회 무료 팩트체크 이용 가능</li>
                <li>검증 기록이 저장되지 않습니다</li>
                <li>7일 후 이용 횟수가 초기화됩니다</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
