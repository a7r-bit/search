import { ApiProperty } from '@nestjs/swagger';
import { ControlCopy } from '../../../../generated/client';

export class ControlCopyDto {
    constructor(controlCopy: ControlCopy) {
        this.id = controlCopy.id;
        this.documentVersionId = controlCopy.documentVersionId;
        this.designation = controlCopy.designation;
        this.title = controlCopy.title;
        this.amendments = controlCopy.amendments;
        this.approvalDate = controlCopy.approvalDate.toISOString();
        this.plannedReviewDate = controlCopy.plannedReviewDate ? controlCopy.plannedReviewDate.toISOString() : null;
        this.annulmentDate = controlCopy.annulmentDate ? controlCopy.annulmentDate.toISOString() : null;
        this.annulmentOrderFileId = controlCopy.annulmentOrderFileId;
        this.standardFileId = controlCopy.standardFileId;
        this.createdAt = controlCopy.createdAt.toISOString();
        this.updatedAt = controlCopy.updatedAt.toISOString();
    }

    @ApiProperty({ description: 'ID контрольного экземпляра', type: String })
    id: string;

    @ApiProperty({ description: 'ID версии документа, из которого создан КЭ', type: String })
    documentVersionId: string;

    @ApiProperty({ description: 'Обозначение КЭ', type: String })
    designation: string;

    @ApiProperty({ description: 'Наименование документа', type: String })
    title: string;

    @ApiProperty({ description: 'Изменения', type: String, nullable: true })
    amendments: string | null;

    @ApiProperty({ description: 'Дата утверждения (ISO)', type: String })
    approvalDate: string;

    @ApiProperty({ description: 'Плановый срок пересмотра ЛПА (ISO)', type: String, nullable: true })
    plannedReviewDate: string | null;

    @ApiProperty({ description: 'Дата аннулирования (ISO)', type: String, nullable: true })
    annulmentDate: string | null;

    @ApiProperty({ description: 'ID файла приказа об аннулировании', type: String, nullable: true })
    annulmentOrderFileId: string | null;

    @ApiProperty({ description: 'ID эталонного файла', type: String, nullable: true })
    standardFileId: string | null;

    @ApiProperty({ description: 'Дата создания (ISO)', type: String })
    createdAt: string;

    @ApiProperty({ description: 'Дата обновления (ISO)', type: String })
    updatedAt: string;
}
