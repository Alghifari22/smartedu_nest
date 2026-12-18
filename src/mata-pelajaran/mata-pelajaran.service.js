import {
  Dependencies,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MataPelajaran } from './mata-pelajaran.entity';

@Injectable()
@Dependencies(getRepositoryToken(MataPelajaran))
export class MataPelajaranService {
  constructor(mapelRepository) {
    this.mapelRepository = mapelRepository;
  }

  async findEntity(id) {
    const mapel = await this.mapelRepository.findOne({
      where: { id: Number(id) },
    });
    if (!mapel) {
      throw new NotFoundException('Mata pelajaran tidak ditemukan!');
    }
    return mapel;
  }

  async findOwnedMapel(id, userId) {
    const mapel = await this.findEntity(id);
    if (mapel.user_id !== Number(userId)) {
      throw new ForbiddenException(
        'Anda tidak memiliki izin untuk mengubah mata pelajaran ini',
      );
    }
    return mapel;
  }

  async findAll() {
    return this.mapelRepository.find({
      order: { created_at: 'DESC' },
    });
  }

  async create(data, userId) {
    const mapel = this.mapelRepository.create({
      nama_mapel: data.nama_mapel,
      user_id: Number(userId),
    });
    return this.mapelRepository.save(mapel);
  }

  async findOne(id, userId) {
    return this.findOwnedMapel(id, userId);
  }

  async update(id, data, userId) {
    const mapel = await this.findOwnedMapel(id, userId);
    if (data.nama_mapel !== undefined) {
      mapel.nama_mapel = data.nama_mapel;
    }
    return this.mapelRepository.save(mapel);
  }

  async remove(id, userId) {
    const mapel = await this.findOwnedMapel(id, userId);
    await this.mapelRepository.remove(mapel);
    return { message: 'Mata pelajaran berhasil dihapus!' };
  }
}
