import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Moon, Sun, Home, Settings, LogIn, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface HeaderProps {
  isPreviewMode?: boolean;
}

// Mock: 로그인 상태 (UI 목업용)
const MOCK_IS_GUEST = true;
const MOCK_REMAINING_USES = 2;

export function Header({ isPreviewMode }: HeaderProps) {
  const [isDark, setIsDark] = useState(false);
  const location = useLocation();

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--border)] bg-[var(--background)] px-4 lg:px-6">
      {/* Logo & Navigation */}
      <div className="flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--primary)] to-blue-600 shadow-sm">
            <CheckCircle2 className="h-4.5 w-4.5 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold tracking-tight">FactCheck</span>
            <span className="text-lg font-light text-[var(--muted-foreground)]">Editor</span>
          </div>
        </Link>

        {isPreviewMode && (
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-700">
            미리보기
          </span>
        )}

        {/* Navigation - Desktop */}
        <nav className="hidden items-center gap-1 md:flex">
          <Link to="/">
            <Button
              variant="ghost"
              size="sm"
              className={`gap-2 ${isActive('/') ? 'bg-[var(--muted)]' : ''}`}
            >
              <Home className="h-4 w-4" />
              홈
            </Button>
          </Link>
          <Link to="/settings">
            <Button
              variant="ghost"
              size="sm"
              className={`gap-2 ${isActive('/settings') ? 'bg-[var(--muted)]' : ''}`}
            >
              <Settings className="h-4 w-4" />
              설정
            </Button>
          </Link>
        </nav>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* Guest Usage Indicator */}
        {MOCK_IS_GUEST && (
          <div className="hidden items-center gap-2 rounded-lg bg-[var(--muted)]/50 px-3 py-1.5 text-sm sm:flex">
            <User className="h-4 w-4 text-[var(--muted-foreground)]" />
            <span className="text-[var(--muted-foreground)]">게스트</span>
            <span className="font-medium text-[var(--primary)]">
              {MOCK_REMAINING_USES}회 남음
            </span>
          </div>
        )}

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="h-9 w-9"
        >
          {isDark ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </Button>

        {/* Login Button */}
        <Link to="/login">
          <Button variant="outline" size="sm" className="gap-2">
            <LogIn className="h-4 w-4" />
            <span className="hidden sm:inline">로그인</span>
          </Button>
        </Link>
      </div>
    </header>
  );
}
