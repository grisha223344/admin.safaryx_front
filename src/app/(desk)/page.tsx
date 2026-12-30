"use client";

import Link from "next/link";
import { GenerationTable } from "@/components/generation-table";
import { Icon } from "@/components/icon";
import { formatNumber } from "@/lib/labels";
import { useResource } from "@/lib/resources";
import type { Overview } from "@/lib/types";

const date = new Intl.DateTimeFormat("ru-RU", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export default function OverviewPage() {
  const { data, busy, error, refresh } = useResource<Overview>("/overview");
  const stats = data && [
    { label: "Пользователи", value: data.users, info: "+" + formatNumber(data.users_week) + " за 7 дней", icon: "users", href: "/users" },
    { label: "Генерации", value: data.generations, info: "+" + formatNumber(data.generations_today) + " сегодня", icon: "spark", href: "/generations" },
    { label: "Токены на счетах", value: data.balances, info: formatNumber(data.models_active) + " активных моделей", icon: "coins", href: "/models" },
    { label: "Ошибки", value: data.failed, info: formatNumber(data.pending) + " в работе", icon: "alert", href: "/generations?status=failed" },
  ] as const;

  return (
    <>
      <header className="hero">
        <h1>Обзор</h1>
        <div className="split">
          <Icon name="calendar" size={17} />
          <span>{date.format(new Date())}</span>
        </div>
        <button className="icon-button" disabled={busy} onClick={refresh} title="Обновить данные" aria-label="Обновить данные">
          <Icon name="refresh" />
        </button>
      </header>
      {error && <p className="note">{error}</p>}
      {busy && !data && <p className="muted">Загрузка…</p>}
      {data && (
        <>
          <section className="stats">
            {stats?.map(({ label, value, info, icon, href }) => (
              <Link key={label} href={href} className={`stat stat-${icon}`}>
                <span className="stat-label"><span className="stat-icon"><Icon name={icon} size={20} /></span>{label}</span>
                <strong>{formatNumber(value)}</strong>
                <span className="stat-info">{info}</span>
                <Icon name="arrow" size={17} />
              </Link>
            ))}
          </section>
          <section className="recent">
            <div className="page-head">
              <h2>Последние генерации</h2>
              <Link href="/generations" className="text-link">Все генерации <Icon name="arrow" size={17} /></Link>
            </div>
            <GenerationTable rows={data.recent} busy={busy} />
          </section>
        </>
      )}
    </>
  );
}
