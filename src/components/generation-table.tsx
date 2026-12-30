import { useState } from "react";
import { formatWhen } from "@/lib/labels";
import { useResource } from "@/lib/resources";
import type { GenerationRow } from "@/lib/types";
import { Identity, Modality, StatusPill } from "./bits";
import { Icon } from "./icon";
import { Preview } from "./preview";

function ResultThumbnail({ item }: { item: GenerationRow }) {
  const [unavailable, setUnavailable] = useState(false);
  const url = item.result_url;
  if (item.text_preview) {
    return <span className="text-thumbnail" title={item.text_preview}>{item.text_preview}</span>;
  }
  if (!url || unavailable) {
    return <span className="artwork missing" aria-label="Нет превью">
      <Icon name={item.modality === "text" ? "text" : item.modality === "video" ? "video" : "photo"} />
    </span>;
  }
  if (item.modality === "video" && /\.(mp4|webm|mov)(?:$|\?)/i.test(url)) {
    return <video className="artwork" src={url + "#t=0.1"} muted playsInline preload="metadata"
      aria-label="Первый кадр видео" onError={() => setUnavailable(true)} />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="artwork" src={url} alt="Превью результата" loading="lazy"
      onError={() => setUnavailable(true)} />
  );
}

function GenerationPreview({ row, onClose }: { row: GenerationRow; onClose: () => void }) {
  const { data, error, busy } = useResource<{ data: GenerationRow; result_text?: string }>(`/generations/${row.id}`);
  const item = data?.data ?? row;
  const url = item.result_url;
  return (
    <Preview title={item.model?.name ?? "Генерация"} onClose={onClose}>
      <div className="split">
        <StatusPill status={item.status} />
        <Modality type={item.modality} />
        <span className="muted">{formatWhen(item.created_at)}</span>
      </div>
      {item.user && <Identity {...item.user} />}
      <div className="detail"><b>Промпт</b><p>{item.prompt}</p></div>
      {item.error && <p className="note">{item.error}</p>}
      {error && <p className="note">{error}</p>}
      {busy && <p className="muted">Загружаем результат…</p>}
      {data?.result_text && <div className="detail"><b>Результат</b><p>{data.result_text}</p></div>}
      {url && (
        <div className="detail">
          {/\.(mp4|webm|mov)(?:$|\?)/i.test(url) ? (
            <video className="preview" src={url} controls playsInline preload="metadata" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="preview" src={url} alt="Результат генерации" />
          )}
          <a className="text-link" href={url} target="_blank" rel="noreferrer">Открыть файл <Icon name="arrow" size={16} /></a>
        </div>
      )}
      <small className="muted">{item.public_id}</small>
    </Preview>
  );
}

export function GenerationTable({ rows, busy }: { rows: GenerationRow[]; busy: boolean }) {
  const [selected, setSelected] = useState<GenerationRow | null>(null);
  return (
    <>
      <div className="table-wrap">
        <table className="generations">
          <thead>
            <tr>
              <th>Превью</th>
              <th>Пользователь</th>
              <th>Модель</th>
              <th>Тип</th>
              <th>Промпт</th>
              <th>Статус</th>
              <th>Дата</th>
              <th aria-label="Просмотр" />
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.id} onClick={() => setSelected(item)}>
                <td><ResultThumbnail key={item.result_url} item={item} /></td>
                <td>{item.user ? <Identity {...item.user} /> : "—"}</td>
                <td><b>{item.model?.name ?? "—"}</b></td>
                <td><Modality type={item.modality} /></td>
                <td className="clip">{item.prompt}</td>
                <td><StatusPill status={item.status} /></td>
                <td className="date">{formatWhen(item.created_at)}</td>
                <td className="actions">
                  <button className="icon-button" aria-label="Посмотреть генерацию" title="Быстрый просмотр">
                    <Icon name="eye" size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td className="empty" colSpan={8}>{busy ? "Загрузка…" : "Генераций нет"}</td></tr>}
          </tbody>
        </table>
      </div>
      {selected && <GenerationPreview row={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
