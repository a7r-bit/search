import { ApiProperty } from '@nestjs/swagger';
import { NodePermissionType } from '../../../../../src/generated/client';
import { GroupDTO } from '../../../../shared/domain/types/group-dto';

export class GroupWithAccessesDTO extends GroupDTO {
    @ApiProperty({ description: 'Права доступа группы к узлу', enum: NodePermissionType, isArray: true })
    accesses!: NodePermissionType[];
}
