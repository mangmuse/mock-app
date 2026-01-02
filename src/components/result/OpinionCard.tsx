import { forwardRef } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageSquare } from 'lucide-react';
import type { Opinion } from '@/types/factcheck';
import { cn } from '@/lib/utils';

interface OpinionCardProps {
  opinion: Opinion;
  onClick?: () => void;
  isActive?: boolean;
}

export const OpinionCard = forwardRef<HTMLDivElement, OpinionCardProps>(
  ({ opinion, onClick, isActive }, ref) => {
    return (
      <Card
        ref={ref}
        onClick={onClick}
        className={cn(
          'cursor-pointer overflow-hidden border-l-4 border-l-[var(--verdict-opinion)] transition-all duration-200 hover:shadow-md animate-slide-up',
          isActive && 'ring-2 ring-[var(--primary)] shadow-lg'
        )}
      >
        <div className="p-4">
          {/* Header */}
          <div className="mb-3 flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-[var(--verdict-opinion)]" />
            <Badge variant="opinion">의견</Badge>
          </div>

          {/* Content */}
          <p className="text-sm leading-relaxed">{opinion.text}</p>

          {/* Reason */}
          <div className="mt-3 rounded-lg bg-[var(--verdict-opinion-bg)] p-3">
            <p className="text-xs text-[var(--verdict-opinion)]">{opinion.reason}</p>
          </div>
        </div>
      </Card>
    );
  }
);

OpinionCard.displayName = 'OpinionCard';
