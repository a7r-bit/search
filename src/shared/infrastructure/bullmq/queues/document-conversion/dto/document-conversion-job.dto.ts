import { FileKind } from '../../../../../domain/processing/file-kind';

export class DocumentConversionJobDto {
    documentVersionId!: string;
    key!: string;
    kind!: FileKind;
}
