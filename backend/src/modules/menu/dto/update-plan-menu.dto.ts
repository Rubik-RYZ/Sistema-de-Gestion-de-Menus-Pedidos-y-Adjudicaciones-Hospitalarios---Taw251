import { PartialType } from '@nestjs/mapped-types';
import { CreatePlanMenuDto } from './create-plan-menu.dto';

export class UpdatePlanMenuDto extends PartialType(CreatePlanMenuDto) {}
