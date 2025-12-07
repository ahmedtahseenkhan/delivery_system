import { Request, Response, NextFunction } from 'express';
import { PermissionModule } from '@prisma/client';
import { prisma } from '../lib/prisma';

export interface ModulePermissions {
    canRead: boolean;
    canWrite: boolean;
    canExecute: boolean;
}

// Check if user has specific module permission
export async function checkModulePermission(
    userId: string,
    module: PermissionModule,
    requiredPermission: 'canRead' | 'canWrite' | 'canExecute',
): Promise<boolean> {
    const userWithRoles = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            roles: {
                include: {
                    role: {
                        include: {
                            permissions: true,
                        },
                    },
                },
            },
        },
    });

    if (!userWithRoles) return false;

    // Check if any of the user's roles have the required permission
    for (const userRole of userWithRoles.roles) {
        const permission = userRole.role.permissions.find((p) => p.module === module);
        if (permission && permission[requiredPermission]) {
            return true;
        }
    }

    return false;
}

// Get all permissions for a user for a specific module
export async function getModulePermissions(
    userId: string,
    module: PermissionModule,
): Promise<ModulePermissions> {
    const userWithRoles = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            roles: {
                include: {
                    role: {
                        include: {
                            permissions: true,
                        },
                    },
                },
            },
        },
    });

    const permissions: ModulePermissions = {
        canRead: false,
        canWrite: false,
        canExecute: false,
    };

    if (!userWithRoles) return permissions;

    // Aggregate permissions from all roles (if any role grants it, user has it)
    for (const userRole of userWithRoles.roles) {
        const rolePermission = userRole.role.permissions.find((p) => p.module === module);
        if (rolePermission) {
            permissions.canRead = permissions.canRead || rolePermission.canRead;
            permissions.canWrite = permissions.canWrite || rolePermission.canWrite;
            permissions.canExecute = permissions.canExecute || rolePermission.canExecute;
        }
    }

    return permissions;
}

// Middleware factory to require specific module permission
export function requirePermission(module: PermissionModule, permission: 'canRead' | 'canWrite' | 'canExecute') {
    return async (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            res.status(401).json({ message: 'Authentication required' });
            return;
        }

        const hasPermission = await checkModulePermission(req.user.id, module, permission);

        if (!hasPermission) {
            res.status(403).json({
                message: `Insufficient permissions: ${permission} access required for ${module} module`,
            });
            return;
        }

        next();
    };
}

// Check if user has any of the specified roles
export function checkUserHasRole(user: { roles: Array<{ id: string; name: string }> }, allowedRoleIds: string[]): boolean {
    if (allowedRoleIds.length === 0) {
        // Empty array means all authenticated users are allowed
        return true;
    }

    return user.roles.some((role) => allowedRoleIds.includes(role.id));
}

// Middleware to require specific roles
export function requireRoles(...roleNames: string[]) {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            res.status(401).json({ message: 'Authentication required' });
            return;
        }

        const hasRole = req.user.roles.some((role) => roleNames.includes(role.name));

        if (!hasRole) {
            res.status(403).json({
                message: `Insufficient permissions: One of these roles required: ${roleNames.join(', ')}`,
            });
            return;
        }

        next();
    };
}
