import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { MataPelajaran } from '../mata-pelajaran/mata-pelajaran.entity';

@Entity('modul')
export class Modul {
  @PrimaryGeneratedColumn()
  id;

  @Column({ type: 'varchar', length: 255 })
  judul;

  @Column({ type: 'text' })
  deskripsi;

  @Column({ type: 'varchar', length: 255 })
  kelas;

  @Column({ type: 'int', nullable: true })
  mapel_id;

  @Column({ type: 'varchar', length: 255, nullable: true })
  file;

  @Column({ type: 'varchar', length: 255, nullable: true })
  file_name;

  @CreateDateColumn()
  created_at;

  @UpdateDateColumn()
  updated_at;

  @ManyToOne(() => MataPelajaran, (mapel) => mapel.modul, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'mapel_id' })
  mata_pelajaran;
}
