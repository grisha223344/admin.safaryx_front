"use client";

import { use } from "react";
import { AdminForm } from "@/components/admin-form";
import { BackLink } from "@/components/bits";
import { useResource } from "@/lib/resources";
import type { Admin } from "@/lib/types";

export default function EditAdminPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, error } = useResource<{ data: Admin }>(`/admins/${id}`);
  if (error) return <><BackLink href="/admins">Администраторы</BackLink><p className="note">{error}</p></>;
  if (!data) return <p className="muted">Загрузка…</p>;
  return <AdminForm key={id} admin={data.data} />;
}
