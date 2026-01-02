export type Verdict = 'TRUE' | 'FALSE';
export type ClaimStatus = 'pending' | 'applied' | 'ignored';

export interface Source {
  title: string;
  url: string;
}

export interface Claim {
  type: 'claim';
  text: string;
  startIndex: number;
  endIndex: number;
  verdict: Verdict;
  sources: Source[];
  suggestion?: string;
  status: ClaimStatus;
}

export interface Opinion {
  type: 'opinion';
  text: string;
  startIndex: number;
  endIndex: number;
  reason: string;
}

export type Sentence = Claim | Opinion;

export interface FactCheckSummary {
  total: number;
  true: number;
  false: number;
  opinion: number;
}

export interface FactCheckResult {
  id: string;
  title: string;
  originalText: string;
  sentences: Sentence[];
  summary: FactCheckSummary;
  createdAt: string;
}

export interface HistoryItem {
  id: string;
  title: string;
  preview: string;
  checkedCount: number;
  createdAt: string;
}
