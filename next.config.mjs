const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains; preload",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "origin-when-cross-origin",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "form-action 'self'",
      "frame-ancestors 'self' https://yandex.ru https://*.yandex.ru https://yandex.com https://*.yandex.com https://yandex.by https://*.yandex.by https://yandex.kz https://*.yandex.kz https://yandex.com.tr https://*.yandex.com.tr https://yandex.uz https://*.yandex.uz https://ya.ru https://*.ya.ru https://metrica.yandex https://metrika.yandex https://webvisor.com https://*.webvisor.com https://webvisor.org https://*.webvisor.org",
      "script-src 'self' https://ac.avito.ru/tag.js 'unsafe-inline' 'unsafe-eval' https://mc.yandex.ru https://*.mc.yandex.ru https://mc.yandex.com https://*.mc.yandex.com https://mc.yandex.md https://yastatic.net https://*.yastatic.net https://smartcaptcha.yandexcloud.net https://smartcaptcha.cloud.yandex.ru",
      "style-src 'self' 'unsafe-inline' https://*.metrika.yandex.net",
      "font-src 'self' data: https://*.metrika.yandex.net",
      "img-src 'self' https://www.avito.st https://www.avito.ru data: blob: https://*.metrika.yandex.net https://mc.yandex.ru https://*.mc.yandex.ru https://mc.yandex.com https://*.mc.yandex.com https://mc.yandex.md https://mc.webvisor.com https://mc.webvisor.org https://yastatic.net https://*.yastatic.net https://smartcaptcha.yandexcloud.net https://smartcaptcha.cloud.yandex.ru https://api.innoprog.ru",
      "media-src 'self' blob: https://*.metrika.yandex.net",
      "connect-src 'self' https://www.avito.ru https://*.metrika.yandex.net https://mc.yandex.ru https://*.mc.yandex.ru https://mc.yandex.com https://*.mc.yandex.com https://mc.yandex.md https://mc.webvisor.com https://mc.webvisor.org wss://mc.yandex.ru wss://*.mc.yandex.ru wss://mc.yandex.com wss://*.mc.yandex.com wss://mc.yandex.md wss://mc.webvisor.com wss://mc.webvisor.org https://yastatic.net https://*.yastatic.net https://smartcaptcha.yandexcloud.net https://smartcaptcha.cloud.yandex.ru https://api.innoprog.ru",
      "child-src 'self' blob: https://mc.yandex.ru https://*.mc.yandex.ru https://mc.yandex.com https://*.mc.yandex.com https://mc.yandex.md https://mc.webvisor.com https://mc.webvisor.org https://smartcaptcha.yandexcloud.net https://smartcaptcha.cloud.yandex.ru",
      "frame-src 'self' blob: https://yandex.ru/map-widget/ https://mc.yandex.ru https://*.mc.yandex.ru https://mc.yandex.com https://*.mc.yandex.com https://mc.yandex.md https://mc.webvisor.com https://mc.webvisor.org https://smartcaptcha.yandexcloud.net https://smartcaptcha.cloud.yandex.ru",
      "worker-src 'self' blob:",
      "manifest-src 'self'",
    ].join("; "),
  },
];

const freeModuleAncestors = [
  "https://app.innoprog.ru",
  ...(process.env.NODE_ENV === "development" ? ["http://127.0.0.1:5173", "http://localhost:5173"] : []),
].join(" ");
const freeModuleHeaders = securityHeaders.map((header) =>
  header.key === "Content-Security-Policy"
    ? { ...header, value: header.value.replace("frame-ancestors 'self'", `frame-ancestors 'self' ${freeModuleAncestors}`) }
    : header,
);

const deploymentId = process.env.NEXT_DEPLOYMENT_ID?.trim() || null;

/** @type {import("next").NextConfig} */
const nextConfig = {
  ...(deploymentId
    ? {
        deploymentId,
        generateBuildId: async () => deploymentId,
      }
    : {}),
  experimental: {
    // Avoid bundling unrelated page styles with shared forms and footers.
    cssChunking: "strict",
    // Runtime prerender entries stay in Next's bounded memory cache. The image's
    // prebuilt pages remain readable without writing into .next/server/app.
    isrFlushToDisk: false,
    // Mark rendered documents with the release that produced them.
    ...(deploymentId ? { useSkewCookie: true } : {}),
  },
  htmlLimitedBots: /.*/,
  images: {
    disableStaticImages: true,
  },
  output: "standalone",
  poweredByHeader: false,
  trailingSlash: false,
  async headers() {
    return [
      ...(process.env.NODE_ENV === "development"
        ? [{
          source: "/:path*",
          has: [
            { type: "host", value: "(?:127\\.0\\.0\\.1|localhost)" },
            { type: "header", key: "sec-fetch-dest", value: "document" },
          ],
          headers: [{ key: "Clear-Site-Data", value: '"cache"' }],
        }]
        : []),
      {
        source:
          "/((?!_next/static|_next/image|favicon.png|favicon.ico|app-icon-192.png|logo-education-360.webp|og/|videos/|documents/|files/).*)",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, max-age=0",
          },
        ],
      },
      {
        // Allow crawlers to reuse the static rules during brief network failures.
        source: "/robots.txt",
        headers: [{ key: "Cache-Control", value: "private, max-age=300, stale-if-error=86400" }],
      },
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        source: "/ded-moroz([.]html)?",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
          },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
      {
        source: "/preview/children-a7d6a7cea310ea91/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          {
            key: "Content-Security-Policy",
            value: securityHeaders.find(({ key }) => key === "Content-Security-Policy")
              .value.replace("form-action 'self'", "form-action 'none'"),
          },
        ],
      },
      {
        source: "/application/free-module",
        headers: freeModuleHeaders,
      },
      // These public assets have stable (unhashed) URLs. Revalidate cached
      // bodies with ETag instead of forbidding storage or keeping stale images
      // across releases. Restrict the rule to media, never children HTML.
      {
        source: "/children/school/:asset([a-zA-Z0-9_.-]+[.](?:avif|webp|png|jpe?g|svg))",
        headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }],
      },
      // Published portrait variants keep the same bytes at each versioned URL.
      {
        source: "/children/school/:asset([a-z0-9-]+-v[0-9]+-[0-9]+[.](?:avif|webp))",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/children/school/:folder(course-practice|python-projects)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }],
      },
      {
        source: "/children/school/:folder(course-practice|python-projects)/:path*/:asset([a-z0-9-]+-v[0-9]+-[0-9]+[.]avif)",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/blog/images/:asset([a-zA-Z0-9_.-]+[.](?:avif|webp))",
        headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }],
      },
      {
        source: "/skill-icons/:asset([a-zA-Z0-9_.-]+[.]svg)",
        headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }],
      },
      {
        source: "/logo-education-360.webp",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/:icon(favicon[.]ico|app-icon-192[.]png)",
        headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }],
      },
      {
        source: "/favicon.png",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/og/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/videos/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/documents/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
      {
        source: "/files/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" },
          { key: "X-Robots-Tag", value: "noindex, noarchive" },
        ],
      },
      {
        source: "/(privacy|consent|advertising-consent|oferta|license|software-operation-manual|functional-characteristics)",
        headers: [{ key: "X-Robots-Tag", value: "noindex, noarchive" }],
      },
      {
        source: "/reviews",
        has: [
          {
            type: "query",
            key: "direction",
          },
        ],
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, follow",
          },
        ],
      },
      {
        source: "/reviews",
        has: [
          {
            type: "query",
            key: "review",
          },
        ],
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, follow",
          },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, nosnippet",
          },
        ],
      },
      {
        source: "/application/request",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, nosnippet",
          },
        ],
      },
      {
        source: "/healthz",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, nosnippet",
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      { source: "/ded-moroz", destination: "/ded-moroz.html" },
      { source: "/apple-touch-icon.png", destination: "/app-icon-192.png" },
      { source: "/apple-touch-icon-precomposed.png", destination: "/app-icon-192.png" },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.innoprog.ru" }],
        destination: "https://innoprog.ru/:path*",
        permanent: true,
      },
      {
        source: "/children/courses/python-start",
        destination: "/free-courses/python-start",
        permanent: true,
      },
      {
        source: "/children/courses/informatics-exams",
        destination: "/children#exam",
        permanent: true,
      },
      {
        source: "/kontakty",
        destination: "/contacts",
        permanent: true,
      },
      {
        source: "/policy",
        destination: "/privacy",
        permanent: true,
      },
      {
        source: "/main",
        destination: "/",
        permanent: true,
      },
      {
        source: "/preview/home",
        destination: "/#komu-podoydet",
        permanent: true,
      },
      {
        source: "/documents/privacy.pdf",
        destination: "/privacy",
        permanent: true,
      },
      {
        source: "/documents/consent.pdf",
        destination: "/consent",
        permanent: true,
      },
      {
        source: "/documents/offer.pdf",
        destination: "/oferta",
        permanent: true,
      },
      {
        source: "/documents/software-operation-manual.pdf",
        destination: "/software-operation-manual",
        permanent: true,
      },
      {
        source: "/documents/functional-characteristics.pdf",
        destination: "/functional-characteristics",
        permanent: true,
      },
      {
        source: "/python",
        destination: "/python-course",
        permanent: true,
      },
      {
        source: "/oop_python",
        destination: "/python-course",
        permanent: true,
      },
      {
        source: "/python_advanced",
        destination: "/python-course",
        permanent: true,
      },
      {
        source: "/databases",
        destination: "/python-course",
        permanent: true,
      },
      {
        source: "/page34389955.html",
        destination: "/",
        permanent: true,
      },
      {
        source: "/data-scientist",
        destination: "/data-science-course",
        permanent: true,
      },
      {
        source: "/frontend",
        destination: "/frontend-developer-course",
        permanent: true,
      },
      {
        source: "/frontend-developer",
        destination: "/frontend-developer-course",
        permanent: true,
      },
      {
        source: "/data-analyst",
        destination: "/data-analyst-course",
        permanent: true,
      },
      {
        source: "/data-analytics",
        destination: "/data-analyst-course",
        permanent: true,
      },
      {
        source: "/cpp",
        destination: "/cpp-developer-course",
        permanent: true,
      },
      {
        source: "/cpp-developer",
        destination: "/cpp-developer-course",
        permanent: true,
      },
      {
        source: "/c-plus-plus",
        destination: "/cpp-developer-course",
        permanent: true,
      },
      {
        source: "/mobile-developer",
        destination: "/mobile-developer-course",
        permanent: true,
      },
      {
        source: "/mobile",
        destination: "/mobile-developer-course",
        permanent: true,
      },
      {
        source: "/flutter",
        destination: "/mobile-developer-course",
        permanent: true,
      },
      {
        source: "/unreal",
        destination: "/unreal-engine-course",
        permanent: true,
      },
      {
        source: "/unreal-engine",
        destination: "/unreal-engine-course",
        permanent: true,
      },
      {
        source: "/game-development",
        destination: "/unreal-engine-course",
        permanent: true,
      },
      {
        source: "/java",
        destination: "/java-developer-course",
        permanent: true,
      },
      {
        source: "/java-developer",
        destination: "/java-developer-course",
        permanent: true,
      },
      {
        source: "/spring-boot",
        destination: "/java-developer-course",
        permanent: true,
      },
      {
        source: "/ml",
        destination: "/ml-engineer-course",
        permanent: true,
      },
      {
        source: "/ml-engineer",
        destination: "/ml-engineer-course",
        permanent: true,
      },
      {
        source: "/machine-learning",
        destination: "/ml-engineer-course",
        permanent: true,
      },
    ];
  },
  webpack(config, { isServer }) {
    if (!isServer) {
      config.module.rules.push({
        test: /[\\/]olympiads[\\/]data\.json$/,
        loader: new URL("./scripts/olympiad-browser-data.cjs", import.meta.url).pathname,
      });
    }
    config.module.rules.push({
      test: /\.(png|jpe?g|gif|webp|avif|svg)$/i,
      type: "asset/resource",
      generator: {
        filename: "static/media/[name].[hash][ext]",
      },
    });

    return config;
  },
};

export default nextConfig;
