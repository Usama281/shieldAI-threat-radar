export function detectLanguage(text: string) {
  const lower = text.toLowerCase();

  const romanUrduTerms = [
    "paise",
    "karein",
    "karo",
    "jaldi",
    "fori",
    "inaam",
    "khelain",
    "band",
    "mein",
    "kiye",
    "gaye",
  ];

  const englishTerms = [
    "urgent",
    "verify",
    "blocked",
    "investment",
    "withdraw",
    "deposit",
    "password",
    "login",
    "account",
    "successfully",
  ];

  const romanScore = romanUrduTerms.filter((term) => lower.includes(term)).length;
  const englishScore = englishTerms.filter((term) => lower.includes(term)).length;

  if (romanScore > 0 && englishScore > 0) return "Mixed English + Roman Urdu";
  if (romanScore > 0) return "Roman Urdu";
  if (englishScore > 0) return "English";
  return "Unknown / URL-only";
}