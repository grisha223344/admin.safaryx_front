"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { Admin } from "@/lib/types";
import { BackLink, Identity } from "./bits";
import { Icon } from "./icon";
import { useSession } from "./shell";

export function AdminForm({ admin }: { admin?: Admin }) {
  const router = useRouter();
  const session = useSession();
  const self = session.admin.id === admin?.id;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload: Record<string, string | boolean> = {
      name: String(form.get("name")).trim(),
      email: String(form.get("email")).trim(),
    };
    if (form.get("password")) payload.password = String(form.get("password"));
    if (admin && !self) payload.is_active = form.has("is_active");

    setPending(true);
    setError("");
    try {
      const { data } = await api<{ data: Admin }>(admin ? `/admins/${admin.id}` : "/admins", {
        method: admin ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      if (self) session.setAdmin(data);
      router.replace("/admins");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Не удалось сохранить.");
      setPending(false);
    }
  }

  async function remove() {
    if (!admin || !window.confirm(`Удалить администратора ${admin.email}?`)) return;
    setPending(true);
    setError("");
    try {
      await api(`/admins/${admin.id}`, { method: "DELETE" });
      router.replace("/admins");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Не удалось удалить.");
      setPending(false);
    }
  }

  return (
    <>
      <BackLink href="/admins">Администраторы</BackLink>
      <header className="page-head"><h1>{admin ? "Редактирование администратора" : "Новый администратор"}</h1></header>
      {error && <p className="note" role="alert">{error}</p>}
      <form className="editor" onSubmit={submit}>
        {admin && <div className="editor-profile"><Identity {...admin} /></div>}
        <div className="editor-grid">
          <label>Имя
            <input className="field" name="name" required maxLength={80} defaultValue={admin?.name} />
          </label>
          <label>Почта
            <input className="field" name="email" type="email" required maxLength={255} defaultValue={admin?.email} />
          </label>
          <label className="wide">{admin ? "Новый пароль" : "Пароль"}
            <input className="field" name="password" type="password" autoComplete="new-password" minLength={8}
              required={!admin} placeholder={admin ? "Оставьте пустым, чтобы сохранить текущий пароль" : "Минимум 8 символов"} />
          </label>
        </div>
        {admin && <label className="check">
          <input type="checkbox" name="is_active" disabled={self} defaultChecked={admin.is_active} />
          Доступ к админке
        </label>}
        <div className="editor-actions">
          {admin && !self && <button className="button ghost danger" type="button" disabled={pending} onClick={remove}>
            <Icon name="trash" size={17} />Удалить
          </button>}
          <Link className="button quiet" href="/admins">Отмена</Link>
          <button className="button" type="submit" disabled={pending}>
            {pending ? "Сохраняем…" : admin ? "Сохранить" : "Добавить"}
          </button>
        </div>
      </form>
    </>
  );
}
