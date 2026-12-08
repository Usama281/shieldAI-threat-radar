export type Verdict =
  | "CRITICAL THREAT"
  | "HIGH RISK"
  | "SUSPICIOUS"
  | "LIKELY SAFE";

export type Severity = "critical" | "high" | "medium" | "low";

export type Signal = {
  category: string;
  severity: Severity;
  title: string;
  evidence: string;
  explanation: string;
};

export type AnalysisResult = {
  riskScore: number;
  verdict: Verdict;
  attackVector: string;
  summary: string;
  signals: Signal[];
  highlightedTokens: string[];
  safeActions: string[];
  warningCardText: string;
  engine: "live-ai" | "heuristic-fallback";
};

export type Submission = {
  id: string;
  sender: string;
  content: string;
  createdAt: string;
  source: "mobile" | "dashboard";
};

export type ScanCase = {
  id: string;
  sender: string;
  content: string;
  result: AnalysisResult;
  createdAt: string;
  scanDurationMs: number;
  language: string;
};

export type ScoreItem = {
  label: string;
  points: number;
  severity: Severity;
};