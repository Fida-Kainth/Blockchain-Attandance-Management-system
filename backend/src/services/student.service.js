import Student from "../models/Student.js";
import ClassModel from "../models/Class.js";
import Chain from "../models/Chain.js";
import { Blockchain } from "../blockchain/Blockchain.js";

const CLASS_OWNER_TYPE = "class";
const STUDENT_OWNER_TYPE = "student";

export const listStudents = async ({ classId, departmentId, search } = {}) => {
  const filter = {};
  if (classId) filter.class = classId;
  if (departmentId) filter.department = departmentId;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { regNo: { $regex: search, $options: "i" } },
    ];
  }
  return Student.find(filter).populate("department class").sort({ createdAt: 1 });
};

export const createStudent = async ({
  name,
  regNo,
  departmentId,
  classId,
}) => {
  const cls = await ClassModel.findById(classId);
  if (!cls) {
    throw new Error("Class not found");
  }

  const student = await Student.create({
    name,
    regNo,
    department: departmentId,
    class: classId,
  });

  // Ensure class chain exists and get the hash of the latest class block
  let classChainDoc = await Chain.findOne({
    ownerType: CLASS_OWNER_TYPE,
    ownerRef: classId,
  });
  if (!classChainDoc) {
    // fallback: independent class chain if missing
    const classBlockchain = new Blockchain([], { genesisPrevHash: "0" });
    classChainDoc = await Chain.create({
      ownerType: CLASS_OWNER_TYPE,
      ownerRef: classId,
      blocks: classBlockchain.chain,
    });
  }
  const classBlockchain = new Blockchain(classChainDoc.blocks);
  const parentLatestHash = classBlockchain.getLatestBlock().hash;

  // Create student chain with genesis.prev_hash = latest class block hash
  const studentBlockchain = new Blockchain([], {
    genesisPrevHash: parentLatestHash,
  });
  await Chain.create({
    ownerType: STUDENT_OWNER_TYPE,
    ownerRef: student._id,
    blocks: studentBlockchain.chain,
  });

  return student;
};

export const findStudentById = async (id) => {
  return Student.findById(id).populate("department class");
};

export const updateStudent = async (id, payload) => {
  const student = await Student.findById(id);
  if (!student) return null;

  if (payload.name) student.name = payload.name;
  if (payload.regNo) student.regNo = payload.regNo;
  if (payload.departmentId) student.department = payload.departmentId;
  if (payload.classId) student.class = payload.classId;
  if (typeof payload.isDeleted === "boolean")
    student.isDeleted = payload.isDeleted;

  await student.save();

  const chainDoc = await Chain.findOne({
    ownerType: STUDENT_OWNER_TYPE,
    ownerRef: student._id,
  });

  if (chainDoc) {
    const blockchain = new Blockchain(chainDoc.blocks);
    blockchain.addBlock([
      {
        type: "student_update",
        studentId: student._id.toString(),
        name: student.name,
        regNo: student.regNo,
        departmentId: student.department.toString(),
        classId: student.class.toString(),
        isDeleted: student.isDeleted,
      },
    ]);
    chainDoc.blocks = blockchain.chain;
    await chainDoc.save();
  }

  return student;
};

export const getStudentChain = async (id) => {
  return Chain.findOne({
    ownerType: STUDENT_OWNER_TYPE,
    ownerRef: id,
  });
};


