"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EditLink, Identity, Pager, Search } from "@/components/bits";
import { Icon } from "@/components/icon";
import { Preview } from "@/components/preview";
import { formatNumber, formatWhen, planLabel } from "@/lib/labels";
import { useListing } from "@/lib/resources";
import type { Account } from "@/lib/types";

export default function UsersPage() {
  const { rows, meta, params, update, error, busy, onPage } = useListing<Account>("/users");
  const [selected, setSelected] = useState<Account | null>(null);
  const router = useRouter();
  const query = params.get("search") ?? "";
  const href = (user: Account) => `/users/${user.id}` + (params.size ? "?" + params : "");

  return (
    <>
      <header className="page-head">
        <h1>Пользователи {meta && <span className="count">{formatNumber(meta.total)}</span>}</h1>
      </header>
      <div className="filter-bar">
        <Search key={query} value={query} placeholder="Имя или почта" onSearch={(value) => update("search", value)} />
      </div>
      {error && <p className="note">{error}</p>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Пользователь</th>
              <th>Тариф</th>
              <th>Баланс токенов</th>
              <th>Генерации</th>
              <th>Регистрация</th>
              <th aria-label="Действия" />
            </tr>
          </thead>
          <tbody>
            {rows.map((user) => (
              <tr key={user.id} onClick={() => router.push(href(user))}>
                <td><Identity {...user} /></td>
                <td><span className={`plan ${user.plan}`}>{planLabel[user.plan] ?? user.plan}</span></td>
                <td><span className="token"><Icon name="coins" size={16} />{formatNumber(user.token_balance)}</span></td>
                <td>{formatNumber(user.generations_count)}</td>
                <td className="date">{formatWhen(user.created_at)}</td>
                <td className="actions" onClick={(event) => event.stopPropagation()}>
                  <button className="icon-button" title="Быстрый просмотр" aria-label="Посмотреть пользователя" onClick={() => setSelected(user)}>
                    <Icon name="eye" size={18} />
                  </button>
                  <EditLink href={href(user)} />
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td className="empty" colSpan={6}>{busy ? "Загрузка…" : "Пользователи не найдены"}</td></tr>}
          </tbody>
        </table>
      </div>
      {meta && <Pager meta={meta} onPage={onPage} />}
      {selected && (
        <Preview title="Пользователь" onClose={() => setSelected(null)}>
          <Identity {...selected} />
          <dl className="facts">
            <dt>ID</dt><dd>{selected.id}</dd>
            <dt>Тариф</dt><dd>{planLabel[selected.plan]}</dd>
            <dt>Баланс токенов</dt><dd>{formatNumber(selected.token_balance)}</dd>
            <dt>Генерации</dt><dd>{formatNumber(selected.generations_count)}</dd>
            <dt>Регистрация</dt><dd>{formatWhen(selected.created_at)}</dd>
            {selected.email && <><dt>Почта</dt><dd>{selected.email_verified_at ? "Подтверждена" : "Не подтверждена"}</dd></>}
            {(selected.has_google || selected.has_telegram) && (
              <><dt>Подключены</dt><dd>{[selected.has_google && "Google", selected.has_telegram && "Telegram"].filter(Boolean).join(", ")}</dd></>
            )}
          </dl>
          <Link className="button" href={href(selected)}><Icon name="edit" size={16} />Редактировать</Link>
        </Preview>
      )}
    </>
  );
}
