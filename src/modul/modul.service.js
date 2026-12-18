import {
  Dependencies,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { existsSync } from 'node:fs';
import { MataPelajaran } from '../mata-pelajaran/mata-pelajaran.entity';
import { Modul } from './modul.entity';
import { deleteStoredFile } from './upload.config';

@Injectable()
@Dependencies(
  getRepositoryToken(Modul),
  getRepositoryToken(MataPelajaran),
  ConfigService,
)
export class ModulService {
  constructor(modulRepository, mapelRepository, config) {
    this.modulRepository = modulRepository;
    this.mapelRepository = mapelRepository;
    this.config = config;
  }

  toResponse(modul) {
    const appUrl = this.config.get('APP_URL') || 'http://localhost:3000';
    return {
      id: modul.id,
      judul: modul.judul,
      deskripsi: modul.deskripsi,
      kelas: modul.kelas,
      mapel_id: modul.mapel_id,
      file_name: modul.file_name,
      file_url: modul.file ? `${appUrl}/api/modul/${modul.id}/file` : null,
      created_at: modul.created_at,
      updated_at: modul.updated_at,
      mata_pelajaran: modul.mata_pelajaran || null,
    };
  }

  async ensureMapelExists(mapelId) {
    if (mapelId === undefined || mapelId === null) return;
    const mapel = await this.mapelRepository.findOne({
      where: { id: Number(mapelId) },
    });
    if (!mapel) {
      throw new UnprocessableEntityException({
        message: 'Data yang dikirim tidak valid',
        errors: { mapel_id: ['Mata pelajaran tidak ditemukan'] },
      });
    }
  }

  async findEntity(id) {
    const modul = await this.modulRepository.findOne({
      where: { id: Number(id) },
      relations: { mata_pelajaran: true },
    });
    if (!modul) {
      throw new NotFoundException('Modul tidak ditemukan');
    }
    return modul;
  }

  async findAll() {
    const list = await this.modulRepository.find({
      relations: { mata_pelajaran: true },
      order: { created_at: 'DESC' },
    });
    return list.map((modul) => this.toResponse(modul));
  }

  async findOne(id) {
    return this.toResponse(await this.findEntity(id));
  }

  async create(data, file) {
    try {
      await this.ensureMapelExists(data.mapel_id);
    } catch (error) {
      deleteStoredFile(file?.path);
      throw error;
    }

    const modul = await this.modulRepository.save(
      this.modulRepository.create({
        judul: data.judul,
        deskripsi: data.deskripsi,
        kelas: data.kelas,
        mapel_id:
          data.mapel_id !== undefined && data.mapel_id !== null
            ? Number(data.mapel_id)
            : null,
        file: file ? file.path : null,
        file_name: file ? file.originalname : null,
      }),
    );
    return this.findOne(modul.id);
  }

  async update(id, data, file) {
    let modul;
    try {
      modul = await this.findEntity(id);
      if (data.mapel_id !== undefined && data.mapel_id !== null) {
        await this.ensureMapelExists(data.mapel_id);
      }
    } catch (error) {
      deleteStoredFile(file?.path);
      throw error;
    }

    if (data.judul !== undefined) modul.judul = data.judul;
    if (data.deskripsi !== undefined) modul.deskripsi = data.deskripsi;
    if (data.kelas !== undefined) modul.kelas = data.kelas;
    if (data.mapel_id !== undefined) {
      modul.mapel_id = data.mapel_id === null ? null : Number(data.mapel_id);
    }

    if (file) {
      deleteStoredFile(modul.file);
      modul.file = file.path;
      modul.file_name = file.originalname;
    } else if (data.remove_file === '1' || data.remove_file === 'true') {
      deleteStoredFile(modul.file);
      modul.file = null;
      modul.file_name = null;
    }

    await this.modulRepository.save(modul);
    return this.findOne(modul.id);
  }

  async remove(id) {
    const modul = await this.findEntity(id);
    deleteStoredFile(modul.file);
    await this.modulRepository.remove(modul);
    return { message: 'Modul berhasil dihapus' };
  }

  async findFile(id) {
    const modul = await this.findEntity(id);
    if (!modul.file || !existsSync(modul.file)) {
      throw new NotFoundException('File tidak ditemukan');
    }
    return modul;
  }
}
