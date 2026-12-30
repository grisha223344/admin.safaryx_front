"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BackLink } from "./bits";
import { Artwork } from "./preview";
import { api } from "@/lib/api";
import { storyCategories } from "@/lib/content-options";
import type { ContentStory } from "@/lib/types";

const blank: Omit<ContentStory, "id"> = {
  slug: "",
  name: "",
  category: "life",
  image: "",
  kind: "character",
  use_reference: true,
  system_prompt: "",
  backstory: "",
  description: "",
  opening: "",
  sort_order: 0,
  is_active: true,
};

export function StoryForm({ story }: { story?: ContentStory }) {
  const router = useRouter();
  const search = useSearchParams();
  const list = "/content/stories" + (search.size ? "?" + search : "");
  const [draft, setDraft] = useState(story ?? blank);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function chooseFile(next: File | null) {
    setFile(next);
    setPreview(next ? URL.createObjectURL(next) : "");
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const body = new FormData();
      for (const [key, value] of Object.entries(draft)) {
        if (typeof value === "boolean") body.set(key, value ? "1" : "0");
        else if (typeof value === "string" || typeof value === "number") body.set(key, String(value));
      }
      if (file) body.set("image_file", file);
      if (story) body.set("_method", "PATCH");
      await api(story ? `/content/stories/${story.id}` : "/content/stories", { method: "POST", body });
      router.replace(list);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Не удалось сохранить персонажа.");
      setPending(false);
    }
  }

  async function remove() {
    if (!story || !window.confirm(`Удалить «${story.name}»?`)) return;
    setPending(true);
    setError("");
    try {
      await api(`/content/stories/${story.id}`, { method: "DELETE" });
      router.replace(list);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Не удалось удалить персонажа.");
      setPending(false);
    }
  }

  return (
    <>
      <BackLink href={list}>Персонажи и миры</BackLink>
      <header className="page-head">
        <div>
          <h1>{story ? "Редактирование" : "Новый персонаж или мир"}</h1>
          <p>{story ? story.name : "Каталог и чат"}</p>
        </div>
      </header>
      {error ? <p className="note" role="alert">{error}</p> : null}
      <form className="editor" onSubmit={(event) => void save(event)}>
        <div className="editor-grid">
          <label>Название<input className="field" required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
          <label>Адрес<input className="field" required value={draft.slug} pattern="[a-z0-9]+(-[a-z0-9]+)*" onChange={(event) => setDraft({ ...draft, slug: event.target.value })} /></label>
          <label>Тип
            <select className="select" value={draft.kind} onChange={(event) => {
              const kind = event.target.value === "world" ? "world" : "character";
              setDraft({ ...draft, kind, use_reference: kind === "character" });
            }}>
              <option value="character">Персонаж</option>
              <option value="world">Мир</option>
            </select>
          </label>
          <label>Категория<input className="field" list="story-categories" required value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} /></label>
          <datalist id="story-categories">{storyCategories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</datalist>
          <label>Порядок<input className="field" type="number" min={0} required value={draft.sort_order} onChange={(event) => setDraft({ ...draft, sort_order: Number(event.target.value) })} /></label>
          <div className="wide story-image">
            <Artwork key={file ? preview : draft.image} image={file ? preview : draft.image} />
            <div>
              <label>Обложка<input className="field" placeholder="/creative/portrait.webp" required={draft.use_reference && !file} disabled={Boolean(file)} value={draft.image} onChange={(event) => setDraft({ ...draft, image: event.target.value })} /></label>
              <label>Загрузить фото<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => chooseFile(event.target.files?.[0] ?? null)} /></label>
              <label className="check"><input type="checkbox" checked={draft.use_reference} onChange={(event) => setDraft({ ...draft, use_reference: event.target.checked })} />Передавать фото модели при каждом сообщении и генерации изображения</label>
            </div>
          </div>
          <label className="wide">Описание для карточки<textarea className="field" maxLength={500} required value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label>
          <label className="wide">Предыстория для пользователя
            <textarea className="field" required maxLength={4000} placeholder="Что произошло до начала разговора? Этот текст увидит пользователь при выборе карточки." value={draft.backstory} onChange={(event) => setDraft({ ...draft, backstory: event.target.value })} />
          </label>
          <label className="wide">Базовый промпт для модели
            <textarea className="field" required maxLength={4000} rows={6} placeholder="Опишите роль, характер, правила мира и стиль ответов. Промпт скрыт от пользователя." value={draft.system_prompt} onChange={(event) => setDraft({ ...draft, system_prompt: event.target.value })} />
          </label>
        </div>
        <label className="check"><input type="checkbox" checked={draft.is_active} onChange={(event) => setDraft({ ...draft, is_active: event.target.checked })} />Показывать на сайте</label>
        <div className="editor-actions">
          {story ? <button className="button ghost danger" type="button" disabled={pending} onClick={() => void remove()}>Удалить</button> : null}
          <div className="split">
            <button className="button quiet" type="button" disabled={pending} onClick={() => router.replace(list)}>Отмена</button>
            <button className="button" type="submit" disabled={pending}>{pending ? "Сохраняем…" : "Сохранить"}</button>
          </div>
        </div>
      </form>
    </>
  );
}
