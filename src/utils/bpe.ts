/**
 * BPE (Byte Pair Encoding) Utility Functions
 * Core algorithm for subword tokenization used in GPT and other LLMs
 */

export interface BigramStats {
  [key: string]: number;
}

export interface BPEStep {
  iteration: number;
  vocab: string[];
  currentCorpus: string[][];
  bestPair: [string, string];
  frequency: number;
  mergeRules: Array<[string, string, string]>; // [token1, token2, merged]
  topPairs: Array<{ pair: [string, string]; frequency: number }>; // Top 3 most frequent pairs
}

/**
 * Initialize vocabulary by splitting text into individual characters
 * Each word is represented as an array of characters
 */
export function initializeVocab(text: string): string[][] {
  const words = text.split(" ");
  return words.map((word) => word.split(""));
}

/**
 * Get frequency count of all adjacent token pairs in the vocabulary
 */
export function getBigramStats(vocab: string[][]): BigramStats {
  const stats: BigramStats = {};

  for (const word of vocab) {
    for (let i = 0; i < word.length - 1; i++) {
      const pair = `${word[i]} ${word[i + 1]}`;
      stats[pair] = (stats[pair] || 0) + 1;
    }
  }

  return stats;
}

/**
 * Find the most frequent bigram pair
 */
export function getMostFrequentPair(
  stats: BigramStats,
): { pair: [string, string]; frequency: number } | null {
  let maxPair: [string, string] | null = null;
  let maxCount = 0;

  for (const [pairStr, count] of Object.entries(stats)) {
    if (count > maxCount) {
      maxCount = count;
      const [first, second] = pairStr.split(" ");
      maxPair = [first, second];
    }
  }

  if (!maxPair) return null;

  return { pair: maxPair, frequency: maxCount };
}

/**
 * Merge all occurrences of a specific pair in the vocabulary
 */
export function mergePair(
  vocab: string[][],
  pair: [string, string],
): string[][] {
  const [first, second] = pair;
  const merged = first + second;

  return vocab.map((word) => {
    const newWord: string[] = [];
    let i = 0;

    while (i < word.length) {
      // Check if current and next token match the pair
      if (i < word.length - 1 && word[i] === first && word[i + 1] === second) {
        newWord.push(merged);
        i += 2; // Skip both tokens
      } else {
        newWord.push(word[i]);
        i += 1;
      }
    }

    return newWord;
  });
}

/**
 * Run BPE training for a specified number of iterations
 */
export function trainBPE(corpus: string, numMerges: number): BPEStep[] {
  let vocab = initializeVocab(corpus);
  const steps: BPEStep[] = [];
  const mergeRules: Array<[string, string, string]> = [];

  for (let iteration = 0; iteration < numMerges; iteration++) {
    const stats = getBigramStats(vocab);
    const result = getMostFrequentPair(stats);

    if (!result) break; // No more pairs to merge

    const { pair, frequency } = result;

    // Get top 3 most frequent pairs for display
    const sortedPairs = Object.entries(stats)
      .map(([pairStr, count]) => {
        const [first, second] = pairStr.split(" ");
        return { pair: [first, second] as [string, string], frequency: count };
      })
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 3);

    // Apply the merge
    vocab = mergePair(vocab, pair);

    // Store the merge rule
    const mergedToken = pair[0] + pair[1];
    mergeRules.push([pair[0], pair[1], mergedToken]);

    // Get unique tokens in current vocabulary
    const uniqueTokens = new Set<string>();
    vocab.forEach((word) => word.forEach((token) => uniqueTokens.add(token)));

    steps.push({
      iteration: iteration + 1,
      vocab: Array.from(uniqueTokens),
      currentCorpus: vocab,
      bestPair: pair,
      frequency,
      mergeRules: [...mergeRules],
      topPairs: sortedPairs,
    });
  }

  return steps;
}

/**
 * Apply learned BPE rules to a test sentence
 * Returns tokenized result with <UNK> for unknown characters
 */
export function applyBPE(
  testText: string,
  mergeRules: Array<[string, string, string]>,
  trainedVocab: Set<string>,
): string[] {
  // Initialize with characters, marking unknown ones
  let tokens = testText.split("").map((char) => {
    if (char === " ") return " ";
    // Check if this character was in the training vocabulary
    if (!trainedVocab.has(char)) {
      return "<UNK>";
    }
    return char;
  });

  // Apply each merge rule in order
  for (const [first, second, merged] of mergeRules) {
    const newTokens: string[] = [];
    let i = 0;

    while (i < tokens.length) {
      if (
        i < tokens.length - 1 &&
        tokens[i] === first &&
        tokens[i + 1] === second
      ) {
        newTokens.push(merged);
        i += 2;
      } else {
        newTokens.push(tokens[i]);
        i += 1;
      }
    }

    tokens = newTokens;
  }

  // Remove spaces and return final tokens
  return tokens.filter((token) => token !== " ");
}

/**
 * Get the initial character set from the training corpus
 */
export function getTrainedCharacters(corpus: string): Set<string> {
  const chars = new Set<string>();
  for (const char of corpus) {
    if (char !== " ") {
      chars.add(char);
    }
  }
  return chars;
}
