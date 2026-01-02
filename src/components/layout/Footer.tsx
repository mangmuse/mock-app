import { Button } from '@/components/ui/button';
import { Check, X } from 'lucide-react';

interface FooterProps {
  isPreviewMode?: boolean;
  onApply?: () => void;
  onCancel?: () => void;
}

export function Footer({ isPreviewMode, onApply, onCancel }: FooterProps) {
  if (!isPreviewMode) {
    return (
      <footer className="flex h-10 shrink-0 items-center justify-center border-t border-[var(--border)] bg-[var(--muted)]/30 px-4">
        <p className="text-xs text-[var(--muted-foreground)]">
          AI 기반 팩트체크 에디터 &copy; 2026
        </p>
      </footer>
    );
  }

  return (
    <footer className="flex h-14 shrink-0 items-center justify-between border-t border-[var(--border)] bg-amber-50 px-4 lg:px-6">
      <p className="text-sm text-amber-700">
        기록에서 불러온 내용입니다. 적용하시겠습니까?
      </p>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onCancel} className="gap-1.5">
          <X className="h-4 w-4" />
          취소
        </Button>
        <Button variant="success" size="sm" onClick={onApply} className="gap-1.5">
          <Check className="h-4 w-4" />
          적용
        </Button>
      </div>
    </footer>
  );
}
