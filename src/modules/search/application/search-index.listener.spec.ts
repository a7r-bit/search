import { SearchIndexListener } from './search-index.listener';
import { SearchService } from './search.service';

describe('SearchIndexListener', () => {
    const loggerMock = {
        log: jest.fn(),
        info: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        debug: jest.fn(),
    };

    const searchServiceMock = {
        index: jest.fn().mockResolvedValue(undefined),
        update: jest.fn().mockResolvedValue(undefined),
        delete: jest.fn().mockResolvedValue(undefined),
    };

    let listener: SearchIndexListener;

    beforeEach(() => {
        jest.clearAllMocks();
        listener = new SearchIndexListener(searchServiceMock as unknown as SearchService, loggerMock as any);
    });

    it('CREATED → searchService.index с payload', async () => {
        const payload = { externalId: 'v1', kind: 'DOCUMENT', title: 'doc.pdf' };
        await listener.onCreated(payload);
        expect(searchServiceMock.index).toHaveBeenCalledWith(payload);
    });

    it('UPDATED → searchService.update с payload', async () => {
        const payload = { externalId: 'v1', kind: 'DOCUMENT', title: 'doc.pdf' };
        await listener.onUpdated(payload);
        expect(searchServiceMock.update).toHaveBeenCalledWith(payload);
    });

    it('DELETED → searchService.delete с payload', async () => {
        const payload = { externalId: 'v1', kind: 'DOCUMENT' };
        await listener.onDeleted(payload);
        expect(searchServiceMock.delete).toHaveBeenCalledWith(payload);
    });

    it('ошибка index → не пробрасывает, логирует warn', async () => {
        searchServiceMock.index.mockRejectedValueOnce(new Error('search microservice down'));
        await expect(listener.onCreated({ externalId: 'v1', kind: 'DOCUMENT', title: 'doc.pdf' })).resolves.toBeUndefined();
        expect(loggerMock.warn).toHaveBeenCalled();
    });
});
