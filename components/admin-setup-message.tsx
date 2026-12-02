export default function AdminSetupMessage() {
  return (
    <main className="admin-login-page">
      <section className="admin-login-card" role="status">
        <span className="admin-kicker">PENYIAPAN ADMIN</span>
        <h1>Admin belum dikonfigurasi</h1>
        <p>
          Siapkan kredensial dengan <code>npm run admin:setup</code> dan tambahkan
          koneksi PostgreSQL bersama sebagai <code>DATABASE_URL</code> di
          <code> .env.local</code>. Jangan membagikan atau meng-commit nilai rahasia.
        </p>
        <p>Database yang sama harus dikonfigurasi pada semua instance deployment.</p>
      </section>
    </main>
  );
}
