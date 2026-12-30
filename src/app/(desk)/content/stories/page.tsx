"use client";

import Link from "next/link";
import { ContentTable } from "@/components/content-table";
import { Icon } from "@/components/icon";
import { useFilters, useResource } from "@/lib/resources";
import { storyCategories } from "@/lib/content-options";
import type { ContentStory } from "@/lib/types";

export default function StoriesPage() {
  const { data, error, busy } = useResource<{ data: ContentStory[] }>("/content/stories");
  const rows = data?.data ?? [];
  const { params, update } = useFilters();
  const text = params.get("search") ?? "";
  const category = params.get("category") ?? "all";
  const visibility = params.get("visibility") ?? "all";

  const needle = text.trim().toLocaleLowerCase("ru");
  const extra = [...new Set(rows.map((row) => row.category))].filter((key) => !storyCategories.some(([value]) => value === key));
  const visible = rows.filter((row) => {
    const matchesText = !needle || `${row.name} ${row.slug} ${row.category} ${row.user?.email ?? ""} ${row.user?.name ?? ""}`.toLocaleLowerCase("ru").includes(needle);
    const matchesCategory = category === "all" || row.category === category;
    const matchesVisibility = visibility === "all" || (visibility === "yes" ? row.is_active : !row.is_active);
    return matchesText && matchesCategory && matchesVisibility;
  });

  return (
    <>
      <header className="page-head">
        <h1>Персонажи и миры <span className="count">{visible.length}</span></h1>
        <Link className="button" href={"/content/stories/new" + (params.size ? "?" + params : "")}><Icon name="plus" />Добавить</Link>
      </header>
      <div className="filter-bar">
        <label className="filter-search">
          <Icon name="search" />
          <input className="field" aria-label="Поиск" value={text} placeholder="Название, адрес или автор" onChange={(event) => update("search", event.target.value)} />
        </label>
        <select className="select" value={category} aria-label="Категория" onChange={(event) => update("category", event.target.value)}>
          <option value="all">Все категории</option>
          {storyCategories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          {extra.map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
        <select className="select" value={visibility} aria-label="Видимость" onChange={(event) => update("visibility", event.target.value)}>
          <option value="all">Все</option>
          <option value="yes">На сайте</option>
          <option value="no">Скрытые</option>
        </select>
      </div>
      {error ? <p className="note">{error}</p> : null}
      <ContentTable rows={visible} busy={busy} />
    </>
  );
}
