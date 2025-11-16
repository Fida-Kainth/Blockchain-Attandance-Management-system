import { Router } from "express";
import {
  validateAllChains,
  validateChainByOwner,
} from "../controllers/validation.controller.js";

const router = Router();

router.get("/", validateAllChains);
router.get("/:ownerType/:ownerRef", validateChainByOwner);

export default router;


