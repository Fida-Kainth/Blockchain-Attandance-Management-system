import { calculateHash } from "./hashing.js";

// Global difficulty fixed at 4 (hash must start with "0000")
const DEFAULT_DIFFICULTY = 4;

export const isValidChain = (chain, difficulty = DEFAULT_DIFFICULTY) => {
  if (!Array.isArray(chain) || chain.length === 0) return false;
  const prefix = "0".repeat(difficulty);

  for (let i = 1; i < chain.length; i += 1) {
    const current = chain[i];
    const previous = chain[i - 1];

    const recalculatedHash = calculateHash({
      index: current.index,
      timestamp: current.timestamp,
      transactions: current.transactions,
      previousHash: current.previousHash,
      nonce: current.nonce,
    });

    if (current.hash !== recalculatedHash) return false;
    if (!String(current.hash).startsWith(prefix)) return false;
    if (current.previousHash !== previous.hash) return false;
  }

  return true;
};

