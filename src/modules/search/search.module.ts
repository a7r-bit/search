import { Module } from '@nestjs/common';
import { SearchService } from './application/search.service';
import { SearchIndexListener } from './application/search-index.listener';
import { SearchController } from './presentation/search.controller';
import { HttpInfrastructureModule } from '../../shared/infrastructure/http/http.module';
import { NodeInfrastructureModule } from '../node/node-infrastructure.module';

@Module({
    imports: [HttpInfrastructureModule, NodeInfrastructureModule],
    controllers: [SearchController],
    providers: [SearchService, SearchIndexListener],
})
export class SearchModule {}
