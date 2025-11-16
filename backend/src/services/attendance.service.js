import Chain from "../models/Chain.js";
import { Blockchain } from "../blockchain/Blockchain.js";
import Student from "../models/Student.js";

const STUDENT_OWNER_TYPE = "student";

export const markAttendanceForStudent = async ({
  studentId,
  status,
  timestamp,
}) => {
  const student = await Student.findById(studentId).populate("department class");
  if (!student) {
    throw new Error("Student not found");
  }

  const chainDoc = await Chain.findOne({
    ownerType: STUDENT_OWNER_TYPE,
    ownerRef: studentId,
  });
  if (!chainDoc) {
    throw new Error("Student chain not found");
  }

  const blockchain = new Blockchain(chainDoc.blocks);
  const block = blockchain.addBlock([
    {
      type: "attendance",
      studentId: student._id.toString(),
      studentName: student.name,
      regNo: student.regNo,
      departmentId: student.department.toString(),
      classId: student.class.toString(),
      status,
      timestamp: timestamp || new Date().toISOString(),
    },
  ]);

  chainDoc.blocks = blockchain.chain;
  await chainDoc.save();

  return { chainDoc, block };
};

export const getStudentAttendanceHistory = async (studentId) => {
  const chainDoc = await Chain.findOne({
    ownerType: STUDENT_OWNER_TYPE,
    ownerRef: studentId,
  });
  if (!chainDoc) return [];
  const blocks = chainDoc.blocks || [];
  return blocks.filter((b) =>
    (b.transactions || []).some((t) => t.type === "attendance")
  );
};


