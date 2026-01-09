import { forwardRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FileText, Search, Loader2, Sparkles } from 'lucide-react';
import {
  FactCheckEditor,
  type FactCheckEditorHandle,
} from './FactCheckEditor';
import type { Sentence } from '@/types/factcheck';

interface EditorPanelProps {
  text: string;
  onTextChange: (text: string) => void;
  onCheck: () => void;
  onLoadSample: () => void;
  isLoading?: boolean;
  isPreviewMode?: boolean;
  sentences?: Sentence[];
  onSentenceClick?: (index: number) => void;
  activeSentenceIndex?: number | null;
}

export const EditorPanel = forwardRef<FactCheckEditorHandle, EditorPanelProps>(
  (
    {
      text,
      onTextChange,
      onCheck,
      onLoadSample,
      isLoading,
      isPreviewMode,
      sentences,
      onSentenceClick,
      activeSentenceIndex,
    },
    ref
  ) => {
    const charCount = text.length;

    return (
      <div className="flex h-full flex-col">
        {/* Toolbar */}
        <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--background)]/50 backdrop-blur-sm px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--primary)]" />
              <span className="text-sm font-medium">
                {isPreviewMode ? '미리보기' : '텍스트 입력'}
              </span>
            </div>
            {charCount > 0 && (
              <span className="rounded-full bg-[var(--primary)]/10 px-2.5 py-1 text-xs font-medium text-[var(--primary)]">
                {charCount.toLocaleString()}자
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onLoadSample}
              disabled={isLoading || isPreviewMode}
              className="gap-1.5"
            >
              <FileText className="h-4 w-4" />
              샘플
            </Button>
            <Button
              size="sm"
              onClick={onCheck}
              disabled={!text.trim() || isLoading || isPreviewMode}
              className="gap-1.5"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              전체 검사
            </Button>
          </div>
        </div>

        {/* Editor Area */}
        <Card className="m-4 flex-1 overflow-hidden border-2 border-dashed border-[var(--muted)]/50 bg-[var(--card)]/50 shadow-sm transition-all duration-200 focus-within:border-[var(--primary)]/30 focus-within:shadow-md">
          <FactCheckEditor
            ref={ref}
            content={text}
            onContentChange={onTextChange}
            sentences={sentences}
            disabled={isPreviewMode}
            onSentenceClick={onSentenceClick}
            activeSentenceIndex={activeSentenceIndex}
          />
        </Card>
      </div>
    );
  }
);

EditorPanel.displayName = 'EditorPanel';
