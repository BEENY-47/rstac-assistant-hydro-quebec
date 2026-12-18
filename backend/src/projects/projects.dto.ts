import { IsString, IsOptional, IsEnum, IsDateString, IsBoolean, IsNumber } from 'class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ProjectStatus, ProjectPriority, CoutStatut, ApgrStatut } from './project.entity';

export class CreateProjectDto {
  @ApiProperty({ example: 'DCL-204817' })
  @IsString()
  dcl: string;

  @IsOptional() @IsString() reseau?: string;
  @IsOptional() @IsString() nature?: string;
  @IsOptional() @IsString() adresse?: string;
  @IsOptional() @IsString() ville?: string;
  @IsOptional() @IsString() client?: string;
  @IsOptional() @IsString() maitre_electricien?: string;
  @IsOptional() @IsString() eei?: string;
  @IsOptional() @IsString() ingenieur?: string;
  @IsOptional() @IsString() dessinateur?: string;
  @IsOptional() @IsString() description?: string;

  @IsOptional() @IsEnum(ProjectStatus) statut?: ProjectStatus;
  @IsOptional() @IsEnum(ProjectPriority) priorite?: ProjectPriority;
  @IsOptional() @IsEnum(CoutStatut) cout_statut?: CoutStatut;
  @IsOptional() @IsEnum(ApgrStatut) apgr_statut?: ApgrStatut;

  @IsOptional() @IsDateString() date_reception?: string;
  @IsOptional() @IsDateString() date_cible?: string;
  @IsOptional() @IsBoolean() sig_mis_a_jour?: boolean;
}

export class UpdateProjectDto extends PartialType(CreateProjectDto) {}

export class ProjectQueryDto {
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsEnum(ProjectStatus) statut?: ProjectStatus;
  @IsOptional() @IsEnum(ProjectPriority) priorite?: ProjectPriority;
  @IsOptional() @IsString() technicien_id?: string;
  @IsOptional() @Type(() => Number) @IsNumber() limit?: number;
  @IsOptional() @Type(() => Number) @IsNumber() offset?: number;
}
