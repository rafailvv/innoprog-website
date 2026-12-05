export const storySlugs = ["amir", "eldar", "almaz"] as const;
export const storyTitles = [
  "От школьной информатики — к собственному Telegram-боту",
  "Мечта создать свою игру начинается с первых строк кода",
  "Первый Telegram-бот помогает семейному бизнесу",
] as const;
export const storySeo = [
  { title: "Как Амир, 15 лет, создал Telegram-бота на Python", description: "История Амира об обучении Python в ИННОПРОГ: от школьной информатики до Telegram-бота для анонимного общения. Полный отзыв и пять фотографий ученика и проектов." },
  { title: "Эльдар, 13 лет: первые шаги к созданию своей игры", description: "Эльдар рассказывает, как учится программировать в ИННОПРОГ ради мечты создать игру: первые задачи, работа с Python и результаты. Полный отзыв и фото." },
  { title: "Бот для заказов чак-чака: проект Алмаза, 12 лет", description: "История Алмаза об обучении Python в ИННОПРОГ: первый Telegram-бот принимает заказы на чак-чак в магазине мамы. Отзыв ученика и шесть фотографий проектов." },
] as const;

export const storyOgVersions = { amir: 1, eldar: 2, almaz: 1 } as const;


export function storyPortraitSrcSet(index: number) {
  const base = `/children/school/review-${index + 1}-photo-v1`;
  return `${base}-480.avif 480w, ${base}-700.avif 700w` + (index === 1 ? `, ${base}-995.avif 995w` : "");
}
