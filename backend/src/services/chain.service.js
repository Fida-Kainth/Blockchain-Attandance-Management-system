import Chain from "../models/Chain.js";
import { Blockchain } from "../blockchain/Blockchain.js";

// Get or create a chain for a given owner
export const getOrCreateChain = async ({ ownerType, ownerRef, genesisPrevHash }) => {
  let chainDoc = await Chain.findOne({ ownerType, ownerRef });
  if (!chainDoc) {
    const blockchain = new Blockchain([], { genesisPrevHash });
    chainDoc = await Chain.create({
      ownerType,
      ownerRef,
      blocks: blockchain.chain,
    });
  }
  return chainDoc;
};

export const appendBlockToChain = async ({ ownerType, ownerRef, transactions }) => {
  const chainDoc = await Chain.findOne({ ownerType, ownerRef });
  if (!chainDoc) {
    throw new Error("Chain not found for append");
  }
  const blockchain = new Blockchain(chainDoc.blocks);
  const newBlock = blockchain.addBlock(transactions);
  chainDoc.blocks = blockchain.chain;
  await chainDoc.save();
  return { chainDoc, newBlock };
};

export const validateChain = async ({ ownerType, ownerRef }) => {
  const chainDoc = await Chain.findOne({ ownerType, ownerRef });
  if (!chainDoc) return { valid: false, reason: "chain_not_found" };
  const blockchain = new Blockchain(chainDoc.blocks);
  return { valid: blockchain.isValid(), chain: blockchain.chain };
};


