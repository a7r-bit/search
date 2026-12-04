import { Inject, Injectable } from '@nestjs/common';
import { MediaFileRepository } from '../domain/media-file.repository';
import { FILE_STORAGE, FileStorage } from '../../../shared/domain/interfaces/file-storage.interface';
import { MediaFile } from '../../../generated/client';
import { normalizeUploadedFileName } from '../../document-version/application/file-name.util';
import path from 'path';

@Injectable()
export class MediaFileService {
    constructor(
        private readonly mediaFileRepository: MediaFileRepository,
        @Inject(FILE_STORAGE) private readonly fileStorage: FileStorage,
    ) {}

    async storeUploadedFile(file: Express.Multer.File, prefix: string): Promise<MediaFile> {
        const normalizedFileName = normalizeUploadedFileName(file.originalname);
        const ext = path.extname(normalizedFileName).toLowerCase();
        const { key } = await this.fileStorage.uploadFile(file, prefix);
        return this.mediaFileRepository.create({
            filePath: key,
            fileName: path.basename(normalizedFileName),
            extention: ext,
        });
    }

    async findById(id: string): Promise<MediaFile | null> {
        return this.mediaFileRepository.findById(id);
    }
}
