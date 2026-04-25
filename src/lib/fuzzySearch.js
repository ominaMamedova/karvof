function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[’'"]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a, b) {
  const s = normalizeText(a);
  const t = normalizeText(b);
  if (!s) return t.length;
  if (!t) return s.length;

  const rows = s.length + 1;
  const cols = t.length + 1;
  const dp = Array.from({ length: rows }, () => new Array(cols).fill(0));

  for (let i = 0; i < rows; i += 1) dp[i][0] = i;
  for (let j = 0; j < cols; j += 1) dp[0][j] = j;

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }

  return dp[s.length][t.length];
}

function similarity(a, b) {
  const s = normalizeText(a);
  const t = normalizeText(b);
  if (!s || !t) return 0;
  if (s === t) return 1;
  if (s.includes(t) || t.includes(s)) return 0.9;

  const distance = levenshtein(s, t);
  const longest = Math.max(s.length, t.length);
  return longest > 0 ? 1 - distance / longest : 0;
}

export function fuzzyFilterProducts(products, query, limit = 24) {
  const q = normalizeText(query);
  if (!q) return products.slice(0, limit);

  const scored = products
    .map((product) => {
      const title = normalizeText(product?.name || '');
      const desc = normalizeText(product?.description || '');
      const titleWords = title.split(' ').filter(Boolean);
      const descWords = desc.split(' ').filter(Boolean);
      const words = [...titleWords, ...descWords].slice(0, 30);

      let best = similarity(q, title);
      for (const word of words) {
        const s = similarity(q, word);
        if (s > best) best = s;
      }

      return { product, score: best };
    })
    .filter((item) => item.score >= 0.45)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.product);

  return scored;
}
