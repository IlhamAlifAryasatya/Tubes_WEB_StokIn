# StokIn Minggu 11: JWT Auth dan Keamanan Dasar

Pengguna harus daftar dan masuk dulu sebelum bisa mengelola data barang.

- Backend: NestJS + Prisma di `backend/`
- Frontend: React + Vite di folder ini
- Database: PostgreSQL `stokin_minggu11`

## Menjalankan

1. Buat database `stokin_minggu11`, lalu buat `backend/.env`:

   ```
   DATABASE_URL="postgresql://postgres:PASSWORD@localhost:5432/stokin_minggu11?schema=public"
   JWT_SECRET="isi-bebas-yang-panjang"
   ```

2. Backend:

   ```bash
   cd stokin-minggu11/backend
   npm install
   npx prisma migrate dev
   npx prisma generate
   npx prisma db seed
   npm run start:dev
   ```

3. Frontend (terminal lain):

   ```bash
   cd stokin-minggu11
   npm install
   npm run dev
   ```

   Buka http://localhost:5173

## JWT Auth

- Register dan login ada di `backend/src/auth/`. Password di-hash dengan bcrypt, login yang
  berhasil mengembalikan `accessToken`.
- Semua endpoint `/api/barang` dijaga `AuthGuard`. Tanpa header `Authorization: Bearer <token>`
  atau dengan token tidak valid, server menjawab 401.
- Frontend mengirim token lewat `src/api.js`.

## Keamanan Dasar

- helmet memasang security header di semua response (`backend/src/main.ts`).
- Login dibatasi 5 percobaan per menit, percobaan berikutnya dijawab 429.
- SQL Injection dicegah karena semua query lewat Prisma, jadi input tidak pernah disambung ke
  teks SQL.

## Screenshot

Ada di `docs/screenshots/minggu-11/`.
