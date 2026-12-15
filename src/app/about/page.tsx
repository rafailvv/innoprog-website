import App from "../App";
import aboutHeroUrl from "../../imports/MainScreenDesktop/about-hero.opt.webp";
import {
  ABOUT_PAGE_KEYWORDS,
  JsonLd,
  breadcrumbJsonLd,
  createPageMetadata,
  webPageJsonLd,
} from "../seo";

const ABOUT_DESCRIPTION =
  "О школе ИННОПРОГ: миссия, документы, юридическая информация и подход к обучению программированию с практикой, наставниками и поддержкой";

export const metadata = createPageMetadata({
  title: "О школе программирования: миссия и подход",
  description: ABOUT_DESCRIPTION,
  path: "/about",
  keywords: [...ABOUT_PAGE_KEYWORDS, "ИННОПРОГ документы", "онлайн-платформа ИННОПРОГ"],
});

export default function AboutPage() {
  return (
    <>
      <link rel="preload" as="image" href={aboutHeroUrl} fetchPriority="high" />
      <JsonLd
        data={webPageJsonLd({
          path: "/about",
          name: "О нас",
          description: ABOUT_DESCRIPTION,
          primaryImage: aboutHeroUrl,
          primaryEntityId: "https://innoprog.ru/#organization",
          pageType: "AboutPage",
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Главная", path: "/" },
          { name: "О нас", path: "/about" },
        ])}
      />
      <App initialRoute={{ page: "about" }} />
    </>
  );
}
