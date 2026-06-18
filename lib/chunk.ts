export type TextChunk = {
  id: string;
  source: string;
  text: string;
};

export function chunkText(text: string, source: string, chunkSize = 900, overlap = 160): TextChunk[] {
  const normalized = text.replace(/\r/g, "").replace(/[ \t]+/g, " ").trim();
  if (!normalized) return [];

  const chunks: TextChunk[] = [];
  let start = 0;
  let index = 0;

  while (start < normalized.length) {
    const end = Math.min(start + chunkSize, normalized.length);
    const slice = normalized.slice(start, end).trim();
    if (slice) {
      chunks.push({
        id: `${source}-${index}`,
        source,
        text: slice
      });
    }
    if (end === normalized.length) break;
    start = Math.max(0, end - overlap);
    index += 1;
  }

  return chunks;
}
