import { useMemo } from "react";
import { formatRupiah } from "../data/dataBarang";
import { hitungRingkasan } from "../utils/stok";

function RingkasanStok({ daftarBarang }) {
  // Dihitung ulang hanya kalau daftarBarang berubah, bukan setiap App render ulang
  // (misalnya saat tombol Ubah ditekan)
  const hasil = useMemo(() => hitungRingkasan(daftarBarang), [daftarBarang]);

  const ringkasan = [
    { judul: "Barang Aktif", nilai: hasil.jumlahAktif + " jenis" },
    { judul: "Barang Nonaktif", nilai: hasil.jumlahNonaktif + " jenis" },
    { judul: "Total Nilai Stok", nilai: formatRupiah(hasil.totalNilai) },
    { judul: "Stok Menipis", nilai: hasil.jumlahMenipis + " barang" },
  ];

  return (
    <section id="ringkasan" className="row g-3">
      {ringkasan.map((item, urutan) => (
        <div className={(urutan % 2 === 0 ? "col-7" : "col-5") + " col-sm-6 col-lg-3"} key={item.judul}>
          <div className="card h-100">
            <div className="card-body">
              <p className="small text-body-secondary mb-1">{item.judul}</p>
              <p className="fs-5 fw-bold mb-0">{item.nilai}</p>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}

export default RingkasanStok;
