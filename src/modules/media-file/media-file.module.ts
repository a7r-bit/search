import { Module } from '@nestjs/common';
import { S3Module } from '../../shared/infrastructure/s3/s3.module';
import { MediaFileService } from './application/media-file.service';
import { MediaFileRepository } from './domain/media-file.repository';

@Module({
    imports: [S3Module],
    providers: [MediaFileService, MediaFileRepository],
    exports: [MediaFileService],
})
export class MediaFileModule {}
