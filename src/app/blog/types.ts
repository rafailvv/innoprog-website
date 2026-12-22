export type ArticleInline = string | { type: "link" | "download"; text: string; href: string } | { type: "strong" | "code"; text: string };

export type ArticleBlock =
  | { type: "paragraph"; text: string; inline?: ArticleInline[] }
  | { type: "subheading"; text: string }
  | { type: "figure"; src: string; alt: string; width: number; height: number; caption?: string; expandable?: boolean }
  | { type: "billDemo" }
  | { type: "aiDemo"; caption: string }
  | { type: "signIn"; caption: string }
  | { type: "links"; items: { text: string; href: string }[] }
  | { type: "list"; ordered?: boolean; items: string[] }
  | { type: "table"; caption: string; columns: string[]; rows: string[][] }
  | { type: "code"; language: "python" | "sql" | "html" | "text"; caption: string; code: string }
  | { type: "note"; title: string; text: string };

export type BlogArticle = {
  slug: string;
  author?: "pavel-krotov" | "artemy-korolev";
  title: string;
  seoTitle: string;
  description: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  updatedAt?: string;
  ogImage?: string;
  hero: { src: string; alt: string; width: number; height: number };
  introduction: string[];
  demo?: "schedule";
  sections: { id: string; title: string; blocks: ArticleBlock[] }[];
  faq: { question: string; answer: string }[];
  sources: { title: string; url: string }[];
  course: { label: string; href: "/frontend-developer-course" | "/python-course" | "/data-science-course" | "/data-analyst-course" | "/ml-engineer-course" | "/children#professions" | "/children/courses/python" | "/children/courses/oge-informatics" | "/children/courses/olympiad-programming"; description: string };
};
