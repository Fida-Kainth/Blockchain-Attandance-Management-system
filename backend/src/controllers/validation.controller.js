import { asyncHandler } from "../utils/helpers.js";
import { success, failure } from "../utils/response.js";
import Chain from "../models/Chain.js";
import Department from "../models/Department.js";
import ClassModel from "../models/Class.js";
import Student from "../models/Student.js";
import { Blockchain } from "../blockchain/Blockchain.js";

const buildSingleChainReport = async (chainDoc) => {
  const blockchain = new Blockchain(chainDoc.blocks);
  const isValid = blockchain.isValid();

  const detail = {
    ownerType: chainDoc.ownerType,
    ownerRef: chainDoc.ownerRef,
    isValid,
    parentLinkValid: true,
  };

  // Multi-level parent linkage checks:
  //  - class genesis.prevHash must equal latest hash of its department chain
  //  - student genesis.prevHash must equal latest hash of its class chain
  if (chainDoc.ownerType === "class") {
    const cls = await ClassModel.findById(chainDoc.ownerRef);
    if (cls) {
      const deptChainDoc = await Chain.findOne({
        ownerType: "department",
        ownerRef: cls.department,
      });
      if (deptChainDoc) {
        const deptBlockchain = new Blockchain(deptChainDoc.blocks);
        const deptLatestHash = deptBlockchain.getLatestBlock().hash;
        const genesis = blockchain.chain[0];
        detail.parentLinkValid = genesis.previousHash === deptLatestHash;
      } else {
        detail.parentLinkValid = false;
      }
    } else {
      detail.parentLinkValid = false;
    }
  }

  if (chainDoc.ownerType === "student") {
    const student = await Student.findById(chainDoc.ownerRef);
    if (student) {
      const classChainDoc = await Chain.findOne({
        ownerType: "class",
        ownerRef: student.class,
      });
      if (classChainDoc) {
        const classBlockchain = new Blockchain(classChainDoc.blocks);
        const classLatestHash = classBlockchain.getLatestBlock().hash;
        const genesis = blockchain.chain[0];
        detail.parentLinkValid = genesis.previousHash === classLatestHash;
      } else {
        detail.parentLinkValid = false;
      }
    } else {
      detail.parentLinkValid = false;
    }
  }

  return { detail, chain: blockchain.chain };
};

export const validateAllChains = asyncHandler(async (req, res) => {
  const chains = await Chain.find({});
  const report = [];

  for (const chainDoc of chains) {
    const { detail } = await buildSingleChainReport(chainDoc);
    report.push(detail);
  }

  const allValid = report.every((r) => r.isValid && r.parentLinkValid);
  return success(res, { allValid, report }, "Validation report");
});

export const validateChainByOwner = asyncHandler(async (req, res) => {
  const { ownerType, ownerRef } = req.params;
  const chainDoc = await Chain.findOne({ ownerType, ownerRef });
  if (!chainDoc) return failure(res, "Chain not found", 404);

  const { detail, chain } = await buildSingleChainReport(chainDoc);
  return success(res, { ...detail, chain }, "Chain validated");
});

