import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { MataPelajaranController } from './mata-pelajaran.controller';
import { MataPelajaran } from './mata-pelajaran.entity';
import { MataPelajaranService } from './mata-pelajaran.service';

@Module({
  imports: [TypeOrmModule.forFeature([MataPelajaran]), AuthModule],
  controllers: [MataPelajaranController],
  providers: [MataPelajaranService],
  exports: [MataPelajaranService],
})
export class MataPelajaranModule {}
