import type { ScanCase } from "@/lib/types";
import { Button } from "@/components/ui/Button";

export function CaseReport({ scanCase }: { scanCase: ScanCase | null }) {
  if (!scanCase) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-800 p-6 text-sm text-slate-500">
        Run a scan to generate a printable case report.
      </div>
    );
  }

  return (
    <div>
      <div className="print:hidden">
        <Button variant="secondary" onClick={() => window.print()}>
          Print / Save PDF Report
        </Button>
      </div>

      <article className="mt-4 rounded-3xl border border-slate-800 bg-slate-900/70 p-6 print:border-none print:bg-white print:text-black">
        <h2 className="text-2xl font-bold">ShieldAI Threat Radar Case Report</h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <ReportRow label="Case ID" value={scanCase.id} />
          <ReportRow label="Scanned At" value={new Date(scanCase.createdAt).toLocaleString()} />
          <ReportRow label="Sender" value={scanCase.sender} />
          <ReportRow label="Language" value={scanCase.language} />
          <ReportRow label="Verdict" value={scanCase.result.verdict} />
          <ReportRow label="Threat Index" value={`${scanCase.result.riskScore}/100`} />
          <ReportRow label="Attack Vector" value={scanCase.result.attackVector} />
          <ReportRow label="Engine" value={scanCase.result.engine} />
        </div>

        <h3 className="mt-6 font-semibold">Input</h3>
        <p className="mt-2 whitespace-pre-wrap rounded-2xl border border-slate-800 p-4 text-sm leading-6 print:border-gray-300">
          {scanCase.content}
        </p>

        <h3 className="mt-6 font-semibold">Summary</h3>
        <p className="mt-2 text-sm leading-6">{scanCase.result.summary}</p>

        <h3 className="mt-6 font-semibold">Evidence</h3>
        <div className="mt-2 space-y-3">
          {scanCase.result.signals.map((signal) => (
            <div key={signal.title} className="rounded-2xl border border-slate-800 p-4 print:border-gray-300">
              <p className="font-semibold">{signal.title}</p>
              <p className="mt-1 text-sm">{signal.category} · {signal.severity}</p>
              <p className="mt-2 font-mono text-xs">{signal.evidence}</p>
              <p className="mt-2 text-sm leading-6">{signal.explanation}</p>
            </div>
          ))}
        </div>

        <h3 className="mt-6 font-semibold">Recommended Actions</h3>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm">
          {scanCase.result.safeActions.map((action) => (
            <li key={action}>{action}</li>
          ))}
        </ol>
      </article>
    </div>
  );
}

function ReportRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-800 p-3 print:border-gray-300">
      <p className="text-xs uppercase tracking-[0.15em] text-slate-500 print:text-gray-500">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium">{value}</p>
    </div>
  );
}