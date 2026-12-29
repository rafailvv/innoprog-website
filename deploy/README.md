# Выпуск Website на Edge

Сверьте пути и текущие контейнеры с регламентом `innoprog-infrastructure/docs/production-delivery.md`
Соберите опубликованный коммит вне Edge по `innoprog-infrastructure/docs/external-images.md`, передайте `NEXT_DEPLOYMENT_ID` и метку `org.opencontainers.image.revision` с полным Git SHA
После проверки архива и загрузки образа Linux/amd64 без тегов в Docker на Edge используйте его проверенный Image ID вида `sha256:` и 64 строчные шестнадцатеричные цифры
Контрольная сумма файла OCI для этой переменной не подходит

В чистом checkout соответствующего коммита на Edge выполните

```bash
INNOPROG_PREBUILT_DIGEST="$IMAGE_ID" bash deploy/deploy-blue-green.sh "$SHA"
```

Скрипт требует 40 знаков SHA, сверяет версию, платформу, идентификатор образа и существующий тег, затем проверяет фактические ID обоих контейнеров
Без digest, при ошибке проверки или заданном пути `WEBSITE_BUILD_SSH_CONFIG` выпуск останавливается
Старый `deploy/build-on-worker.sh` отделён от переключения трафика, штатный путь подготовки и доставки OCI описан в общем регламенте
Только для аварийной сборки после проверки места на диске уберите обе переменные из окружения и выполните `INNOPROG_ALLOW_LOCAL_BUILD=1 bash deploy/deploy-blue-green.sh "$SHA"` один раз
Не сохраняйте аварийный флаг в конфигурации сервера

Старый установщик `deploy/install-prod.sh` предназначен только для первой установки на отдельном пустом хосте с Git, Docker Compose, nginx, настроенным DNS и готовым чистым checkout в APP_DIR
Запускайте его от root с тем же digest и полным SHA первым аргументом
Для обновления Edge используйте только blue-green

## Переключение и откат

Сначала скрипт запускает кандидата на порту 18082 и проверяет его доступность
После переключения nginx и завершения старых рабочих процессов он обновляет основной контейнер на 8082 и возвращает ему трафик после проверки
При сбое скрипт использует локальный тег предыдущего образа и сохранённые параметры контейнера, сборщик и реестр для отката не требуются
Если восстановить основной контейнер или завершить старые процессы nginx не удалось, не удаляйте кандидата до проверки маршрутизации и состояния обоих контейнеров
Для проверки сценариев без Docker выполните `npm run test:deployment`

Nginx must include `deploy/nginx/website-release-routing.conf` inside the
`innoprog.ru` HTTPS server. The active `proxy_pass` lives in
`/etc/nginx/innoprog-upstreams/website-http.conf` and is replaced atomically by
the deployment script.

Hashed files from deployed releases are copied additively to
`/opt/innoprog/data/website-static` and served directly by nginx with an
immutable one-year cache. HTML is always returned with `Cache-Control:
no-store`, so a browser or intermediary cannot pair an old document with a new
backend. The current and previous release manifests are always retained. Assets
not referenced by either release are removed only after seven days, and the
post-deploy smoke validates both the new HTML and the saved previous HTML.
Next.js also receives the Git SHA as its build/deployment ID.

The release script enables gzip for CSS, JavaScript, JSON and SVG in the known
website static location. `configure-static-compression.py` reconciles the
legacy inline location in `/etc/nginx/sites-enabled/innoprog.conf` (override via
`WEBSITE_NGINX_SITE_CONFIG`). It preserves other hosts, upstreams and headers,
tests nginx before a graceful reload, and restores the original bytes if
validation or reload fails. The directives are inlined so a Git rollback cannot
leave nginx referring to a removed source file. Image/video/font bytes remain
unchanged, and immutable cache policy is preserved with `Vary: Accept-Encoding`.
The documented routing-include layout is also supported; its source must match
the frozen release template. The helper and gzip policy execute from the Git
archive of the same commit, so concurrent checkout changes cannot change
the requested release's policy. Included routing drift aborts before switching
traffic and preserves the existing configuration.

The `/files/` Object Storage proxy resolves only IPv4 addresses because the
edge host does not have an IPv6 route. DNS is resolved at request time, with a
short connect timeout and a retry on another IPv4 endpoint.

## IndexNow

После проверки релиза скрипт сравнивает sitemap предыдущего и нового контейнеров.
В IndexNow передаются добавленные и удалённые URL, а также страницы с изменившимся
`lastmod`. Для существенных обновлений страниц указывайте фактическую дату
изменения в `src/app/sitemap.ts` или в данных источника страницы.

Файл подтверждения владения опубликован в корне сайта через `public/`.
Скрипт проверяет файл по HTTPS перед отправкой. Ошибка сети или ответа IndexNow
пишется в журнал и не откатывает проверенный релиз. Без предыдущей карты
отправка пропускается. Для релиза без уведомлений установите `INDEXNOW_ENABLED=0`.
Для проверки выборки без отправки используйте
`python3 deploy/notify-indexnow.py previous.xml current.xml --dry-run`.
