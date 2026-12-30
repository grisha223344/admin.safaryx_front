"use client";

import { use } from "react";
import { TemplateForm } from "@/components/template-form";
import { useResource } from "@/lib/resources";
import type { ContentTemplate } from "@/lib/types";

export default function EditTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, error } = useResource<{ data: ContentTemplate }>(`/content/templates/${id}`);
  if (error) return <p className="note">{error}</p>;
  if (!data) return <p className="muted">Загрузка…</p>;
  return <TemplateForm key={id} template={data.data} />;
}
