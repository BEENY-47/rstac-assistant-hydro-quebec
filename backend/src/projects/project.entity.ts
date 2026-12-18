import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, OneToMany, ManyToOne, JoinColumn,
} from 'typeorm';
import { Note } from '../notes/note.entity';
import { User } from '../users/user.entity';

export enum ProjectStatus {
  RECEPTION = 'reception',
  ANALYSE = 'analyse',
  ETUDE = 'etude',
  PLAN_FINAL = 'plan_final',
  APGR = 'apgr',
  TERMINE = 'termine',
  EN_ATTENTE_CLIENT = 'en_attente_client',
  EN_ATTENTE_INGENIEUR = 'en_attente_ingenieur',
  EN_ATTENTE_VILLE = 'en_attente_ville',
  EN_ATTENTE_EEI = 'en_attente_eei',
}

export enum ProjectPriority {
  BASSE = 'basse',
  NORMALE = 'normale',
  HAUTE = 'haute',
  CRITIQUE = 'critique',
}

export enum CoutStatut {
  NON_REQUIS = 'non_requis',
  A_PRODUIRE = 'a_produire',
  ENVOYE = 'envoye',
  SIGNE = 'signe',
  REFUSE = 'refuse',
}

export enum ApgrStatut {
  A_ENVOYER = 'a_envoyer',
  ENVOYEE = 'envoyee',
  EN_ATTENTE = 'en_attente',
  CONFIRMEE = 'confirmee',
}

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  dcl: string;

  @Column({ nullable: true })
  reseau: string;

  @Column({ nullable: true })
  nature: string;

  @Column({ nullable: true })
  adresse: string;

  @Column({ nullable: true })
  ville: string;

  @Column({ nullable: true })
  client: string;

  @Column({ nullable: true })
  maitre_electricien: string;

  @Column({ nullable: true })
  eei: string;

  @Column({ nullable: true })
  ingenieur: string;

  @Column({ nullable: true })
  dessinateur: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: ProjectStatus,
    default: ProjectStatus.RECEPTION,
  })
  statut: ProjectStatus;

  @Column({
    type: 'enum',
    enum: ProjectPriority,
    default: ProjectPriority.NORMALE,
  })
  priorite: ProjectPriority;

  @Column({
    type: 'enum',
    enum: CoutStatut,
    default: CoutStatut.NON_REQUIS,
  })
  cout_statut: CoutStatut;

  @Column({
    type: 'enum',
    enum: ApgrStatut,
    default: ApgrStatut.A_ENVOYER,
  })
  apgr_statut: ApgrStatut;

  @Column({ default: false })
  sig_mis_a_jour: boolean;

  @Column({ type: 'date', nullable: true })
  date_reception: Date;

  @Column({ type: 'date', nullable: true })
  date_cible: Date;

  @Column({ type: 'date', nullable: true })
  date_fermeture: Date;

  @Column({ type: 'int', default: 50 })
  score_sante: number;

  @Column({ type: 'text', nullable: true })
  score_explication: string;

  @Column({ type: 'date', nullable: true })
  prevision_fermeture: Date;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'technicien_id' })
  technicien: User;

  @Column({ nullable: true })
  technicien_id: string;

  @OneToMany(() => Note, (note) => note.project, { cascade: true })
  notes: Note[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
