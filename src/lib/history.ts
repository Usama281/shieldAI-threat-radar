import type { ScanCase } from "./types";

const KEY = "shieldai.scan.history";

export function loadScanHistory(): ScanCase[] {
  if (typeof window === "undefined") return [];

  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]") as ScanCase[];
  } catch {
    return [];
  }
}

export function saveScanHistory(items: ScanCase[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(items.slice(0, 50)));
}

export function addScanCase(item: ScanCase) {
  const current = loadScanHistory();
  const next = [item, ...current].slice(0, 50);
  saveScanHistory(next);
  return next;
}

export function clearScanHistory() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
}