"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { Account, ChatCharacterRow } from "@/lib/types";

const blank = {
  user_id: 0,
  name: "",
  persona: "",
  manner: "",
  rules: "",
};

export function CharacterForm({ character }: { character?: ChatCharacterRow }) {
  const router = useRouter();
  const [draft, setDraft] = useState({
    user_id: character?.user_id ?? blank.user_id,
    name: character?.name ?? "",
    persona: character?.persona ?? "",
    manner: character?.manner ?? "",
    rules: character?.rules ?? "",
  });
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountQuery, setAccountQuery] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams();
    if (accountQuery.trim()) params.set("search", accountQuery.trim());
    let active = true;
    api<{ data: Account[] }>(`/users?${params.toString()}`)
      .then((body) => {
        if (active) setAccounts(body.data);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [accountQuery]);

  const known = accounts.some((account) => account.id === draft.user_id);
  const owner = !known && character?.user && character.user.id === draft.user_id ? character.user : null;

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!draft.user_id) {
      setError("Выберите аккаунт.");
      return;
    }
    setPending(true);
    setError("");
    const payload = { ...draft, rules: draft.rules || null };
    try {
      if (character) {
        await api(`/content/characters/${character.id}`, { method: "PATCH", body: JSON.stringify(payload) });
      } else {
        await api("/content/characters", { method: "POST", body: JSON.stringify(payload) });
      }
      router.push("/content/characters");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Не удалось сохранить персонажа.");
      setPending(false);
    }
  }

  async function remove() {
    if (!character || !window.confirm(`Удалить персонажа «${character.name}»?`)) return;
    setPending(true);
    setError("");
    try {
      await api(`/content/characters/${character.id}`, { method: "DELETE" });
      router.push("/content/characters");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Не удалось удалить персонажа.");
      setPending(false);
    }
  }

  return (
    <>
      <header className="page-head">
        <div>
          <h1>{character ? "Персонаж" : "Новый персонаж"}</h1>
          <p>Персонаж появится в текстовом чате выбранного аккаунта.</p>
        </div>
      </header>
      {error ? <p className="note">{error}</p> : null}
      <form className="editor" onSubmit={(event) => void save(event)}>
        <div className="editor-grid">
          <label className="wide">Аккаунт
            <input className="field" value={accountQuery} placeholder="Найти по имени или почте" onChange={(event) => setAccountQuery(event.target.value)} />
          </label>
          <label className="wide">
            <span className="muted">Кому принадлежит</span>
            <select className="select" required value={draft.user_id || ""} onChange={(event) => setDraft({ ...draft, user_id: Number(event.target.value) })}>
              <option value="">Выберите аккаунт</option>
              {owner ? <option value={owner.id}>{owner.name} · {owner.email}</option> : null}
              {accounts.map((account) => <option key={account.id} value={account.id}>{account.name} · {account.email}</option>)}
            </select>
          </label>
          <label className="wide">Имя<input className="field" required maxLength={40} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
          <label className="wide">Кто это<textarea className="field" required maxLength={500} value={draft.persona} onChange={(event) => setDraft({ ...draft, persona: event.target.value })} /></label>
          <label className="wide">Как говорит<textarea className="field" required maxLength={300} value={draft.manner} onChange={(event) => setDraft({ ...draft, manner: event.target.value })} /></label>
          <label className="wide">Правила<textarea className="field" maxLength={1000} value={draft.rules} onChange={(event) => setDraft({ ...draft, rules: event.target.value })} /></label>
        </div>
        <div className="editor-actions">
          {character ? <button className="button quiet" type="button" disabled={pending} onClick={() => void remove()}>Удалить</button> : <span />}
          <div className="split">
            <button className="button quiet" type="button" onClick={() => router.push("/content/characters")}>Назад</button>
            <button className="button" type="submit" disabled={pending}>{pending ? "Сохраняем…" : "Сохранить"}</button>
          </div>
        </div>
      </form>
    </>
  );
}
