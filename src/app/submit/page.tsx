"use client";

import { CheckCircle2, Loader2, Send, Shield, Smartphone } from "lucide-react";
import { useState } from "react";

export default function SubmitPage() {
  const [sender, setSender] = useState("Mobile demo user");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentId, setSentId] = useState<string | null>(null);

  async function submit() {
    if (!content.trim()) return;

    setLoading(true);
    setSentId(null);

    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sender, content }),
      });

      const data = await response.json();

      if (response.ok) {
        setSentId(data.submission.id);
        setContent("");

        if ("BroadcastChannel" in window) {
          const channel = new BroadcastChannel("shieldai-submissions");
          channel.postMessage({ type: "new-submission" });
          channel.close();
        }
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-6 text-slate-100">
      <div className="mx-auto max-w-lg">
        <header className="mb-6 rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10">
            <Shield className="h-7 w-7 text-cyan-300" />
          </div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300">
            <Smartphone className="h-3.5 w-3.5" />
            Live Mobile Intake
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">Submit a suspicious message</h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Paste an SMS, WhatsApp message, job offer, or URL. It will appear in the ShieldAI dashboard queue within a few seconds.
          </p>
        </header>

        <section className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
          <label className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Sender / Source</label>
          <input
            value={sender}
            onChange={(event) => setSender(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none ring-cyan-400/30 placeholder:text-slate-600 focus:border-cyan-400/60 focus:ring-4"
            placeholder="Unknown number, WhatsApp, HR desk..."
          />

          <label className="mt-4 block text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Suspicious content</label>
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={9}
            className="mt-2 w-full resize-none rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm leading-6 outline-none ring-cyan-400/30 placeholder:text-slate-600 focus:border-cyan-400/60 focus:ring-4"
            placeholder="Paste message or URL here..."
          />

          <button
            onClick={submit}
            disabled={loading || !content.trim()}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            {loading ? "Submitting..." : "Send to Threat Radar"}
          </button>

          {sentId && (
            <div className="mt-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-5 w-5" />
                Submitted successfully
              </div>
              <p className="mt-2 font-mono text-xs text-emerald-200">{sentId}</p>
            </div>
          )}
        </section>

        <p className="mt-5 text-center text-xs leading-5 text-slate-500">
          Safety note: Do not submit real OTPs, passwords, CNIC numbers, or full bank account details during a public demo.
        </p>
      </div>
    </main>
  );
}