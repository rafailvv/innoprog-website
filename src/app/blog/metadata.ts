import type { Metadata } from "next";
import { absoluteUrl, faqPageJsonLd, createPageMetadata, SITE_NAME, SITE_URL } from "../seo";
import { articleAuthor, articleModifiedAt } from "./data";
import type { BlogArticle } from "./types";

export function articleMetadata(article: BlogArticle): Metadata {
  const author = articleAuthor(article);
  const path = `/blog/${article.slug}`;
  const metadata = createPageMetadata({ title: article.seoTitle, description: article.description, path, absoluteTitle: true,
    ogImage: article.ogImage ?? article.hero.src.replace(/\.webp$/, "-og.webp"), ogImageAlt: article.hero.alt, ogImageSize: { width: 1200, height: 630 } });
  const authorUrl = absoluteUrl(`${path}#article-author`);
  return {
    ...metadata,
    authors: [{ name: author.name, url: authorUrl }],
    openGraph: {
      ...metadata.openGraph, type: "article", publishedTime: article.publishedAt,
      modifiedTime: articleModifiedAt(article), authors: [authorUrl], section: article.category,
    },
  };
}

export function articleJsonLd(article: BlogArticle) {
  const author = articleAuthor(article);
  const url = absoluteUrl(`/blog/${article.slug}`);
  return {
    "@context": "https://schema.org", "@type": "BlogPosting", "@id": `${url}#article`, url,
    headline: article.title, description: article.description, inLanguage: "ru-RU", datePublished: article.publishedAt, dateModified: articleModifiedAt(article),
    mainEntityOfPage: { "@type": "WebPage", "@id": `${url}#webpage` },
    image: { "@type": "ImageObject", url: absoluteUrl(article.hero.src) },
    author: {
      "@type": "Person",
      "@id": `${SITE_URL}/#${author.id}`,
      name: author.name,
      url: `${url}#article-author`,
      jobTitle: author.role,
      image: absoluteUrl(author.portrait),
      description: `${author.role}, ${author.detail}. ${author.background}`,
      worksFor: { "@id": `${SITE_URL}/#organization` },
    },
    publisher: { "@id": `${SITE_URL}/#organization` }, articleSection: article.category,
    isPartOf: { "@type": "Blog", "@id": `${SITE_URL}/blog#blog`, name: "Блог ИННОПРОГ", url: absoluteUrl("/blog") },
    ...(article.sources.length > 0 && { citation: article.sources.map((source) => source.url) }),
    isAccessibleForFree: true,
  };
}

export function articleFaqJsonLd(article: BlogArticle) {
  return faqPageJsonLd(article.faq.map(({ question, answer }) => ({ question, answer: [answer] })), `/blog/${article.slug}`);
}
