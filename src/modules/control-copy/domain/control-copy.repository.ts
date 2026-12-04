import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/prisma/prisma.service';
import { ControlCopy, MediaFile } from '../../../generated/client';
import { CreateControlCopyData, UpdateControlCopyData } from './types/control-copy.types';
import { SortingParam } from '../../../shared/presentation/decorators/sorting-params.decorator';

@Injectable()
export class ControlCopyRepository {
    constructor(private readonly prisma: PrismaService) {}

    async create(data: CreateControlCopyData): Promise<ControlCopy> {
        return await this.prisma.controlCopy.create({
            data: {
                documentVersionId: data.documentVersionId,
                designation: data.designation,
                title: data.title,
                amendments: data.amendments,
                approvalDate: data.approvalDate,
                plannedReviewDate: data.plannedReviewDate,
                developerGroups: {
                    create: data.developerGroupIds.map((groupId) => ({ groupId })),
                },
                applicableGroups: {
                    create: data.applicableGroupIds.map((groupId) => ({ groupId })),
                },
                standardFileId: data.standardFileId,
            },
        });
    }

    async update(id: string, data: UpdateControlCopyData): Promise<ControlCopy> {
        return await this.prisma.controlCopy.update({
            where: { id },
            data: {
                designation: data.designation,
                title: data.title,
                amendments: data.amendments,
                approvalDate: data.approvalDate,
                plannedReviewDate: data.plannedReviewDate,
                ...(data.developerGroupIds !== undefined
                    ? {
                          developerGroups: {
                              deleteMany: {},
                              create: data.developerGroupIds.map((groupId) => ({ groupId })),
                          },
                      }
                    : {}),
                ...(data.applicableGroupIds !== undefined
                    ? {
                          applicableGroups: {
                              deleteMany: {},
                              create: data.applicableGroupIds.map((groupId) => ({ groupId })),
                          },
                      }
                    : {}),
                ...(data.standardFileId !== undefined
                    ? data.standardFileId === null
                        ? { standardFile: { disconnect: true } }
                        : { standardFile: { connect: { id: data.standardFileId } } }
                    : {}),
            },
        });
    }

    async findMany(search?: string, skip?: number, take?: number, sort?: SortingParam): Promise<ControlCopy[]> {
        const query = search?.trim();

        return await this.prisma.controlCopy.findMany({
            where: query
                ? {
                      OR: [{ title: { contains: query, mode: 'insensitive' } }, { designation: { contains: query, mode: 'insensitive' } }],
                  }
                : {},
            skip,
            take,
            orderBy: sort ? { [sort.property]: sort.direction } : { createdAt: 'desc' },
        });
    }

    async findOne(id: string): Promise<ControlCopy | null> {
        return await this.prisma.controlCopy.findUnique({ where: { id } });
    }

    async annul(id: string, annulmentOrderFileId: string | null): Promise<ControlCopy> {
        return await this.prisma.controlCopy.update({
            where: { id },
            data: {
                annulmentDate: new Date(),
                annulmentOrderFileId: annulmentOrderFileId,
            },
        });
    }
}
