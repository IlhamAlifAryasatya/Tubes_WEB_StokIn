import { useState } from "react";
import { daftarKategori, daftarSatuan } from "../data/dataBarang";
import { validasiBarang } from "../utils/stok";

const formKosong = { nama: "", kategori: "Sembako", satuan: "Karung", stok: "", harga: "", aktif: "ya" };

// Dipakai untuk tambah barang, dan untuk ubah barang kalau prop barangDiubah diisi
function FormTambahBarang({ barangDiubah, onSimpan, onBatal, onBuatDraf }) {
  const [form, setForm] = useState(
    barangDiubah ? { ...barangDiubah, aktif: barangDiubah.aktif ? "ya" : "tidak" } : formKosong
  );
  const [pesan, setPesan] = useState("");
  const [memproses, setMemproses] = useState(false);
  const [teksAi, setTeksAi] = useState("");
  const [pesanAi, setPesanAi] = useState("");
  const [memprosesAi, setMemprosesAi] = useState(false);
  const [drafAi, setDrafAi] = useState(false);

  // Hasil AI hanya mengisi form sebagai draf, tidak langsung disimpan.
  // Pengguna tetap harus memeriksa dan menekan tombol Tambah sendiri.
  async function isiDenganAi() {
    if (teksAi.trim().length < 5) {
      setPesanAi("Tulis deskripsi barang minimal 5 karakter.");
      return;
    }
    setMemprosesAi(true);
    setPesanAi("");
    try {
      const draf = await onBuatDraf(teksAi.trim());
      setForm({
        ...formKosong,
        nama: draf.nama,
        kategori: draf.kategori,
        satuan: draf.satuan,
        stok: draf.stok ?? "",
        harga: draf.harga ?? "",
      });
      setDrafAi(true);
      setPesan("");
    } catch (error) {
      setPesanAi(error.message);
    } finally {
      setMemprosesAi(false);
    }
  }

  function ubahInput(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function simpan(event) {
    event.preventDefault();

    const pesanError = validasiBarang(form);
    if (pesanError) {
      setPesan(pesanError);
      return;
    }

    setMemproses(true);
    try {
      await onSimpan({
        nama: form.nama.trim(),
        kategori: form.kategori,
        satuan: form.satuan,
        stok: Number(form.stok),
        harga: Number(form.harga),
        aktif: form.aktif === "ya",
      });
      setForm(formKosong);
      setPesan("");
      setDrafAi(false);
      setTeksAi("");
    } catch (error) {
      setPesan(error.message);
    } finally {
      setMemproses(false);
    }
  }

  return (
    <article id="tambah-barang" className="card">
      <div className="card-body">
        <h2 className="h5 mb-3">{barangDiubah ? `Ubah Barang ${barangDiubah.kode}` : "Tambah Barang"}</h2>

        {!barangDiubah && (
          <div className="mb-3 pb-3 border-bottom">
            <label htmlFor="teks-ai" className="form-label">Isi dengan AI</label>
            <textarea id="teks-ai" className="form-control mb-2" rows="2" maxLength={300} value={teksAi} onChange={(event) => setTeksAi(event.target.value)} placeholder="Contoh: tepung terigu 1 kg 25 sak harga 12rb" />
            {pesanAi && <p className="alert alert-danger py-2 small">{pesanAi}</p>}
            <button type="button" className="btn btn-outline-primary w-100" onClick={isiDenganAi} disabled={memprosesAi}>
              {memprosesAi ? "Memproses..." : "Buat Draf"}
            </button>
          </div>
        )}

        {drafAi && <p className="alert alert-warning py-2 small">Draf dari AI, periksa dulu sebelum menekan Tambah.</p>}
        {pesan && <p className="alert alert-danger py-2 small">{pesan}</p>}

        <form onSubmit={simpan}>
          <div className="mb-3">
            <label htmlFor="nama" className="form-label">Nama Barang</label>
            <input id="nama" name="nama" className="form-control" value={form.nama} onChange={ubahInput} placeholder="Contoh: Tepung Terigu 1 kg" />
          </div>

          <div className="row g-2 mb-3">
            <div className="col-6">
              <label htmlFor="kategori" className="form-label">Kategori</label>
              <select id="kategori" name="kategori" className="form-select" value={form.kategori} onChange={ubahInput}>
                {daftarKategori.map((kategori) => (
                  <option key={kategori} value={kategori}>{kategori}</option>
                ))}
              </select>
            </div>
            <div className="col-6">
              <label htmlFor="satuan" className="form-label">Satuan</label>
              <select id="satuan" name="satuan" className="form-select" value={form.satuan} onChange={ubahInput}>
                {daftarSatuan.map((satuan) => (
                  <option key={satuan} value={satuan}>{satuan}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="row g-2 mb-3">
            <div className="col-6">
              <label htmlFor="stok" className="form-label">Stok</label>
              <input id="stok" name="stok" type="number" min="0" className="form-control" value={form.stok} onChange={ubahInput} />
            </div>
            <div className="col-6">
              <label htmlFor="harga" className="form-label">Harga (Rp)</label>
              <input id="harga" name="harga" type="number" min="0" className="form-control" value={form.harga} onChange={ubahInput} />
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="aktif" className="form-label">Status</label>
            <select id="aktif" name="aktif" className="form-select" value={form.aktif} onChange={ubahInput}>
              <option value="ya">Aktif</option>
              <option value="tidak">Nonaktif</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary w-100" disabled={memproses}>
            {barangDiubah ? "Simpan Perubahan" : "Tambah"}
          </button>
          {barangDiubah && (
            <button type="button" className="btn btn-outline-secondary w-100 mt-2" onClick={onBatal}>
              Batal
            </button>
          )}
        </form>
      </div>
    </article>
  );
}

export default FormTambahBarang;
