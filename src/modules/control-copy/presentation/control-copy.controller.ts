import {
    BadRequestException,
    Body,
    Controller,
    Get,
    MaxFileSizeValidator,
    Param,
    ParseFilePipe,
    ParseIntPipe,
    Patch,
    Post,
    Query,
    UploadedFile,
    UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import {
    ApiBearerAuth,
    ApiBody,
    ApiConsumes,
    ApiCreatedResponse,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiQuery,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { ControlCopyService } from '../application/control-copy.service';
import { ControlCopyDto } from './dto/control-copy.dto';
import { CreateControlCopyDto } from './dto/create-control-copy.dto';
import { UpdateControlCopyDto } from './dto/update-control-copy.dto';
import { ControlCopySortParamsEnum } from './dto/control-copy-sort-params.enum';
import { CustomParseUUIDPipe } from '../../../shared/presentation/pipes/custom-parse-uuid.pipe';
import { SortingParam, SortingParams } from '../../../shared/presentation/decorators/sorting-params.decorator';
import { ApiSortingQuery } from '../../../shared/presentation/decorators/sorting-params-swagger.decorator';
import { Public } from '../../../shared/presentation/decorators/public.decorator';

@ApiTags('Контрольные экземпляры')
// @ApiBearerAuth('access-token')
@Controller('control-copy')
export class ControlCopyController {
    constructor(private readonly controlCopyService: ControlCopyService) {}

    @Get()
    @Public()
    @ApiOperation({
        summary: 'Получение списка контрольных экземпляров',
        description: 'Поиск по title/designation, пагинация page/limit, сортировка sort=property:(asc|desc)',
    })
    @ApiSortingQuery([...Object.values(ControlCopySortParamsEnum)])
    @ApiQuery({ name: 'search', required: false, type: String, description: 'Поиск по title/designation (подстрока, без учёта регистра)' })
    @ApiQuery({ name: 'page', required: false, type: Number, description: 'Номер страницы (с 1)', default: 1 })
    @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Размер страницы', default: 20 })
    @ApiOkResponse({
        type: ControlCopyDto,
        isArray: true,
        description: 'Страница контрольных экземпляров',
    })
    async findAll(
        @Query('search') search?: string,
        @Query('page', new ParseIntPipe({ optional: true })) page?: number,
        @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
        @SortingParams([...Object.values(ControlCopySortParamsEnum)]) sort?: SortingParam,
    ): Promise<ControlCopyDto[]> {
        return this.controlCopyService.findAll(search, page ?? 1, limit ?? 20, sort);
    }

    @Get(':id')
    @Public()
    @ApiOperation({
        summary: 'Получение контрольного экземпляра по id',
    })
    @ApiParam({
        name: 'id',
        type: 'string',
        required: true,
        description: 'UUID контрольного экземпляра',
    })
    @ApiOkResponse({
        type: ControlCopyDto,
        description: 'Контрольный экземпляр',
    })
    @ApiResponse({ status: 404, description: 'Контрольный экземпляр не найден' })
    async findOne(@Param('id', new CustomParseUUIDPipe()) id: string): Promise<ControlCopyDto> {
        return this.controlCopyService.findOne(id);
    }

    @Post()
    @Public()
    @ApiOperation({
        summary: 'Создание контрольного экземпляра',
        description:
            'Создание КЭ по документу (documentVersionId). Эталонный файл — опционально: поле file (до 30МБ) либо standardFileId существующего файла.',
    })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        description: 'Поля КЭ + опциональный эталонный файл',
        schema: {
            type: 'object',
            required: ['documentVersionId', 'designation', 'title', 'approvalDate'],
            properties: {
                documentVersionId: { type: 'string', format: 'uuid', description: 'UUID версии документа' },
                designation: { type: 'string', description: 'Обозначение КЭ' },
                title: { type: 'string', description: 'Наименование документа' },
                amendments: { type: 'string', description: 'Изменения' },
                approvalDate: { type: 'string', format: 'date-time', description: 'Дата утверждения (ISO)' },
                plannedReviewDate: { type: 'string', format: 'date-time', description: 'Плановый срок пересмотра (ISO)' },
                developerGroupIds: {
                    type: 'array',
                    items: { type: 'string', format: 'uuid' },
                    description: 'UUID подразделений-разработчиков',
                },
                applicableGroupIds: {
                    type: 'array',
                    items: { type: 'string', format: 'uuid' },
                    description: 'UUID подразделений, на которые распространяется ЛПА',
                },
                standardFileId: { type: 'string', format: 'uuid', description: 'UUID существующего эталонного файла' },
                file: { type: 'string', format: 'binary', description: 'Эталонный файл (опционально, до 30МБ)' },
            },
        },
    })
    @ApiCreatedResponse({
        description: 'Контрольный экземпляр создан',
        type: ControlCopyDto,
    })
    @ApiResponse({ status: 400, description: 'Превышен размер файла, не найдены документ или подразделения' })
    @ApiResponse({ status: 404, description: 'Документ (documentVersionId) не найден' })
    @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
    async create(
        @Body() dto: CreateControlCopyDto,
        @UploadedFile(
            new ParseFilePipe({
                fileIsRequired: false,
                validators: [
                    new MaxFileSizeValidator({
                        maxSize: 1024 * 1024 * 30,
                        message: 'Размер файла не может превышать 30МБ',
                    }),
                ],
                exceptionFactory: (error) => new BadRequestException(error),
            }),
        )
        file?: Express.Multer.File,
    ): Promise<ControlCopyDto> {
        return this.controlCopyService.create(dto, file ?? null);
    }

    @Patch(':id')
    @Public()
    @ApiOperation({
        summary: 'Обновление контрольного экземпляра',
        description:
            'Частичное обновление. Списки подразделений — замена состава целиком ([] — снять все). standardFileId: null — отвязать файл, id — привязать существующий; новый файл — поле file.',
    })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        description: 'Подмножество полей КЭ + опциональный новый эталонный файл',
        schema: {
            type: 'object',
            properties: {
                designation: { type: 'string', description: 'Обозначение КЭ' },
                title: { type: 'string', description: 'Наименование документа' },
                amendments: { type: 'string', description: 'Изменения' },
                approvalDate: { type: 'string', format: 'date-time', description: 'Дата утверждения (ISO)' },
                plannedReviewDate: {
                    type: 'string',
                    format: 'date-time',
                    nullable: true,
                    description: 'Плановый срок пересмотра (ISO), null — очистить',
                },
                developerGroupIds: {
                    type: 'array',
                    items: { type: 'string', format: 'uuid' },
                    description: 'Новый состав подразделений-разработчиков',
                },
                applicableGroupIds: {
                    type: 'array',
                    items: { type: 'string', format: 'uuid' },
                    description: 'Новый состав подразделений, на которые распространяется ЛПА',
                },
                standardFileId: { type: 'string', format: 'uuid', nullable: true, description: 'UUID эталонного файла, null — отвязать' },
                file: { type: 'string', format: 'binary', description: 'Новый эталонный файл (опционально, до 30МБ)' },
            },
        },
    })
    @ApiOkResponse({
        type: ControlCopyDto,
        description: 'Обновлённый контрольный экземпляр',
    })
    @ApiResponse({ status: 400, description: 'Превышен размер файла или не найдены подразделения' })
    @ApiResponse({ status: 404, description: 'Контрольный экземпляр не найден' })
    @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
    async update(
        @Param('id', new CustomParseUUIDPipe()) id: string,
        @Body() dto: UpdateControlCopyDto,
        @UploadedFile(
            new ParseFilePipe({
                fileIsRequired: false,
                validators: [
                    new MaxFileSizeValidator({
                        maxSize: 1024 * 1024 * 30,
                        message: 'Размер файла не может превышать 30МБ',
                    }),
                ],
                exceptionFactory: (error) => new BadRequestException(error),
            }),
        )
        file?: Express.Multer.File,
    ): Promise<ControlCopyDto> {
        return this.controlCopyService.update(id, dto, file ?? null);
    }

    @Post(':id/annul')
    @Public()
    @ApiOperation({
        summary: 'Аннулирование контрольного экземпляра',
        description: 'Загрузка файла приказа об аннулировании; КЭ помечается аннулированным.',
    })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        description: 'Файл приказа об аннулировании',
        schema: {
            type: 'object',
            properties: {
                file: { type: 'string', format: 'binary', description: 'Файл приказа об аннулировании (до 30МБ)' },
            },
        },
    })
    @ApiParam({
        name: 'id',
        type: 'string',
        required: true,
        description: 'UUID контрольного экземпляра',
    })
    @ApiOkResponse({
        type: ControlCopyDto,
        description: 'Контрольный экземпляр, помеченный аннулированным',
    })
    @ApiResponse({ status: 400, description: 'Файл не передан или превышен размер' })
    @ApiResponse({ status: 404, description: 'Контрольный экземпляр не найден' })
    @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
    async annul(
        @Param('id', new CustomParseUUIDPipe()) id: string,
        @UploadedFile(
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({
                        maxSize: 1024 * 1024 * 30,
                        message: 'Размер файла не может превышать 30МБ',
                    }),
                ],
                exceptionFactory: (error) => new BadRequestException(error),
            }),
        )
        file: Express.Multer.File,
    ): Promise<ControlCopyDto> {
        return this.controlCopyService.annul(id, file);
    }
}
