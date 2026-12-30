export type Admin = {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
};

export type Account = {
  id: number;
  name: string;
  email: string | null;
  plan: string;
  token_balance: number;
  email_verified_at: string | null;
  has_google: boolean;
  has_telegram: boolean;
  generations_count: number;
  created_at: string;
};

export type GenerationRow = {
  id: number;
  public_id: string;
  modality: string;
  prompt: string;
  status: string;
  error: string | null;
  result_url: string | null;
  text_preview: string | null;
  has_source: boolean;
  user: { id: number; name: string; email: string | null } | null;
  model: { id: number; name: string; slug: string } | null;
  created_at: string;
};

export type JournalRow = {
  id: number;
  action: string;
  subject_type: string | null;
  subject_id: number | null;
  summary: string;
  admin: { id: number; name: string; email: string } | null;
  created_at: string;
};

export type ContentTemplate = {
  id: number;
  slug: string;
  name: string;
  modality: string;
  collection: string;
  category: string;
  image: string;
  model: string;
  prompt: string;
  aspect_ratio: string | null;
  video_source: string | null;
  input_mode: "prompt" | "photo" | "photo_prompt";
  sort_order: number;
  is_active: boolean;
};

export type ChatCharacterRow = {
  id: number;
  user_id: number;
  user: { id: number; name: string; email: string | null } | null;
  name: string;
  persona: string;
  manner: string;
  rules: string | null;
};

export type ContentStory = {
  kind: "character" | "world";
  system_prompt: string;
  backstory: string;
  use_reference: boolean;
  id: number;
  slug: string;
  name: string;
  category: string;
  image: string;
  description: string;
  opening: string;
  sort_order: number;
  is_active: boolean;
  user?: { id: number; name: string; email: string | null } | null;
};

export type PageMeta = {
  current_page: number;
  last_page: number;
  total: number;
};

export type Overview = {
  users: number;
  users_week: number;
  generations: number;
  generations_today: number;
  failed: number;
  pending: number;
  completed: number;
  balances: number;
  models: number;
  models_active: number;
  recent: GenerationRow[];
};

export type ModelRates = {
  models: {
    slug: string;
    name: string;
    modality: string;
    provider: string;
    token_cost: number;
    pricing: {
      estimate: string;
      seconds?: number;
      quality?: Record<string, number>;
      comfy_per_thousand?: Record<string, number>;
      comfy_tokens_per_second?: Record<string, number>;
      resolution?: Record<string, number>;
    };
  }[];
  balance: { usd: number; credits: number } | null;
};
