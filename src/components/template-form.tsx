"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BackLink } from "./bits";
import { Artwork } from "./preview";
import { api } from "@/lib/api";
import { templateCategories } from "@/lib/content-options";
import type { ContentTemplate, ModelRates } from "@/lib/types";

const blank = {
  slug: "",
  name: "",
  modality: "photo",
  collection: "personal",
  category: "portraits",
  image: "/creative/portrait.webp",
  model: "seedream",
  prompt: "",
  aspect_ratio: "",
  input_mode: "prompt" as const,
  sort_order: 0,
  is_active: true,
};

type Draft = Omit<ContentTemplate, "id" | "aspect_ratio" | "video_source"> & {
  aspect_ratio: string;
};

export function TemplateForm({ template }: { template?: ContentTemplate }) {
  const router = useRouter();
  const search = useSearchParams();
  const list = "/content/templates" + (search.size ? "?" + search : "");
  const [draft, setDraft] = useState<Draft>(template ? {
    slug: template.slug,
    name: template.name,
    modality: template.modality,
    collection: template.collection,
    category: template.category,
    image: template.image,
    model: template.model,
    prompt: template.prompt,
    sort_order: template.sort_order,
    is_active: template.is_active,
    aspect_ratio: template.aspect_ratio ?? "",
    input_mode: template.input_mode ?? (template.video_source === "reference" ? "photo_prompt" : "prompt"),
  } : blank);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [models, setModels] = useState<ModelRates["models"]>([]);
  useEffect(() => {
    api<ModelRates>("/models?balance=0").then(({ models }) => setModels(models))
      .catch((caught: Error) => setError(caught.message));
  }, []);

  const options = models.filter((model) => model.modality === draft.modality);
  const selected = options.find((model) => model.slug === draft.model);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!selected) {
      setError("Выберите модель для шаблона.");
      return;
    }
    setPending(true);
    setError("");
    const payload = {
      ...draft,
      aspect_ratio: draft.aspect_ratio || null,
    };
    try {
      if (template) {
        await api(`/content/templates/${template.id}`, { method: "PATCH", body: JSON.stringify(payload) });
      } else {
        await api("/content/templates", { method: "POST", body: JSON.stringify(payload) });
      }
      router.replace(list);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Не удалось сохранить шаблон.");
      setPending(false);
    }
  }

  async function remove() {
    if (!template || !window.confirm(`Удалить шаблон «${template.name}»?`)) return;
    setPending(true);
    setError("");
    try {
      await api(`/content/templates/${template.id}`, { method: "DELETE" });
      router.replace(list);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Не удалось удалить шаблон.");
      setPending(false);
    }
  }

  return (
    <>
      <BackLink href={list}>Шаблоны</BackLink>
      <header className="page-head">
        <div>
          <h1>{template ? "Шаблон" : "Новый шаблон"}</h1>
          <p>{template ? template.name : "Студия"}</p>
        </div>
      </header>
      {error ? <p className="note" role="alert">{error}</p> : null}
      <form className="editor" onSubmit={(event) => void save(event)}>
        <div className="editor-grid">
          <label>Название<input className="field" required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
          <label>Адрес<input className="field" required value={draft.slug} pattern="[a-z0-9]+(-[a-z0-9]+)*" onChange={(event) => setDraft({ ...draft, slug: event.target.value })} /></label>
          <label>Тип<select className="select" value={draft.modality} onChange={(event) => setDraft({ ...draft, modality: event.target.value, input_mode: "prompt", model: models.find((model) => model.modality === event.target.value)?.slug ?? "" })}><option value="photo">Фото</option><option value="video">Видео</option><option value="text">Текст</option></select></label>
          <label>Подборка<select className="select" value={draft.collection} onChange={(event) => setDraft({ ...draft, collection: event.target.value })}><option value="personal">Для себя</option><option value="business">Для бизнеса</option></select></label>
          <label>Категория<input className="field" list="template-categories" required value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} /></label>
          <datalist id="template-categories">{templateCategories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</datalist>
          <div className="template-model">
            <span>Модель</span>
            <details onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
            }} onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.currentTarget.open = false;
                event.currentTarget.querySelector("summary")?.focus();
              }
            }}>
              <summary className="select">{selected?.name ?? "Выберите модель"}</summary>
              <div>
                {options.map((model) => (
                  <button type="button" key={model.slug} aria-pressed={model.slug === draft.model}
                    onClick={(event) => {
                      setDraft({ ...draft, model: model.slug });
                      const picker = event.currentTarget.closest("details");
                      if (picker) {
                        picker.open = false;
                        picker.querySelector("summary")?.focus();
                      }
                    }}>
                    {model.name}
                    <small>{model.modality === "text" ? model.token_cost + " кредита за ответ" : "от " + model.token_cost + " кредитов"}</small>
                  </button>
                ))}
              </div>
            </details>
          </div>
          <label>Порядок<input className="field" type="number" min={0} required value={draft.sort_order} onChange={(event) => setDraft({ ...draft, sort_order: Number(event.target.value) })} /></label>
          <label>Формат<input className="field" value={draft.aspect_ratio} placeholder="3:4" onChange={(event) => setDraft({ ...draft, aspect_ratio: event.target.value })} /></label>
          <div className="wide image-field">
            <Artwork key={draft.image} image={draft.image} />
            <label>Картинка<input className="field" required value={draft.image} onChange={(event) => setDraft({ ...draft, image: event.target.value })} /></label>
          </div>
          {draft.modality !== "text" && <label>Что нужно от пользователя
            <select className="select" value={draft.input_mode} onChange={(event) => setDraft({ ...draft, input_mode: event.target.value as Draft["input_mode"] })}>
              <option value="prompt">Только промпт</option>
              <option value="photo_prompt">Фото и промпт</option>
              <option value="photo">Только фото</option>
            </select>
          </label>}
          <label className="wide">{draft.input_mode === "photo" ? "Скрытый промпт для обработки фото" : "Промпт для редактирования в студии"}<textarea className="field" required value={draft.prompt} onChange={(event) => setDraft({ ...draft, prompt: event.target.value })} /></label>
        </div>
        <label className="check"><input type="checkbox" checked={draft.is_active} onChange={(event) => setDraft({ ...draft, is_active: event.target.checked })} />Показывать на сайте</label>
        <div className="editor-actions">
          {template ? <button className="button ghost danger" type="button" disabled={pending} onClick={() => void remove()}>Удалить</button> : null}
          <div className="split">
            <button className="button quiet" type="button" disabled={pending} onClick={() => router.replace(list)}>Отмена</button>
            <button className="button" type="submit" disabled={pending}>{pending ? "Сохраняем…" : "Сохранить"}</button>
          </div>
        </div>
      </form>
    </>
  );
}
