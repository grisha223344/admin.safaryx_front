const TOKEN_KEY = "safaryx.admin.token";

export function apiBase(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8001";
}

export function adminToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function saveAdminToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAdminToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiError";
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = adminToken();
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${apiBase()}/api${path}`, { ...init, headers });
  } catch {
    throw new ApiError("Админка не ответила. Проверьте, что admin-api запущен.");
  }

  if (response.status === 401 && path !== "/login") {
    clearAdminToken();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("safaryx-admin-unauthorized"));
    }
    throw new ApiError("Нужно войти в админку.");
  }

  if (!response.ok) {
    throw new ApiError(await readError(response));
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

async function readError(response: Response): Promise<string> {
  const body = (await response.json().catch(() => null)) as {
    message?: string;
    errors?: Record<string, string[]>;
  } | null;
  const first = body?.errors ? Object.values(body.errors).flat()[0] : undefined;
  if (typeof first === "string" && first !== "") return first;
  if (typeof body?.message === "string" && body.message !== "" && !body.message.startsWith("The given data")) {
    return body.message;
  }
  return "Запрос не прошёл.";
}
