import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../../../prisma/prisma.service';
import { GotenbergService } from '../../../../../modules/gotenberg/application/gotenberg.service';
import { PdfService } from '../../../../../modules/pdf/application/pdf.service';
import { DocumentConversionJobDto } from './dto/document-conversion-job.dto';
import path from 'path';
import Logger, { LOGGER_KEY } from '../../../logger/domain/logger';
import { Kind } from '../../../../../modules/search/presentation/dto/search.types';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DOCUMENT_VERSION_EVENTS } from '../../../../domain/events/document-version-events';
import { FILE_STORAGE, FileStorage } from '../../../../domain/interfaces/file-storage.interface';

@Processor('documentConversion')
export class DocumentConversionProcessor extends WorkerHost {
    constructor(
        private readonly prisma: PrismaService,
        private readonly gotenbergService: GotenbergService,
        private readonly pdfService: PdfService,
        @Inject(FILE_STORAGE) private readonly fileStorage: FileStorage,
        @Inject(LOGGER_KEY) private logger: Logger,
        private readonly eventEmitter: EventEmitter2,
    ) {
        super();
    }

    async process(job: Job<DocumentConversionJobDto>) {
        const { documentVersionId, key, isPDF } = job.data;
        const mediaFile = await this.prisma.mediaFile.findUniqueOrThrow({
            where: { documentVersionId },
        });

        await this.prisma.documentVersion.update({
            where: { id: documentVersionId },
            data: { conversionStatus: 'IN_PROGRESS' },
        });

        const fileBuffer = await this.fileStorage.getFileBuffer(key);

        const fileName = path.basename(key);
        const pdfBuffer: Buffer = isPDF ? fileBuffer : await this.gotenbergService.convertDocxToPdf(fileBuffer, fileName);
        const { key: outputKey } = await this.fileStorage.uploadBufferAsPdf(pdfBuffer, 'converted');

        await this.prisma.mediaFile.update({
            where: { id: mediaFile.id },
            data: {
                filePath: outputKey,
                extention: 'pdf',
            },
        });
        await this.prisma.documentVersion.update({
            where: { id: documentVersionId },
            data: { conversionStatus: 'DONE' },
        });

        this.logger.info(`🧧Файл для конвертации на пути ${mediaFile.filePath}`);

        this.logger.info(`🤞 Документ версии ${documentVersionId} успешно конвертирован`);

        await this.indexConvertedDocument(documentVersionId, pdfBuffer);
    }

    private async indexConvertedDocument(documentVersionId: string, pdfBuffer: Buffer): Promise<void> {
        try {
            const documentVersion = await this.prisma.documentVersion.findUnique({
                where: { id: documentVersionId },
                include: { node: true, mediaFile: true },
            });
            if (!documentVersion?.node) {
                return;
            }
            const node = documentVersion.node;

            let content: string | undefined;
            try {
                content = await this.pdfService.extractTextFromPdfByBuffer(pdfBuffer);
            } catch (error) {
                const message = error instanceof Error ? error.message : String(error);
                this.logger.warn(`Не удалось извлечь текст из PDF версии ${documentVersionId}: ${message}`);
            }

            this.eventEmitter.emit(DOCUMENT_VERSION_EVENTS.UPDATED, {
                externalId: documentVersion.id,
                kind: Kind.DOCUMENT,
                title: documentVersion.mediaFile?.fileName ?? node.name,
                ...(content ? { content } : {}),
                ...(node.parentId ? { parentId: node.parentId } : {}),
                createdAt: node.createdAt.toISOString(),
            });
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            this.logger.warn(`Не удалось обновить индекс после конвертации ${documentVersionId}: ${message}`);
        }
    }

    @OnWorkerEvent('completed')
    onCompleted(job: Job<DocumentConversionJobDto>) {
        this.logger.info(`✔ Job ${job.data.documentVersionId} выполнена`);
    }

    @OnWorkerEvent('failed')
    async onFailed(job: Job<DocumentConversionJobDto>, err: Error) {
        this.logger.error(`🧨 Job ${job.data.documentVersionId} завершилась ошибкой`, { error: err });

        await this.prisma.documentVersion.update({
            where: { id: job.data.documentVersionId },
            data: { conversionStatus: 'FAILED' },
        });
    }
}
