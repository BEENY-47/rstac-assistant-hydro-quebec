import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Note } from './note.entity';

@Injectable()
export class NotesService {
  constructor(
    @InjectRepository(Note)
    private notesRepo: Repository<Note>,
  ) {}

  findByProject(projectId: string) {
    return this.notesRepo.find({
      where: { project_id: projectId },
      order: { created_at: 'DESC' },
      relations: ['auteur'],
    });
  }

  async create(data: Partial<Note>) {
    const note = this.notesRepo.create(data);
    return this.notesRepo.save(note);
  }

  async remove(id: string) {
    const note = await this.notesRepo.findOne({ where: { id } });
    if (!note) throw new NotFoundException('Note introuvable');
    return this.notesRepo.remove(note);
  }
}
