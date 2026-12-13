import { useCallback, useEffect, useState } from "react";
import { panggilApi } from "./api";
import { buatKodeBarang } from "./utils/stok";
import Header from "./components/Header";
import FormAkun from "./components/FormAkun";
import RingkasanStok from "./components/RingkasanStok";
import FormTambahBarang from "./components/FormTambahBarang";
import DaftarBarang from "./components/DaftarBarang";
import Footer from "./components/Footer";

function ambilDariStorage(kunci) {
  const isi = localStorage.getItem(kunci);
  return isi ? JSON.parse(isi) : null;
}

function App() {
  // Token JWT dari login disimpan di localStorage supaya tetap masuk setelah halaman dimuat ulang
  const [token, setToken] = useState(() => ambilDariStorage("stokin-token"));
  const [pengguna, setPengguna] = useState(() => ambilDariStorage("stokin-pengguna"));
  const [daftarBarang, setDaftarBarang] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [barangDiubah, setBarangDiubah] = useState(null);
  const [pesanError, setPesanError] = useState("");

  function masuk(tokenBaru, penggunaBaru) {
    localStorage.setItem("stokin-token", JSON.stringify(tokenBaru));
    localStorage.setItem("stokin-pengguna", JSON.stringify(penggunaBaru));
    setToken(tokenBaru);
    setPengguna(penggunaBaru);
  }

  const keluar = useCallback(() => {
    localStorage.removeItem("stokin-token");
    localStorage.removeItem("stokin-pengguna");
    setToken(null);
    setPengguna(null);
    setDaftarBarang([]);
    setBarangDiubah(null);
  }, []);

  // Memanggil endpoint privat. Kalau server menjawab 401 (token kedaluwarsa), pengguna dikeluarkan
  const panggilApiPrivat = useCallback(
    async (jalur, pilihan = {}) => {
      try {
        return await panggilApi(jalur, { ...pilihan, token });
      } catch (error) {
        if (error.status === 401) {
          keluar();
        }
        throw error;
      }
    },
    [token, keluar]
  );

  useEffect(() => {
    if (!token) {
      return;
    }

    async function ambilBarang() {
      setMemuat(true);
      try {
        setDaftarBarang(await panggilApiPrivat("/barang"));
        setPesanError("");
      } catch (error) {
        setPesanError(error.message);
      } finally {
        setMemuat(false);
      }
    }

    ambilBarang();
  }, [token, panggilApiPrivat]);

  async function simpanBarang(data) {
    if (barangDiubah) {
      const hasil = await panggilApiPrivat(`/barang/${barangDiubah.kode}`, { method: "PATCH", body: data });
      setDaftarBarang(daftarBarang.map((barang) => (barang.kode === hasil.kode ? hasil : barang)));
      setBarangDiubah(null);
      return;
    }

    const kode = buatKodeBarang(daftarBarang);
    const hasil = await panggilApiPrivat("/barang", { method: "POST", body: { ...data, kode } });
    setDaftarBarang([...daftarBarang, hasil]);
  }

  // useCallback supaya fungsi ini tidak dibuat ulang setiap render,
  // jadi KartuBarang (memo) tidak ikut render ulang tanpa perlu
  const hapusBarang = useCallback(
    async (kode) => {
      if (!window.confirm(`Hapus barang ${kode}?`)) {
        return;
      }
      try {
        await panggilApiPrivat(`/barang/${kode}`, { method: "DELETE" });
        setDaftarBarang((daftar) => daftar.filter((barang) => barang.kode !== kode));
        setBarangDiubah((barang) => (barang?.kode === kode ? null : barang));
      } catch (error) {
        setPesanError(error.message);
      }
    },
    [panggilApiPrivat]
  );

  // Minta draf data barang dari teks bebas ke backend (backend yang memanggil Groq)
  function buatDraf(teks) {
    return panggilApiPrivat("/ai/draf-barang", { method: "POST", body: { teks } });
  }

  const ubahBarang = useCallback((barang) => {
    setBarangDiubah(barang);
    document.getElementById("tambah-barang").scrollIntoView();
  }, []);

  if (!token) {
    return (
      <>
        <FormAkun onMasuk={masuk} />
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header namaPengguna={pengguna?.nama} onKeluar={keluar} />

      <main className="container py-4">
        {pesanError && <p className="alert alert-danger">{pesanError}</p>}

        <RingkasanStok daftarBarang={daftarBarang} />

        <div className="row g-4 mt-1">
          <div className="col-lg-4">
            <FormTambahBarang
              key={barangDiubah ? barangDiubah.kode : "baru"}
              barangDiubah={barangDiubah}
              onSimpan={simpanBarang}
              onBatal={() => setBarangDiubah(null)}
              onBuatDraf={buatDraf}
            />
          </div>
          <div className="col-lg-8">
            <DaftarBarang
              daftarBarang={daftarBarang}
              memuat={memuat}
              onUbah={ubahBarang}
              onHapus={hapusBarang}
            />
          </div>
        </div>

      </main>

      <Footer />
    </>
  );
}

export default App;
