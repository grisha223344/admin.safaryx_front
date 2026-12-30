import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { optionLabel, storyCategories, templateCategories } from "@/lib/content-options";
import type { ContentStory, ContentTemplate } from "@/lib/types";
import { EditLink, Modality } from "./bits";
import { Icon } from "./icon";
import { Artwork, Preview } from "./preview";

type Item = ContentStory | ContentTemplate;

function category(item: Item) {
  return optionLabel("modality" in item ? templateCategories : storyCategories, item.category);
}

export function ContentTable({ rows, templates = false, busy }: { rows: Item[]; templates?: boolean; busy: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const [selected, setSelected] = useState<Item | null>(null);
  const base = templates ? "/content/templates" : "/content/stories";
  const href = (item: Item) => `${base}/${item.id}` + (params.size ? "?" + params : "");

  return (
    <>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{templates ? "Шаблон" : "Персонаж или мир"}</th>
              <th>Категория</th>
              <th>{templates ? "Тип" : "Автор"}</th>
              <th>Порядок</th>
              <th>Видимость</th>
              <th aria-label="Действия" />
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.id} onClick={() => router.push(href(item))}>
                <td>
                  <div className="person">
                    <Artwork image={item.image} />
                    <span className="identity"><b>{item.name}</b><small>{item.slug}</small></span>
                  </div>
                </td>
                <td>{category(item)}</td>
                <td>{"modality" in item ? <Modality type={item.modality} /> : item.user?.email ?? item.user?.name ?? "Каталог"}</td>
                <td>{item.sort_order}</td>
                <td><span className={`pill ${item.is_active ? "ok" : ""}`}>{item.is_active ? "На сайте" : "Скрыт"}</span></td>
                <td className="actions" onClick={(event) => event.stopPropagation()}>
                  <button className="icon-button" title="Быстрый просмотр" aria-label="Быстрый просмотр" onClick={() => setSelected(item)}>
                    <Icon name="eye" size={18} />
                  </button>
                  <EditLink href={href(item)} />
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td className="empty" colSpan={6}>{busy ? "Загрузка…" : "Ничего не найдено"}</td></tr>}
          </tbody>
        </table>
      </div>
      {selected && (
        <Preview title={selected.name} onClose={() => setSelected(null)}>
          <div className="split">
            <span className="plan">{category(selected)}</span>
            {"modality" in selected && <Modality type={selected.modality} />}
          </div>
          <Artwork image={selected.image} large />
          {"modality" in selected ? (
            <div className="detail"><b>Промпт · {selected.model}</b><p>{selected.prompt}</p></div>
          ) : (
            <>
              <div className="detail"><b>Описание</b><p>{selected.description}</p></div>
              <div className="detail"><b>Предыстория</b><p>{selected.backstory}</p></div>
              <div className="detail"><b>Базовый промпт</b><p>{selected.system_prompt}</p></div>
              <div className="detail"><b>Фото в контексте</b><p>{selected.use_reference ? "При каждом сообщении" : "Только обложка"}</p></div>
            </>
          )}
          <Link className="button" href={href(selected)}><Icon name="edit" size={16} />Редактировать</Link>
        </Preview>
      )}
    </>
  );
}
