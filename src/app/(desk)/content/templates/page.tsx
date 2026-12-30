"use client";

import Link from "next/link";
import { ContentTable } from "@/components/content-table";
import { Icon } from "@/components/icon";
import { useFilters, useResource } from "@/lib/resources";
import type { ContentTemplate } from "@/lib/types";

export default function TemplatesPage() {
  const { data, error, busy } = useResource<{ data: ContentTemplate[] }>("/content/templates");
  const rows = data?.data ?? [];
  const { params, update } = useFilters();
  const text = params.get("search") ?? "";
  const modality = params.get("modality") ?? "all";
  const visibility = params.get("visibility") ?? "all";

  const needle = text.trim().toLocaleLowerCase("ru");
  const visible = rows.filter((row) => {
    const matchesText = !needle || `${row.name} ${row.slug} ${row.category} ${row.model}`.toLocaleLowerCase("ru").includes(needle);
    const matchesModality = modality === "all" || row.modality === modality;
    const matchesVisibility = visibility === "all" || (visibility === "yes" ? row.is_active : !row.is_active);
    return matchesText && matchesModality && matchesVisibility;
  });

  return (
    <>
      <header className="page-head">
        <h1>Шаблоны <span className="count">{visible.length}</span></h1>
        <Link className="button" href={"/content/templates/new" + (params.size ? "?" + params : "")}><Icon name="plus" />Добавить</Link>
      </header>
      <div className="filter-bar">
        <label className="filter-search">
          <Icon name="search" />
          <input className="field" aria-label="Поиск" value={text} placeholder="Название, адрес или модель" onChange={(event) => update("search", event.target.value)} />
        </label>
        <select className="select" value={modality} aria-label="Тип" onChange={(event) => update("modality", event.target.value)}>
          <option value="all">Все типы</option>
          <option value="photo">Фото</option>
          <option value="video">Видео</option>
          <option value="text">Текст</option>
        </select>
        <select className="select" value={visibility} aria-label="Видимость" onChange={(event) => update("visibility", event.target.value)}>
          <option value="all">Все</option>
          <option value="yes">На сайте</option>
          <option value="no">Скрытые</option>
        </select>
      </div>
      {error ? <p className="note">{error}</p> : null}
      <ContentTable rows={visible} busy={busy} templates />
    </>
  );
}
