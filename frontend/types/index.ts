export type ProjectStatus =
  | 'reception' | 'analyse' | 'etude' | 'plan_final'
  | 'apgr' | 'termine' | 'en_attente_client'
  | 'en_attente_ingenieur' | 'en_attente_ville' | 'en_attente_eei';

export type ProjectPriority = 'basse' | 'normale' | 'haute' | 'critique';
export type ApgrStatut = 'a_envoyer' | 'envoyee' | 'en_attente' | 'confirmee';
export type CoutStatut = 'non_requis' | 'a_produire' | 'envoye' | 'signe' | 'refuse';

export interface Project {
  id: string;
  dcl: string;
  reseau?: string;
  nature?: string;
  adresse?: string;
  ville?: string;
  client?: string;
  maitre_electricien?: string;
  eei?: string;
  ingenieur?: string;
  dessinateur?: string;
  description?: string;
  statut: ProjectStatus;
  priorite: ProjectPriority;
  cout_statut: CoutStatut;
  apgr_statut: ApgrStatut;
  sig_mis_a_jour: boolean;
  date_reception?: string;
  date_cible?: string;
  date_fermeture?: string;
  score_sante: number;
  score_explication?: string;
  notes?: Note[];
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  contenu_original: string;
  contenu_reformule?: string;
  type?: string;
  is_reformule: boolean;
  project_id: string;
  auteur?: User;
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  nom: string;
  role: 'technicien' | 'admin';
}

export interface DashboardStats {
  total: number;
  en_cours: number;
  en_attente: number;
  termines: number;
  en_attente_client: number;
  en_attente_ingenieur: number;
  apgr_en_attente: number;
  projets_prioritaires: Project[];
}

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  reception: 'Réception',
  analyse: 'Analyse',
  etude: 'Étude',
  plan_final: 'Plan final',
  apgr: 'APGR',
  termine: 'Terminé',
  en_attente_client: 'Attente client',
  en_attente_ingenieur: 'Attente ingénieur',
  en_attente_ville: 'Attente ville',
  en_attente_eei: 'Attente EEI',
};

export const WORKFLOW_STEPS = [
  { key: 'reception', label: 'Réception' },
  { key: 'analyse', label: 'Analyse' },
  { key: 'etude', label: 'Étude' },
  { key: 'plan_final', label: 'Plan final' },
  { key: 'apgr', label: 'APGR' },
  { key: 'termine', label: 'Fermeture' },
];
