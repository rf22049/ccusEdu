import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import AdminSetupMessage from "@/components/admin/admin-setup-message";
import {
  ADMIN_COOKIE_NAME,
  getAdminSession,
  isAdminConfigured,
} from "@/lib/server/admin/auth";
import AdminDashboard from "./admin-dashboard";

export default function AdminPage() {
  return (
    <Suspense fallback={<main className="admin-login-page"><p role="status">Memuat admin...</p></main>}>
      <AdminPageContent />
    </Suspense>
  );
}

async function AdminPageContent() {
  const cookieStore = await cookies();
  if (!isAdminConfigured()) return <AdminSetupMessage />;
  const session = await getAdminSession(cookieStore.get(ADMIN_COOKIE_NAME)?.value);
  if (!session) redirect("/admin/login");

  return <AdminDashboard username={session.username} />;
}
