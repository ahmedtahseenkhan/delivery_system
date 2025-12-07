import { Request, Response } from 'express';
import { prisma } from '../../lib/prisma';

/**
 * Get list of drivers (users with Driver role)
 */
export const getDrivers = async (req: Request, res: Response) => {
    const { isActive, branchId } = req.query;

    const drivers = await prisma.user.findMany({
        where: {
            isActive: isActive === 'false' ? false : true,
            branchId: branchId ? (branchId as string) : undefined,
            roles: {
                some: {
                    role: {
                        name: {
                            contains: 'Driver',
                            mode: 'insensitive',
                        },
                    },
                },
            },
        },
        select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            branchId: true,
        },
        orderBy: [{ firstName: 'asc' }, { lastName: 'asc' }],
    });

    // Format for dropdown
    const options = drivers.map((driver) => ({
        value: driver.id,
        label: `${driver.firstName || ''} ${driver.lastName || ''}`.trim() || driver.email,
        metadata: {
            email: driver.email,
            branchId: driver.branchId,
        },
    }));

    res.json(options);
};

/**
 * Get list of branches
 */
export const getBranches = async (req: Request, res: Response) => {
    const { search } = req.query;

    const branches = await prisma.branch.findMany({
        where: search
            ? {
                OR: [
                    { name: { contains: search as string, mode: 'insensitive' } },
                    { location: { contains: search as string, mode: 'insensitive' } },
                ],
            }
            : undefined,
        select: {
            id: true,
            name: true,
            location: true,
        },
        orderBy: { name: 'asc' },
    });

    // Format for dropdown
    const options = branches.map((branch) => ({
        value: branch.id,
        label: branch.name,
        metadata: {
            location: branch.location,
        },
    }));

    res.json(options);
};

/**
 * Get list of statuses
 */
export const getStatuses = async (req: Request, res: Response) => {
    const { serviceType, isActive } = req.query;

    const statuses = await prisma.status.findMany({
        where: {
            isActive: isActive === 'false' ? false : true,
            serviceTypes: serviceType ? { has: serviceType as any } : undefined,
        },
        select: {
            id: true,
            code: true,
            name: true,
            description: true,
        },
        orderBy: { sortOrder: 'asc' },
    });

    // Format for dropdown
    const options = statuses.map((status) => ({
        value: status.code,
        label: `${status.name} (${status.code})`,
        metadata: {
            id: status.id,
            description: status.description,
        },
    }));

    res.json(options);
};

/**
 * Get list of users (for general user selection)
 */
export const getUsers = async (req: Request, res: Response) => {
    const { isActive, branchId, roleId } = req.query;

    const users = await prisma.user.findMany({
        where: {
            isActive: isActive === 'false' ? false : true,
            branchId: branchId ? (branchId as string) : undefined,
            roles: roleId
                ? {
                    some: {
                        roleId: roleId as string,
                    },
                }
                : undefined,
        },
        select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            branchId: true,
        },
        orderBy: [{ firstName: 'asc' }, { lastName: 'asc' }],
    });

    // Format for dropdown
    const options = users.map((user) => ({
        value: user.id,
        label: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
        metadata: {
            email: user.email,
            branchId: user.branchId,
        },
    }));

    res.json(options);
};
