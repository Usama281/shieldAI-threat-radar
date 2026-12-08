"use client";

import { Copy, Radio, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function HeaderBar({
  onCopy,
  onOpenIntake,
  copied,
}: {
  onCopy: () => void;
  onOpenIntake: () => void;
  copied: boolean;
}) {
  return (
    <header className="mb-5 flex flex-col gap-4 rounded-3xl border border-slate-800 bg-slate-950/80 p-4 shadow-2xl shadow-cyan-950/20 backdrop-blur md:flex-row md:items-center md:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-semibold tracking-tight md:text-2xl">
            ShieldAI
          </h1>
        </div>
        <p className="mt-1 text-sm text-slate-400">
          AI-powered scam, phishing, smishing, and Ponzi fraud forensic analyzer.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
          <Radio className="h-4 w-4" />
          AI Hybrid Engine Ready
        </span>

        <Button variant="secondary" onClick={onOpenIntake}>
          <Smartphone className="h-4 w-4" />
          Live Mobile Intake
        </Button>

        <Button onClick={onCopy}>
          <Copy className="h-4 w-4" />
          {copied ? "Copied" : "Share Alert Card"}
        </Button>
      </div>
    </header>
  );
}