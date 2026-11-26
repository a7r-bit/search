import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject } from '@nestjs/common';
import { Job } from 'bullmq';
import { DocumentConversionJobDto } from './dto/document-conversion-job.dto';
import Logger, { LOGGER_KEY } from '../../../logger/domain/logger';
import { DocumentProcessingService } from '../../../../../modules/document-version/application/document-processing.service';

@Processor('documentConversion')
export class DocumentConversionProcessor extends WorkerHost {
    constructor(
        private readonly processingService: DocumentProcessingService,
        @Inject(LOGGER_KEY) private logger: Logger,
    ) {
        super();
    }

    async process(job: Job<DocumentConversionJobDto>) {
        await this.processingService.processJob(job.data);
    }

    @OnWorkerEvent('completed')
    onCompleted(job: Job<DocumentConversionJobDto>) {
        this.logger.info(`✔ Job ${job.data.documentVersionId} выполнена`);
    }

    @OnWorkerEvent('failed')
    async onFailed(job: Job<DocumentConversionJobDto>) {
        this.logger.error(`🧨 Job ${job.data.documentVersionId} завершилась ошибкой`);
        await this.processingService.markFailed(job.data.documentVersionId);
    }
}
