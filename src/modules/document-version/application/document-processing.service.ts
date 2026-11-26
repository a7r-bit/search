import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DocumentProcessingStrategyRegistry } from './processing/document-processing-strategy';
import { DocumentVersionRepository } from '../domain/document-version.repository';
import { EventEmitter2 } from '@nestjs/event-emitter';
import Logger, { LOGGER_KEY } from '../../../shared/infrastructure/logger/domain/logger';
import { ProcessingInput } from '../domain/processing/document-processing-strategy';
import { DOCUMENT_VERSION_EVENTS } from '../../../shared/domain/events/document-version-events';
import { FileKind } from '../../../shared/domain/processing/file-kind';
import { Kind } from '../../search/presentation/dto/search.types';

@Injectable()
export class DocumentProcessingService {
    constructor(
        private readonly registry: DocumentProcessingStrategyRegistry,
        private readonly documentVersionRepository: DocumentVersionRepository,
        private readonly eventEmitter: EventEmitter2,
        @Inject(LOGGER_KEY) private readonly logger: Logger,
    ) {}

    async processJob(input: ProcessingInput) {
        this.logger.debug(input.documentVersionId + '\t' + input.key + '\t' + input.kind);
        const version = await this.documentVersionRepository.findVersionForProcessing(input.documentVersionId);

        if (!version) {
            this.logger.warn(`Версия ${input.documentVersionId} не найдена — обработка пропущена`);
            return;
        }
        if (!version.mediaFile) {
            this.logger.warn(`Версия ${input.documentVersionId} без файла — обработка пропущена`);
            await this.documentVersionRepository.setConversionStatus(input.documentVersionId, 'FAILED');
            return;
        }

        await this.documentVersionRepository.setConversionStatus(input.documentVersionId, 'IN_PROGRESS');

        const strategy = this.registry.resolve(input.kind);
        const outcome = await strategy.process(input);

        if (outcome.convertedKey && outcome.extension) {
            await this.documentVersionRepository.attachConvertedFile(input.documentVersionId, {
                filePath: outcome.convertedKey,
                extention: outcome.extension,
            });
        }

        await this.documentVersionRepository.setConversionStatus(input.documentVersionId, input.kind === FileKind.RAW ? 'SKIPPED' : 'DONE');

        if (outcome.content && version.node) {
            this.eventEmitter.emit(DOCUMENT_VERSION_EVENTS.UPDATED, {
                externalId: version.id,
                kind: Kind.DOCUMENT,
                title: version.mediaFile.fileName,
                content: outcome.content,
                ...(version.node.parentId ? { parentId: version.node.parentId } : {}),
                createdAt: version.node.createdAt.toISOString(),
            });
        }
    }

    async markFailed(docVersionId: string) {
        const docVersion = await this.documentVersionRepository.findById(docVersionId);
        if (!docVersion) {
            this.logger.warn(`Версия ${docVersionId} не найдена — статус FAILED не установлен`);
            return;
        }
        await this.documentVersionRepository.setConversionStatus(docVersionId, 'FAILED');
    }
}
