import { Request, Response } from 'express';
import { roleService } from './role.service';
import { RolePayloadSchema } from './role.dto';

export const listRoles = async (req: Request, res: Response) => {
  const roles = await roleService.list({
    departmentId: req.query.departmentId as string | undefined,
  });
  res.json(roles);
};

export const createRole = async (req: Request, res: Response) => {
  const payload = RolePayloadSchema.parse(req.body);
  const role = await roleService.create(payload);
  res.status(201).json(role);
};

export const updateRole = async (req: Request, res: Response) => {
  const payload = RolePayloadSchema.partial().parse(req.body);
  const role = await roleService.update(req.params.id, payload);
  res.json(role);
};

export const deleteRole = async (req: Request, res: Response) => {
  await roleService.remove(req.params.id);
  res.status(204).send();
};

