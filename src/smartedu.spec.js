import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { MataPelajaranController } from './mata-pelajaran/mata-pelajaran.controller';
import { MataPelajaran } from './mata-pelajaran/mata-pelajaran.entity';
import { MataPelajaranService } from './mata-pelajaran/mata-pelajaran.service';
import { ModulController } from './modul/modul.controller';
import { Modul } from './modul/modul.entity';
import { ModulService } from './modul/modul.service';
import { User } from './users/users.entity';
import { UsersService } from './users/users.service';

function createMemoryRepo(initial = []) {
  let seq = 1;
  const rows = [...initial];
  return {
    _rows: rows,
    create(data) {
      return { ...data };
    },
    async save(entity) {
      if (entity.id) {
        const idx = rows.findIndex((r) => r.id === entity.id);
        if (idx >= 0) {
          rows[idx] = { ...rows[idx], ...entity, updated_at: new Date() };
          return rows[idx];
        }
      }
      const saved = {
        ...entity,
        id: seq++,
        created_at: new Date(),
        updated_at: new Date(),
      };
      rows.push(saved);
      return saved;
    },
    async findOne({ where }) {
      return (
        rows.find((r) =>
          Object.entries(where).every(([k, v]) => r[k] === v),
        ) || null
      );
    },
    async find({ where } = {}) {
      if (!where) return [...rows];
      return rows.filter((r) =>
        Object.entries(where).every(([k, v]) => r[k] === v),
      );
    },
    async remove(entity) {
      const idx = rows.findIndex((r) => r.id === entity.id);
      if (idx >= 0) rows.splice(idx, 1);
      return entity;
    },
  };
}

describe('SmartEdu REST API', () => {
  let app;
  let usersRepo;
  let mapelRepo;
  let modulRepo;
  let tokenUser1;
  let tokenUser2;
  let mapelId;
  let modulId;

  beforeAll(async () => {
    usersRepo = createMemoryRepo();
    mapelRepo = createMemoryRepo();
    modulRepo = createMemoryRepo();

    const origModulFindOne = modulRepo.findOne.bind(modulRepo);
    modulRepo.findOne = async (opts) => {
      const modul = await origModulFindOne(opts);
      if (modul && opts.relations?.mata_pelajaran) {
        modul.mata_pelajaran =
          mapelRepo._rows.find((m) => m.id === modul.mapel_id) || null;
      }
      return modul;
    };

    const origModulFind = modulRepo.find.bind(modulRepo);
    modulRepo.find = async (opts) => {
      const list = await origModulFind(opts);
      return list.map((modul) => ({
        ...modul,
        mata_pelajaran:
          mapelRepo._rows.find((m) => m.id === modul.mapel_id) || null,
      }));
    };

    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          load: [
            () => ({
              JWT_SECRET: 'test_secret_key_for_smartedu',
              JWT_EXPIRES_IN: '1h',
              APP_URL: 'http://localhost:3000',
            }),
          ],
        }),
        JwtModule.register({
          secret: 'test_secret_key_for_smartedu',
          signOptions: { expiresIn: '1h' },
        }),
      ],
      controllers: [AuthController, MataPelajaranController, ModulController],
      providers: [
        UsersService,
        AuthService,
        JwtAuthGuard,
        MataPelajaranService,
        ModulService,
        { provide: getRepositoryToken(User), useValue: usersRepo },
        { provide: getRepositoryToken(MataPelajaran), useValue: mapelRepo },
        { provide: getRepositoryToken(Modul), useValue: modulRepo },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('registers, logs in, checks /me, and handles 401/409/422', async () => {
    const invalid = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ name: '', email: 'salah', password: '123' });
    expect(invalid.status).toBe(422);
    expect(invalid.body).toHaveProperty('errors');

    const reg1 = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        name: 'Guru Satu',
        email: 'guru1@smartedu.test',
        password: 'password123',
      });
    expect(reg1.status).toBe(201);

    const dup = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        name: 'Guru Satu',
        email: 'guru1@smartedu.test',
        password: 'password123',
      });
    expect(dup.status).toBe(409);

    await request(app.getHttpServer()).post('/api/auth/register').send({
      name: 'Guru Dua',
      email: 'guru2@smartedu.test',
      password: 'password123',
    });

    const login1 = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'guru1@smartedu.test', password: 'password123' });
    expect(login1.status).toBe(200);
    tokenUser1 = login1.body.access_token;

    const login2 = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'guru2@smartedu.test', password: 'password123' });
    expect(login2.status).toBe(200);
    tokenUser2 = login2.body.access_token;

    const me = await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${tokenUser1}`);
    expect(me.status).toBe(200);
    expect(me.body.email).toBe('guru1@smartedu.test');
  });

  it('handles mata-pelajaran CRUD and 401/403/404 ownership checks', async () => {
    const unauth = await request(app.getHttpServer()).get('/api/mata-pelajaran');
    expect(unauth.status).toBe(401);

    const created = await request(app.getHttpServer())
      .post('/api/mata-pelajaran')
      .set('Authorization', `Bearer ${tokenUser1}`)
      .send({ nama_mapel: 'Matematika' });
    expect(created.status).toBe(201);
    mapelId = created.body.id;

    const list = await request(app.getHttpServer())
      .get('/api/mata-pelajaran')
      .set('Authorization', `Bearer ${tokenUser1}`);
    expect(list.status).toBe(200);
    expect(list.body.length).toBe(1);

    const forbiddenShow = await request(app.getHttpServer())
      .get(`/api/mata-pelajaran/${mapelId}`)
      .set('Authorization', `Bearer ${tokenUser2}`);
    expect(forbiddenShow.status).toBe(403);

    const forbiddenPatch = await request(app.getHttpServer())
      .patch(`/api/mata-pelajaran/${mapelId}`)
      .set('Authorization', `Bearer ${tokenUser2}`)
      .send({ nama_mapel: 'Fisika' });
    expect(forbiddenPatch.status).toBe(403);

    const notFound = await request(app.getHttpServer())
      .get('/api/mata-pelajaran/999')
      .set('Authorization', `Bearer ${tokenUser1}`);
    expect(notFound.status).toBe(404);
  });

  it('handles public modul listing/detail and protected CRUD with 401/404/422', async () => {
    const unauthCreate = await request(app.getHttpServer())
      .post('/api/modul')
      .send({ judul: 'Tes' });
    expect(unauthCreate.status).toBe(401);

    const invalidMapel = await request(app.getHttpServer())
      .post('/api/modul')
      .set('Authorization', `Bearer ${tokenUser1}`)
      .send({
        judul: 'Aljabar Linear',
        deskripsi: 'Materi dasar',
        kelas: 'X IPA',
        mapel_id: 999,
      });
    expect(invalidMapel.status).toBe(422);

    const created = await request(app.getHttpServer())
      .post('/api/modul')
      .set('Authorization', `Bearer ${tokenUser1}`)
      .send({
        judul: 'Aljabar Linear',
        deskripsi: 'Materi dasar',
        kelas: 'X IPA',
        mapel_id: mapelId,
      });
    expect(created.status).toBe(201);
    expect(created.body.mata_pelajaran.nama_mapel).toBe('Matematika');
    modulId = created.body.id;

    const list = await request(app.getHttpServer()).get('/api/modul');
    expect(list.status).toBe(200);
    expect(list.body.length).toBe(1);

    const detail = await request(app.getHttpServer()).get(
      `/api/modul/${modulId}`,
    );
    expect(detail.status).toBe(200);
    expect(detail.body.judul).toBe('Aljabar Linear');

    const updated = await request(app.getHttpServer())
      .patch(`/api/modul/${modulId}`)
      .set('Authorization', `Bearer ${tokenUser1}`)
      .send({ judul: 'Aljabar Linear Lanjutan' });
    expect(updated.status).toBe(200);
    expect(updated.body.judul).toBe('Aljabar Linear Lanjutan');

    const deleted = await request(app.getHttpServer())
      .delete(`/api/modul/${modulId}`)
      .set('Authorization', `Bearer ${tokenUser1}`);
    expect(deleted.status).toBe(200);

    const notFound = await request(app.getHttpServer()).get(
      `/api/modul/${modulId}`,
    );
    expect(notFound.status).toBe(404);
  });

  it('revokes token on logout', async () => {
    const logoutRes = await request(app.getHttpServer())
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${tokenUser1}`);
    expect(logoutRes.status).toBe(200);

    const afterLogout = await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${tokenUser1}`);
    expect(afterLogout.status).toBe(401);
  });
});
