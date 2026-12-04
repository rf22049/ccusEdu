import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { isAdminRecoveryConfigured } from "@/lib/server/admin-auth";
import AdminPasswordResetForm from "./reset-form";

export const metadata: Metadata = {
  title: "Atur Ulang Kata Sandi Admin — CCS Edu",
  robots: { index: false, follow: false },
};

export default function AdminPasswordRecoveryPage() {
  return (
    <Suspense fallback={<main className="admin-login-page"><p role="status">Memuat pemulihan...</p></main>}>
      <AdminPasswordRecoveryContent />
    </Suspense>
  );
}

async function AdminPasswordRecoveryContent() {
  await connection();
  const recoveryEnabled = isAdminRecoveryConfigured();

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <span className="admin-kicker">PEMULIHAN ADMIN</span>
        <h1>Atur ulang kata sandi</h1>
        <p>Masukkan kode pemulihan yang disimpan pengelola hosting, lalu buat kata sandi baru.</p>
        {recoveryEnabled ? (
          <AdminPasswordResetForm />
        ) : (
          <p className="admin-login-error" role="status">
            Pemulihan belum diaktifkan. Hubungi pengelola situs untuk menyiapkan kode pemulihan.
          </p>
        )}
        <Link className="admin-login-back-link" href="/admin/login">
          Kembali ke halaman masuk
        </Link>
      </section>
    </main>
  );
}
