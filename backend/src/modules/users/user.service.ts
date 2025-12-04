import { prisma } from '../../lib/prisma';
import { hashPassword } from '../../utils/password';
import { UserCreatePayload, UserCreateSchema, UserUpdatePayload, UserUpdateSchema } from './user.dto';

const userInclude = {
  branch: true,
  department: { include: { branch: true } },
  roles: {
    include: {
      role: {
        include: {
          department: true,
          permissions: true,
        },
      },
    },
  },
};

export class UserService {
  async list(params: { branchId?: string; departmentId?: string; roleId?: string } = {}) {
    return prisma.user.findMany({
      where: {
        branchId: params.branchId,
        departmentId: params.departmentId,
        roles: params.roleId ? { some: { roleId: params.roleId } } : undefined,
      },
      include: userInclude,
      orderBy: [{ createdAt: 'desc' }],
      take: 200,
    });
  }

  async getById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: {
        ...userInclude,
        roles: {
          include: { role: { include: { permissions: true, department: true } } },
        },
      },
    });
  }

  async create(payload: UserCreatePayload) {
    const data = UserCreateSchema.parse(payload);
    const passwordHash = await hashPassword(data.password);

    return prisma.user.create({
      data: {
        email: data.email,
        username: data.username,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        branchId: data.branchId,
        departmentId: data.departmentId,
        isActive: data.isActive ?? true,
        roles: data.roleIds.length
          ? {
              createMany: {
                data: data.roleIds.map((roleId) => ({ roleId })),
              },
            }
          : undefined,
      },
      include: userInclude,
    });
  }

  async update(id: string, payload: UserUpdatePayload) {
    const data = UserUpdateSchema.parse(payload);
    const updateData: any = {
      email: data.email,
      username: data.username,
      firstName: data.firstName,
      lastName: data.lastName,
      branchId: data.branchId,
      departmentId: data.departmentId,
      isActive: data.isActive,
    };

    if (data.password) {
      updateData.passwordHash = await hashPassword(data.password);
    }

    return prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id },
        data: updateData,
        include: userInclude,
      });

      if (data.roleIds) {
        await tx.userRole.deleteMany({ where: { userId: id } });
        if (data.roleIds.length) {
          await tx.userRole.createMany({
            data: data.roleIds.map((roleId) => ({ userId: id, roleId })),
          });
        }
      }

      return tx.user.findUnique({ where: { id }, include: userInclude });
    });
  }

  async remove(id: string) {
    await prisma.userRole.deleteMany({ where: { userId: id } });
    return prisma.user.delete({ where: { id } });
  }
}

export const userService = new UserService();

