import { calculateHash } from "./hashing.js";

export class Block {
  constructor(index, timestamp, transactions, previousHash = "") {
    this.index = index;
    this.timestamp = timestamp || new Date().toISOString();
    this.transactions = transactions || [];
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    return calculateHash({
      index: this.index,
      timestamp: this.timestamp,
      transactions: this.transactions,
      previousHash: this.previousHash,
      nonce: this.nonce,
    });
  }

  // Difficulty is fixed to 4 (hash must start with "0000") as per assignment
  mineBlock(difficulty = 4) {
    const prefix = "0".repeat(difficulty);
    while (!this.hash.startsWith(prefix)) {
      this.nonce += 1;
      this.hash = this.calculateHash();
    }
    return this;
  }
}


