import type { AnalysisResult, ScoreItem } from "@/lib/types";
import { severityClasses } from "@/lib/utils";

function buildScoreItems(result: AnalysisResult): ScoreItem[] {
  return result.signals.map((signal) => {
    const points =
      signal.severity === "critical"
        ? 32
        : signal.severity === "high"
          ? 22
          : signal.severity === "medium"
            ? 12
            : 4;

    return {
      label: signal.category,
      points,
      severity: signal.severity,
    };
  });
}

export function ScoreBreakdown({ result }: { result: AnalysisResult }) {
  const items = buildScoreItems(result);

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-100">Threat Score Breakdown</h3>
          <p className="mt-1 text-sm text-slate-500">
            Explains why this case reached {result.riskScore}/100.
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-800 p-4 text-sm text-slate-500">
          No suspicious score contributors yet.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.label}>
              <div className="mb-1 flex items-center justify-between gap-3">
                <span className="text-sm text-slate-300">{item.label}</span>
                <span className={`rounded-full border px-2 py-0.5 text-xs ${severityClasses(item.severity)}`}>
                  +{item.points}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-cyan-400"
                  style={{ width: `${Math.min(100, item.points * 2.4)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}