import type { Metadata } from "next";
import { absoluteUrl, faqPageJsonLd, createPageMetadata, SITE_NAME, SITE_URL } from "../seo";
import { BLOG_AUTHOR, articleModifiedAt } from "./data";
import type { BlogArticle } from "./types";

export function articleMetadata(article: BlogArticle): Metadata {
  const path = `/blog/${article.slug}`;
  const metadata = createPageMetadata({ title: article.seoTitle, description: article.description, path, absoluteTitle: true,
    ogImage: article.ogImage ?? article.hero.src.replace(/\.webp$/, "-og.webp"), ogImageAlt: article.hero.alt, ogImageSize: { width: 1200, height: 630 } });
  const authorUrl = absoluteUrl(`${path}#article-author`);
  return {
    ...metadata,
    authors: [{ name: BLOG_AUTHOR.name, url: authorUrl }],
    openGraph: {
      ...metadata.openGraph, type: "article", publishedTime: article.publishedAt,
      modifiedTime: articleModifiedAt(article), authors: [authorUrl], section: article.category,
    },
  };
}

export function articleJsonLd(article: BlogArticle) {
  const url = absoluteUrl(`/blog/${article.slug}`);
  return {
    "@context": "https://schema.org", "@type": "BlogPosting", "@id": `${url}#article`, url,
    headline: article.title, description: article.description, inLanguage: "ru-RU", datePublished: article.publishedAt, dateModified: articleModifiedAt(article),
    mainEntityOfPage: { "@type": "WebPage", "@id": `${url}#webpage` },
    image: { "@type": "ImageObject", url: absoluteUrl(article.hero.src) },
    author: {
      "@type": "Person",
      "@id": `${SITE_URL}/#rafail-venediktov`,
      name: BLOG_AUTHOR.name,
      url: `${url}#article-author`,
      jobTitle: BLOG_AUTHOR.role,
      image: absoluteUrl(BLOG_AUTHOR.portrait),
      description: `${BLOG_AUTHOR.role}, ${BLOG_AUTHOR.previousRole}. ${BLOG_AUTHOR.background}`,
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
