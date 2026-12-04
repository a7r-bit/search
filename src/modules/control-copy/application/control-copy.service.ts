import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { isUUID } from 'class-validator';
import { ControlCopyDto } from '../presentation/dto/control-copy.dto';
import { CreateControlCopyDto } from '../presentation/dto/create-control-copy.dto';
import { UpdateControlCopyDto } from '../presentation/dto/update-control-copy.dto';
import { ControlCopyRepository } from '../domain/control-copy.repository';
import { CreateControlCopyData, UpdateControlCopyData } from '../domain/types/control-copy.types';
import { DocumentVersionService } from '../../document-version/application/document-version.service';
import { GroupRepository } from '../../politic/domain/group.repository';
import { SortingParam } from '../../../shared/presentation/decorators/sorting-params.decorator';
import { MediaFileService } from '../../media-file/application/media-file.service';

@Injectable()
export class ControlCopyService {
    constructor(
        private readonly controlCopyRepository: ControlCopyRepository,
        private readonly documentVersionService: DocumentVersionService,
        private readonly groupRepository: GroupRepository,
        private readonly mediaFileService: MediaFileService,
    ) {}

    async create(dto: CreateControlCopyDto, file: Express.Multer.File | null): Promise<ControlCopyDto> {
        await this.documentVersionService.findOneById(dto.documentVersionId);

        const data: CreateControlCopyData = {
            documentVersionId: dto.documentVersionId,
            designation: dto.designation,
            title: dto.title,
            amendments: dto.amendments?.trim() ? dto.amendments : null,
            approvalDate: dto.approvalDate,
            plannedReviewDate: dto.plannedReviewDate ?? null,
            developerGroupIds: this.toIdList(dto.developerGroupIds),
            applicableGroupIds: this.toIdList(dto.applicableGroupIds),
            standardFileId: null,
        };
        await this.assertGroupsExist(data.developerGroupIds, data.applicableGroupIds);

        if (file) {
            data.standardFileId = (await this.mediaFileService.storeUploadedFile(file, 'origin')).id;
        } else if (dto.standardFileId) {
            const file = await this.mediaFileService.findById(dto.standardFileId);
            if (!file) throw new BadRequestException('Файл не найден');
            data.standardFileId = dto.standardFileId;
        }

        return new ControlCopyDto(await this.controlCopyRepository.create(data));
    }

    async findAll(search?: string, page = 1, limit = 20, sort?: SortingParam): Promise<ControlCopyDto[]> {
        const skip = (page - 1) * limit;
        const items = await this.controlCopyRepository.findMany(search, skip, limit, sort);
        return items.map((el) => new ControlCopyDto(el));
    }

    async findOne(id: string): Promise<ControlCopyDto> {
        const found = await this.controlCopyRepository.findOne(id);
        if (!found) {
            throw new NotFoundException(`Контрольный экземпляр с id: ${id} не найден`);
        }
        return new ControlCopyDto(found);
    }

    async update(id: string, dto: UpdateControlCopyDto, file: Express.Multer.File | null): Promise<ControlCopyDto> {
        await this.findOne(id);

        const data: UpdateControlCopyData = {};
        if (dto.designation !== undefined) data.designation = dto.designation;
        if (dto.title !== undefined) data.title = dto.title;
        if (dto.amendments !== undefined) data.amendments = dto.amendments?.trim() ? dto.amendments : null;
        if (dto.approvalDate !== undefined) data.approvalDate = dto.approvalDate;
        if (dto.plannedReviewDate !== undefined) data.plannedReviewDate = dto.plannedReviewDate || null;
        if (dto.developerGroupIds !== undefined) data.developerGroupIds = this.toIdList(dto.developerGroupIds);
        if (dto.applicableGroupIds !== undefined) data.applicableGroupIds = this.toIdList(dto.applicableGroupIds);
        if (dto.standardFileId !== undefined) {
            if (dto.standardFileId !== null) {
                const file = await this.mediaFileService.findById(dto.standardFileId);
                if (!file) throw new BadRequestException('Файл не найден');
            }
            data.standardFileId = dto.standardFileId;
        }
        await this.assertGroupsExist(data.developerGroupIds, data.applicableGroupIds);

        if (file) {
            data.standardFileId = (await this.mediaFileService.storeUploadedFile(file, 'origin')).id;
        }

        return new ControlCopyDto(await this.controlCopyRepository.update(id, data));
    }

    async annul(id: string, file?: Express.Multer.File): Promise<ControlCopyDto> {
        await this.findOne(id);
        if (file) {
            const mediaFile = await this.mediaFileService.storeUploadedFile(file, 'origin');
            return new ControlCopyDto(await this.controlCopyRepository.annul(id, mediaFile.id));
        }
        return new ControlCopyDto(await this.controlCopyRepository.annul(id, null));
    }

    // multipart не передаёт массивы — фронт шлёт CSV ("id1,id2"); дубли гасим (составной PK join-таблицы)
    private toIdList(value?: string): string[] {
        if (!value) return [];
        return [
            ...new Set(
                value
                    .split(',')
                    .map((id) => id.trim())
                    .filter(Boolean),
            ),
        ];
    }

    private async assertGroupsExist(developerGroupIds?: string[], applicableGroupIds?: string[]): Promise<void> {
        const ids = [...new Set([...(developerGroupIds ?? []), ...(applicableGroupIds ?? [])])];
        if (ids.length === 0) return;

        const invalid = ids.filter((id) => !isUUID(id));
        if (invalid.length > 0) {
            throw new BadRequestException(`Невалидные UUID подразделений: ${invalid.join(', ')}`);
        }

        const found = await this.groupRepository.findIdsByIds(ids);
        if (found.length !== ids.length) {
            throw new BadRequestException('Не найдены одни или несколько подразделений по переданным ID');
        }
    }
}
