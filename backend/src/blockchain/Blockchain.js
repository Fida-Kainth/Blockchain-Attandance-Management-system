import { Block } from "./Block.js";
import { isValidChain } from "./validation.js";

const DEFAULT_DIFFICULTY = 4;

export class Blockchain {
  constructor(existingBlocks = [], options = {}) {
    this.difficulty = options.difficulty || DEFAULT_DIFFICULTY;
    this.chain =
      existingBlocks && existingBlocks.length > 0
        ? existingBlocks
        : [this.createGenesisBlock(options.genesisPrevHash || "0")];
  }

  createGenesisBlock(prevHash) {
    const genesis = new Block(0, new Date().toISOString(), [], prevHash);
    genesis.mineBlock(this.difficulty);
    return genesis;
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  addBlock(transactions) {
    const latest = this.getLatestBlock();
    const newBlock = new Block(
      latest.index + 1,
      new Date().toISOString(),
      transactions,
      latest.hash
    );
    newBlock.mineBlock(this.difficulty);
    this.chain.push(newBlock);
    return newBlock;
  }

  isValid() {
    return isValidChain(this.chain, this.difficulty);
  }
}

