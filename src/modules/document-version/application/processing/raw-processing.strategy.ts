import { FileKind } from '../../../../shared/domain/processing/file-kind';
import { DocumentProcessingStrategy, ProcessingInput, ProcessingOutcome } from '../../domain/processing/document-processing-strategy';

export class RawProcessingStrategy implements DocumentProcessingStrategy {
    readonly kind = FileKind.RAW;

    async process(input: ProcessingInput): Promise<ProcessingOutcome> {
        return {};
    }
}
