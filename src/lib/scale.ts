const UNICODE_FRACTIONS: Record<string, number> = {
  "⅛": 0.125,
  "¼": 0.25,
  "⅓": 1 / 3,
  "⅜": 0.375,
  "½": 0.5,
  "⅝": 0.625,
  "⅔": 2 / 3,
  "¾": 0.75,
  "⅞": 0.875,
};

const FRACTION_TABLE: Array<[number, string]> = [
  [0, ""],
  [0.125, "⅛"],
  [0.25, "¼"],
  [1 / 3, "⅓"],
  [0.375, "⅜"],
  [0.5, "½"],
  [0.625, "⅝"],
  [2 / 3, "⅔"],
  [0.75, "¾"],
  [0.875, "⅞"],
  [1, "1"],
];

export function formatAmount(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return String(value);

  const whole = Math.floor(value);
  const remainder = value - whole;

  // Find closest culinary fraction within tolerance
  let bestDiff = Infinity;
  let bestStr = "";
  for (const [frac, glyph] of FRACTION_TABLE) {
    const diff = Math.abs(remainder - frac);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestStr = glyph;
    }
  }

  if (bestDiff <= 0.04) {
    if (bestStr === "1") return String(whole + 1);
    if (whole === 0) return bestStr || String(Number(value.toFixed(1)));
    return bestStr ? `${whole} ${bestStr}` : String(whole);
  }

  return Number(value.toFixed(1)).toString();
}

function parseSingleNumber(token: string): number | null {
  const trimmed = token.trim();
  if (!trimmed) return null;

  // Mixed number with unicode fraction e.g. "1 ½"
  const mixedUnicode = trimmed.match(/^(\d+)\s*([⅛¼⅓⅜½⅝⅔¾⅞])$/);
  if (mixedUnicode) {
    return Number(mixedUnicode[1]) + (UNICODE_FRACTIONS[mixedUnicode[2]] ?? 0);
  }

  // Standalone unicode fraction e.g. "½"
  if (trimmed in UNICODE_FRACTIONS) {
    return UNICODE_FRACTIONS[trimmed];
  }

  // Mixed ASCII fraction e.g. "1 1/2"
  const mixedAscii = trimmed.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixedAscii) {
    return Number(mixedAscii[1]) + Number(mixedAscii[2]) / Number(mixedAscii[3]);
  }

  // ASCII fraction e.g. "1/4"
  const asciiFrac = trimmed.match(/^(\d+)\/(\d+)$/);
  if (asciiFrac) {
    return Number(asciiFrac[1]) / Number(asciiFrac[2]);
  }

  // Decimal or integer
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    return Number(trimmed);
  }

  return null;
}

/**
 * Scales the leading quantity (and optional parenthetical gram/mL weight) of an ingredient line.
 */
export function scaleIngredient(line: string, multiplier: number): string {
  if (multiplier === 1) return line;

  // Scale parenthetical weights like (450g), (170g), (120mL)
  let result = line.replace(
    /\((\d+(?:\.\d+)?)\s*(g|grams|mL|ml|oz)\)/g,
    (_, numStr: string, unit: string) => {
      const scaled = Math.round(Number(numStr) * multiplier);
      return `(${scaled}${unit})`;
    }
  );

  // Match leading range like "4–5 " or "6-8 "
  const rangeMatch = result.match(/^(\d+(?:\.\d+)?)\s*([–-])\s*(\d+(?:\.\d+)?)\b/);
  if (rangeMatch) {
    const a = formatAmount(Number(rangeMatch[1]) * multiplier);
    const b = formatAmount(Number(rangeMatch[3]) * multiplier);
    return `${a}${rangeMatch[2]}${b}${result.slice(rangeMatch[0].length)}`;
  }

  // Match leading quantity (mixed unicode, unicode, mixed ascii, ascii frac, decimal/int)
  const qtyMatch = result.match(
    /^(\d+\s*[⅛¼⅓⅜½⅝⅔¾⅞]|[⅛¼⅓⅜½⅝⅔¾⅞]|\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)(?=\s|$)/
  );
  if (qtyMatch) {
    const parsed = parseSingleNumber(qtyMatch[1]);
    if (parsed !== null) {
      const scaled = formatAmount(parsed * multiplier);
      return `${scaled}${result.slice(qtyMatch[0].length)}`;
    }
  }

  return result;
}
