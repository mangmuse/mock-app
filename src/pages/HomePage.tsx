import { useState, useRef, useCallback } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { EditorPanel } from '@/components/editor/EditorPanel';
import { ResultPanel } from '@/components/result/ResultPanel';
import type { FactCheckEditorHandle } from '@/components/editor/FactCheckEditor';
import type { FactCheckResult, HistoryItem, Claim, Sentence } from '@/types/factcheck';

// Mock data for demonstration
const SAMPLE_TEXT = `GPT-4는 OpenAI가 2023년 3월에 출시한 대규모 언어 모델입니다. GPT-4는 1조 개의 파라미터를 가지고 있으며, 이전 버전보다 훨씬 정확한 추론이 가능합니다. 또한 GPT-4는 이미지 입력을 처리할 수 있는 최초의 GPT 모델입니다.`;

const MOCK_RESULT: FactCheckResult = {
  id: '1',
  title: 'GPT-4 관련 문서',
  originalText: SAMPLE_TEXT,
  sentences: [
    {
      type: 'claim',
      text: 'GPT-4는 OpenAI가 2023년 3월에 출시한 대규모 언어 모델입니다.',
      startIndex: 0,
      endIndex: 47,
      verdict: 'TRUE',
      sources: [{ title: 'OpenAI 블로그', url: 'https://openai.com/blog/gpt-4' }],
      status: 'pending',
    },
    {
      type: 'claim',
      text: 'GPT-4는 1조 개의 파라미터를 가지고 있으며,',
      startIndex: 49,
      endIndex: 76,
      verdict: 'FALSE',
      sources: [{ title: 'OpenAI 기술 보고서', url: 'https://openai.com/research/gpt-4' }],
      suggestion: 'GPT-4의 파라미터 수는 공개되지 않았으며,',
      status: 'pending',
    },
    {
      type: 'opinion',
      text: '이전 버전보다 훨씬 정확한 추론이 가능합니다.',
      startIndex: 78,
      endIndex: 102,
      reason: '주관적인 비교 표현으로 팩트체크 대상이 아닙니다.',
    },
    {
      type: 'claim',
      text: 'GPT-4는 이미지 입력을 처리할 수 있는 최초의 GPT 모델입니다.',
      startIndex: 108,
      endIndex: 150,
      verdict: 'TRUE',
      sources: [{ title: 'OpenAI GPT-4 발표', url: 'https://openai.com/gpt-4' }],
      status: 'pending',
    },
  ],
  summary: {
    total: 4,
    true: 2,
    false: 1,
    opinion: 1,
  },
  createdAt: '2026-01-02T14:32:00Z',
};

const MOCK_HISTORY: HistoryItem[] = [
  {
    id: '1',
    title: 'GPT-4 관련 문서',
    preview: 'GPT-4는 OpenAI가 2023년 3월에 출시한 대규모...',
    checkedCount: 2,
    createdAt: '2026-01-02T14:32:00Z',
  },
  {
    id: '2',
    title: '한국 경제 기사 분석',
    preview: '한국의 2023년 GDP 성장률은 1.4%를 기록했습니다. 이는 세계 평...',
    checkedCount: 2,
    createdAt: '2026-01-01T09:15:00Z',
  },
  {
    id: '3',
    title: '건강 정보 검증',
    preview: '커피를 하루 5잔 이상 마시면 심장병 위험이 50% 증가합니다....',
    checkedCount: 1,
    createdAt: '2025-12-31T16:45:00Z',
  },
];

export function HomePage() {
  const [text, setText] = useState('');
  const [result, setResult] = useState<FactCheckResult | null>(null);
  const [activeTab, setActiveTab] = useState<'result' | 'history'>('result');
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState<number | null>(null);
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);

  const editorRef = useRef<FactCheckEditorHandle>(null);

  const handleCheck = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      // Deep clone to avoid mutation issues
      const newResult = JSON.parse(JSON.stringify(MOCK_RESULT)) as FactCheckResult;
      newResult.originalText = text;
      setResult(newResult);
      setActiveTab('result');
      setIsLoading(false);
    }, 1000);
  };

  const handleLoadSample = () => {
    setText(SAMPLE_TEXT);
    setResult(null);
    setActiveSentenceIndex(null);
  };

  // Recalculate indices after text replacement
  const recalculateIndices = useCallback(
    (
      sentences: Sentence[],
      changedIndex: number,
      oldLength: number,
      newLength: number
    ): Sentence[] => {
      const diff = newLength - oldLength;

      return sentences.map((sentence, idx) => {
        if (idx <= changedIndex) {
          return sentence;
        }
        // Shift indices for subsequent sentences
        return {
          ...sentence,
          startIndex: sentence.startIndex + diff,
          endIndex: sentence.endIndex + diff,
        };
      });
    },
    []
  );

  const handleApplySuggestion = (claimIndex: number) => {
    if (!result || !editorRef.current) return;

    const sentence = result.sentences[claimIndex];
    if (sentence.type !== 'claim') return;

    const claim = sentence as Claim;
    const suggestion = claim.suggestion;
    if (!suggestion) return;

    const oldText = claim.text;
    const newText = suggestion;

    // Replace text in editor
    editorRef.current.replaceText(claim.startIndex, claim.endIndex, newText);

    // Update the text state
    const newFullText =
      text.slice(0, claim.startIndex) + newText + text.slice(claim.endIndex);
    setText(newFullText);

    // Update sentences with new indices and status
    let updatedSentences = [...result.sentences];

    // Update the changed claim
    updatedSentences[claimIndex] = {
      ...claim,
      text: newText,
      endIndex: claim.startIndex + newText.length,
      status: 'applied',
    };

    // Recalculate indices for subsequent sentences
    updatedSentences = recalculateIndices(
      updatedSentences,
      claimIndex,
      oldText.length,
      newText.length
    );

    setResult({ ...result, sentences: updatedSentences });
  };

  const handleIgnoreClaim = (claimIndex: number) => {
    if (!result) return;

    const updatedSentences = result.sentences.map((sentence, idx) => {
      if (idx === claimIndex && sentence.type === 'claim') {
        return { ...sentence, status: 'ignored' as const };
      }
      return sentence;
    });

    setResult({ ...result, sentences: updatedSentences });
  };

  const handleSelectHistory = (historyId: string) => {
    const historyItem = MOCK_HISTORY.find((h) => h.id === historyId);
    if (historyItem) {
      setText(SAMPLE_TEXT);
      // Deep clone to avoid mutation issues
      const newResult = JSON.parse(JSON.stringify(MOCK_RESULT)) as FactCheckResult;
      setResult(newResult);
      setActiveTab('result');
      setIsPreviewMode(true);
      setSelectedHistoryId(historyId);
    }
  };

  const handleApplyPreview = () => {
    setIsPreviewMode(false);
    setSelectedHistoryId(null);
  };

  const handleCancelPreview = () => {
    setText('');
    setResult(null);
    setIsPreviewMode(false);
    setSelectedHistoryId(null);
    setActiveSentenceIndex(null);
  };

  // Editor highlight click → scroll to card
  const handleSentenceClick = (index: number) => {
    setActiveSentenceIndex(index);
    setActiveTab('result');
  };

  // Card click → scroll to editor position
  const handleCardClick = (index: number) => {
    setActiveSentenceIndex(index);
    editorRef.current?.scrollToSentence(index);
  };

  return (
    <div className="flex h-screen flex-col bg-gradient-to-br from-[var(--background)] to-[var(--muted)]/20">
      <Header isPreviewMode={isPreviewMode} />

      {/* Main Content - Responsive Layout */}
      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Editor Panel */}
        <div className="min-h-0 flex-1 overflow-hidden lg:w-[60%]">
          <EditorPanel
            ref={editorRef}
            text={text}
            onTextChange={setText}
            onCheck={handleCheck}
            onLoadSample={handleLoadSample}
            isLoading={isLoading}
            isPreviewMode={isPreviewMode}
            sentences={result?.sentences}
            onSentenceClick={handleSentenceClick}
            activeSentenceIndex={activeSentenceIndex}
          />
        </div>

        {/* Result Panel */}
        <div className="min-h-0 flex-1 overflow-hidden lg:w-[40%] lg:flex-none">
          <ResultPanel
            result={result}
            history={MOCK_HISTORY}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onApplySuggestion={handleApplySuggestion}
            onIgnoreClaim={handleIgnoreClaim}
            onSelectHistory={handleSelectHistory}
            onCardClick={handleCardClick}
            isPreviewMode={isPreviewMode}
            selectedHistoryId={selectedHistoryId}
            activeSentenceIndex={activeSentenceIndex}
          />
        </div>
      </main>

      <Footer
        isPreviewMode={isPreviewMode}
        onApply={handleApplyPreview}
        onCancel={handleCancelPreview}
      />
    </div>
  );
}
