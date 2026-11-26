import { Inject, Injectable } from '@nestjs/common';
import { FileKind } from '../../../../shared/domain/processing/file-kind';
import { DocumentProcessingStrategy, ProcessingInput, ProcessingOutcome } from '../../domain/processing/document-processing-strategy';
import { FILE_STORAGE, FileStorage } from '../../../../shared/domain/interfaces/file-storage.interface';
import { PdfService } from '../../../pdf/application/pdf.service';
import Logger, { LOGGER_KEY } from '../../../../shared/infrastructure/logger/domain/logger';

@Injectable()
export class PdfProcessingStrategy implements DocumentProcessingStrategy {
    readonly kind = FileKind.PDF;
    constructor(
        @Inject(LOGGER_KEY) private readonly logger: Logger,
        @Inject(FILE_STORAGE) private readonly fileStorage: FileStorage,
        private readonly pdfService: PdfService,
    ) {}

    async process(input: ProcessingInput): Promise<ProcessingOutcome> {
        const buffer = await this.fileStorage.getFileBuffer(input.key);
        try {
            const content = await this.pdfService.extractTextFromPdfByBuffer(buffer);
            return {
                content,
            };
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            this.logger.warn(`Не удалось извлечь текст из PDF версии ${input.documentVersionId}: ${message}`);
            return {};
        }
    }
}
