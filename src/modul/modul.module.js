import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { MataPelajaran } from '../mata-pelajaran/mata-pelajaran.entity';
import { ModulController } from './modul.controller';
import { Modul } from './modul.entity';
import { ModulService } from './modul.service';

@Module({
  imports: [TypeOrmModule.forFeature([Modul, MataPelajaran]), AuthModule],
  controllers: [ModulController],
  providers: [ModulService],
})
export class ModulModule {}
