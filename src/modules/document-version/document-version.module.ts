import { Module } from '@nestjs/common';
import { BullmqModule } from '../../shared/infrastructure/bullmq/bullmq.module';
import { DocumentConversionService } from '../../shared/infrastructure/bullmq/queues/document-conversion/document-conversion.service';
import { DocumentVersionController } from './presentation/document-version.controller';
import { DocumentVersionService } from './application/document-version.service';
import { DocumentVersionRepository } from './domain/document-version.repository';
import { S3Module } from '../../shared/infrastructure/s3/s3.module';
import { SearchModule } from '../search/search.module';
import { CONVERSION_QUEUE } from '../../shared/domain/interfaces/conversion-queue.interface';
import { GotenbergModule } from '../gotenberg/gotenberg.module';
import { PdfModule } from '../pdf/pdf.module';
import { PdfProcessingStrategy } from './application/processing/pdf-processing.strategy';
import { DocxProcessingStrategy } from './application/processing/docx-processing.strategy';
import { RawProcessingStrategy } from './application/processing/raw-processing.strategy';
import { DocumentProcessingStrategyRegistry, PROCESSING_STRATEGIES } from './application/processing/document-processing-strategy';
import { DocumentProcessingStrategy } from './domain/processing/document-processing-strategy';
import { DocumentProcessingService } from './application/document-processing.service';
import { DocumentConversionProcessor } from '../../shared/infrastructure/bullmq/queues/document-conversion/document-conversion.processor';

@Module({
    imports: [BullmqModule, S3Module, SearchModule, GotenbergModule, PdfModule],
    controllers: [DocumentVersionController],
    providers: [
        DocumentVersionService,
        DocumentVersionRepository,
        { provide: CONVERSION_QUEUE, useExisting: DocumentConversionService },
        PdfProcessingStrategy,
        DocxProcessingStrategy,
        RawProcessingStrategy,
        {
            provide: PROCESSING_STRATEGIES,
            useFactory: (...strategies: DocumentProcessingStrategy[]) => strategies,
            inject: [PdfProcessingStrategy, DocxProcessingStrategy, RawProcessingStrategy],
        },
        DocumentProcessingStrategyRegistry,
        DocumentProcessingService,
        DocumentConversionProcessor,
    ],

    exports: [DocumentVersionService],
})
export class DocumentVersionModule {}
