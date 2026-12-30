"use client";

import { use } from "react";
import { StoryForm } from "@/components/story-form";
import { useResource } from "@/lib/resources";
import type { ContentStory } from "@/lib/types";

export default function EditStoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, error } = useResource<{ data: ContentStory }>(`/content/stories/${id}`);
  if (error) return <p className="note">{error}</p>;
  if (!data) return <p className="muted">Загрузка…</p>;
  return <StoryForm key={id} story={data.data} />;
}
