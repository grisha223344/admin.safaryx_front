const time = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

const number = new Intl.NumberFormat("ru-RU");

export function formatWhen(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return time.format(date);
}

export function formatNumber(value: number): string {
  return number.format(value);
}

export const statusLabel: Record<string, string> = {
  pending: "В работе",
  completed: "Готово",
  failed: "Ошибка",
};

export const modalityLabel: Record<string, string> = {
  photo: "Фото",
  video: "Видео",
  text: "Текст",
};

export const planLabel: Record<string, string> = {
  base: "Базовый",
  lite: "Lite",
  pro: "Pro",
  max: "Max",
};

export const actionLabel: Record<string, string> = {
  "user.update": "Пользователь",
  "model.update": "Модель",
  "admin.create": "Администратор",
  "admin.update": "Администратор",
  "admin.delete": "Администратор",
  "content.template": "Шаблон",
  "content.story": "Персонаж",
  "content.character": "Персонаж",
};
