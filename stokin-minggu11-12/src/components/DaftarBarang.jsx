import KartuBarang from "./KartuBarang";

function DaftarBarang({ daftarBarang, memuat, onUbah, onHapus }) {
  let isi;
  if (memuat) {
    isi = <p className="card card-body text-center text-body-secondary">Memuat data barang...</p>;
  } else if (daftarBarang.length === 0) {
    isi = <p className="card card-body text-center text-body-secondary">Belum ada data barang</p>;
  } else {
    isi = (
      <div className="row g-3">
        {daftarBarang.map((barang) => (
          <div className="col-md-6" key={barang.kode}>
            <KartuBarang barang={barang} onUbah={onUbah} onHapus={onHapus} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <article id="daftar-barang">
      <h2 className="h5 mb-3">Daftar Barang ({daftarBarang.length})</h2>
      {isi}
    </article>
  );
}

export default DaftarBarang;
