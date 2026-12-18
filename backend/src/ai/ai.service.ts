import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import { ProjectsService } from '../projects/projects.service';

const MODEL = 'claude-sonnet-4-20250514';

@Injectable()
export class AiService {
  private anthropic: Anthropic;

  constructor(
    private config: ConfigService,
    private projectsService: ProjectsService,
  ) {
    this.anthropic = new Anthropic({
      apiKey: this.config.get('ANTHROPIC_API_KEY'),
    });
  }

  async reformulerNote(texte: string): Promise<string> {
    const message = await this.anthropic.messages.create({
      model: MODEL,
      max_tokens: 300,
      system: `Tu es un assistant spécialisé en raccordement électrique pour techniciens de projet.
Reformule le texte suivant de façon professionnelle et concise en français québécois formel.
Corrige les fautes d'orthographe. Retourne seulement le texte reformulé, sans explications.`,
      messages: [{ role: 'user', content: texte }],
    });
    return (message.content[0] as Anthropic.TextBlock).text.trim();
  }

  async traiterCommande(message: string, user: any): Promise<{
    reponse: string;
    actions?: Array<{ type: string; data: any }>;
  }> {
    const projets = await this.projectsService.findAll({}, user);
    const contexteProjets = projets.slice(0, 20).map(p =>
      `DCL: ${p.dcl} | Statut: ${p.statut} | Client: ${p.client || 'N/A'} | Priorité: ${p.priorite}`
    ).join('\n');

    const response = await this.anthropic.messages.create({
      model: MODEL,
      max_tokens: 600,
      system: `Tu es RSTAC Assistant, un assistant IA pour techniciens de projet en raccordement électrique.
Tu as accès aux projets suivants :
${contexteProjets}

Tes capacités :
- Répondre aux questions sur les projets
- Identifier un projet par son numéro DCL
- Suggérer des mises à jour de statut
- Créer des rappels et tâches
- Analyser les retards et priorités

Réponds en français québécois professionnel. Sois concis et actionnable.
Si une action est requise (mise à jour de statut, ajout de note), indique-le clairement.`,
      messages: [{ role: 'user', content: message }],
    });

    return {
      reponse: (response.content[0] as Anthropic.TextBlock).text.trim(),
    };
  }

  async calculerScoreSante(projectId: string): Promise<{ score: number; explication: string }> {
    const project = await this.projectsService.findOne(projectId);
    let score = 100;
    const problemes = [];

    const aujourd_hui = new Date();
    if (project.date_cible) {
      const dateCible = new Date(project.date_cible);
      if (dateCible < aujourd_hui) {
        score -= 30;
        problemes.push('En retard sur la date cible');
      } else {
        const joursRestants = Math.floor((dateCible.getTime() - aujourd_hui.getTime()) / 86400000);
        if (joursRestants < 7) { score -= 15; problemes.push('Moins de 7 jours avant la date cible'); }
      }
    }

    if (project.apgr_statut === 'en_attente') {
      score -= 20;
      problemes.push('APGR en attente de confirmation');
    }

    if (project.cout_statut === 'a_produire') {
      score -= 10;
      problemes.push('Préliminaire de coûts non produit');
    }

    if (!project.sig_mis_a_jour) {
      score -= 5;
      problemes.push('SIG non mis à jour');
    }

    const joursDepuisMAJ = Math.floor(
      (aujourd_hui.getTime() - new Date(project.updated_at).getTime()) / 86400000
    );
    if (joursDepuisMAJ > 14) {
      score -= 10;
      problemes.push(`Aucune mise à jour depuis ${joursDepuisMAJ} jours`);
    }

    score = Math.max(0, score);
    const explication = problemes.length > 0
      ? problemes.join(' · ')
      : 'Projet en bonne santé';

    await this.projectsService.update(projectId, {
      score_sante: score,
      score_explication: explication,
    } as any);

    return { score, explication };
  }

  async genererResumeDuJour(user: any): Promise<string> {
    const stats = await this.projectsService.getDashboardStats(user);
    const response = await this.anthropic.messages.create({
      model: MODEL,
      max_tokens: 300,
      system: 'Tu es RSTAC Assistant. Génère un bref résumé de début de journée pour un technicien de projet en raccordement électrique.',
      messages: [{
        role: 'user',
        content: `Voici les stats du jour : ${JSON.stringify(stats)}. Génère un résumé actionnable en 3-5 lignes.`,
      }],
    });
    return (response.content[0] as Anthropic.TextBlock).text.trim();
  }
}
