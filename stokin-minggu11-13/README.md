# StokIn Minggu 11 - 13

StokIn adalah aplikasi manajemen stok barang untuk UMKM. Pengguna daftar dan masuk dulu, lalu bisa
melihat ringkasan stok serta menambah, mengubah, dan menghapus data barang.

- Minggu 11: JWT Auth dan keamanan dasar
- Minggu 12: Unit test dan optimisasi performa
- Minggu 13: Integrasi AI (Groq) untuk mengisi draf form Tambah Barang

Stack:

- Backend: NestJS + Prisma di `backend/`
- Frontend: React + Vite di folder ini
- Database: PostgreSQL `stokin_minggu11`

## Menjalankan

1. Buat database `stokin_minggu11`, lalu buat `backend/.env`:

   ```
   DATABASE_URL="postgresql://postgres:PASSWORD@localhost:5432/stokin_minggu11?schema=public"
   JWT_SECRET="isi-bebas-yang-panjang"
   GROQ_API_KEY=key-dari-console.groq.com
   ```

2. Backend:

   ```bash
   cd stokin-minggu11-13/backend
   npm install
   npx prisma migrate dev
   npx prisma generate
   npx prisma db seed
   npm run start:dev
   ```

3. Frontend (terminal lain):

   ```bash
   cd stokin-minggu11-13
   npm install
   npm run dev
   ```

   Buka http://localhost:5173

## Minggu 11: JWT Auth

- Register dan login ada di `backend/src/auth/`. Password di-hash dengan bcrypt, login yang
  berhasil mengembalikan `accessToken`.
- Semua endpoint `/api/barang` dijaga `AuthGuard`. Tanpa header `Authorization: Bearer <token>`
  atau dengan token tidak valid, server menjawab 401.
- Frontend mengirim token lewat `src/api.js`.

## Minggu 11: Keamanan Dasar

- helmet memasang security header di semua response (`backend/src/main.ts`).
- Login dibatasi 5 percobaan per menit, percobaan berikutnya dijawab 429.
- SQL Injection dicegah karena semua query lewat Prisma, jadi input tidak pernah disambung ke
  teks SQL.

## Minggu 12: Unit Test

Fungsi yang dites ada di `src/utils/stok.js`, test-nya di `src/utils/stok.test.js` (Vitest, pola
Arrange-Act-Assert). Jalankan dengan `npm test`, hasilnya 13 test lulus.

| Fungsi | Seharusnya | Tidak seharusnya |
|---|---|---|
| `hitungRingkasan` | Menghitung jumlah barang aktif, nonaktif, total nilai stok, dan stok menipis (< 10). | Menghitung barang nonaktif ke total nilai atau stok menipis. |
| `buatKodeBarang` | Membuat kode berikutnya, misalnya BRG-006 jadi BRG-007. Daftar kosong jadi BRG-001. | Memakai kode yang sudah ada atau menghasilkan `BRG-NaN`. |
| `validasiBarang` | Mengembalikan pesan error kalau nama, stok, atau harga kosong. | Meloloskan nama yang isinya hanya spasi. |

## Minggu 12: Optimisasi Performa

Audit memakai tab Lighthouse di Chrome DevTools pada halaman utama (hasil `npm run build`).

Sebelum optimisasi, skor mobile 95 dan desktop 100. Rekomendasi teratas:

1. Render-blocking requests (CSS Bootstrap dan Google Fonts)
2. Improve image delivery: foto barang 444 KiB, padahal hanya tampil 64×64 px
3. Reduce unused JavaScript dan CSS

Optimisasi yang diterapkan:

1. **Optimisasi gambar:** foto di `public/img/` diperkecil jadi 128×128 px (444 KiB → 23 KiB) dan
   diberi `loading="lazy"`.
2. **Mengurangi render ulang React:** `memo` di `KartuBarang`, `useCallback` untuk `onUbah` dan
   `onHapus`, dan `useMemo` untuk perhitungan ringkasan.

| | Sebelum | Sesudah |
|---|---|---|
| Skor mobile | 95 | 99 |
| Skor desktop | 100 | 100 |
| Total ukuran halaman | 571 KiB | 156 KiB |

Skor mobile naik karena foto yang lebih kecil membuat halaman lebih cepat selesai dimuat di koneksi
lambat. Skor desktop dari awal sudah 100. Optimisasi React tidak mengubah skor Lighthouse, tapi saat
satu barang diubah, kartu barang lain tidak ikut di-render ulang.

## Minggu 13: Integrasi AI

Endpoint `POST /api/ai/draf-barang` ada di `backend/src/ai/`. Teks bebas diubah oleh Groq menjadi
draf form Tambah Barang, lalu pengguna sendiri yang menekan Tambah untuk menyimpan. Penjelasan
lengkap ada di laporan.

## Screenshot

- Minggu 11: `docs/screenshots/minggu-11/`
- Minggu 12: `docs/screenshots/minggu-12/`
  - 01: hasil unit test
  - 02–04: Lighthouse sebelum
  - 05–07: Lighthouse sesudah
  - 08: tampilan desktop dan mobile
- Minggu 13: `docs/screenshots/minggu-13/`
  - 01: draf dari AI di form
  - 02: tersimpan setelah klik Tambah
  - 03: percobaan prompt injection
  - 04: API key rusak
