"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

function getLoginErrorMessage(code: string | null) {
  const messages: Record<string, string> = {
    invalid: "Nama pengguna atau kata sandi salah.",
    limited: "Terlalu banyak percobaan. Coba lagi setelah 15 menit.",
    unavailable: "Layanan login belum tersedia. Coba lagi nanti.",
  };
  return messages[code ?? ""] ?? "";
}

export default function AdminLoginForm({ canRecover }: { canRecover: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(() => getLoginErrorMessage(searchParams.get("error")));
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) {
        const body: unknown = await response.json();
        const message = typeof body === "object" && body !== null
          && "error" in body && typeof body.error === "string"
          ? body.error
          : `Login gagal (HTTP ${response.status}).`;
        setError(message);
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch (reason) {
      console.error("Permintaan login admin gagal.", reason);
      setError("Tidak dapat menghubungi server. Periksa koneksi lalu coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      className="admin-login-form"
      action="/api/admin/login"
      method="post"
      onSubmit={submit}
    >
      <label>
        <span>Nama pengguna</span>
        <input
          autoComplete="username"
          name="username"
          required
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />
      </label>
      <label>
        <span>Kata sandi</span>
        <input
          autoComplete="current-password"
          name="password"
          required
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      {error && <p className="admin-login-error" role="alert">{error}</p>}
      <button className="admin-button primary" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Memeriksa..." : "Masuk"}
      </button>
      {canRecover && (
        <Link className="admin-login-recovery-link" href="/admin/forgot-password">
          Lupa kata sandi?
        </Link>
      )}
    </form>
  );
}
