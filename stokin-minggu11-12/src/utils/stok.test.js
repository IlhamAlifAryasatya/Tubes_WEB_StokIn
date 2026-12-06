import { describe, expect, test } from "vitest";
import { buatKodeBarang, hitungRingkasan, validasiBarang } from "./stok";

// 6 barang awal StokIn (sama dengan isi database)
const daftarAwal = [
  { kode: "BRG-001", stok: 48, harga: 75000, aktif: true },
  { kode: "BRG-002", stok: 12, harga: 19500, aktif: true },
  { kode: "BRG-003", stok: 6, harga: 17000, aktif: true },
  { kode: "BRG-004", stok: 8, harga: 30000, aktif: true },
  { kode: "BRG-005", stok: 120, harga: 6000, aktif: true },
  { kode: "BRG-006", stok: 64, harga: 26000, aktif: false },
];

describe("hitungRingkasan", () => {
  test("menghitung ringkasan dari data barang awal", () => {
    // Arrange
    const daftar = daftarAwal;
    // Act
    const hasil = hitungRingkasan(daftar);
    // Assert
    expect(hasil).toEqual({ jumlahAktif: 5, jumlahNonaktif: 1, totalNilai: 4896000, jumlahMenipis: 2 });
  });

  test("daftar kosong menghasilkan semua angka 0", () => {
    const daftar = [];
    const hasil = hitungRingkasan(daftar);
    expect(hasil).toEqual({ jumlahAktif: 0, jumlahNonaktif: 0, totalNilai: 0, jumlahMenipis: 0 });
  });

  test("barang nonaktif tidak dihitung di total nilai dan stok menipis", () => {
    const daftar = [{ kode: "BRG-001", stok: 2, harga: 50000, aktif: false }];
    const hasil = hitungRingkasan(daftar);
    expect(hasil.totalNilai).toBe(0);
    expect(hasil.jumlahMenipis).toBe(0);
    expect(hasil.jumlahNonaktif).toBe(1);
  });

  test("stok tepat 10 belum termasuk menipis, stok 9 sudah", () => {
    const daftar = [
      { kode: "BRG-001", stok: 10, harga: 1000, aktif: true },
      { kode: "BRG-002", stok: 9, harga: 1000, aktif: true },
    ];
    const hasil = hitungRingkasan(daftar);
    expect(hasil.jumlahMenipis).toBe(1);
  });
});

describe("buatKodeBarang", () => {
  test("kode baru adalah nomor terakhir + 1", () => {
    const daftar = daftarAwal;
    const kode = buatKodeBarang(daftar);
    expect(kode).toBe("BRG-007");
  });

  test("daftar kosong menghasilkan BRG-001", () => {
    const daftar = [];
    const kode = buatKodeBarang(daftar);
    expect(kode).toBe("BRG-001");
  });

  test("memakai nomor terbesar walaupun urutan acak dan ada nomor yang hilang", () => {
    const daftar = [{ kode: "BRG-010" }, { kode: "BRG-002" }, { kode: "BRG-005" }];
    const kode = buatKodeBarang(daftar);
    expect(kode).toBe("BRG-011");
  });

  test("kode yang formatnya salah dilewati, bukan menghasilkan BRG-NaN", () => {
    const daftar = [{ kode: "BRG-003" }, { kode: "LAMA-99" }, { kode: "BRG-abc" }];
    const kode = buatKodeBarang(daftar);
    expect(kode).toBe("BRG-004");
  });
});

describe("validasiBarang", () => {
  const formBenar = { nama: "Tepung Terigu 1 kg", stok: "25", harga: "13000" };

  test("form yang benar tidak menghasilkan pesan error", () => {
    const form = formBenar;
    const pesan = validasiBarang(form);
    expect(pesan).toBe("");
  });

  test("nama yang isinya hanya spasi dianggap kosong", () => {
    const form = { ...formBenar, nama: "   " };
    const pesan = validasiBarang(form);
    expect(pesan).toBe("Nama, stok, dan harga wajib diisi.");
  });

  test("stok yang belum diisi ditolak", () => {
    const form = { ...formBenar, stok: "" };
    const pesan = validasiBarang(form);
    expect(pesan).toBe("Nama, stok, dan harga wajib diisi.");
  });

  test("harga yang belum diisi ditolak", () => {
    const form = { ...formBenar, harga: "" };
    const pesan = validasiBarang(form);
    expect(pesan).toBe("Nama, stok, dan harga wajib diisi.");
  });

  test("stok 0 tetap boleh (barang habis)", () => {
    const form = { ...formBenar, stok: "0" };
    const pesan = validasiBarang(form);
    expect(pesan).toBe("");
  });
});
