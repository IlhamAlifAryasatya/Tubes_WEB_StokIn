// Data barang sekarang diambil dari backend (GET /api/barang), file ini hanya berisi konstanta
export const BATAS_MENIPIS = 10;

export const daftarKategori = ["Sembako", "Minuman", "Perawatan"];

export const daftarSatuan = ["Karung", "Botol", "Sak", "Rak", "Sachet", "Batang"];

export function formatRupiah(angka) {
  return "Rp" + angka.toLocaleString("id-ID");
}
