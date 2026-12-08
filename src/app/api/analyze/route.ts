import { NextResponse } from "next/server";

export type Verdict = "CRITICAL THREAT" | "HIGH RISK" | "SUSPICIOUS" | "LIKELY SAFE";

export type Signal = {
  category: string;
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  evidence: string;
  explanation: string;
};

export type AnalysisResult = {
  riskScore: number;
  verdict: Verdict;
  attackVector: string;
  summary: string;
  signals: Signal[];
  highlightedTokens: string[];
  safeActions: string[];
  warningCardText: string;
  engine: "live-ai" | "heuristic-fallback";
};

type AnalyzeRequest = {
  sender?: string;
  content?: string;
  mode?: string;
};

const containsAny = (text: string, terms: string[]) =>
  terms.some((term) => text.toLowerCase().includes(term.toLowerCase()));

const extractMatches = (text: string, patterns: RegExp[]) => {
  const matches = new Set<string>();

  for (const pattern of patterns) {
    const found = text.match(pattern);
    if (found) {
      found.forEach((item) => matches.add(item));
    }
  }

  return Array.from(matches);
};

function buildVerdict(score: number): Verdict {
  if (score >= 82) return "CRITICAL THREAT";
  if (score >= 62) return "HIGH RISK";
  if (score >= 32) return "SUSPICIOUS";
  return "LIKELY SAFE";
}

function buildWarning(verdict: Verdict, score: number, vector: string, summary: string, actions: string[]) {
  return [
    "🚨 ShieldAI Threat Radar Alert",
    `Verdict: ${verdict}`,
    `Threat Index: ${score}/100`,
    `Attack Vector: ${vector}`,
    "",
    summary,
    "",
    "Recommended actions:",
    ...actions.map((action, index) => `${index + 1}. ${action}`),
  ].join("\n");
}

function heuristicAnalyze({ sender = "Unknown", content = "" }: AnalyzeRequest): AnalysisResult {
  const text = `${sender}\n${content}`;
  const lower = text.toLowerCase();
  const signals: Signal[] = [];
  const tokens = new Set<string>();
  let score = 8;

  const urls = extractMatches(text, [/https?:\/\/[^\s)]+/gi, /\b[a-z0-9-]+\.(pk|com|net|org|xyz|info|top|click|live|shop)\/?[^\s]*/gi]);
  urls.forEach((url) => tokens.add(url));

  const ponziTerms = [
    "/user/packages",
    "?ref=",
    "daily profit",
    "investment package",
    "referral commission",
    "roi",
    "tajpoultryfarm.pk",
    "poultry",
    "agriculture investment",
    "solar investment",
    "package",
  ];

  if (containsAny(lower, ponziTerms)) {
    score += 43;
    ponziTerms.filter((term) => lower.includes(term)).forEach((term) => tokens.add(term));
    signals.push({
      category: "Ponzi / HYIP Investment Trap",
      severity: "critical",
      title: "Referral package mechanics detected",
      evidence: ponziTerms.filter((term) => lower.includes(term)).join(", "),
      explanation:
        "The message or URL contains investment package and referral recruitment patterns commonly used by HYIP and Ponzi schemes. Paths like /user/packages and referral query strings indicate package onboarding rather than normal commerce.",
    });
  }

  const baitMoneyTerms = [
    "deposit",
    "withdraw",
    "paise",
    "game",
    "khelain",
    "inaam",
    "lottery",
    "prize",
    "rs.",
    "rs",
    "bit.ly",
    "tinyurl",
    ".xyz",
    ".info",
  ];

  if (containsAny(lower, baitMoneyTerms)) {
    score += 25;
    baitMoneyTerms.filter((term) => lower.includes(term)).forEach((term) => tokens.add(term));
    signals.push({
      category: "Bait Money & Shortened URL",
      severity: "high",
      title: "Money lure with risky link structure",
      evidence: baitMoneyTerms.filter((term) => lower.includes(term)).join(", "),
      explanation:
        "The text uses a cash deposit, withdrawal, game, prize, or lottery lure. Shortened or low-trust domains hide the real destination and are common in credential theft and scam funnels.",
    });
  }

  const urgencyTerms = [
    "urgent",
    "immediately",
    "within 2 hours",
    "block",
    "blocked",
    "band",
    "fori",
    "jaldi",
    "suspended",
    "permanently",
  ];

  if (containsAny(lower, urgencyTerms)) {
    score += 18;
    urgencyTerms.filter((term) => lower.includes(term)).forEach((term) => tokens.add(term));
    signals.push({
      category: "Urgency & Psychological Coercion",
      severity: "high",
      title: "Time pressure or account-loss threat detected",
      evidence: urgencyTerms.filter((term) => lower.includes(term)).join(", "),
      explanation:
        "Scammers often create urgency to prevent verification. Threats of blocking, suspension, or immediate loss are strong social engineering indicators.",
    });
  }

  const credentialTerms = [
    "otp",
    "6-digit",
    "pin",
    "password",
    "biometric",
    "kyc",
    "verify",
    "login",
    "setup.exe",
    ".exe",
    "auth",
  ];

  if (containsAny(lower, credentialTerms)) {
    score += 32;
    credentialTerms.filter((term) => lower.includes(term)).forEach((term) => tokens.add(term));
    signals.push({
      category: "Credential / OTP / KYC Harvesting",
      severity: "critical",
      title: "Credential or OTP capture pattern",
      evidence: credentialTerms.filter((term) => lower.includes(term)).join(", "),
      explanation:
        "Requests to verify KYC, share OTP, enter login details, or install executable files are high-risk indicators of account takeover, malware, or identity theft.",
    });
  }

  if (lower.includes("crypto") || lower.includes("refundable fee") || lower.includes("no interview")) {
    score += 28;
    ["crypto", "refundable fee", "no interview"].filter((term) => lower.includes(term)).forEach((term) => tokens.add(term));
    signals.push({
      category: "Fake Job / Advance Fee Fraud",
      severity: "high",
      title: "Remote job bait with payment or malware condition",
      evidence: ["crypto", "refundable fee", "no interview"].filter((term) => lower.includes(term)).join(", "),
      explanation:
        "Fake remote job offers often promise unusually high salaries, skip interviews, request a small fee, or ask victims to install malware disguised as onboarding software.",
    });
  }

  if (urls.length > 0 && signals.length === 0) {
    score += 10;
    signals.push({
      category: "External Link Present",
      severity: "medium",
      title: "Message contains an external URL",
      evidence: urls.join(", "),
      explanation:
        "External links are not automatically malicious, but they should be verified independently before opening.",
    });
  }

  const looksLikeSafeRaast =
    lower.includes("successfully sent") &&
    lower.includes("iban") &&
    lower.includes("raast") &&
    !containsAny(lower, ["otp", "verify", "login", "blocked", "bit.ly", "setup.exe"]);

  if (looksLikeSafeRaast) {
    score = 8;
    signals.length = 0;
    signals.push({
      category: "Routine Informational Message",
      severity: "low",
      title: "Transactional transfer notification",
      evidence: "successfully sent, IBAN, RAAST",
      explanation:
        "This appears to be a one-way transactional notification. It does not request OTP, login, installation, payment, or link interaction.",
    });
    tokens.add("RAAST");
    tokens.add("IBAN");
  }

  const riskScore = Math.max(0, Math.min(100, score));
  const verdict = buildVerdict(riskScore);

  let attackVector = "Routine Informational Message";
  if (signals.some((signal) => signal.category.includes("Ponzi"))) {
    attackVector = "HYIP / Ponzi Investment Package Trap";
  } else if (signals.some((signal) => signal.category.includes("Credential"))) {
    attackVector = "OTP & Account Takeover Smishing";
  } else if (signals.some((signal) => signal.category.includes("Bait"))) {
    attackVector = "Fake Deposit & Bait Link";
  } else if (signals.some((signal) => signal.category.includes("Job"))) {
    attackVector = "Fake Remote Job + Advance Fee Trap";
  }

  const summary =
    verdict === "LIKELY SAFE"
      ? "The message resembles a routine notification and does not ask the user to click, verify, pay, install software, or share credentials."
      : `The content shows ${signals.length} suspicious indicator${signals.length === 1 ? "" : "s"}, including ${signals
          .slice(0, 2)
          .map((signal) => signal.category.toLowerCase())
          .join(" and ")}. Treat it as unsafe until verified through official channels.`;

  const safeActions =
    verdict === "LIKELY SAFE"
      ? [
          "Do not share this message publicly if it contains account or IBAN details.",
          "Verify transaction history inside the official banking app if needed.",
          "Ignore any follow-up message asking for OTP, KYC, or login details.",
        ]
      : [
          "Do not click links, install files, or share OTP, PIN, password, CNIC, or banking details.",
          "Verify only through the official app, official website typed manually, or a known support number.",
          "Report and block the sender, then warn affected family, staff, or team members using the alert card.",
        ];

  return {
    riskScore,
    verdict,
    attackVector,
    summary,
    signals,
    highlightedTokens: Array.from(tokens).filter(Boolean),
    safeActions,
    warningCardText: buildWarning(verdict, riskScore, attackVector, summary, safeActions),
    engine: "heuristic-fallback",
  };
}

function stripJsonBlock(value: string) {
  return value.replace(/```json/gi, "").replace(/```/g, "").trim();
}

async function callGemini(payload: AnalyzeRequest): Promise<AnalysisResult | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;

  const prompt = buildPrompt(payload);

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.15,
          responseMimeType: "application/json",
        },
      }),
    }
  );

  if (!response.ok) return null;
  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;

  return normalizeAiResult(JSON.parse(stripJsonBlock(text)));
}

async function callOpenAI(payload: AnalyzeRequest): Promise<AnalysisResult | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.15,
      messages: [
        {
          role: "system",
          content:
            "You are a scam, phishing, smishing, and Ponzi fraud forensic analyzer. Return strict JSON only. No markdown.",
        },
        { role: "user", content: buildPrompt(payload) },
      ],
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) return null;
  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) return null;

  return normalizeAiResult(JSON.parse(stripJsonBlock(text)));
}

function buildPrompt(payload: AnalyzeRequest) {
  return `
Analyze the suspicious message, URL, sender, or job offer below. Support English and Roman Urdu. Detect scams, phishing, smishing, Ponzi/HYIP investment packages, bait money links, OTP theft, KYC harvesting, malware, fake jobs, and safe controls.

Sender: ${payload.sender || "Unknown"}
Mode: ${payload.mode || "message"}
Content:
${payload.content || ""}

Return strict JSON with this exact shape:
{
  "riskScore": 0,
  "verdict": "CRITICAL THREAT | HIGH RISK | SUSPICIOUS | LIKELY SAFE",
  "attackVector": "string",
  "summary": "1-2 sentence contextual forensic explanation",
  "signals": [
    {
      "category": "string",
      "severity": "critical | high | medium | low",
      "title": "string",
      "evidence": "exact evidence from message",
      "explanation": "plain-language explanation"
    }
  ],
  "highlightedTokens": ["exact suspicious words, numbers, or URLs from the text"],
  "safeActions": ["action 1", "action 2", "action 3"],
  "warningCardText": "formatted WhatsApp/team alert text"
}

Important detection rules:
- Flag /user/packages, ?ref=, daily profit, investment package, referral commission, ROI, agriculture/poultry/solar investment traps as Ponzi / HYIP.
- Flag deposit, withdraw, paise, game, khelain, inaam, lottery, bit.ly, tinyurl, .xyz, .info as bait money or unsafe link patterns.
- Flag urgent, immediately, within 2 hours, block, blocked, band, fori, jaldi, suspended as coercion.
- Flag otp, 6-digit, pin, password, biometric, kyc, verify, login, setup.exe, .exe as credential or malware risk.
- Legitimate one-way bank/Raast transfer notices without links or OTP requests should score near 8/100 and be LIKELY SAFE.
`;
}

function normalizeAiResult(raw: Partial<AnalysisResult>): AnalysisResult {
  const riskScore = Math.max(0, Math.min(100, Number(raw.riskScore ?? 50)));
  const verdict = ["CRITICAL THREAT", "HIGH RISK", "SUSPICIOUS", "LIKELY SAFE"].includes(String(raw.verdict))
    ? (raw.verdict as Verdict)
    : buildVerdict(riskScore);

  const safeActions =
    Array.isArray(raw.safeActions) && raw.safeActions.length >= 3
      ? raw.safeActions.slice(0, 3)
      : [
          "Do not click links or share OTP, PIN, password, CNIC, or banking details.",
          "Verify through the official app, official website, or known support number.",
          "Block and report the sender, then warn anyone else who may receive it.",
        ];

  return {
    riskScore,
    verdict,
    attackVector: raw.attackVector || "Unknown Suspicious Pattern",
    summary: raw.summary || "The message contains suspicious indicators and should be verified before any action.",
    signals: Array.isArray(raw.signals) ? raw.signals : [],
    highlightedTokens: Array.isArray(raw.highlightedTokens) ? raw.highlightedTokens : [],
    safeActions,
    warningCardText:
      raw.warningCardText ||
      buildWarning(verdict, riskScore, raw.attackVector || "Unknown Suspicious Pattern", raw.summary || "", safeActions),
    engine: "live-ai",
  };
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as AnalyzeRequest;

    if (!payload.content?.trim()) {
      return NextResponse.json({ error: "Content is required." }, { status: 400 });
    }

    try {
      const ai = (await callGemini(payload)) || (await callOpenAI(payload));
      if (ai) return NextResponse.json(ai);
    } catch {
      // Intentional zero-failure fallback.
    }

    return NextResponse.json(heuristicAnalyze(payload));
  } catch {
    return NextResponse.json(heuristicAnalyze({ content: "Unable to parse input. Run local safety checks only." }));
  }
}