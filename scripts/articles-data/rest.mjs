/** Remaining language article banks for build-articles.mjs */

/** @typedef {{ title: string, source: string, level: string, passage: string, questions: Array<{ question: string, english?: string, options: string[], answer: string }> }} Passage */

/**
 * Shared CEFR skeleton adapted per language — exam-style reading practice.
 * @param {string} lang
 * @param {{ framework: string, a1: Passage[], a2: Passage[], b1: Passage[], b2: Passage[], c1: Passage[], c2: Passage[] }} pack
 * @returns {Passage[]}
 */
export function packCefr(pack) {
  return [...pack.a1, ...pack.a2, ...pack.b1, ...pack.b2, ...pack.c1, ...pack.c2];
}

/** @type {Record<string, Passage[]>} */
export const REST = {};
