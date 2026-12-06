import { BATAS_MENIPIS } from "../data/dataBarang";

// Menghitung isi 4 kartu ringkasan dari daftar barang.
// Barang nonaktif tidak ikut dihitung di total nilai dan stok menipis.
export function hitungRingkasan(daftarBarang) {
  const barangAktif = daftarBarang.filter((barang) => barang.aktif);

  let totalNilai = 0;
  barangAktif.forEach((barang) => {
    totalNilai += barang.stok * barang.harga;
  });

  return {
    jumlahAktif: barangAktif.length,
    jumlahNonaktif: daftarBarang.length - barangAktif.length,
    totalNilai,
    jumlahMenipis: barangAktif.filter((barang) => barang.stok < BATAS_MENIPIS).length,
  };
}

// Membuat kode barang baru: nomor terbesar yang sudah ada + 1, contoh BRG-006 -> BRG-007.
// Kode yang formatnya bukan BRG-angka dilewati.
export function buatKodeBarang(daftarBarang) {
  let nomorTerakhir = 0;
  daftarBarang.forEach((barang) => {
    if (/^BRG-\d+$/.test(barang.kode)) {
      nomorTerakhir = Math.max(nomorTerakhir, Number(barang.kode.slice(4)));
    }
  });
  return "BRG-" + String(nomorTerakhir + 1).padStart(3, "0");
}

// Mengecek isi form barang sebelum dikirim ke backend.
// Mengembalikan pesan error, atau string kosong kalau data sudah lengkap.
export function validasiBarang(form) {
  if (form.nama.trim() === "" || form.stok === "" || form.harga === "") {
    return "Nama, stok, dan harga wajib diisi.";
  }
  return "";
}
