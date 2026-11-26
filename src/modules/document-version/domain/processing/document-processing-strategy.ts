import { FileKind } from '../../../../shared/domain/processing/file-kind';

export interface DocumentProcessingStrategy {
    readonly kind: FileKind;
    process(input: ProcessingInput): Promise<ProcessingOutcome>;
}

export interface ProcessingInput {
    documentVersionId: string;
    key: string;
    kind: FileKind;
}

export interface ProcessingOutcome {
    convertedKey?: string;
    extension?: string;
    content?: string;
}
