/**
 * Scanner Utility Functions
 * Helpers for the animated corpus scanning visualization
 */

export interface ScanToken {
  char: string;
  wordIndex: number;
  charIndex: number;
}

/**
 * Convert corpus string into scannable tokens with position tracking
 */
export function corpusToTokens(corpus: string): ScanToken[] {
  const words = corpus.split(" ");
  const tokens: ScanToken[] = [];

  words.forEach((word, wordIndex) => {
    word.split("").forEach((char, charIndex) => {
      tokens.push({ char, wordIndex, charIndex });
    });
  });

  return tokens;
}

/**
 * Get all adjacent pairs from tokenized corpus
 */
export function getPairsFromTokens(tokens: ScanToken[]): Array<{
  pair: [string, string];
  index: number;
}> {
  const pairs: Array<{ pair: [string, string]; index: number }> = [];

  for (let i = 0; i < tokens.length - 1; i++) {
    // Only pair within same word
    if (tokens[i].wordIndex === tokens[i + 1].wordIndex) {
      pairs.push({
        pair: [tokens[i].char, tokens[i + 1].char],
        index: i,
      });
    }
  }

  return pairs;
}

/**
 * Count frequency of a specific pair in the pairs array
 */
export function countPair(
  pairs: Array<{ pair: [string, string] }>,
  targetPair: [string, string],
): number {
  return pairs.filter(
    ({ pair }) => pair[0] === targetPair[0] && pair[1] === targetPair[1],
  ).length;
}
