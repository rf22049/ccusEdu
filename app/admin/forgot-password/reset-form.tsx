"use client";

import { useState, type FormEvent } from "react";

export default function AdminPasswordResetForm() {
  const [recoveryKey, setRecoveryKey] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirmation) {
      setError("Konfirmasi kata sandi tidak sama.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recoveryKey, newPassword: password }),
      });
      if (!response.ok) {
        const body: unknown = await response.json();
        const message = typeof body === "object" && body !== null
          && "error" in body && typeof body.error === "string"
          ? body.error
          : `Pemulihan gagal (HTTP ${response.status}).`;
        setError(message);
        return;
      }

      setRecoveryKey("");
      setPassword("");
      setConfirmation("");
      setIsComplete(true);
    } catch (reason) {
      console.error("Permintaan pemulihan kata sandi admin gagal.", reason);
      setError("Tidak dapat menghubungi server. Periksa koneksi lalu coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isComplete) {
    return (
      <p className="admin-login-success" role="status">
        Kata sandi berhasil diubah. Sesi admin yang aktif telah dicabut; silakan masuk kembali.
      </p>
    );
  }

  return (
    <form className="admin-login-form" onSubmit={submit}>
      <label>
        <span>Kode pemulihan</span>
        <input
          autoComplete="off"
          maxLength={128}
          name="recovery-key"
          required
          type="password"
          value={recoveryKey}
          onChange={(event) => setRecoveryKey(event.target.value)}
        />
      </label>
      <label>
        <span>Kata sandi baru (minimal 12 karakter)</span>
        <input
          autoComplete="new-password"
          maxLength={256}
          minLength={12}
          name="new-password"
          required
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      <label>
        <span>Konfirmasi kata sandi baru</span>
        <input
          autoComplete="new-password"
          maxLength={256}
          minLength={12}
          name="confirm-password"
          required
          type="password"
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
        />
      </label>
      {error && <p className="admin-login-error" role="alert">{error}</p>}
      <button className="admin-button primary" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Memperbarui..." : "Atur ulang kata sandi"}
      </button>
    </form>
  );
}
