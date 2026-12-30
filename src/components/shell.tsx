"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { api, clearAdminToken } from "@/lib/api";
import type { Admin } from "@/lib/types";
import { Icon } from "./icon";
import { Avatar, Brand } from "./bits";

const groups = [
  ["Управление", [
    ["/", "Обзор", "overview"],
    ["/users", "Пользователи", "users"],
    ["/generations", "Генерации", "spark"],
    ["/models", "Модели и цены", "cube"],
  ]],
  ["Контент", [
    ["/content/stories", "Персонажи и миры", "character"],
    ["/content/templates", "Шаблоны", "layers"],
  ]],
  ["Система", [
    ["/admins", "Администраторы", "shield"],
    ["/journal", "Журнал", "journal"],
  ]],
] as const;

const SessionContext = createContext<{ admin: Admin; setAdmin: (admin: Admin) => void } | null>(null);

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error("Сессия админки ещё не открыта.");
  return session;
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState<Admin | null>(null);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let active = true;
    function leave() {
      router.replace("/login");
    }
    api<{ data: Admin }>("/me")
      .then(({ data }) => { if (active) setAdmin(data); })
      .catch(() => { if (active) leave(); });
    window.addEventListener("safaryx-admin-unauthorized", leave);
    return () => {
      active = false;
      window.removeEventListener("safaryx-admin-unauthorized", leave);
    };
  }, [router]);

  async function logout() {
    await api("/logout", { method: "POST" }).catch(() => undefined);
    clearAdminToken();
    router.replace("/login");
  }

  if (!admin) return <div className="boot"><Brand /></div>;

  const navigation = (
    <>
      <div className="side-head">
        <Link href="/" onClick={() => menu.current?.close()}><Brand /></Link>
        <button className="icon-button mobile" aria-label="Закрыть меню" onClick={() => menu.current?.close()}>
          <Icon name="close" />
        </button>
      </div>
      <nav aria-label="Разделы админки">
        {groups.map(([group, links]) => (
          <section key={group}>
            <h2>{group}</h2>
            {links.map(([href, label, icon]) => (
              <Link key={href} href={href} onClick={() => menu.current?.close()}
                aria-current={pathname === href || pathname.startsWith(href + "/") ? "page" : undefined}>
                <Icon name={icon} size={20} />{label}
              </Link>
            ))}
          </section>
        ))}
      </nav>
      <div className="side-foot">
        <Link href={`/admins/${admin.id}`} onClick={() => menu.current?.close()}>
          <Avatar name={admin.name} />
          <span className="identity"><b>{admin.name}</b><small>{admin.email}</small></span>
        </Link>
        <button className="icon-button" title="Выйти" aria-label="Выйти" onClick={() => void logout()}>
          <Icon name="logout" />
        </button>
      </div>
    </>
  );

  return (
    <SessionContext.Provider value={{ admin, setAdmin }}>
      <div className="shell">
        <aside className="side desktop">{navigation}</aside>
        <header className="mobile-bar">
          <Link href="/"><Brand /></Link>
          <button className="icon-button" aria-label="Открыть меню" onClick={() => menu.current?.showModal()}>
            <Icon name="menu" size={23} />
          </button>
        </header>
        <dialog ref={menu} className="side mobile-menu" aria-label="Навигация"
          onClick={(event) => { if (event.target === menu.current) menu.current.close(); }}>
          <div className="menu-body">{navigation}</div>
        </dialog>
        <main className="main">{children}</main>
      </div>
    </SessionContext.Provider>
  );
}
