import { asyncHandler } from "../utils/helpers.js";
import { success, failure } from "../utils/response.js";
import {
  listClasses,
  createClass,
  findClassById,
  updateClass,
  getClassChain,
} from "../services/class.service.js";

export const getAllClasses = asyncHandler(async (req, res) => {
  const { departmentId, search } = req.query;
  const classes = await listClasses({ departmentId, search });
  return success(res, classes, "Classes fetched");
});

export const createClassController = asyncHandler(async (req, res) => {
  const { name, code, departmentId, semester, section } = req.body;
  if (!name || !code || !departmentId || !semester || !section) {
    return failure(
      res,
      "name, code, departmentId, semester, section are required",
      400
    );
  }
  try {
    const cls = await createClass({
      name,
      code,
      departmentId,
      semester,
      section,
    });
    return success(res, cls, "Class created", 201);
  } catch (err) {
    return failure(res, err.message, 400);
  }
});

export const getClassById = asyncHandler(async (req, res) => {
  const cls = await findClassById(req.params.id);
  if (!cls) return failure(res, "Class not found", 404);
  return success(res, cls, "Class fetched");
});

export const updateClassController = asyncHandler(async (req, res) => {
  const cls = await updateClass(req.params.id, req.body);
  if (!cls) return failure(res, "Class not found", 404);
  return success(res, cls, "Class updated");
});

export const getClassChainController = asyncHandler(async (req, res) => {
  const chain = await getClassChain(req.params.id);
  if (!chain) return failure(res, "Chain not found", 404);
  return success(res, chain, "Class chain fetched");
});


