import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { Project } from '../projects/project.entity';
import { User } from '../users/user.entity';

@Entity('notes')
export class Note {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  contenu_original: string;

  @Column({ type: 'text', nullable: true })
  contenu_reformule: string;

  @Column({ type: 'text', nullable: true })
  type: string; // note, action, statut, courriel

  @Column({ default: false })
  is_reformule: boolean;

  @ManyToOne(() => Project, (project) => project.notes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'project_id' })
  project: Project;

  @Column()
  project_id: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'auteur_id' })
  auteur: User;

  @Column({ nullable: true })
  auteur_id: string;

  @CreateDateColumn()
  created_at: Date;
}
