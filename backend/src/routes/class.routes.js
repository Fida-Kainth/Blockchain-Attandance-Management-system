import { Router } from "express";
import {
  getAllClasses,
  createClassController,
  getClassById,
  updateClassController,
  getClassChainController,
} from "../controllers/class.controller.js";

const router = Router();

router.get("/", getAllClasses);
router.post("/", createClassController);
router.get("/:id", getClassById);
router.put("/:id", updateClassController);
router.get("/:id/chain", getClassChainController);

export default router;


