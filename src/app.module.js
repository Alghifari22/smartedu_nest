import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { MataPelajaranModule } from './mata-pelajaran/mata-pelajaran.module';
import { ModulModule } from './modul/modul.module';

@Module({
  imports: [
    // Membaca berkas .env
    ConfigModule.forRoot({ isGlobal: true }),
    // Koneksi ke database MySQL/MariaDB XAMPP
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config) => ({
        type: 'mariadb',
        host: config.get('DB_HOST'),
        port: Number(config.get('DB_PORT')),
        username: config.get('DB_USERNAME'),
        password: config.get('DB_PASSWORD'),
        database: config.get('DB_DATABASE'),
        autoLoadEntities: true,
        synchronize: true, // tabel dibuat otomatis dari entity
      }),
    }),
    AuthModule,
    MataPelajaranModule,
    ModulModule,
  ],
})
export class AppModule {}
