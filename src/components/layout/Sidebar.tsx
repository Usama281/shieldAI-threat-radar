"use client";

import {
  FileText,
  History,
  Radar,
  Settings,
  Shield,
  SlidersHorizontal,
  Smartphone,
} from "lucide-react";
import clsx from "clsx";

const navItems = [
  { label: "Scan Console", icon: Radar, id: "scan" },
  { label: "Live Intake", icon: Smartphone, id: "queue" },
  { label: "Threat History", icon: History, id: "history" },
  { label: "Rules Engine", icon: SlidersHorizontal, id: "rules" },
  { label: "Reports", icon: FileText, id: "reports" },
  { label: "Settings", icon: Settings, id: "settings" },
];

export function Sidebar({
  active = "scan",
  onSelect,
}: {
  active?: string;
  onSelect?: (id: string) => void;
}) {
  return (
    <>
      <aside className="hidden min-h-screen w-72 shrink-0 border-r border-slate-800 bg-slate-950/95 p-4 lg:block">
        <div className="mb-8 flex items-center gap-3 rounded-3xl border border-cyan-400/20 bg-cyan-400/10 p-4">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-cyan-400/15">
            <Shield className="h-6 w-6 text-cyan-300" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-100">ShieldAI</p>
            <p className="text-xs text-slate-400">Threat Radar</p>
          </div>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => onSelect?.(item.id)}
                className={clsx(
                  "flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm transition",
                  active === item.id
                    ? "border border-cyan-400/30 bg-cyan-400/10 text-cyan-100"
                    : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      <nav className="fixed bottom-3 left-3 right-3 z-40 grid grid-cols-5 rounded-3xl border border-slate-800 bg-slate-950/95 p-2 shadow-2xl backdrop-blur lg:hidden">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => onSelect?.(item.id)}
              className={clsx(
                "grid place-items-center rounded-2xl px-2 py-2 text-xs",
                active === item.id
                  ? "bg-cyan-400 text-slate-950"
                  : "text-slate-500"
              )}
            >
              <Icon className="mb-1 h-4 w-4" />
              <span className="sr-only sm:not-sr-only">{item.label.split(" ")[0]}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}