"use client";

import { Pager, Search } from "@/components/bits";
import { GenerationTable } from "@/components/generation-table";
import { useListing } from "@/lib/resources";
import type { GenerationRow } from "@/lib/types";

export default function GenerationsPage() {
  const { rows, meta, params, update, error, busy, onPage } = useListing<GenerationRow>("/generations");
  const query = params.get("search") ?? "";
  return (
    <>
      <header className="page-head">
        <h1>Генерации {meta && <span className="count">{meta.total}</span>}</h1>
      </header>
      <div className="filter-bar">
        <Search key={query} value={query} placeholder="Промпт или ID" onSearch={(value) => update("search", value)} />
        <select className="select" aria-label="Статус" value={params.get("status") ?? ""} onChange={(event) => update("status", event.target.value)}>
          <option value="">Все статусы</option>
          <option value="completed">Готово</option>
          <option value="pending">В работе</option>
          <option value="failed">Ошибка</option>
        </select>
        <select className="select" aria-label="Тип" value={params.get("modality") ?? ""} onChange={(event) => update("modality", event.target.value)}>
          <option value="">Все типы</option>
          <option value="photo">Фото</option>
          <option value="video">Видео</option>
          <option value="text">Текст</option>
        </select>
      </div>
      {error && <p className="note">{error}</p>}
      <GenerationTable rows={rows} busy={busy} />
      {meta && <Pager meta={meta} onPage={onPage} />}
    </>
  );
}
