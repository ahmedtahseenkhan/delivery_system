import { Request, Response } from 'express';
import { prisma } from '../../lib/prisma';
import { verifyPassword } from '../../utils/password';
import { generateToken } from '../../middleware/auth.middleware';
import { z } from 'zod';

const LoginSchema = z.object({
  identifier: z.string().min(3),
  password: z.string().min(8),
});

export const login = async (req: Request, res: Response) => {
  const { identifier, password } = LoginSchema.parse(req.body);
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: identifier }, { username: identifier }],
    },
    include: {
      branch: true,
      department: true,
      roles: {
        include: {
          role: {
            include: { permissions: true, department: true },
          },
        },
      },
    },
  });

  if (!user) {
    res.status(401).json({ message: 'Invalid credentials' });
    return;
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ message: 'Invalid credentials' });
    return;
  }

  // Generate JWT token
  const token = generateToken(user.id);

  const { passwordHash, ...publicUser } = user;
  res.json({
    user: publicUser,
    token,
  });
};

