import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Moon, Sun, Plus, X, Home, Settings, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

// Mock 데이터
const INITIAL_WHITELIST = ['reuters.com', 'apnews.com', 'bbc.com'];
const INITIAL_BLACKLIST = ['fake-news.com'];

export function SettingsPage() {
  const [isDark, setIsDark] = useState(false);
  const [whitelist, setWhitelist] = useState<string[]>(INITIAL_WHITELIST);
  const [blacklist, setBlacklist] = useState<string[]>(INITIAL_BLACKLIST);
  const [whitelistInput, setWhitelistInput] = useState('');
  const [blacklistInput, setBlacklistInput] = useState('');

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  const addToWhitelist = () => {
    if (whitelistInput.trim() && !whitelist.includes(whitelistInput.trim())) {
      setWhitelist([...whitelist, whitelistInput.trim()]);
      setWhitelistInput('');
    }
  };

  const removeFromWhitelist = (domain: string) => {
    setWhitelist(whitelist.filter((d) => d !== domain));
  };

  const addToBlacklist = () => {
    if (blacklistInput.trim() && !blacklist.includes(blacklistInput.trim())) {
      setBlacklist([...blacklist, blacklistInput.trim()]);
      setBlacklistInput('');
    }
  };

  const removeFromBlacklist = (domain: string) => {
    setBlacklist(blacklist.filter((d) => d !== domain));
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-[var(--background)] to-[var(--muted)]/20">
      {/* Header */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--border)] bg-[var(--background)] px-4 lg:px-6">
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

          {/* Navigation */}
          <nav className="hidden items-center gap-1 md:flex">
            <Link to="/">
              <Button variant="ghost" size="sm" className="gap-2">
                <Home className="h-4 w-4" />
                홈
              </Button>
            </Link>
            <Button variant="ghost" size="sm" className="gap-2 bg-[var(--muted)]">
              <Settings className="h-4 w-4" />
              설정
            </Button>
          </nav>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleTheme} className="h-9 w-9">
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 lg:p-6">
        <div className="mx-auto max-w-2xl space-y-6">
          {/* Back Link - Mobile */}
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] md:hidden">
            <ArrowLeft className="h-4 w-4" />
            홈으로 돌아가기
          </Link>

          <div>
            <h1 className="text-2xl font-bold">설정</h1>
            <p className="mt-1 text-[var(--muted-foreground)]">
              팩트체크 검증에 사용할 출처를 관리합니다.
            </p>
          </div>

          {/* Whitelist */}
          <Card className="animate-slide-up">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                신뢰할 수 있는 사이트
              </CardTitle>
              <CardDescription>
                이 목록의 사이트는 팩트체크 검증 시 신뢰할 수 있는 출처로 우선 사용됩니다.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Domain List */}
              <div className="space-y-2">
                {whitelist.map((domain) => (
                  <div
                    key={domain}
                    className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--muted)]/30 px-4 py-2.5"
                  >
                    <span className="text-sm">{domain}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-[var(--muted-foreground)] hover:text-[var(--destructive)]"
                      onClick={() => removeFromWhitelist(domain)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              {/* Add Domain */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="도메인 입력 (예: example.com)"
                  value={whitelistInput}
                  onChange={(e) => setWhitelistInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addToWhitelist()}
                  className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-sm outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20"
                />
                <Button onClick={addToWhitelist} className="gap-2">
                  <Plus className="h-4 w-4" />
                  추가
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Blacklist */}
          <Card className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-100 text-red-600">
                  <X className="h-4 w-4" />
                </span>
                제외할 사이트
              </CardTitle>
              <CardDescription>
                이 목록의 사이트는 팩트체크 검증 시 출처로 사용되지 않습니다.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Domain List */}
              <div className="space-y-2">
                {blacklist.length === 0 ? (
                  <p className="py-4 text-center text-sm text-[var(--muted-foreground)]">
                    등록된 사이트가 없습니다.
                  </p>
                ) : (
                  blacklist.map((domain) => (
                    <div
                      key={domain}
                      className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--muted)]/30 px-4 py-2.5"
                    >
                      <span className="text-sm">{domain}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-[var(--muted-foreground)] hover:text-[var(--destructive)]"
                        onClick={() => removeFromBlacklist(domain)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                )}
              </div>

              {/* Add Domain */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="도메인 입력 (예: fake-news.com)"
                  value={blacklistInput}
                  onChange={(e) => setBlacklistInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addToBlacklist()}
                  className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-sm outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20"
                />
                <Button onClick={addToBlacklist} className="gap-2">
                  <Plus className="h-4 w-4" />
                  추가
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
