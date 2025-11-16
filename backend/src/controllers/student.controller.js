import { asyncHandler } from "../utils/helpers.js";
import { success, failure } from "../utils/response.js";
import {
  listStudents,
  createStudent,
  findStudentById,
  updateStudent,
  getStudentChain,
} from "../services/student.service.js";
import { getStudentAttendanceHistory } from "../services/attendance.service.js";

export const getAllStudents = asyncHandler(async (req, res) => {
  const { classId, departmentId, search } = req.query;
  const students = await listStudents({ classId, departmentId, search });
  return success(res, students, "Students fetched");
});

export const createStudentController = asyncHandler(async (req, res) => {
  const { name, regNo, departmentId, classId } = req.body;
  if (!name || !regNo || !departmentId || !classId) {
    return failure(res, "name, regNo, departmentId, classId are required", 400);
  }
  try {
    const student = await createStudent({
      name,
      regNo,
      departmentId,
      classId,
    });
    return success(res, student, "Student created", 201);
  } catch (err) {
    return failure(res, err.message, 400);
  }
});

export const getStudentById = asyncHandler(async (req, res) => {
  const student = await findStudentById(req.params.id);
  if (!student) return failure(res, "Student not found", 404);
  return success(res, student, "Student fetched");
});

export const updateStudentController = asyncHandler(async (req, res) => {
  const student = await updateStudent(req.params.id, req.body);
  if (!student) return failure(res, "Student not found", 404);
  return success(res, student, "Student updated");
});

export const getStudentChainController = asyncHandler(async (req, res) => {
  const chain = await getStudentChain(req.params.id);
  if (!chain) return failure(res, "Chain not found", 404);
  return success(res, chain, "Student chain fetched");
});

export const getStudentAttendanceLedger = asyncHandler(async (req, res) => {
  const history = await getStudentAttendanceHistory(req.params.id);
  return success(res, history, "Student attendance ledger");
});


