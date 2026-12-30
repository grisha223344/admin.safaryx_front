"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { Brand } from "@/components/bits";
import { ApiError, api, saveAdminToken } from "@/lib/api";
import type { Admin } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const body = await api<{ token: string; admin: Admin }>("/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      saveAdminToken(body.token);
      router.replace("/");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Не удалось войти.");
      setPending(false);
    }
  }

  return (
    <main className="login-screen">
      <section className="login-card">
        <Brand />
        <h1>Вход в админку</h1>
        <form onSubmit={(event) => void submit(event)}>
          <input className="field" type="email" autoComplete="username" aria-label="Почта" placeholder="Почта" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <input className="field" type="password" autoComplete="current-password" aria-label="Пароль" placeholder="Пароль" value={password} onChange={(event) => setPassword(event.target.value)} required />
          {error ? <p className="note">{error}</p> : null}
          <button className="button" type="submit" disabled={pending}>
            {pending ? "Входим…" : "Войти"}
          </button>
        </form>
      </section>
    </main>
  );
}
