"use client";

import {
  AlertTriangle,
  BadgeCheck,
  BellRing,
  Clipboard,
  ExternalLink,
  FileWarning,
  History,
  Loader2,
  Radar,
  RotateCcw,
  Search,
  Sparkles,
  TerminalSquare,
  Trash2,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";

import { HeaderBar } from "@/components/layout/HeaderBar";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { MetricCard } from "@/components/ui/MetricCard";
import { ThreatGauge } from "@/components/dossier/ThreatGauge";
import { ScoreBreakdown } from "@/components/dossier/ScoreBreakdown";
import { UrlIntelPanel } from "@/components/dossier/UrlIntelPanel";
import { ScanProgressLog } from "@/components/scan/ScanProgressLog";
import { CaseReport } from "@/components/dossier/CaseReport";

import { threatPresets } from "@/lib/presets";
import type { AnalysisResult, ScanCase, Submission } from "@/lib/types";
import {
  copyText,
  formatTime,
  makeCaseId,
  severityClasses,
  verdictClasses,
} from "@/lib/utils";
import { detectLanguage } from "@/lib/language";
import {
  addScanCase,
  clearScanHistory,
  loadScanHistory,
  saveScanHistory,
} from "@/lib/history";

const emptyResult: AnalysisResult = {
  riskScore: 0,
  verdict: "LIKELY SAFE",
  attackVector: "Awaiting forensic scan",
  summary: "Load a preset or paste a suspicious message to generate a forensic dossier.",
  signals: [],
  highlightedTokens: [],
  safeActions: [
    "Never share OTP, PIN, password, CNIC, or biometric details with unknown senders.",
    "Verify payment, job, and KYC alerts through official apps or known numbers only.",
    "Warn family or team members before a scam spreads further.",
  ],
  warningCardText: "ShieldAI Threat Radar is awaiting a scan.",
  engine: "heuristic-fallback",
};

const steps = [
  "Extracting IOCs...",
  "Analyzing Intent & URL Structure...",
  "Building Threat Dossier...",
];

function HighlightedText({
  content,
  tokens,
}: {
  content: string;
  tokens: string[];
}) {
  if (!content) return <p className="text-slate-500">No message loaded.</p>;

  const cleanTokens = tokens
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map((token) => token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

  if (!cleanTokens.length) {
    return <p className="whitespace-pre-wrap leading-7 text-slate-300">{content}</p>;
  }

  const regex = new RegExp(`(${cleanTokens.join("|")})`, "gi");
  const parts = content.split(regex);

  return (
    <p className="whitespace-pre-wrap leading-7 text-slate-300">
      {parts.map((part, index) => {
        const isHit = tokens.some(
          (token) => token.toLowerCase() === part.toLowerCase()
        );

        return isHit ? (
          <mark
            key={`${part}-${index}`}
            className="rounded-md bg-cyan-400/20 px-1 py-0.5 text-cyan-100 ring-1 ring-cyan-400/30"
          >
            {part}
          </mark>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        );
      })}
    </p>
  );
}

export default function Home() {
  const [activeNav, setActiveNav] = useState("scan");
  const [sender, setSender] = useState("Unknown SMS");
  const [content, setContent] = useState(threatPresets[0].content);
  const [result, setResult] = useState<AnalysisResult>(emptyResult);
  const [caseId, setCaseId] = useState(makeCaseId());
  const [currentCase, setCurrentCase] = useState<ScanCase | null>(null);
  const [history, setHistory] = useState<ScanCase[]>([]);
  const [historySearch, setHistorySearch] = useState("");
  const [activeTab, setActiveTab] = useState<
    "evidence" | "tokens" | "card" | "report"
  >("evidence");
  const [loading, setLoading] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const language = useMemo(() => detectLanguage(content), [content]);

  const highRiskCount = useMemo(
    () =>
      result.signals.filter(
        (signal) => signal.severity === "critical" || signal.severity === "high"
      ).length,
    [result.signals]
  );

  const filteredHistory = useMemo(() => {
    const q = historySearch.toLowerCase();

    return history.filter((item) =>
      `${item.id} ${item.sender} ${item.content} ${item.result.verdict} ${item.result.attackVector}`
        .toLowerCase()
        .includes(q)
    );
  }, [history, historySearch]);

  async function analyze(custom?: { sender: string; content: string }) {
    const scanSender = custom?.sender ?? sender;
    const scanContent = custom?.content ?? content;

    if (!scanContent.trim()) return;

    const startedAt = performance.now();
    const newCaseId = makeCaseId();

    setLoading(true);
    setStepIndex(0);
    setCaseId(newCaseId);

    const interval = window.setInterval(() => {
      setStepIndex((current) => Math.min(current + 1, steps.length - 1));
    }, 550);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: scanSender,
          content: scanContent,
          mode: "hybrid",
        }),
      });

      const data = (await response.json()) as AnalysisResult;
      const finishedAt = performance.now();

      const scanCase: ScanCase = {
        id: newCaseId,
        sender: scanSender,
        content: scanContent,
        result: data,
        createdAt: new Date().toISOString(),
        scanDurationMs: Math.round(finishedAt - startedAt),
        language: detectLanguage(scanContent),
      };

      setResult(data);
      setCurrentCase(scanCase);
      setHistory(addScanCase(scanCase));
      setActiveTab("evidence");
    } finally {
      window.clearInterval(interval);
      setLoading(false);
      setStepIndex(0);
    }
  }

  async function fetchSubmissions() {
    const response = await fetch("/api/submissions", { cache: "no-store" });
    const data = await response.json();
    setSubmissions(data.submissions ?? []);
  }

  useEffect(() => {
    setHistory(loadScanHistory());
    fetchSubmissions();

    const interval = window.setInterval(fetchSubmissions, 2000);

    const channel =
      "BroadcastChannel" in window
        ? new BroadcastChannel("shieldai-submissions")
        : null;

    channel?.addEventListener("message", fetchSubmissions);

    return () => {
      window.clearInterval(interval);
      channel?.close();
    };
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        analyze();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  async function copyWarning() {
    await copyText(result.warningCardText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  function loadSubmission(item: Submission) {
    setSender(item.sender);
    setContent(item.content);
    analyze({ sender: item.sender, content: item.content });
  }

  function openCase(item: ScanCase) {
    setCaseId(item.id);
    setSender(item.sender);
    setContent(item.content);
    setResult(item.result);
    setCurrentCase(item);
    setActiveNav("scan");
  }

  function removeCase(id: string) {
    const next = history.filter((item) => item.id !== id);
    setHistory(next);
    saveScanHistory(next);
  }

  function scrollToSection(id: string) {
    setActiveNav(id);

    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 50);
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="flex">
        <Sidebar active={activeNav} onSelect={scrollToSection} />

        <div className="min-w-0 flex-1 scan-grid px-4 py-5 pb-28 md:px-6 lg:px-8 lg:pb-5">
          <div className="mx-auto max-w-7xl">
            <HeaderBar
              onCopy={copyWarning}
              onOpenIntake={() => setDrawerOpen(true)}
              copied={copied}
            />

            <section id="scan" className="mb-5 grid gap-3 md:grid-cols-5">
              {threatPresets.map((preset) => (
                <button
                  key={preset.title}
                  onClick={() => {
                    setSender(preset.sender);
                    setContent(preset.content);
                    analyze({ sender: preset.sender, content: preset.content });
                  }}
                  className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-left transition hover:-translate-y-0.5 hover:border-cyan-400/40 hover:bg-slate-900"
                >
                  <div className="mb-3 inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2 py-1 text-xs text-cyan-200">
                    {preset.tag}
                  </div>
                  <h2 className="text-sm font-semibold text-slate-100">
                    {preset.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-400">
                    {preset.content}
                  </p>
                </button>
              ))}
            </section>

            <section className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
              <div className="space-y-5">
                <Card>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <h2 className="flex items-center gap-2 text-lg font-semibold">
                        <TerminalSquare className="h-5 w-5 text-cyan-300" />
                        01 Intake Console
                      </h2>
                      <p className="mt-1 text-sm text-slate-400">
                        Paste a suspicious SMS, WhatsApp message, job offer, or URL.
                      </p>
                    </div>

                    <Badge className="border-slate-700 bg-slate-900 text-slate-300">
                      {language}
                    </Badge>
                  </div>

                  <label className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                    Sender / Source
                  </label>
                  <input
                    value={sender}
                    onChange={(event) => setSender(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm outline-none ring-cyan-400/30 placeholder:text-slate-600 focus:border-cyan-400/60 focus:ring-4"
                    placeholder="Unknown SMS, WhatsApp, HR desk, bank alert..."
                  />

                  <label className="mt-4 block text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                    Message / URL
                  </label>
                  <textarea
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    rows={7}
                    className="mt-2 w-full resize-none rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm leading-6 outline-none ring-cyan-400/30 placeholder:text-slate-600 focus:border-cyan-400/60 focus:ring-4"
                    placeholder="Paste suspicious content here..."
                  />

                  <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
                    <Button onClick={() => analyze()} disabled={loading}>
                      {loading ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Radar className="h-5 w-5" />
                      )}
                      {loading ? steps[stepIndex] : "Run AI Forensic Scan"}
                    </Button>

                    <Button
                      variant="secondary"
                      onClick={() => {
                        setSender("");
                        setContent("");
                        setResult(emptyResult);
                        setCurrentCase(null);
                      }}
                    >
                      <RotateCcw className="h-4 w-4" />
                      Clear
                    </Button>
                  </div>

                  <p className="mt-3 text-xs text-slate-500">
                    Shortcut: Ctrl/⌘ + Enter to scan.
                  </p>

                  <ScanProgressLog active={loading} />
                </Card>

                <Card id="queue">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <h2 className="flex items-center gap-2 text-lg font-semibold">
                        <BellRing className="h-5 w-5 text-cyan-300" />
                        02 Live Mobile Queue
                      </h2>
                      <p className="mt-1 text-sm text-slate-400">
                        Open /submit on a phone, send a message, then scan it here.
                      </p>
                    </div>

                    <a
                      href="/submit"
                      target="_blank"
                      className="inline-flex items-center gap-1 rounded-full border border-slate-700 px-3 py-2 text-xs text-slate-200 hover:border-cyan-400/50"
                    >
                      Open
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <div className="max-h-72 space-y-3 overflow-auto pr-1">
                    {submissions.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-slate-800 p-5 text-sm text-slate-500">
                        No mobile submissions yet.
                      </div>
                    ) : (
                      submissions.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => loadSubmission(item)}
                          className="w-full rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-left hover:border-cyan-400/40"
                        >
                          <div className="mb-2 flex items-center justify-between gap-3">
                            <span className="font-mono text-xs text-cyan-300">
                              {item.id}
                            </span>
                            <span className="text-xs text-slate-500">
                              {formatTime(item.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm font-medium text-slate-200">
                            {item.sender}
                          </p>
                          <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-400">
                            {item.content}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </Card>

                <Card id="history">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <h2 className="flex items-center gap-2 text-lg font-semibold">
                        <History className="h-5 w-5 text-cyan-300" />
                        03 Threat History
                      </h2>
                      <p className="mt-1 text-sm text-slate-400">
                        Local scan history stored in this browser.
                      </p>
                    </div>

                    <Button
                      variant="danger"
                      onClick={() => {
                        clearScanHistory();
                        setHistory([]);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                      Clear
                    </Button>
                  </div>

                  <div className="mb-3 flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900 px-3 py-2">
                    <Search className="h-4 w-4 text-slate-500" />
                    <input
                      value={historySearch}
                      onChange={(event) => setHistorySearch(event.target.value)}
                      placeholder="Search cases, sender, verdict..."
                      className="w-full bg-transparent text-sm outline-none placeholder:text-slate-600"
                    />
                  </div>

                  <div className="max-h-96 space-y-3 overflow-auto pr-1">
                    {filteredHistory.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-slate-800 p-5 text-sm text-slate-500">
                        No matching cases yet.
                      </div>
                    ) : (
                      filteredHistory.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4"
                        >
                          <button
                            onClick={() => openCase(item)}
                            className="w-full text-left"
                          >
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs text-cyan-300">
                                {item.id}
                              </span>
                              <span
                                className={clsx(
                                  "rounded-full border px-2 py-0.5 text-xs",
                                  verdictClasses(item.result.verdict)
                                )}
                              >
                                {item.result.verdict}
                              </span>
                              <span className="font-mono text-xs text-slate-500">
                                {item.result.riskScore}/100
                              </span>
                            </div>

                            <p className="text-sm font-medium text-slate-200">
                              {item.sender}
                            </p>
                            <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-400">
                              {item.content}
                            </p>
                          </button>

                          <div className="mt-3 flex items-center justify-between">
                            <span className="text-xs text-slate-500">
                              {formatTime(item.createdAt)}
                            </span>
                            <button
                              onClick={() => removeCase(item.id)}
                              className="text-xs text-red-300 hover:text-red-200"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </Card>
              </div>

              <div className="space-y-5">
                <Card>
                  <div className="grid gap-5 md:grid-cols-[1fr_180px]">
                    <div>
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <Badge className="border-slate-700 bg-slate-900 font-mono text-slate-300">
                          {caseId}
                        </Badge>
                        <Badge className={verdictClasses(result.verdict)}>
                          {result.verdict}
                        </Badge>
                        <Badge className="border-slate-700 bg-slate-900 text-slate-300">
                          {result.engine === "live-ai"
                            ? "Live AI"
                            : "Fallback Heuristic"}
                        </Badge>
                        <Badge className="border-slate-700 bg-slate-900 text-slate-300">
                          {language}
                        </Badge>
                      </div>

                      <h2 className="text-2xl font-semibold tracking-tight">
                        {result.attackVector}
                      </h2>
                      <p className="mt-3 leading-7 text-slate-300">
                        {result.summary}
                      </p>

                      <div className="mt-5 grid gap-3 sm:grid-cols-4">
                        <MetricCard label="Signals" value={result.signals.length} />
                        <MetricCard label="High Risk" value={highRiskCount} />
                        <MetricCard
                          label="Tokens"
                          value={result.highlightedTokens.length}
                        />
                        <MetricCard
                          label="Scan Time"
                          value={
                            currentCase
                              ? `${(currentCase.scanDurationMs / 1000).toFixed(1)}s`
                              : "—"
                          }
                        />
                      </div>
                    </div>

                    <ThreatGauge score={result.riskScore} />
                  </div>
                </Card>

                <div className="grid gap-5 xl:grid-cols-2">
                  <ScoreBreakdown result={result} />
                  <UrlIntelPanel content={content} />
                </div>

                <Card id="reports">
                  <div className="mb-5 grid grid-cols-4 gap-2 rounded-2xl bg-slate-900 p-1">
                    {[
                      ["evidence", "Evidence"],
                      ["tokens", "Token X-Ray"],
                      ["card", "Alert Card"],
                      ["report", "Report"],
                    ].map(([key, label]) => (
                      <button
                        key={key}
                        onClick={() => setActiveTab(key as typeof activeTab)}
                        className={clsx(
                          "rounded-xl px-3 py-2 text-xs font-semibold transition md:text-sm",
                          activeTab === key
                            ? "bg-cyan-400 text-slate-950"
                            : "text-slate-400 hover:text-slate-100"
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {activeTab === "evidence" && (
                    <div className="space-y-4">
                      {result.signals.some((signal) =>
                        signal.category.includes("Ponzi")
                      ) && (
                        <div className="rounded-3xl border border-red-500/30 bg-red-500/10 p-5">
                          <h3 className="flex items-center gap-2 font-semibold text-red-100">
                            <FileWarning className="h-5 w-5" />
                            Ponzi / Investment Trap Detector
                          </h3>
                          <p className="mt-2 text-sm leading-6 text-red-100/80">
                            Package URLs, referral parameters, and promised returns
                            suggest recruitment-led investment mechanics. Verify
                            corporate registration, regulator status, audited income,
                            and withdrawal proof before any payment.
                          </p>
                        </div>
                      )}

                      {result.signals.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-800 p-6 text-sm text-slate-500">
                          Run a scan to populate forensic evidence cards.
                        </div>
                      ) : (
                        result.signals.map((signal, index) => (
                          <article
                            key={`${signal.title}-${index}`}
                            className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5"
                          >
                            <div className="mb-3 flex flex-wrap items-center gap-2">
                              <Badge className="border-slate-700 bg-slate-950 text-slate-300">
                                {signal.category}
                              </Badge>
                              <Badge
                                className={clsx(
                                  "uppercase",
                                  severityClasses(signal.severity)
                                )}
                              >
                                {signal.severity}
                              </Badge>
                            </div>
                            <h3 className="text-lg font-semibold">
                              {signal.title}
                            </h3>
                            <div className="mt-3 rounded-2xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs leading-5 text-cyan-200">
                              {signal.evidence || "Evidence not specified"}
                            </div>
                            <p className="mt-3 text-sm leading-6 text-slate-300">
                              {signal.explanation}
                            </p>
                          </article>
                        ))
                      )}
                    </div>
                  )}

                  {activeTab === "tokens" && (
                    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
                      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-200">
                        <Zap className="h-4 w-4 text-cyan-300" />
                        Highlighted trigger words, numbers, and URLs
                      </div>
                      <HighlightedText
                        content={content}
                        tokens={result.highlightedTokens}
                      />
                    </div>
                  )}

                  {activeTab === "card" && (
                    <div>
                      <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
                        <pre className="whitespace-pre-wrap text-sm leading-7 text-slate-200">
                          {result.warningCardText}
                        </pre>
                      </div>

                      <Button
                        onClick={copyWarning}
                        variant="secondary"
                        className="mt-4 w-full"
                      >
                        <Clipboard className="h-5 w-5" />
                        {copied
                          ? "Warning Card Copied"
                          : "Copy WhatsApp / Team Alert"}
                      </Button>
                    </div>
                  )}

                  {activeTab === "report" && <CaseReport scanCase={currentCase} />}
                </Card>

                <Card>
                  <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
                    <BadgeCheck className="h-5 w-5 text-emerald-300" />
                    Recommended Containment Protocol
                  </h2>

                  <div className="space-y-3">
                    {result.safeActions.map((action) => (
                      <div
                        key={action}
                        className="flex gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-3"
                      >
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-400/15 text-xs text-emerald-200">
                          ✓
                        </span>
                        <p className="text-sm leading-6 text-slate-300">
                          {action}
                        </p>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </section>
          </div>
        </div>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 p-4 backdrop-blur">
          <div className="ml-auto flex h-full max-w-md flex-col rounded-3xl border border-slate-800 bg-slate-950 p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Live Mobile Intake</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Share this route during a demo.
                </p>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="rounded-full border border-slate-700 px-3 py-1 text-sm text-slate-300"
              >
                Close
              </button>
            </div>

            <div className="rounded-3xl border border-cyan-400/20 bg-cyan-400/10 p-5">
              <p className="text-sm text-cyan-100">
                Open this path on a phone connected to the same dev server:
              </p>
              <p className="mt-3 rounded-2xl bg-slate-950 p-4 font-mono text-lg text-cyan-200">
                /submit
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                On local Wi-Fi, use your machine IP address, for example
                http://192.168.1.10:3000/submit.
              </p>
            </div>

            <div className="mt-5 flex-1 overflow-auto">
              <h3 className="mb-3 text-sm font-semibold text-slate-300">
                Recent submissions
              </h3>

              <div className="space-y-3">
                {submissions.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setDrawerOpen(false);
                      loadSubmission(item);
                    }}
                    className="w-full rounded-2xl border border-slate-800 bg-slate-900 p-4 text-left hover:border-cyan-400/40"
                  >
                    <p className="font-mono text-xs text-cyan-300">{item.id}</p>
                    <p className="mt-2 line-clamp-3 text-sm text-slate-300">
                      {item.content}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="pointer-events-none fixed bottom-5 right-5 hidden rounded-full border border-cyan-400/20 bg-slate-950/80 px-4 py-2 text-xs text-cyan-100 shadow-xl shadow-cyan-950/40 backdrop-blur md:flex">
        <Sparkles className="mr-2 h-4 w-4" />
        Zero-failure hybrid engine active
      </div>
    </main>
  );
}