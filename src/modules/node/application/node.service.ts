import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { toNodeDto } from '../presentation/dto/node-dto.mapper';
import { NodeDto } from '../presentation/dto/node.dto';
import { DocumentVersionService } from '../../document-version/application/document-version.service';
import { CreateNodeDto } from '../presentation/dto/create-node.dto';
import { ListNodesQueryDto } from '../presentation/dto/list-nodes.query';
import { UpdateNodeDto } from '../presentation/dto/update-node.dto';
import { NodeRepository } from '../domain/node.repository';
import { NodeTreeRepository } from '../domain/node-tree.repository';
import { NodeTreeService } from './node-tree.service';
import { NodePermissionType, NodeType } from '../../../../src/generated/client';
import { RequestUser } from '../../../shared/domain/types/request-user';
import { SortingParam } from '../../../shared/presentation/decorators/sorting-params.decorator';
import { TreeItemDto } from '../presentation/dto/tree-item.dto';
import { PermissionResolverService } from '../../../shared/application/permission/permission-resolver.service';
import { PathPart } from '../../../shared/domain/types/path-part.dto';

@Injectable()
export class NodeService {
    constructor(
        private readonly documentVersionService: DocumentVersionService,
        private readonly nodeRepository: NodeRepository,
        private readonly nodeTreeRepository: NodeTreeRepository,
        private readonly nodeTreeService: NodeTreeService,
        private readonly permissionResolverService: PermissionResolverService,
    ) {}

    async getPath(id: string): Promise<PathPart[]> {
        return await this.nodeTreeRepository.getPath(id);
    }
    async findById(id: string): Promise<NodeDto> {
        return await this.nodeRepository.findByIdOrThrow(id);
    }

    async create(dto: CreateNodeDto): Promise<NodeDto> {
        const validateObj = await this.nodeTreeService.validateParent(dto.parentId ?? null);
        if (!validateObj.isValid) throw new BadRequestException(validateObj.error);
        await this.isUnique(dto.name, dto.type, dto.parentId ?? null);
        const created = await this.nodeRepository.create(dto);
        return toNodeDto(created);
    }

    async listChildren(query: ListNodesQueryDto, userReq: RequestUser, sort?: SortingParam): Promise<TreeItemDto[]> {
        const isOwner = userReq.activeRole === 'Owner';

        // Явный запрос детей директории, на которую нет READ — 403;
        // в самом списке все дети возвращаются с пер-нода permissions (фронт не раскрывает ноды без READ)
        if (!isOwner && query.parentId) {
            const parentPermissions = await this.permissionResolverService.resolveNodePermissions(userReq.politicGroups, query.parentId);
            if (!parentPermissions.includes(NodePermissionType.READ)) {
                throw new ForbiddenException('Доступ отсутствует');
            }
        }

        const nodes = await this.nodeRepository.listChildren(query, sort);

        const childrenWithPermissions = await Promise.all(
            nodes.map(async (node) => {
                const permissions = isOwner
                    ? Object.values(NodePermissionType)
                    : await this.permissionResolverService.resolveNodePermissions(userReq.politicGroups, node.id);
                return { ...node, permissions };
            }),
        );

        return childrenWithPermissions.map((node) => this.mapToTreeItemDto(node));
    }

    private mapToTreeItemDto(node: any): TreeItemDto {
        const latest = node.documentVersions?.[0] ?? null;
        const isDirectory = node.type === NodeType.DIRECTORY;

        return {
            id: node.id,
            parentId: node.parentId ?? null,
            kind: isDirectory ? 'directory' : 'file',
            name: latest?.mediaFile?.fileName ?? node.name,
            hasChildren: isDirectory ? node._count.children > 0 : false,
            permissions: node.permissions,
            document: latest
                ? {
                      latestVersionId: latest.id,
                      version: latest.version,
                      fileName: latest.mediaFile?.fileName,
                      fileUrl: latest.mediaFile?.filePath,
                      conversionStatus: latest.conversionStatus,
                      updatedAt: latest.updatedAt,
                  }
                : null,
        };
    }

    async update(id: string, dto: UpdateNodeDto): Promise<NodeDto> {
        const node = await this.nodeRepository.findByIdOrThrow(id);
        if (dto.name) {
            await this.isUnique(dto.name, node.type, node.parentId);
        }

        const updated = await this.nodeRepository.update(id, { name: dto.name, description: dto.description });
        return toNodeDto(updated);
    }

    async move(id: string, newParentId: string | null): Promise<NodeDto> {
        await this.nodeRepository.findByIdOrThrow(id);
        const validateObj = await this.nodeTreeService.validateParent(newParentId);
        if (!validateObj.isValid) throw new BadRequestException(validateObj.error);

        if (newParentId === id) throw new BadRequestException('Нельзя переместить в себя');

        if (newParentId && (await this.nodeTreeRepository.isDescendant(newParentId, id))) {
            throw new BadRequestException('Нельзя переместить директорию в свою же поддиректорию');
        }

        const moved = await this.nodeRepository.update(id, { parentId: newParentId });

        return toNodeDto(moved);
    }

    async delete(id: string): Promise<NodeDto> {
        const node = await this.nodeRepository.findById(id);
        if (!node) {
            throw new NotFoundException(`Узел с id: ${id} не найден`);
        }

        // Сначала чистим документы (версии + файлы в S3 + записи в поисковом индексе),
        // пока ноды ещё существуют в БД
        if (node.type === NodeType.DOCUMENT) {
            await this.documentVersionService.removeByNodeId(node.id);
        } else {
            const descendantDocumentIds = await this.nodeTreeRepository.getDescendantDocumentIds(id);
            for (const documentId of descendantDocumentIds) {
                await this.documentVersionService.removeByNodeId(documentId);
            }
        }

        await this.nodeTreeRepository.recursiveDelete(id);

        return toNodeDto(node);
    }

    private async isUnique(name: string, type: NodeType, parentId: string | null) {
        const isUnique = await this.nodeRepository.isUnique(name, type, parentId);

        if (!isUnique) {
            throw new BadRequestException(`В текущей дикеткории уже существоет элемент с название: ${name}`);
        }
    }
}
