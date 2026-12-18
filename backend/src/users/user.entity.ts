import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

export enum UserRole {
  TECHNICIEN = 'technicien',
  ADMIN = 'admin',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  nom: string;

  @Column({ nullable: true })
  password_hash: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.TECHNICIEN })
  role: UserRole;

  @Column({ nullable: true })
  azure_id: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
