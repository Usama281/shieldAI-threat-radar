import { Link2 } from "lucide-react";
import { extractUrlIntel } from "@/lib/urlIntel";

export function UrlIntelPanel({ content }: { content: string }) {
  const urls = extractUrlIntel(content);

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
      <h3 className="mb-1 flex items-center gap-2 font-semibold text-slate-100">
        <Link2 className="h-4 w-4 text-cyan-300" />
        URL Intelligence
      </h3>
      <p className="mb-4 text-sm text-slate-500">
        Domain, path, query, shortener, referral, and auth-path inspection.
      </p>

      {urls.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-800 p-4 text-sm text-slate-500">
          No URLs detected in this message.
        </p>
      ) : (
        <div className="space-y-3">
          {urls.map((item) => (
            <div
              key={item.raw}
              className="rounded-2xl border border-slate-800 bg-slate-950 p-4"
            >
              <p className="break-all font-mono text-xs text-cyan-200">{item.raw}</p>

              <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                <Info label="Domain" value={item.domain} />
                <Info label="TLD" value={item.tld} />
                <Info label="Path" value={item.path || "/"} />
                <Info label="Query" value={item.query || "none"} />
                <Info label="Shortener" value={item.isShortener ? "yes" : "no"} />
                <Info label="Referral" value={item.hasReferral ? "yes" : "no"} />
              </div>

              <div className="mt-3 rounded-xl border border-orange-500/20 bg-orange-500/10 p-3 text-sm leading-6 text-orange-100">
                {item.riskReason}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2">
      <p className="text-xs uppercase tracking-[0.15em] text-slate-500">{label}</p>
      <p className="mt-1 break-all font-mono text-xs text-slate-300">{value}</p>
    </div>
  );
}