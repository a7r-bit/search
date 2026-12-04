import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/prisma/prisma.service';
import { CreateMediaFileData } from './types/media-file.types';
import { MediaFile } from '../../../generated/client';

@Injectable()
export class MediaFileRepository {
    constructor(private readonly prisma: PrismaService) {}

    async create(data: CreateMediaFileData): Promise<MediaFile> {
        return await this.prisma.mediaFile.create({
            data: {
                extention: data.extention,
                fileName: data.fileName,
                filePath: data.filePath,
            },
        });
    }
    async findById(id: string): Promise<MediaFile | null> {
        return await this.prisma.mediaFile.findUnique({ where: { id: id } });
    }
}
