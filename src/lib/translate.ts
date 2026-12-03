export const INDIAN_LANGUAGES = [
  { code: "hi", name: "Hindi (हिन्दी)" },
  { code: "bn", name: "Bengali (বাংলা)" },
  { code: "ta", name: "Tamil (தமிழ்)" },
  { code: "te", name: "Telugu (తెలుగు)" },
  { code: "mr", name: "Marathi (मराठी)" },
  { code: "gu", name: "Gujarati (ગુજરાતી)" },
  { code: "kn", name: "Kannada (ಕನ್ನಡ)" },
  { code: "ml", name: "Malayalam (മലയാളം)" },
  { code: "pa", name: "Punjabi (ਪੰਜਾਬੀ)" },
  { code: "or", name: "Odia (ଓଡ଼ିଆ)" },
  { code: "as", name: "Assamese (অসমীয়া)" },
  { code: "ur", name: "Urdu (اردو)" },
  { code: "sd", name: "Sindhi (سنڌي)" },
  { code: "ne", name: "Nepali (नेपाली)" },
  { code: "sa", name: "Sanskrit (संस्कृतम्)" },
];

const _cache = new Map<string, string>();

export async function translate(
  text: string,
  targetLang: string,
): Promise<string> {
  if (!text || !text.trim()) return text;
  const key = `${targetLang}::${text}`;
  if (_cache.has(key)) return _cache.get(key)!;
  try {
    const url =
      "https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=" +
      targetLang +
      "&dt=t&q=" +
      encodeURIComponent(text);
    const res = await fetch(url);
    if (!res.ok) throw new Error("translate failed");
    const data = await res.json();
    const out = (data?.[0] || [])
      .map((p: any) => p?.[0] ?? "")
      .join("");
    const result = out || text;
    _cache.set(key, result);
    return result;
  } catch {
    return text;
  }
}
