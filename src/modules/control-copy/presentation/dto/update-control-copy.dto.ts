import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';

export class UpdateControlCopyDto {
    @IsOptional()
    @IsString()
    designation?: string;

    @IsOptional()
    @IsString()
    title?: string;

    @IsOptional()
    @IsString()
    amendments?: string | null;

    @IsOptional()
    @IsDateString()
    approvalDate?: string;

    // null — очистить; пустая строка не принимается (@IsDateString)
    @IsOptional()
    @IsDateString()
    plannedReviewDate?: string | null;

    // CSV "id1,id2" — в multipart нет представления массивов; "" — снять все, опущено — не менять
    @IsOptional()
    @IsString()
    developerGroupIds?: string;

    @IsOptional()
    @IsString()
    applicableGroupIds?: string;

    // null — отвязать файл, id — привязать, опущено — не менять
    @IsOptional()
    @IsUUID()
    standardFileId?: string | null;
}
