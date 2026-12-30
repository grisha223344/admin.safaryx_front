import Link from "next/link";
import { useState } from "react";
import { formatNumber, modalityLabel, statusLabel } from "@/lib/labels";
import type { PageMeta } from "@/lib/types";
import { Icon } from "./icon";

export function Brand() {
  return <span className="brand"><span className="brand-mark" aria-hidden="true" />Safary<span className="brand-x">x</span></span>;
}

export function Avatar({ name }: { name: string }) {
  const initial = name.trim().charAt(0).toUpperCase();
  return <span className={`avatar tint-${initial.charCodeAt(0) % 5}`} aria-hidden="true">{initial}</span>;
}

export function Identity({ name, email }: { name: string; email?: string | null }) {
  return (
    <div className="person">
      <Avatar name={name} />
      <span className="identity"><b>{name}</b>{email && <small>{email}</small>}</span>
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const tone = status === "completed" ? "ok" : status === "failed" ? "bad" : status === "pending" ? "warn" : "";
  return <span className={`pill ${tone}`}>{statusLabel[status] ?? status}</span>;
}

export function Modality({ type }: { type: string }) {
  return (
    <span className={`modality ${type}`}>
      <Icon name={type === "video" || type === "photo" ? type : "text"} size={17} />
      {modalityLabel[type] ?? type}
    </span>
  );
}

export function Search({ value, placeholder, onSearch }: {
  value: string;
  placeholder: string;
  onSearch: (value: string) => void;
}) {
  const [text, setText] = useState(value);
  return (
    <form className="search" onSubmit={(event) => {
      event.preventDefault();
      onSearch(text.trim());
    }}>
      <div className="filter-search">
        <Icon name="search" />
        <input className="field" placeholder={placeholder} aria-label={placeholder} value={text}
          onChange={(event) => {
            setText(event.target.value);
            if (!event.target.value) onSearch("");
          }} />
        {text && <button className="icon-button" type="button" aria-label="Очистить поиск" onClick={() => {
          setText("");
          onSearch("");
        }}><Icon name="close" size={16} /></button>}
      </div>
      <button className="button quiet" type="submit">Найти</button>
    </form>
  );
}

export function EditLink({ href }: { href: string }) {
  return <Link href={href} className="icon-button" title="Редактировать" aria-label="Редактировать"><Icon name="edit" size={17} /></Link>;
}

export function BackLink({ href, children }: { href: string; children: string }) {
  return <Link href={href} className="back"><Icon name="back" size={17} />{children}</Link>;
}

export function Pager({ meta, onPage }: { meta: PageMeta; onPage: (page: number) => void }) {
  if (meta.last_page <= 1) return null;
  return (
    <div className="pager">
      <span>Всего {formatNumber(meta.total)}</span>
      <button className="icon-button" aria-label="Предыдущая страница" disabled={meta.current_page <= 1} onClick={() => onPage(meta.current_page - 1)}>
        <Icon name="left" />
      </button>
      <span>{meta.current_page} / {meta.last_page}</span>
      <button className="icon-button" aria-label="Следующая страница" disabled={meta.current_page >= meta.last_page} onClick={() => onPage(meta.current_page + 1)}>
        <Icon name="right" />
      </button>
    </div>
  );
}
