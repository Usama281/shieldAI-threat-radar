import type { Severity, Verdict } from "./types";

export function makeCaseId() {
  return `SHD-${Math.random().toString(16).slice(2, 8).toUpperCase()}`;
}

export function verdictClasses(verdict: Verdict) {
  return {
    "CRITICAL THREAT": "border-red-500/40 bg-red-500/10 text-red-200",
    "HIGH RISK": "border-orange-500/40 bg-orange-500/10 text-orange-200",
    SUSPICIOUS: "border-yellow-500/40 bg-yellow-500/10 text-yellow-100",
    "LIKELY SAFE": "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
  }[verdict];
}

export function severityClasses(severity: Severity) {
  return {
    critical: "border-red-500/30 bg-red-500/15 text-red-200",
    high: "border-orange-500/30 bg-orange-500/15 text-orange-200",
    medium: "border-yellow-500/30 bg-yellow-500/15 text-yellow-100",
    low: "border-emerald-500/30 bg-emerald-500/15 text-emerald-200",
  }[severity];
}

export function scoreColor(score: number) {
  if (score >= 82) return "#ef4444";
  if (score >= 62) return "#f97316";
  if (score >= 32) return "#eab308";
  return "#10b981";
}

export function formatTime(value: string) {
  return new Date(value).toLocaleString([], {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "short",
  });
}

export function copyText(text: string) {
  return navigator.clipboard.writeText(text);
}