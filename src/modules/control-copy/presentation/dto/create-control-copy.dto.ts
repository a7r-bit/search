import { IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateControlCopyDto {
    @IsUUID()
    documentVersionId!: string;

    @IsString()
    @IsNotEmpty()
    designation!: string;

    @IsString()
    @IsNotEmpty()
    title!: string;

    @IsOptional()
    @IsString()
    amendments?: string;

    @IsDateString()
    approvalDate!: string;

    @IsOptional()
    @IsDateString()
    plannedReviewDate?: string;

    // CSV "id1,id2" — в multipart нет представления массивов
    @IsOptional()
    @IsString()
    developerGroupIds?: string;

    @IsOptional()
    @IsString()
    applicableGroupIds?: string;

    @IsOptional()
    standardFileId?: string;
}
