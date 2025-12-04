import { Request, Response } from 'express';
import { userService } from './user.service';
import { UserCreateSchema, UserUpdateSchema } from './user.dto';

export const listUsers = async (req: Request, res: Response) => {
  const users = await userService.list({
    branchId: req.query.branchId as string | undefined,
    departmentId: req.query.departmentId as string | undefined,
    roleId: req.query.roleId as string | undefined,
  });
  res.json(users);
};

export const getUser = async (req: Request, res: Response) => {
  const user = await userService.getById(req.params.id);
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }
  res.json(user);
};

export const createUser = async (req: Request, res: Response) => {
  const payload = UserCreateSchema.parse(req.body);
  const user = await userService.create(payload);
  res.status(201).json(user);
};

export const updateUser = async (req: Request, res: Response) => {
  const payload = UserUpdateSchema.parse(req.body);
  const user = await userService.update(req.params.id, payload);
  res.json(user);
};

export const deleteUser = async (req: Request, res: Response) => {
  await userService.remove(req.params.id);
  res.status(204).send();
};

