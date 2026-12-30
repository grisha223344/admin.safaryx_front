"use client";

import { use, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { BackLink, Identity } from "@/components/bits";
import { api } from "@/lib/api";
import { formatNumber, formatWhen, planLabel } from "@/lib/labels";
import { useResource } from "@/lib/resources";
import type { Account } from "@/lib/types";

export default function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const search = useSearchParams();
  const list = "/users" + (search.size ? "?" + search : "");
  const { data, error, busy } = useResource<{ data: Account }>(`/users/${id}`);
  const user = data?.data;
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || pending) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim();
    const plan = String(form.get("plan"));
    const token_balance = Number(form.get("token_balance"));
    const changes: Partial<Account> = {};
    if (name !== user.name) changes.name = name;
    if (plan !== user.plan) changes.plan = plan;
    if (token_balance !== user.token_balance) changes.token_balance = token_balance;
    setPending(true);
    setMessage("");
    try {
      if (Object.keys(changes).length) {
        await api(`/users/${id}`, { method: "PATCH", body: JSON.stringify(changes) });
      }
      router.replace(list);
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Не удалось сохранить.");
      setPending(false);
    }
  }

  return (
    <>
      <BackLink href={list}>Пользователи</BackLink>
      <header className="page-head"><h1>Редактирование пользователя</h1></header>
      {busy && <p className="muted">Загрузка…</p>}
      {(message || error) && <p className="note" role="alert">{message || error}</p>}
      {user && (
        <form className="editor" key={user.id} onSubmit={save}>
          <div className="editor-profile">
            <Identity {...user} />
            <span className="muted">ID {user.id} · {formatNumber(user.generations_count)} генераций · {formatWhen(user.created_at)}</span>
          </div>
          <div className="editor-grid">
            <label className="wide">Имя
              <input className="field" name="name" required maxLength={80} defaultValue={user.name} />
            </label>
            <label>Тариф
              <select className="select" name="plan" defaultValue={user.plan}>
                {Object.entries(planLabel).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
              </select>
            </label>
            <label>Баланс токенов
              <input className="field" name="token_balance" type="number" min={0} max={10000000} required defaultValue={user.token_balance} />
            </label>
          </div>
          <div className="editor-actions">
            <Link className="button quiet" href={list}>Отмена</Link>
            <button className="button" type="submit" disabled={pending}>{pending ? "Сохраняем…" : "Сохранить"}</button>
          </div>
        </form>
      )}
    </>
  );
}
