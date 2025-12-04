import { prisma } from '../../lib/prisma';
import { RolePayload, RolePayloadSchema, RolePermissionPayload } from './role.dto';

export class RoleService {
  async list(params: { departmentId?: string } = {}) {
    return prisma.role.findMany({
      where: params.departmentId ? { departmentId: params.departmentId } : undefined,
      include: {
        department: { include: { branch: true } },
        permissions: true,
      },
      orderBy: [{ name: 'asc' }],
    });
  }

  async create(payload: RolePayload) {
    const data = RolePayloadSchema.parse(payload);
    return prisma.role.create({
      data: {
        name: data.name,
        description: data.description,
        departmentId: data.departmentId,
        permissions: {
          createMany: {
            data: data.permissions.map((perm) => ({
              module: perm.module,
              canRead: perm.canRead,
              canWrite: perm.canWrite,
              canExecute: perm.canExecute,
            })),
          },
        },
      },
      include: {
        department: { include: { branch: true } },
        permissions: true,
      },
    });
  }

  private buildPermissionOperations(permissions: RolePermissionPayload[]) {
    if (!permissions) return undefined;
    return {
      deleteMany: {},
      createMany: {
        data: permissions.map((perm) => ({
          module: perm.module,
          canRead: perm.canRead,
          canWrite: perm.canWrite,
          canExecute: perm.canExecute,
        })),
      },
    };
  }

  async update(id: string, payload: Partial<RolePayload>) {
    const data = RolePayloadSchema.partial().parse(payload);
    return prisma.role.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        departmentId: data.departmentId,
        permissions: data.permissions ? this.buildPermissionOperations(data.permissions) : undefined,
      },
      include: {
        department: { include: { branch: true } },
        permissions: true,
      },
    });
  }

  async remove(id: string) {
    return prisma.role.delete({ where: { id } });
  }
}

export const roleService = new RoleService();

