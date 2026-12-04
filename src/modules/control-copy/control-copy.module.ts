import { Module } from '@nestjs/common';
import { S3Module } from '../../shared/infrastructure/s3/s3.module';
import { DocumentVersionModule } from '../document-version/document-version.module';
import { PoliticModule } from '../politic/politic.module';
import { ControlCopyController } from './presentation/control-copy.controller';
import { ControlCopyService } from './application/control-copy.service';
import { ControlCopyRepository } from './domain/control-copy.repository';
import { MediaFileModule } from '../media-file/media-file.module';

@Module({
    imports: [DocumentVersionModule, PoliticModule, MediaFileModule],
    controllers: [ControlCopyController],
    providers: [ControlCopyService, ControlCopyRepository],
    exports: [ControlCopyService],
})
export class ControlCopyModule {}
