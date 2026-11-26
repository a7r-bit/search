import { Inject, Injectable } from '@nestjs/common';
import { FileKind } from '../../../../shared/domain/processing/file-kind';
import { DocumentProcessingStrategy } from '../../domain/processing/document-processing-strategy';

export const PROCESSING_STRATEGIES = Symbol();

@Injectable()
export class DocumentProcessingStrategyRegistry {
    private readonly byKind = new Map<FileKind, DocumentProcessingStrategy>();
    constructor(@Inject(PROCESSING_STRATEGIES) strategies: DocumentProcessingStrategy[]) {
        for (const s of strategies) {
            this.byKind.set(s.kind, s);
        }
    }

    resolbe(kind: FileKind): DocumentProcessingStrategy {
        const strategy = this.byKind.get(kind);
        if (!strategy) {
            throw new Error(`Processing strategy not found for kind: ${kind}`);
        }
        return strategy;
    }
}
