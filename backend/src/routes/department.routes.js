import { Router } from "express";
import {
  getAllDepartments,
  createDepartmentController,
  getDepartmentById,
  updateDepartmentController,
  getDepartmentChainController,
} from "../controllers/department.controller.js";

const router = Router();

router.get("/", getAllDepartments);
router.post("/", createDepartmentController);
router.get("/:id", getDepartmentById);
router.put("/:id", updateDepartmentController);
router.get("/:id/chain", getDepartmentChainController);

export default router;


