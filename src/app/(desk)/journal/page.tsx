"use client";

import { useListing } from "@/lib/resources";
import { Pager, Identity } from "@/components/bits";
import { actionLabel, formatWhen } from "@/lib/labels";
import type { JournalRow } from "@/lib/types";

export default function JournalPage() {
  const { rows, meta, error, busy, onPage } = useListing<JournalRow>("/journal");

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Журнал действий</h1>
        </div>
      </header>
      {error ? <p className="note">{error}</p> : null}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Когда</th>
              <th>Администратор</th>
              <th>Раздел</th>
              <th>Действие</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="empty">{busy ? "Загрузка…" : "Записей пока нет"}</td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="plain">
                  <td className="date">{formatWhen(row.created_at)}</td>
                  <td>{row.admin ? <Identity {...row.admin} /> : "—"}</td>
                  <td><span className="plan">{actionLabel[row.action] ?? row.action}</span></td>
                  <td>{row.summary}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {meta ? <Pager meta={meta} onPage={onPage} /> : null}
    </>
  );
}
