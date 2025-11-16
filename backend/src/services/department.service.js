import Department from "../models/Department.js";
import { Blockchain } from "../blockchain/Blockchain.js";
import Chain from "../models/Chain.js";

const DEPT_OWNER_TYPE = "department";

export const listDepartments = async ({ search } = {}) => {
  const filter = {};
  if (search) {
    filter.name = { $regex: search, $options: "i" };
  }
  return Department.find(filter).sort({ createdAt: 1 });
};

export const createDepartment = async ({ name, code }) => {
  const dept = await Department.create({ name, code });
  // Create department chain with independent genesis (prev_hash = "0")
  const blockchain = new Blockchain([], { genesisPrevHash: "0" });
  await Chain.create({
    ownerType: DEPT_OWNER_TYPE,
    ownerRef: dept._id,
    blocks: blockchain.chain,
  });
  return dept;
};

export const findDepartmentById = async (id) => {
  return Department.findById(id);
};

export const updateDepartment = async (id, payload) => {
  const dept = await Department.findById(id);
  if (!dept) return null;

  if (typeof payload.isDeleted === "boolean") {
    dept.isDeleted = payload.isDeleted;
  }
  if (payload.name) dept.name = payload.name;
  if (payload.code) dept.code = payload.code;
  await dept.save();

  // Append update block on department chain
  const chainDoc = await Chain.findOne({
    ownerType: DEPT_OWNER_TYPE,
    ownerRef: dept._id,
  });
  if (chainDoc) {
    const blockchain = new Blockchain(chainDoc.blocks);
    blockchain.addBlock([
      {
        type: "department_update",
        departmentId: dept._id.toString(),
        name: dept.name,
        code: dept.code,
        isDeleted: dept.isDeleted,
      },
    ]);
    chainDoc.blocks = blockchain.chain;
    await chainDoc.save();
  }

  return dept;
};

export const getDepartmentChain = async (id) => {
  const chainDoc = await Chain.findOne({
    ownerType: DEPT_OWNER_TYPE,
    ownerRef: id,
  });
  return chainDoc;
};


