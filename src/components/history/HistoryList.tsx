import { Card } from '@/components/ui/card';
import { Clock, FileText } from 'lucide-react';
import type { HistoryItem } from '@/types/factcheck';
import { cn } from '@/lib/utils';

interface HistoryListProps {
  history: HistoryItem[];
  onSelect: (historyId: string) => void;
  selectedId?: string | null;
}

export function HistoryList({ history, onSelect, selectedId }: HistoryListProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return '오늘';
    } else if (diffDays === 1) {
      return '어제';
    } else if (diffDays < 7) {
      return `${diffDays}일 전`;
    } else {
      return date.toLocaleDateString('ko-KR', {
        month: 'short',
        day: 'numeric',
      });
    }
  };

  if (history.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="rounded-full bg-gradient-to-br from-[var(--muted)]/50 to-[var(--muted)]/30 p-5">
          <Clock className="h-8 w-8 text-[var(--muted-foreground)]/60" />
        </div>
        <div>
          <p className="font-medium text-[var(--muted-foreground)]">기록이 없습니다</p>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]/70">
            팩트체크를 진행하면 기록이 저장됩니다
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2 p-4">
      {history.map((item) => (
        <Card
          key={item.id}
          onClick={() => onSelect(item.id)}
          className={cn(
            'cursor-pointer p-4 transition-all duration-200 hover:shadow-md',
            selectedId === item.id && 'ring-2 ring-[var(--primary)] bg-[var(--primary)]/5'
          )}
        >
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--muted)]">
              <FileText className="h-4 w-4 text-[var(--muted-foreground)]" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="truncate text-sm font-medium">{item.title}</h3>
                <span className="shrink-0 text-xs text-[var(--muted-foreground)]">
                  {formatDate(item.createdAt)}
                </span>
              </div>
              <p className="mt-1 truncate text-xs text-[var(--muted-foreground)]">
                {item.preview}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span className="rounded-full bg-[var(--primary)]/10 px-2 py-0.5 text-xs font-medium text-[var(--primary)]">
                  {item.checkedCount}개 검증
                </span>
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
