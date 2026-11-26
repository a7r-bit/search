import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { SearchDeletePayload, SearchIndexPayload } from '../domain/search-payload.interface';
import { SearchService } from './search.service';
import Logger, { LOGGER_KEY } from '../../../shared/infrastructure/logger/domain/logger';
import { DOCUMENT_VERSION_EVENTS } from '../../../shared/domain/events/document-version-events';

@Injectable()
export class SearchIndexListener {
    constructor(
        private readonly searchService: SearchService,
        @Inject(LOGGER_KEY) private readonly logger: Logger,
    ) {}

    @OnEvent(DOCUMENT_VERSION_EVENTS.CREATED)
    async onCreated(payload: SearchIndexPayload): Promise<void> {
        await this.guarded('заиндексировать', () => this.searchService.index(payload));
    }

    @OnEvent(DOCUMENT_VERSION_EVENTS.UPDATED)
    async onUpdated(payload: SearchIndexPayload): Promise<void> {
        await this.guarded('обновить индекс', () => this.searchService.update(payload));
    }

    @OnEvent(DOCUMENT_VERSION_EVENTS.DELETED)
    async onDeleted(payload: SearchDeletePayload): Promise<void> {
        await this.guarded('удалить из индекса', () => this.searchService.delete(payload));
    }

    private async guarded(operation: string, action: () => Promise<void>): Promise<void> {
        try {
            await action();
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            this.logger.warn(`Не удалось ${operation} поисковый индекс: ${message}`);
        }
    }
}
