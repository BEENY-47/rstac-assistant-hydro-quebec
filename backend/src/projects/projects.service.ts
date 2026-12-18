import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, ILike } from 'typeorm';
import { Project, ProjectStatus } from './project.entity';
import { CreateProjectDto, UpdateProjectDto, ProjectQueryDto } from './projects.dto';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private projectsRepo: Repository<Project>,
  ) {}

  async findAll(query: ProjectQueryDto, user: any) {
    const where: any = {};

    if (query.statut) where.statut = query.statut;
    if (query.priorite) where.priorite = query.priorite;
    if (query.technicien_id) where.technicien_id = query.technicien_id;

    if (query.search) {
      return this.projectsRepo.find({
        where: [
          { dcl: ILike(`%${query.search}%`) },
          { client: ILike(`%${query.search}%`) },
          { adresse: ILike(`%${query.search}%`) },
          { reseau: ILike(`%${query.search}%`) },
          { ville: ILike(`%${query.search}%`) },
        ],
        order: { updated_at: 'DESC' },
        take: query.limit || 50,
      });
    }

    return this.projectsRepo.find({
      where,
      order: { updated_at: 'DESC' },
      take: query.limit || 50,
      skip: query.offset || 0,
    });
  }

  async getDashboardStats(user: any) {
    const total = await this.projectsRepo.count();
    const en_cours = await this.projectsRepo.count({ where: [
      { statut: ProjectStatus.ANALYSE },
      { statut: ProjectStatus.ETUDE },
      { statut: ProjectStatus.PLAN_FINAL },
    ]});
    const en_attente_client = await this.projectsRepo.count({ where: { statut: ProjectStatus.EN_ATTENTE_CLIENT } });
    const en_attente_ingenieur = await this.projectsRepo.count({ where: { statut: ProjectStatus.EN_ATTENTE_INGENIEUR } });
    const apgr_en_attente = await this.projectsRepo.count({ where: { apgr_statut: 'en_attente' as any } });
    const termines = await this.projectsRepo.count({ where: { statut: ProjectStatus.TERMINE } });

    const projets_prioritaires = await this.projectsRepo.find({
      where: { priorite: 'haute' as any },
      order: { score_sante: 'ASC' },
      take: 5,
    });

    return {
      total,
      en_cours,
      en_attente: en_attente_client + en_attente_ingenieur,
      termines,
      en_attente_client,
      en_attente_ingenieur,
      apgr_en_attente,
      projets_prioritaires,
    };
  }

  async search(q: string, user: any) {
    return this.projectsRepo.find({
      where: [
        { dcl: ILike(`%${q}%`) },
        { client: ILike(`%${q}%`) },
        { adresse: ILike(`%${q}%`) },
        { reseau: ILike(`%${q}%`) },
        { maitre_electricien: ILike(`%${q}%`) },
        { ville: ILike(`%${q}%`) },
      ],
      order: { updated_at: 'DESC' },
      take: 20,
    });
  }

  async findOne(id: string) {
    const project = await this.projectsRepo.findOne({
      where: { id },
      relations: ['notes', 'technicien'],
    });
    if (!project) throw new NotFoundException(`Projet ${id} introuvable`);
    return project;
  }

  async create(dto: CreateProjectDto, user: any) {
    const project = this.projectsRepo.create({
      ...dto,
      technicien_id: user?.id,
    });
    return this.projectsRepo.save(project);
  }

  async update(id: string, dto: UpdateProjectDto) {
    const project = await this.findOne(id);
    Object.assign(project, dto);
    return this.projectsRepo.save(project);
  }

  async remove(id: string) {
    const project = await this.findOne(id);
    return this.projectsRepo.remove(project);
  }
}
