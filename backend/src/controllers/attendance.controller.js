import { asyncHandler } from "../utils/helpers.js";
import { success, failure } from "../utils/response.js";
import {
  markAttendanceForStudent,
  getStudentAttendanceHistory,
} from "../services/attendance.service.js";

export const markAttendance = asyncHandler(async (req, res) => {
  const { studentId, status, timestamp } = req.body;
  if (!studentId || !status) {
    return failure(res, "studentId and status are required", 400);
  }
  if (!["present", "absent", "leave"].includes(status)) {
    return failure(res, "status must be present, absent or leave", 400);
  }
  try {
    const { chainDoc, block } = await markAttendanceForStudent({
      studentId,
      status,
      timestamp,
    });
    return success(
      res,
      { chain: chainDoc, block },
      "Attendance block mined and added",
      201
    );
  } catch (err) {
    return failure(res, err.message, 400);
  }
});

export const getStudentAttendance = asyncHandler(async (req, res) => {
  const history = await getStudentAttendanceHistory(req.params.studentId);
  return success(res, history, "Student attendance blocks");
});


