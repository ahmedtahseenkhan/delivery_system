import { Request, Response } from 'express';
import { TransitionPayloadSchema } from './transition.dto';
import { transitionService } from './transition.service';

export const listTransitions = async (_req: Request, res: Response) => {
  const transitions = await transitionService.list();
  res.json(transitions);
};

export const getTransition = async (req: Request, res: Response) => {
  const transition = await transitionService.getById(req.params.id);
  if (!transition) {
    res.status(404).json({ message: 'Transition not found' });
    return;
  }
  res.json(transition);
};

export const createTransition = async (req: Request, res: Response) => {
  const payload = TransitionPayloadSchema.parse(req.body);
  const transition = await transitionService.create(payload);
  res.status(201).json(transition);
};

export const updateTransition = async (req: Request, res: Response) => {
  const payload = TransitionPayloadSchema.partial().parse(req.body);
  const transition = await transitionService.update(req.params.id, payload);
  res.json(transition);
};

export const deleteTransition = async (req: Request, res: Response) => {
  await transitionService.remove(req.params.id);
  res.status(204).send();
};

