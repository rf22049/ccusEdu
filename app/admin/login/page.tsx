import type { Metadata } from "next";
import AdminSetupMessage from "@/components/admin/admin-setup-message";
import { isAdminConfigured, isAdminRecoveryConfigured } from "@/lib/server/admin/auth";
import { connection } from "next/server";
import { Suspense } from "react";
import AdminLoginForm from "./login-form";

export const metadata: Metadata = {
  referrer: "no-referrer",
};

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<main className="admin-login-page"><p role="status">Memuat login...</p></main>}>
      <AdminLoginContent />
    </Suspense>
  );
}

async function AdminLoginContent() {
  await connection();
  if (!isAdminConfigured()) return <AdminSetupMessage />;

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <span className="admin-kicker">AREA TERBATAS</span>
        <h1>Masuk sebagai admin</h1>
        <p>Gunakan kredensial administrator untuk mengelola konten dan analitik.</p>
        <AdminLoginForm canRecover={isAdminRecoveryConfigured()} />
      </section>
    </main>
  );
}
