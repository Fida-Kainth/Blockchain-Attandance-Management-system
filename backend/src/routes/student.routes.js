import { Router } from "express";
import {
  getAllStudents,
  createStudentController,
  getStudentById,
  updateStudentController,
  getStudentChainController,
  getStudentAttendanceLedger,
} from "../controllers/student.controller.js";

const router = Router();

router.get("/", getAllStudents);
router.post("/", createStudentController);
router.get("/:id", getStudentById);
router.put("/:id", updateStudentController);
router.get("/:id/chain", getStudentChainController);
router.get("/:id/attendance", getStudentAttendanceLedger);

export default router;


