"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { EditLink, Identity } from "@/components/bits";
import { Icon } from "@/components/icon";
import { useSession } from "@/components/shell";
import { formatWhen } from "@/lib/labels";
import { useResource } from "@/lib/resources";
import type { Admin } from "@/lib/types";

export default function AdminsPage() {
  const { admin: session } = useSession();
  const router = useRouter();
  const { data, error, busy } = useResource<{ data: Admin[] }>("/admins");
  return (
    <>
      <header className="page-head">
        <h1>Администраторы {data && <span className="count">{data.data.length}</span>}</h1>
        <Link className="button" href="/admins/new"><Icon name="plus" />Добавить</Link>
      </header>
      {error && <p className="note">{error}</p>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Администратор</th>
              <th>Доступ</th>
              <th>Последний вход</th>
              <th>Добавлен</th>
              <th aria-label="Действия" />
            </tr>
          </thead>
          <tbody>
            {data?.data.map((admin) => (
              <tr key={admin.id} onClick={() => router.push(`/admins/${admin.id}`)}>
                <td><Identity name={admin.name + (admin.id === session.id ? " · вы" : "")} email={admin.email} /></td>
                <td><span className={`pill ${admin.is_active ? "ok" : ""}`}>{admin.is_active ? "Активен" : "Отключён"}</span></td>
                <td className="date">{formatWhen(admin.last_login_at)}</td>
                <td className="date">{formatWhen(admin.created_at)}</td>
                <td className="actions" onClick={(event) => event.stopPropagation()}>
                  <EditLink href={`/admins/${admin.id}`} />
                </td>
              </tr>
            ))}
            {!data?.data.length && <tr><td className="empty" colSpan={5}>{busy ? "Загрузка…" : "Нет администраторов"}</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
