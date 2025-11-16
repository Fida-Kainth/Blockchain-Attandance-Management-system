import ClassModel from "../models/Class.js";
import Department from "../models/Department.js";
import Chain from "../models/Chain.js";
import { Blockchain } from "../blockchain/Blockchain.js";

const DEPT_OWNER_TYPE = "department";
const CLASS_OWNER_TYPE = "class";

export const listClasses = async ({ departmentId, search } = {}) => {
  const filter = {};
  if (departmentId) filter.department = departmentId;
  if (search) filter.name = { $regex: search, $options: "i" };
  return ClassModel.find(filter)
    .populate("department")
    .sort({ createdAt: 1 });
};

export const createClass = async ({
  name,
  code,
  departmentId,
  semester,
  section,
}) => {
  const dept = await Department.findById(departmentId);
  if (!dept) {
    throw new Error("Department not found");
  }

  const cls = await ClassModel.create({
    name,
    code,
    department: departmentId,
    semester,
    section,
  });

  // Ensure department chain exists and get the hash of the latest department block
  let deptChainDoc = await Chain.findOne({
    ownerType: DEPT_OWNER_TYPE,
    ownerRef: departmentId,
  });
  if (!deptChainDoc) {
    const deptBlockchain = new Blockchain([], { genesisPrevHash: "0" });
    deptChainDoc = await Chain.create({
      ownerType: DEPT_OWNER_TYPE,
      ownerRef: departmentId,
      blocks: deptBlockchain.chain,
    });
  }
  const deptBlockchain = new Blockchain(deptChainDoc.blocks);
  const parentLatestHash = deptBlockchain.getLatestBlock().hash;

  // Create class chain with genesis.prev_hash = latest department block hash
  const classBlockchain = new Blockchain([], {
    genesisPrevHash: parentLatestHash,
  });
  await Chain.create({
    ownerType: CLASS_OWNER_TYPE,
    ownerRef: cls._id,
    blocks: classBlockchain.chain,
  });

  return cls;
};

export const findClassById = async (id) => {
  return ClassModel.findById(id).populate("department");
};

export const updateClass = async (id, payload) => {
  const cls = await ClassModel.findById(id);
  if (!cls) return null;

  if (payload.name) cls.name = payload.name;
  if (payload.code) cls.code = payload.code;
  if (payload.semester) cls.semester = payload.semester;
  if (payload.section) cls.section = payload.section;
  if (typeof payload.isDeleted === "boolean") cls.isDeleted = payload.isDeleted;
  await cls.save();

  const chainDoc = await Chain.findOne({
    ownerType: CLASS_OWNER_TYPE,
    ownerRef: cls._id,
  });
  if (chainDoc) {
    const blockchain = new Blockchain(chainDoc.blocks);
    blockchain.addBlock([
      {
        type: "class_update",
        classId: cls._id.toString(),
        departmentId: cls.department.toString(),
        name: cls.name,
        code: cls.code,
        semester: cls.semester,
        section: cls.section,
        isDeleted: cls.isDeleted,
      },
    ]);
    chainDoc.blocks = blockchain.chain;
    await chainDoc.save();
  }

  return cls;
};

export const getClassChain = async (id) => {
  return Chain.findOne({
    ownerType: CLASS_OWNER_TYPE,
    ownerRef: id,
  });
};


