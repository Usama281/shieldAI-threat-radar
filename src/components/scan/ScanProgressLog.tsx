const logs = [
  "Extracting URLs and suspicious tokens...",
  "Checking shortened links and risky TLDs...",
  "Matching Roman Urdu bait phrases...",
  "Scanning OTP, KYC, login, and malware patterns...",
  "Building forensic threat dossier...",
];

export function ScanProgressLog({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <div className="mt-4 rounded-2xl border border-cyan-400/20 bg-slate-950 p-4">
      <p className="mb-3 text-xs uppercase tracking-[0.2em] text-cyan-300">
        Live forensic terminal
      </p>

      <div className="space-y-2 font-mono text-xs text-slate-300">
        {logs.map((log, index) => (
          <p key={log} className="animate-pulse">
            [{String(index).padStart(2, "0")}:00] {log}
          </p>
        ))}
      </div>
    </div>
  );
}