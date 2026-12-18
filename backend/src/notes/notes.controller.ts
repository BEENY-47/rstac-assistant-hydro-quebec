import { Controller, Get, Post, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { NotesService } from './notes.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Notes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('projects/:projectId/notes')
export class NotesController {
  constructor(private notesService: NotesService) {}

  @Get()
  findAll(@Param('projectId') projectId: string) {
    return this.notesService.findByProject(projectId);
  }

  @Post()
  create(
    @Param('projectId') projectId: string,
    @Body() body: { contenu_original: string; contenu_reformule?: string; type?: string },
    @Request() req,
  ) {
    return this.notesService.create({
      ...body,
      project_id: projectId,
      auteur_id: req.user?.id,
      is_reformule: !!body.contenu_reformule,
    });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.notesService.remove(id);
  }
}
