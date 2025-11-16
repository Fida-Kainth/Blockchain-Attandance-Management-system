import { asyncHandler } from "../utils/helpers.js";
import { success, failure } from "../utils/response.js";
import {
  listDepartments,
  createDepartment,
  findDepartmentById,
  updateDepartment,
  getDepartmentChain,
} from "../services/department.service.js";

export const getAllDepartments = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const departments = await listDepartments({ search });
  return success(res, departments, "Departments fetched");
});

export const createDepartmentController = asyncHandler(async (req, res) => {
  const { name, code } = req.body;
  if (!name || !code) {
    return failure(res, "name and code are required", 400);
  }
  const dept = await createDepartment({ name, code });
  return success(res, dept, "Department created", 201);
});

export const getDepartmentById = asyncHandler(async (req, res) => {
  const dept = await findDepartmentById(req.params.id);
  if (!dept) return failure(res, "Department not found", 404);
  return success(res, dept, "Department fetched");
});

export const updateDepartmentController = asyncHandler(async (req, res) => {
  const dept = await updateDepartment(req.params.id, req.body);
  if (!dept) return failure(res, "Department not found", 404);
  return success(res, dept, "Department updated");
});

export const getDepartmentChainController = asyncHandler(async (req, res) => {
  const chain = await getDepartmentChain(req.params.id);
  if (!chain) return failure(res, "Chain not found", 404);
  return success(res, chain, "Department chain fetched");
});


