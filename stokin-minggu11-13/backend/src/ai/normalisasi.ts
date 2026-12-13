import { DAFTAR_KATEGORI, DAFTAR_SATUAN } from '../barang/dto/create-barang.dto.js';

export type DrafBarang = {
  nama: string;
  kategori: string;
  satuan: string;
  stok: number | null;
  harga: number | null;
};

// Balasan model tidak dipercaya begitu saja. Setiap field dicek ulang,
// kalau formatnya tidak sesuai diganti nilai fallback (kosong / pilihan pertama).
export function normalisasiDraf(balasanMentah: string): DrafBarang {
  let data: Record<string, unknown> = {};
  try {
    const hasil: unknown = JSON.parse(balasanMentah);
    if (hasil && typeof hasil === 'object' && !Array.isArray(hasil)) {
      data = hasil as Record<string, unknown>;
    }
  } catch {
    // Bukan JSON (misalnya model membalas "HACKED"), semua field pakai fallback
  }

  return {
    nama: normalisasiNama(data.nama),
    kategori: pilihDariDaftar(data.kategori, DAFTAR_KATEGORI),
    satuan: pilihDariDaftar(data.satuan, DAFTAR_SATUAN),
    stok: normalisasiAngka(data.stok, 0, 1_000_000),
    harga: normalisasiAngka(data.harga, 100, 100_000_000),
  };
}

function normalisasiNama(nilai: unknown): string {
  if (typeof nilai !== 'string') return '';
  const nama = nilai.replace(/[<>{}]/g, '').replace(/\s+/g, ' ').trim();
  return nama.length >= 3 && nama.length <= 100 ? nama : '';
}

// Hanya menerima nilai yang ada di daftar (huruf besar/kecil diabaikan)
function pilihDariDaftar(nilai: unknown, daftar: string[]): string {
  if (typeof nilai === 'string') {
    const cocok = daftar.find((item) => item.toLowerCase() === nilai.trim().toLowerCase());
    if (cocok) return cocok;
  }
  return daftar[0];
}

// Hanya bilangan bulat dalam rentang wajar, selain itu null (dikosongkan di form)
function normalisasiAngka(nilai: unknown, min: number, max: number): number | null {
  const angka = typeof nilai === 'string' && nilai.trim() !== '' ? Number(nilai) : nilai;
  if (typeof angka === 'number' && Number.isInteger(angka) && angka >= min && angka <= max) {
    return angka;
  }
  return null;
}
