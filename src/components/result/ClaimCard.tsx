import { forwardRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle2,
  XCircle,
  RefreshCw,
  X,
  ExternalLink,
  Check,
} from 'lucide-react';
import type { Claim } from '@/types/factcheck';
import { cn } from '@/lib/utils';

interface ClaimCardProps {
  claim: Claim;
  onApply?: () => void;
  onIgnore?: () => void;
  onClick?: () => void;
  disabled?: boolean;
  isActive?: boolean;
}

export const ClaimCard = forwardRef<HTMLDivElement, ClaimCardProps>(
  ({ claim, onApply, onIgnore, onClick, disabled, isActive }, ref) => {
    const isTrue = claim.verdict === 'TRUE';
    const isApplied = claim.status === 'applied';
    const isIgnored = claim.status === 'ignored';

    return (
      <Card
        ref={ref}
        onClick={onClick}
        className={cn(
          'cursor-pointer overflow-hidden transition-all duration-200 hover:shadow-md animate-slide-up',
          isActive && 'ring-2 ring-[var(--primary)] shadow-lg',
          isApplied && 'border-[var(--verdict-applied)] bg-[var(--verdict-applied-bg)]/30',
          isIgnored && 'opacity-60',
          !isApplied && !isIgnored && isTrue && 'border-l-4 border-l-[var(--verdict-true)]',
          !isApplied && !isIgnored && !isTrue && 'border-l-4 border-l-[var(--verdict-false)]'
        )}
      >
        <div className="p-4">
          {/* Header */}
          <div className="mb-3 flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              {isApplied ? (
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--verdict-applied)]">
                  <Check className="h-3.5 w-3.5 text-white" />
                </div>
              ) : isIgnored ? (
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--verdict-ignored)]">
                  <X className="h-3.5 w-3.5 text-white" />
                </div>
              ) : isTrue ? (
                <CheckCircle2 className="h-5 w-5 text-[var(--verdict-true)]" />
              ) : (
                <XCircle className="h-5 w-5 text-[var(--verdict-false)]" />
              )}
              <Badge variant={isApplied ? 'applied' : isIgnored ? 'ignored' : isTrue ? 'verdict_true' : 'verdict_false'}>
                {isApplied ? '수정됨' : isIgnored ? '무시됨' : isTrue ? '사실' : '거짓'}
              </Badge>
            </div>
          </div>

          {/* Content */}
          <p className={cn(
            'text-sm leading-relaxed',
            isIgnored && 'line-through text-[var(--muted-foreground)]'
          )}>
            {claim.text}
          </p>

          {/* Suggestion (only for FALSE claims) */}
          {!isTrue && claim.suggestion && !isApplied && !isIgnored && (
            <div className="mt-3 rounded-lg bg-[var(--verdict-true-bg)] p-3">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--verdict-true)]">
                <RefreshCw className="h-3 w-3" />
                수정 제안
              </div>
              <p className="text-sm text-[var(--foreground)]">{claim.suggestion}</p>
            </div>
          )}

          {/* Sources */}
          {claim.sources.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {claim.sources.map((source, idx) => (
                <a
                  key={idx}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md bg-[var(--muted)] px-2 py-1 text-xs text-[var(--muted-foreground)] hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)] transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  <ExternalLink className="h-3 w-3" />
                  {source.title}
                </a>
              ))}
            </div>
          )}

          {/* Actions (only for FALSE claims with suggestions) */}
          {!isTrue && claim.suggestion && !isApplied && !isIgnored && !disabled && (
            <div className="mt-4 flex items-center gap-2 border-t border-[var(--border)] pt-3">
              <Button
                variant="success"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onApply?.();
                }}
                className="flex-1 gap-1.5"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                수정 적용
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onIgnore?.();
                }}
                className="gap-1.5"
              >
                <X className="h-3.5 w-3.5" />
                무시
              </Button>
            </div>
          )}
        </div>
      </Card>
    );
  }
);

ClaimCard.displayName = 'ClaimCard';
