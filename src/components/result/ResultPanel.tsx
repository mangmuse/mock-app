import { useRef, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BarChart3, History, Search, CheckCircle2, XCircle, MessageSquare, FileQuestion } from 'lucide-react';
import type { FactCheckResult, HistoryItem } from '@/types/factcheck';
import { ClaimCard } from './ClaimCard';
import { OpinionCard } from './OpinionCard';
import { HistoryList } from '../history/HistoryList';

interface ResultPanelProps {
  result: FactCheckResult | null;
  history: HistoryItem[];
  activeTab: 'result' | 'history';
  onTabChange: (tab: 'result' | 'history') => void;
  onApplySuggestion: (claimIndex: number) => void;
  onIgnoreClaim: (claimIndex: number) => void;
  onSelectHistory: (historyId: string) => void;
  onCardClick?: (index: number) => void;
  isPreviewMode?: boolean;
  selectedHistoryId?: string | null;
  activeSentenceIndex?: number | null;
}

export function ResultPanel({
  result,
  history,
  activeTab,
  onTabChange,
  onApplySuggestion,
  onIgnoreClaim,
  onSelectHistory,
  onCardClick,
  isPreviewMode,
  selectedHistoryId,
  activeSentenceIndex,
}: ResultPanelProps) {
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Scroll to active card when activeSentenceIndex changes
  useEffect(() => {
    if (activeSentenceIndex !== null && activeSentenceIndex !== undefined) {
      const cardEl = cardRefs.current[activeSentenceIndex];
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [activeSentenceIndex]);

  const hasNoFactCheckTargets =
    result &&
    result.sentences.length > 0 &&
    result.sentences.every(
      (s) => s.type === 'opinion' || (s.type === 'claim' && s.status === 'ignored')
    );

  return (
    <div className="flex h-full min-h-0 flex-col border-l border-[var(--border)] bg-[var(--muted)]/30">
      <Tabs
        value={activeTab}
        onValueChange={(v) => onTabChange(v as 'result' | 'history')}
        className="flex h-full min-h-0 flex-col gap-0"
      >
        <TabsList className="grid h-auto w-full grid-cols-2 rounded-none border-b border-[var(--border)] bg-transparent p-0">
          <TabsTrigger
            value="result"
            className="h-auto gap-2 rounded-none border-b-2 border-transparent bg-transparent py-3.5 text-[var(--muted-foreground)] shadow-none transition-all data-[state=active]:border-[var(--primary)] data-[state=active]:bg-[var(--primary)]/5 data-[state=active]:text-[var(--foreground)] data-[state=active]:shadow-none"
          >
            <BarChart3 className="h-4 w-4" />
            검증 결과
          </TabsTrigger>
          <TabsTrigger
            value="history"
            className="h-auto gap-2 rounded-none border-b-2 border-transparent bg-transparent py-3.5 text-[var(--muted-foreground)] shadow-none transition-all data-[state=active]:border-[var(--primary)] data-[state=active]:bg-[var(--primary)]/5 data-[state=active]:text-[var(--foreground)] data-[state=active]:shadow-none"
          >
            <History className="h-4 w-4" />
            기록
          </TabsTrigger>
        </TabsList>

        <TabsContent value="result" className="mt-0 min-h-0 flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            {result ? (
              <div className="space-y-4 p-4">
                {/* Summary */}
                <div className="rounded-xl border border-[var(--border)] bg-gradient-to-br from-[var(--card)] to-[var(--muted)]/30 p-4 shadow-sm">
                  <div className="mb-3 text-sm font-medium text-[var(--muted-foreground)]">
                    분석 결과
                    {isPreviewMode && (
                      <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700">
                        미리보기
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="flex flex-col items-center rounded-lg bg-[var(--verdict-true-bg)] p-3">
                      <CheckCircle2 className="mb-1 h-5 w-5 text-[var(--verdict-true)]" />
                      <div className="text-2xl font-bold text-[var(--verdict-true)]">
                        {result.summary.true}
                      </div>
                      <div className="text-xs text-[var(--verdict-true)]">사실</div>
                    </div>
                    <div className="flex flex-col items-center rounded-lg bg-[var(--verdict-false-bg)] p-3">
                      <XCircle className="mb-1 h-5 w-5 text-[var(--verdict-false)]" />
                      <div className="text-2xl font-bold text-[var(--verdict-false)]">
                        {result.summary.false}
                      </div>
                      <div className="text-xs text-[var(--verdict-false)]">거짓</div>
                    </div>
                    <div className="flex flex-col items-center rounded-lg bg-[var(--verdict-opinion-bg)] p-3">
                      <MessageSquare className="mb-1 h-5 w-5 text-[var(--verdict-opinion)]" />
                      <div className="text-2xl font-bold text-[var(--verdict-opinion)]">
                        {result.summary.opinion}
                      </div>
                      <div className="text-xs text-[var(--verdict-opinion)]">의견</div>
                    </div>
                  </div>
                </div>

                {/* No fact check targets message */}
                {hasNoFactCheckTargets && (
                  <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-[var(--muted-foreground)]/30 bg-[var(--muted)]/30 p-6 text-center">
                    <FileQuestion className="h-10 w-10 text-[var(--muted-foreground)]" />
                    <div>
                      <p className="font-medium text-[var(--muted-foreground)]">
                        팩트체크할 대상이 없습니다
                      </p>
                      <p className="mt-1 text-sm text-[var(--muted-foreground)]/70">
                        입력된 텍스트에 검증 가능한 사실 주장이 없습니다.
                      </p>
                    </div>
                  </div>
                )}

                {/* Result Cards */}
                <div className="space-y-3">
                  {result.sentences.map((sentence, index) =>
                    sentence.type === 'claim' ? (
                      <ClaimCard
                        key={index}
                        ref={(el) => {
                          cardRefs.current[index] = el;
                        }}
                        claim={sentence}
                        onApply={() => onApplySuggestion(index)}
                        onIgnore={() => onIgnoreClaim(index)}
                        onClick={() => onCardClick?.(index)}
                        disabled={isPreviewMode}
                        isActive={activeSentenceIndex === index}
                      />
                    ) : (
                      <OpinionCard
                        key={index}
                        ref={(el) => {
                          cardRefs.current[index] = el;
                        }}
                        opinion={sentence}
                        onClick={() => onCardClick?.(index)}
                        isActive={activeSentenceIndex === index}
                      />
                    )
                  )}
                </div>
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
                <div className="rounded-full bg-gradient-to-br from-[var(--primary)]/10 to-[var(--primary)]/5 p-5">
                  <Search className="h-8 w-8 text-[var(--primary)]/60" />
                </div>
                <div>
                  <p className="font-medium">팩트체크 대기 중</p>
                  <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                    텍스트를 입력하고 '전체 검사'를 눌러주세요
                  </p>
                </div>
              </div>
            )}
          </ScrollArea>
        </TabsContent>

        <TabsContent value="history" className="mt-0 min-h-0 flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <HistoryList
              history={history}
              onSelect={onSelectHistory}
              selectedId={selectedHistoryId}
            />
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
