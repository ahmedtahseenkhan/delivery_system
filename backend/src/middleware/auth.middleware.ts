import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';

export interface AuthUser {
    id: string;
    email: string;
    username?: string | null;
    firstName?: string | null;
    lastName?: string | null;
    branchId?: string | null;
    departmentId?: string | null;
    roles: Array<{
        id: string;
        name: string;
        departmentId: string;
    }>;
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({ message: 'No token provided' });
            return;
        }

        const token = authHeader.substring(7);
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };

        // Load user with roles
        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
            include: {
                roles: {
                    include: {
                        role: true,
                    },
                },
            },
        });

        if (!user || !user.isActive) {
            res.status(401).json({ message: 'Invalid or inactive user' });
            return;
        }

        // Attach user to request
        req.user = {
            id: user.id,
            email: user.email,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            branchId: user.branchId,
            departmentId: user.departmentId,
            roles: user.roles.map((ur) => ({
                id: ur.role.id,
                name: ur.role.name,
                departmentId: ur.role.departmentId,
            })),
        };

        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            res.status(401).json({ message: 'Invalid token' });
            return;
        }
        res.status(500).json({ message: 'Authentication error' });
    }
}

// Optional auth - doesn't fail if no token, but attaches user if present
export async function optionalAuthMiddleware(req: Request, res: Response, next: NextFunction) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            next();
            return;
        }

        const token = authHeader.substring(7);
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };

        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
            include: {
                roles: {
                    include: {
                        role: true,
                    },
                },
            },
        });

        if (user && user.isActive) {
            req.user = {
                id: user.id,
                email: user.email,
                username: user.username,
                firstName: user.firstName,
                lastName: user.lastName,
                branchId: user.branchId,
                departmentId: user.departmentId,
                roles: user.roles.map((ur) => ({
                    id: ur.role.id,
                    name: ur.role.name,
                    departmentId: ur.role.departmentId,
                })),
            };
        }

        next();
    } catch (error) {
        // Silently fail for optional auth
        next();
    }
}

// Helper to generate JWT token
export function generateToken(userId: string): string {
    return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
}
