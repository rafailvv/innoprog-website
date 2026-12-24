import { installPythonArticle } from "./articles/kak-ustanovit-python";
import { pythonProjectsArticle } from "./articles/proekty-na-python-dlya-shkolnikov";
import { ogeArticle } from "./articles/oge-python";
import { olympiadArticle } from "./articles/first-olympiad";
import { vibeArticle } from "./articles/vibe-coding";
import { scheduleArticle } from "./articles/js-schedule";
import { analystOrDataScientistArticle } from "./articles/analyst-or-data-scientist";
import { pythonOrFrontendArticle } from "./articles/python-or-frontend";
import { chooseProgrammingChildArticle } from "./articles/choose-programming-child";
import { pythonArticle } from "./articles/python";
import { dataScienceArticle } from "./articles/data-science";
import { productAnalyticsArticle } from "./articles/product-analytics";
import { dataScientistOrMlEngineerArticle } from "./articles/data-scientist-or-ml-engineer";
import type { BlogArticle } from "./types";

export const BLOG_ARTICLES: readonly BlogArticle[] = [
  installPythonArticle,
  pythonProjectsArticle,
  ogeArticle,
  olympiadArticle,
  vibeArticle,
  scheduleArticle,
  pythonOrFrontendArticle,
  pythonArticle,
  dataScienceArticle,
  analystOrDataScientistArticle,
  productAnalyticsArticle,
  dataScientistOrMlEngineerArticle,
  chooseProgrammingChildArticle,
];
export const BLOG_TITLE = "Программирование и работа с данными";
export const BLOG_DESCRIPTION = "Статьи ИННОПРОГ о программировании и данных: Python, frontend, аналитика, Data Science, выбор курса взрослому и ребёнку, планы обучения и проекты.";

const BLOG_AUTHOR = {
  id: "rafail-venediktov",
  name: "Рафаил Венедиктов",
  role: "Основатель INNOPROG",
  detail: "экс-преподаватель Университета Иннополис",
  portrait: "/children/school/rafael-portrait-v1-480.webp",
  background: "M.Sc. Computer Science, Университет Пассау (Германия)",
  attributionUpdatedAt: "2026-12-12",
} as const;

const pavelKrotov = {
  id: "pavel-krotov",
  name: "Павел Кротов",
  role: "Преподаватель INNOPROG",
  detail: "Python-разработчик в «Купере»",
  portrait: "/children/school/pavel.webp",
  background: "Полуфиналист ICPC, сдал ЕГЭ по информатике на 96 баллов",
  attributionUpdatedAt: "2026-12-16",
} as const;

const artemyKorolev = {
  id: "artemy-korolev",
  name: "Артемий Королев",
  role: "Преподаватель INNOPROG",
  detail: "Python-разработчик",
  portrait: "/blog/images/artemy-korolev.webp",
  background: "Руководитель преподавательского состава",
  attributionUpdatedAt: "2026-12-24",
} as const;

export function articleAuthor(article: BlogArticle) {
  if (article.author === "artemy-korolev") return artemyKorolev;
  return article.author === "pavel-krotov" ? pavelKrotov : BLOG_AUTHOR;
}

export function articleModifiedAt(article: BlogArticle) {
  const { attributionUpdatedAt } = articleAuthor(article);
  const contentDate = article.updatedAt ?? article.publishedAt;
  return contentDate > attributionUpdatedAt ? contentDate : attributionUpdatedAt;
}

export function findArticle(slug: string) {
  return BLOG_ARTICLES.find((article) => article.slug === slug);
}

export function readingMinutes(article: BlogArticle) {
  const text = [
    ...article.introduction,
    ...article.sections.flatMap((section) => section.blocks.map((block) => {
      if (block.type === "paragraph" || block.type === "note" || block.type === "subheading") return block.text;
      if (block.type === "billDemo") return "";
      if (block.type === "figure" || block.type === "aiDemo" || block.type === "signIn") return block.caption ?? "";
      if (block.type === "links") return block.items.map((item) => item.text).join(" ");
      if (block.type === "list") return block.items.join(" ");
      if (block.type === "table") return block.rows.flat().join(" ");
      return block.code;
    })),
    ...article.faq.map((entry) => entry.answer),
  ].join(" ");
  return Math.max(1, Math.ceil(text.split(/\s+/).length / 180));
}

export function articleDate(date: string) {
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Moscow" }).format(new Date(`${date}T12:00:00+03:00`)).replace(/\sг\.$/, "");
}

export function articleCountLabel(count: number) {
  const last = count % 10, lastTwo = count % 100;
  const noun = lastTwo >= 11 && lastTwo <= 14 ? "статей" : last === 1 ? "статья" : last >= 2 && last <= 4 ? "статьи" : "статей";
  return `${count} ${noun}`;
}

const recommendations = new Map<BlogArticle, BlogArticle[]>([
  [installPythonArticle, [pythonProjectsArticle, pythonArticle, ogeArticle]],
  [pythonProjectsArticle, [installPythonArticle, chooseProgrammingChildArticle, scheduleArticle]],
  [ogeArticle, [olympiadArticle, chooseProgrammingChildArticle, pythonArticle]],
  [olympiadArticle, [ogeArticle, pythonArticle, chooseProgrammingChildArticle]],
  [vibeArticle, [scheduleArticle, installPythonArticle, pythonProjectsArticle]],
  [scheduleArticle, [pythonOrFrontendArticle, pythonArticle, chooseProgrammingChildArticle]],
  [dataScientistOrMlEngineerArticle, [dataScienceArticle, analystOrDataScientistArticle, pythonArticle]],
  [pythonArticle, [installPythonArticle, vibeArticle, pythonOrFrontendArticle]],
  [dataScienceArticle, [analystOrDataScientistArticle, dataScientistOrMlEngineerArticle, pythonArticle]],
  [productAnalyticsArticle, [analystOrDataScientistArticle, dataScienceArticle, pythonArticle]],
  [analystOrDataScientistArticle, [productAnalyticsArticle, dataScienceArticle, dataScientistOrMlEngineerArticle]],
  [pythonOrFrontendArticle, [pythonArticle, scheduleArticle, chooseProgrammingChildArticle]],
  [chooseProgrammingChildArticle, [pythonProjectsArticle, olympiadArticle, pythonOrFrontendArticle]],
]);

export function relatedArticles(article: BlogArticle) {
  return recommendations.get(article) ?? BLOG_ARTICLES.filter(entry => entry.slug !== article.slug).slice(0, 3);
}
