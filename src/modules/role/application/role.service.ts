import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/prisma/prisma.service';
import { Role } from '../../../../src/generated/client';
import { RoleResolver } from '../../../shared/domain/interfaces/role-resolver.interface';

@Injectable()
export class RoleService implements RoleResolver {
    constructor(private readonly prisma: PrismaService) {}

    async getRoles() {
        return await this.prisma.role.findMany();
    }

    async getRoleWithPermissions(roleName: string) {
        const role = await this.prisma.role.findUnique({
            where: { name: roleName },
            include: { permissions: true },
        });
        if (!role) {
            throw new BadRequestException({ message: `Роль ${roleName} не найдена` });
        }
        return role;
    }
    async getRoleByName(roleName: string) {
        const role = await this.prisma.role.findUnique({
            where: { name: roleName },
        });
        if (!role) {
            throw new NotFoundException(`Роль ${roleName} не найдена`);
        }
        return role;
    }

    async getRoleByUserId(userId: string): Promise<Role[]> {
        const roles = await this.prisma.role.findMany({ where: { users: { some: { id: userId } } } });
        return roles;
    }
}
