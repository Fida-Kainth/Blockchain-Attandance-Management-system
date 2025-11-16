import { Router } from "express";
import {
  markAttendance,
  getStudentAttendance,
} from "../controllers/attendance.controller.js";

const router = Router();

router.post("/", markAttendance);
router.get("/:studentId", getStudentAttendance);

export default router;


