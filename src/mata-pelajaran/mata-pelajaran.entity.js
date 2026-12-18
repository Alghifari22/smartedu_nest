import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Modul } from '../modul/modul.entity';
import { User } from '../users/users.entity';

@Entity('mata_pelajaran')
export class MataPelajaran {
  @PrimaryGeneratedColumn()
  id;

  @Column({ type: 'varchar', length: 255 })
  nama_mapel;

  @Column({ type: 'int' })
  user_id;

  @CreateDateColumn()
  created_at;

  @UpdateDateColumn()
  updated_at;

  @ManyToOne(() => User, (user) => user.mata_pelajaran, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user;

  @OneToMany(() => Modul, (modul) => modul.mata_pelajaran)
  modul;
}
