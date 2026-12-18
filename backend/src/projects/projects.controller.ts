import {
  Controller, Get, Post, Put, Delete, Body, Param,
  Query, UseGuards, Request,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import { CreateProjectDto, UpdateProjectDto, ProjectQueryDto } from './projects.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Projets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  @ApiOperation({ summary: 'Liste tous les projets avec filtres' })
  findAll(@Query() query: ProjectQueryDto, @Request() req) {
    return this.projectsService.findAll(query, req.user);
  }

  @Get('dashboard')
  @ApiOperation({ summary: 'Statistiques pour le tableau de bord' })
  getDashboard(@Request() req) {
    return this.projectsService.getDashboardStats(req.user);
  }

  @Get('search')
  @ApiOperation({ summary: 'Recherche en langage naturel' })
  search(@Query('q') q: string, @Request() req) {
    return this.projectsService.search(q, req.user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Détail d\'un projet' })
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Créer un nouveau projet' })
  create(@Body() dto: CreateProjectDto, @Request() req) {
    return this.projectsService.create(dto, req.user);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Mettre à jour un projet' })
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.projectsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer un projet' })
  remove(@Param('id') id: string) {
    return this.projectsService.remove(id);
  }
}
