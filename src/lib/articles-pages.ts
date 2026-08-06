/** Approximate reading chunk size for long article passages. */
const WORDS_PER_PAGE = 160;

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** Split an oversized block by sentences, then by hard word chunks if needed. */
function splitLongBlock(block: string, maxWords: number): string[] {
  if (wordCount(block) <= maxWords) return [block];

  const sentences = block
    .split(/(?<=[.!?。！？…])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length > 1) {
    const pages: string[] = [];
    let current: string[] = [];
    let words = 0;
    for (const sentence of sentences) {
      const sw = wordCount(sentence);
      if (current.length > 0 && words + sw > maxWords) {
        pages.push(current.join(" "));
        current = [sentence];
        words = sw;
      } else {
        current.push(sentence);
        words += sw;
      }
    }
    if (current.length) pages.push(current.join(" "));
    return pages.flatMap((page) =>
      wordCount(page) > maxWords ? splitLongBlock(page, maxWords) : [page]
    );
  }

  const tokens = block.trim().split(/\s+/).filter(Boolean);
  const pages: string[] = [];
  for (let i = 0; i < tokens.length; i += maxWords) {
    pages.push(tokens.slice(i, i + maxWords).join(" "));
  }
  return pages;
}

/**
 * Split a passage into readable pages for the quiz UI.
 * Prefers blank-line paragraphs, then falls back to sentence / word chunks.
 */
export function paginatePassage(
  text: string,
  wordsPerPage: number = WORDS_PER_PAGE
): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [""];

  const paragraphs = trimmed
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (paragraphs.length <= 1 && wordCount(trimmed) <= wordsPerPage) {
    return [trimmed];
  }

  const units =
    paragraphs.length > 1
      ? paragraphs
      : splitLongBlock(trimmed, wordsPerPage);

  if (units.length === 1) {
    return splitLongBlock(units[0]!, wordsPerPage);
  }

  const pages: string[] = [];
  let current: string[] = [];
  let words = 0;

  for (const unit of units) {
    const uw = wordCount(unit);
    if (current.length > 0 && words + uw > wordsPerPage) {
      pages.push(current.join("\n\n"));
      current = [unit];
      words = uw;
    } else {
      current.push(unit);
      words += uw;
    }
  }
  if (current.length) pages.push(current.join("\n\n"));

  return pages.flatMap((page) => splitLongBlock(page, wordsPerPage));
}
