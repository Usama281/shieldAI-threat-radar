import { Gauge } from "lucide-react";
import { scoreColor } from "@/lib/utils";

export function ThreatGauge({ score }: { score: number }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-800 bg-slate-900/70 p-4">
      <div
        className="gauge-ring grid h-36 w-36 place-items-center rounded-full"
        style={
          {
            "--score": score,
            "--gauge-color": scoreColor(score),
          } as React.CSSProperties
        }
      >
        <div className="grid h-24 w-24 place-items-center rounded-full border border-slate-800 bg-slate-950">
          <div className="text-center">
            <p className="font-mono text-3xl font-bold tabular-nums">{score}</p>
            <p className="text-xs text-slate-500">/100</p>
          </div>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-2 text-sm text-slate-400">
        <Gauge className="h-4 w-4" />
        Threat Index
      </p>
    </div>
  );
}