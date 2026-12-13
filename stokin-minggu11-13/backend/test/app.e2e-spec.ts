import 'dotenv/config';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

const akunTes = { nama: 'Akun Tes', email: 'tes-e2e@stokin.id', password: 'rahasia123' };

describe('StokIn (e2e)', () => {
  let app: INestApplication<App>;
  let token: string;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));
    await app.init();

    const prisma = app.get(PrismaService);
    await prisma.user.deleteMany({ where: { email: akunTes.email } });
    await request(app.getHttpServer()).post('/auth/register').send(akunTes).expect(201);
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: akunTes.email, password: akunTes.password })
      .expect(200);
    token = login.body.accessToken;
  });

  it('password disimpan sebagai hash bcrypt', async () => {
    const user = await app.get(PrismaService).user.findUnique({ where: { email: akunTes.email } });
    expect(user?.password).not.toBe(akunTes.password);
    expect(user?.password.startsWith('$2b$')).toBe(true);
  });

  it('register email yang sama ditolak 409, login password salah ditolak 401', async () => {
    await request(app.getHttpServer()).post('/auth/register').send(akunTes).expect(409);
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: akunTes.email, password: 'salah12345' })
      .expect(401);
  });

  it('endpoint barang tanpa token atau token palsu ditolak 401', async () => {
    await request(app.getHttpServer()).get('/barang').expect(401);
    await request(app.getHttpServer()).get('/barang').set('Authorization', 'Bearer token.palsu.sekali').expect(401);
  });

  it('GET /barang dengan token mengambil data dari database', async () => {
    const res = await request(app.getHttpServer()).get('/barang').set('Authorization', `Bearer ${token}`).expect(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('POST, PATCH, DELETE /barang dengan token', async () => {
    const server = app.getHttpServer();
    const auth = `Bearer ${token}`;
    const baru = { kode: 'BRG-999', nama: 'Tepung Terigu 1 kg', kategori: 'Sembako', satuan: 'Sak', stok: 25, harga: 13000 };

    await request(server).post('/barang').set('Authorization', auth).send(baru).expect(201);
    await request(server).post('/barang').set('Authorization', auth).send(baru).expect(409);
    const ubah = await request(server).patch('/barang/BRG-999').set('Authorization', auth).send({ stok: 40 }).expect(200);
    expect(ubah.body.stok).toBe(40);
    await request(server).delete('/barang/BRG-999').set('Authorization', auth).expect(200);
    await request(server).get('/barang/BRG-999').set('Authorization', auth).expect(404);
  });

  it('login lebih dari 5 kali dalam semenit dijawab 429', async () => {
    const server = app.getHttpServer();
    // 1 login sudah dipakai di beforeEach, jadi 4 lagi masih boleh
    for (let i = 0; i < 4; i++) {
      await request(server).post('/auth/login').send({ email: akunTes.email, password: 'salah12345' }).expect(401);
    }
    await request(server).post('/auth/login').send({ email: akunTes.email, password: 'salah12345' }).expect(429);
  });

  afterEach(async () => {
    await app.get(PrismaService).user.deleteMany({ where: { email: akunTes.email } });
    await app.close();
  });
});
