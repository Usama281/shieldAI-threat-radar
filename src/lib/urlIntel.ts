export type UrlIntel = {
  raw: string;
  domain: string;
  tld: string;
  path: string;
  query: string;
  isShortener: boolean;
  hasReferral: boolean;
  hasAuthPath: boolean;
  hasPackagePath: boolean;
  riskReason: string;
};

export function extractUrlIntel(text: string): UrlIntel[] {
  const matches = text.match(/https?:\/\/[^\s)]+|\b[a-z0-9-]+\.(pk|com|net|org|xyz|info|top|click|live|shop)\/?[^\s]*/gi) ?? [];

  return matches.map((raw) => {
    const safeRaw = raw.startsWith("http") ? raw : `https://${raw}`;

    try {
      const url = new URL(safeRaw);
      const domain = url.hostname.replace(/^www\./, "");
      const parts = domain.split(".");
      const tld = parts[parts.length - 1] ?? "";
      const path = url.pathname;
      const query = url.search;

      const isShortener = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "cutt.ly", "shorturl.at"].includes(domain);
      const hasReferral = query.toLowerCase().includes("ref=");
      const hasAuthPath = /auth|login|verify|kyc|account/i.test(path);
      const hasPackagePath = /package|packages|investment|plans/i.test(path);

      let riskReason = "External link present. Verify independently before opening.";
      if (isShortener) riskReason = "Shortened URL hides the final destination.";
      if (hasReferral || hasPackagePath) riskReason = "Referral or package path suggests recruitment-led investment mechanics.";
      if (hasAuthPath) riskReason = "Auth, login, verify, or KYC path may be used for credential harvesting.";
      if (tld === "xyz" || tld === "info") riskReason = "Low-trust TLD often appears in scam funnels.";

      return {
        raw,
        domain,
        tld,
        path,
        query,
        isShortener,
        hasReferral,
        hasAuthPath,
        hasPackagePath,
        riskReason,
      };
    } catch {
      return {
        raw,
        domain: raw,
        tld: "unknown",
        path: "",
        query: "",
        isShortener: false,
        hasReferral: raw.includes("ref="),
        hasAuthPath: /auth|login|verify|kyc/i.test(raw),
        hasPackagePath: /package|packages/i.test(raw),
        riskReason: "Malformed or unusual URL structure.",
      };
    }
  });
}