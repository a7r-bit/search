import { Inject, Injectable } from '@nestjs/common';
import path from 'path';
import { FileKind } from '../../../../shared/domain/processing/file-kind';
import { DocumentProcessingStrategy, ProcessingInput, ProcessingOutcome } from '../../domain/processing/document-processing-strategy';
import { FILE_STORAGE, FileStorage } from '../../../../shared/domain/interfaces/file-storage.interface';
import { PdfService } from '../../../pdf/application/pdf.service';
import { GotenbergService } from '../../../gotenberg/application/gotenberg.service';
import Logger, { LOGGER_KEY } from '../../../../shared/infrastructure/logger/domain/logger';

@Injectable()
export class DocxProcessingStrategy implements DocumentProcessingStrategy {
    readonly kind = FileKind.DOCX;
    constructor(
        @Inject(LOGGER_KEY) private readonly logger: Logger,
        @Inject(FILE_STORAGE) private readonly fileStorage: FileStorage,
        private readonly pdfService: PdfService,
        private readonly gotenbergService: GotenbergService,
    ) {}

    async process(input: ProcessingInput): Promise<ProcessingOutcome> {
        const buffer = await this.fileStorage.getFileBuffer(input.key);
        const fileName = path.basename(input.key);

        const pdfBuffer = await this.gotenbergService.convertDocxToPdf(buffer, fileName);
        const { key: convertedKey } = await this.fileStorage.uploadBufferAsPdf(pdfBuffer, 'converted');

        let content: string | undefined;
        try {
            content = await this.pdfService.extractTextFromPdfByBuffer(pdfBuffer);
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            this.logger.warn(`Не удалось извлечь текст из PDF версии ${input.documentVersionId}: ${message}`);
        }

        return {
            convertedKey,
            extension: 'pdf',
            content,
        };
    }
}
