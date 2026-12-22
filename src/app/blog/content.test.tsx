import { collections } from "../olympiads/collections";
import { statSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BLOG_ARTICLES, articleCountLabel, articleModifiedAt, readingMinutes } from "./data";
import { articleFaqJsonLd, articleJsonLd, articleMetadata } from "./metadata";
import { ArticleBody } from "./ArticleBody";
import BlogPage from "./page";
import ArticlePage from "./[slug]/page";
import sitemap from "../sitemap";
import { catalog } from "../olympiads/catalog";

function expectedAuthor(slug: string) {
  if (["kak-ustanovit-python", "proekty-na-python-dlya-shkolnikov"].includes(slug)) return "Артемий Королев";
  return ["python-dlya-oge-po-informatike", "pervaya-olimpiada-po-programmirovaniyu"].includes(slug)
    ? "Павел Кротов" : "Рафаил Венедиктов";
}

describe("published blog contracts", () => {
  it("exposes thirteen distinct articles and all canonical sitemap URLs", () => {
    expect(BLOG_ARTICLES).toHaveLength(13);
    for (const field of ["slug", "seoTitle", "description"] as const) {
      expect(new Set(BLOG_ARTICLES.map(article => article[field])).size).toBe(BLOG_ARTICLES.length);
    }
    const routes = sitemap();
    expect(routes).toHaveLength(45 + BLOG_ARTICLES.length + catalog.length + collections.length);
    expect(new Set(routes.map(route => route.url)).size).toBe(routes.length);
    expect(routes.some(route => route.url.endsWith("/contacts"))).toBe(true);
    for (const article of BLOG_ARTICLES) {
      expect(routes.find(route => route.url.endsWith(`/blog/${article.slug}`))?.lastModified).toEqual(new Date(`${articleModifiedAt(article)}T00:00:00.000Z`));
    }
  });
  it.each(BLOG_ARTICLES)("keeps dates, FAQ and OG consistent for $slug", article => {
    const schema = articleJsonLd(article);
    expect(schema.datePublished).toBe(article.publishedAt);
    expect(schema.dateModified).toBe(articleModifiedAt(article));
    expect(schema.author).toMatchObject({
      "@type": "Person",
      name: expectedAuthor(article.slug),
      url: `https://innoprog.ru/blog/${article.slug}#article-author`,
    });
    const metadata = articleMetadata(article);
    expect(metadata.authors).toEqual([{ name: expectedAuthor(article.slug), url: schema.author.url }]);
    expect(metadata.openGraph).toMatchObject({publishedTime: article.publishedAt, modifiedTime: schema.dateModified});
    const faq = articleFaqJsonLd(article);
    expect(faq.mainEntity.map(item => [item.name, item.acceptedAnswer.text])).toEqual(article.faq.map(item => [item.question, item.answer]));
    expect(readingMinutes(article)).toBeGreaterThan(1);
    expect(new Set(article.sections.map(section => section.id)).size).toBe(article.sections.length);
    if (article.publishedAt === "2026-10-19") {
      expect(article.sections.length).toBeGreaterThanOrEqual(5);
      expect(article.sections.length).toBeLessThanOrEqual(7);
      expect(article.sections.some(section => section.blocks.some(block => block.type === "table"))).toBe(true);
      expect(article.faq.length).toBeGreaterThanOrEqual(3);
      expect(article.faq.length).toBeLessThanOrEqual(4);
      expect(article.ogImage).toBeTruthy();
    } else if (article.publishedAt === "2026-10-16") {
      expect(article.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(article.updatedAt! > article.publishedAt).toBe(true);
    }
  });
  it("uses individual article covers and social previews", () => {
    expect(new Set(BLOG_ARTICLES.map(article => article.hero.src)).size).toBe(BLOG_ARTICLES.length);
    const socialImages = BLOG_ARTICLES.map(article => articleMetadata(article).openGraph?.images);
    expect(new Set(socialImages.map(images => JSON.stringify(images))).size).toBe(BLOG_ARTICLES.length);
  });
  it("loads one high-priority cover and ships bounded responsive images for every page", async () => {
    const pages = [<BlogPage />, ...await Promise.all(BLOG_ARTICLES.map(({ slug }) =>
      ArticlePage({ params: Promise.resolve({ slug }) })
    ))];
    for (const page of pages) {
      const doc = new DOMParser().parseFromString(renderToStaticMarkup(page), "text/html");
      const preload = doc.querySelector('link[as="image"][type="image/avif"]');
      const pictures = Array.from(doc.querySelectorAll("main article picture"));
      expect(pictures.length).toBeGreaterThan(0);
      pictures.forEach((picture, index) => {
        const source = picture.querySelector('source[type="image/avif"]')!;
        const img = picture.querySelector("img")!;
        expect(img.loading || img.getAttribute("loading")).toBe(index === 0 ? "eager" : "lazy");
        if (index === 0) {
          expect(preload?.getAttribute("imagesrcset")).toBe(source.getAttribute("srcset"));
          expect(preload?.getAttribute("imagesizes")).toBe(source.getAttribute("sizes"));
        }
        const variants = source.getAttribute("srcset")!.split(", ");
        expect(variants.length).toBeGreaterThan(1);
        for (const variant of variants) {
          const [url] = variant.split(" ");
          expect(statSync(url.startsWith("/src/") ? url.slice(1) : `public${url}`).size).toBeLessThan(80 * 1024);
        }
      });
    }
  });
  it("renders one complete HTML example with highlighted markup, styles and script", () => {
    const article = BLOG_ARTICLES.find(entry => entry.slug === "filtr-raspisaniya-javascript")!;
    const blocks = article.sections.flatMap(section => section.blocks);
    const examples = blocks.filter(block => block.type === "code" && block.language === "html");
    expect(examples).toHaveLength(1);
    const html = renderToStaticMarkup(<ArticleBody block={examples[0]} />);
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.querySelector("script")).toBeNull();
    expect(doc.querySelector("pre code")?.textContent).toMatch(/^<!doctype html>[\s\S]*<\/html>$/);
    for (const token of ["tag", "attr-name", "property", "keyword"]) {
      expect(doc.querySelector(`.token.${token}`)).not.toBeNull();
    }
  });
  it.each([
    ["kak-ustanovit-python", "proekty-na-python-dlya-shkolnikov#telegram", "Запуск калькулятора", 6],
    ["proekty-na-python-dlya-shkolnikov", "kak-ustanovit-python", "Как проверить свой проект", 0],
  ] as const)("connects the Python lessons, practice and children's course on %s", async (slug, other, task, examples) => {
    const html = renderToStaticMarkup(await ArticlePage({ params: Promise.resolve({ slug }) }));
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.querySelector("main article p a[href='/blog/" + other + "']")).toBeTruthy();
    expect(doc.querySelector("#practice")?.textContent).toContain(task);
    expect(doc.querySelector("#article-course a")?.getAttribute("href")).toBe("/children/courses/python");
    expect(doc.querySelectorAll("main article pre code")).toHaveLength(examples);
  });
  it("renders contextual links as crawlable anchors", () => {
    const html = renderToStaticMarkup(<ArticleBody block={{type:"links",items:[{text:"Сравнить направления",href:"/blog/python-ili-frontend"}]}} />);
    expect(html).toContain('href="/blog/python-ili-frontend"');
    expect(html).toContain("Сравнить направления");
  });
  it("renders the ML article with its teaching examples and course links", async () => {
    const html = renderToStaticMarkup(await ArticlePage({ params: Promise.resolve({ slug: "data-scientist-ili-ml-inzhener" }) }));
    expect(html).toContain("<h3>Как прогнать три входных сценария</h3>");
    expect(html).toContain("Третью неделю оставляем для проверки.");
    expect(html).toContain('href="/data-science-course">курсе Data Science ИННОПРОГ</a>');
    expect(html).toContain('href="/ml-engineer-course">курс ML Engineering ИННОПРОГ</a>');
    expect(html).toContain('id="article-faq"');
    expect(html).not.toContain('id="article-sources"');
  });
  it.each([[1,"1 статья"],[3,"3 статьи"],[6,"6 статей"],[11,"11 статей"],[21,"21 статья"]])("declines article count %s", (count, label) => {
    expect(articleCountLabel(Number(count))).toBe(label);
  });
  it("renders the compact trial banner on the blog index before the course selection CTA", () => {
    const html = renderToStaticMarkup(<BlogPage />);
    const articlesIndex = html.indexOf('id="blog-articles-title"');
    const trialIndex = html.indexOf('id="blog-trial-banner"');
    const ctaIndex = html.indexOf("Какой курс выбрать?");
    expect(articlesIndex).toBeGreaterThan(-1);
    expect(trialIndex).toBeGreaterThan(articlesIndex);
    expect(html.slice(articlesIndex, trialIndex).match(/id="card-title-/g)).toHaveLength(4);
    expect(html.slice(trialIndex, ctaIndex).match(/id="card-title-/g)).toHaveLength(BLOG_ARTICLES.length - 4);
    const doc = new DOMParser().parseFromString(html, "text/html");
    for (const item of doc.querySelectorAll("main p, main time")) {
      expect(item.textContent?.trim()).not.toMatch(/\.$/);
    }
    expect(html).toContain('href="/application?type=trial"');
    expect(html).toContain("Бесплатное занятие");
    expect(doc.querySelector("main [data-site-trial]")?.textContent?.trim()).toBe("записаться");
    expect(html).toContain("За 45 минут");
    expect(html).not.toContain("·");
    expect(html).toContain('href="/application?type=course-selection"');
  });
  it.each(BLOG_ARTICLES)("renders the compact trial banner in the middle of article $slug", async (article) => {
    const html = renderToStaticMarkup(await ArticlePage({ params: Promise.resolve({ slug: article.slug }) }));
    const midIndex = Math.max(0, Math.floor(article.sections.length / 2) - 1);
    const beforeSectionId = article.sections[midIndex].id;
    const afterSectionId = article.sections[midIndex + 1].id;
    const beforePos = html.indexOf(`id="${beforeSectionId}"`);
    const trialPos = html.indexOf('id="blog-trial-banner"');
    const afterPos = html.indexOf(`id="${afterSectionId}"`);
    const articleClosePos = html.indexOf("</article>");
    expect(beforePos).toBeGreaterThan(-1);
    expect(trialPos).toBeGreaterThan(beforePos);
    expect(afterPos).toBeGreaterThan(trialPos);
    expect(articleClosePos).toBeGreaterThan(trialPos);
    expect(html).toContain('id="article-author"');
    expect(html).toContain(`<time dateTime="${articleModifiedAt(article)}"`);
    expect(html).toContain('href="#practice"');
    expect(html.match(/id="practice"/g)).toHaveLength(1);
    expect(html.indexOf('href="#practice"')).toBeLessThan(beforePos);
    expect(html).not.toContain("Автор —");
    expect(html.match(/id="article-course"/g)).toHaveLength(1);
    const coursePos = html.indexOf('id="article-course"');
    expect(coursePos).toBeGreaterThan(html.indexOf('id="practice"'));
    if (article.faq.length) expect(html.indexOf('id="article-faq"')).toBeGreaterThan(coursePos);
    if (article.sources.length) expect(html.indexOf('id="article-sources"')).toBeGreaterThan(coursePos);
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.querySelector("#article-author strong")?.textContent).toBe(expectedAuthor(article.slug));
    expect(doc.querySelector("#article-author img")?.getAttribute("src")).toBeTruthy();
    expect(doc.querySelector("#article-course a")?.getAttribute("href")).toBe(article.course.href);
    expect(doc.querySelector("#article-course img")?.getAttribute("loading")).toBe("lazy");
    const links = Array.from(doc.querySelectorAll('section[aria-labelledby="article-related"] article > a'), link => link.getAttribute("href"));
    expect(new Set(links).size).toBe(3);
    expect(links).not.toContain(`/blog/${article.slug}`);
    for (const href of links) expect(BLOG_ARTICLES.some(entry => href === `/blog/${entry.slug}`)).toBe(true);
    expect(doc.querySelectorAll("main details")).toHaveLength(article.faq.length);
    expect(html).toContain('href="#article-related"');
    expect(html).toContain('href="/application?type=trial"');
    expect(html).toContain("Бесплатное занятие");
    expect(doc.querySelector("main [data-site-trial]")?.textContent?.trim()).toBe("записаться");
    expect(html).toContain("За 45 минут");
    expect(html).not.toContain("·");
  });
});
