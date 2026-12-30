export const storyCategories = [
  ["anime", "Аниме"],
  ["future", "Будущее"],
  ["fantasy", "Фэнтези"],
  ["alternate", "Другие правила"],
  ["mystery", "Тайны"],
  ["life", "Город и быт"],
] as const;

export const templateCategories = [
  ["portraits", "Портреты"],
  ["fashion", "Мода и стиль"],
  ["family", "Семья и отношения"],
  ["holidays", "Праздники"],
  ["travel", "Путешествия"],
  ["pets", "Питомцы"],
  ["products", "Реклама товаров"],
  ["food", "Еда и напитки"],
  ["interior", "Интерьеры и недвижимость"],
  ["cinema", "Кино и движение"],
  ["fantasy", "Арт и фантастика"],
] as const;

export function optionLabel(options: readonly (readonly [string, string])[], value: string): string {
  return options.find(([key]) => key === value)?.[1] ?? value;
}
