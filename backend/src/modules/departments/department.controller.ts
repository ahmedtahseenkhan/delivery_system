import { Request, Response } from 'express';
import { departmentService } from './department.service';
import { DepartmentPayloadSchema } from './department.dto';

export const listDepartments = async (req: Request, res: Response) => {
  const departments = await departmentService.list({
    branchId: req.query.branchId as string | undefined,
  });
  res.json(departments);
};

export const createDepartment = async (req: Request, res: Response) => {
  const payload = DepartmentPayloadSchema.parse(req.body);
  const department = await departmentService.create(payload);
  res.status(201).json(department);
};

export const updateDepartment = async (req: Request, res: Response) => {
  const payload = DepartmentPayloadSchema.partial().parse(req.body);
  const department = await departmentService.update(req.params.id, payload);
  res.json(department);
};

export const deleteDepartment = async (req: Request, res: Response) => {
  await departmentService.remove(req.params.id);
  res.status(204).send();
};

