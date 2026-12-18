import { Controller, Post, Body, Param, UseGuards, Request, Get } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('IA')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('reformuler')
  @ApiOperation({ summary: 'Reformule un texte de façon professionnelle' })
  reformuler(@Body() body: { texte: string }) {
    return this.aiService.reformulerNote(body.texte).then(r => ({ reformule: r }));
  }

  @Post('chat')
  @ApiOperation({ summary: 'Envoyer un message à l\'assistant RSTAC' })
  chat(@Body() body: { message: string }, @Request() req) {
    return this.aiService.traiterCommande(body.message, req.user);
  }

  @Post('score/:id')
  @ApiOperation({ summary: 'Calculer le score de santé d\'un projet' })
  score(@Param('id') id: string) {
    return this.aiService.calculerScoreSante(id);
  }

  @Get('resume-du-jour')
  @ApiOperation({ summary: 'Résumé quotidien généré par l\'IA' })
  resumeDuJour(@Request() req) {
    return this.aiService.genererResumeDuJour(req.user).then(r => ({ resume: r }));
  }
}
