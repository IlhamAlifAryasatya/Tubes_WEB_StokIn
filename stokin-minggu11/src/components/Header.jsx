function Header({ namaPengguna, onKeluar }) {
  return (
    <header className="navbar bg-white border-bottom">
      <div className="container">
        <span className="navbar-brand logo fw-bold">StokIn</span>
        <nav className="d-none d-lg-flex gap-3 small">
          <a href="#ringkasan" className="link-secondary text-decoration-none">Ringkasan</a>
          <a href="#tambah-barang" className="link-secondary text-decoration-none">Tambah Barang</a>
          <a href="#daftar-barang" className="link-secondary text-decoration-none">Daftar Barang</a>
        </nav>
        <div className="d-flex align-items-center gap-2 small">
          <span className="text-body-secondary">{namaPengguna}</span>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onKeluar}>Keluar</button>
        </div>
      </div>
    </header>
  );
}

export default Header;
