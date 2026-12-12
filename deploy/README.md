# Production deploy

Текущий сервер `app.innoprog.ru` уже использует системный nginx на портах `80/443`.
Поэтому production-схема не поднимает второй nginx в Docker, а запускает сайт на
`127.0.0.1:8082` и подключает его через существующий nginx.

## DNS

Перед выпуском SSL домен должен указывать на сервер:

```txt
innoprog.ru A 94.103.86.177
```

Сейчас, если A-запись указывает в другое место, `certbot` не сможет выпустить
сертификат Let's Encrypt для этого сервера.

## First deploy

```bash
ssh root@app.innoprog.ru
DOMAIN=innoprog.ru EMAIL=education@innoprog.ru bash /root/website/deploy/install-prod.sh
```

Если папки `/root/website` ещё нет, можно сначала выполнить:

```bash
git clone git@github.com:rafailvv/innoprog-website.git /root/website
DOMAIN=innoprog.ru EMAIL=education@innoprog.ru bash /root/website/deploy/install-prod.sh
```

Скрипт:

- обновляет `/root/website` из `origin/main`;
- запускает `docker compose -f docker-compose.prod.yml up -d --build`;
- создаёт nginx server block для `innoprog.ru`;
- проверяет, что DNS домена указывает на текущий сервер;
- выпускает SSL через `certbot --nginx` с почтой `education@innoprog.ru`;
- включает HTTPS redirect.

## App only

Если nginx уже настроен вручную:

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

Приложение будет доступно локально на сервере:

```txt
http://127.0.0.1:8082
```

## Atomic production updates

Production updates use `deploy/deploy-blue-green.sh <git-sha>` rather than a
direct `docker compose up --build`. The script builds an immutable release,
starts it on port `18082`, waits for health, switches nginx to that candidate,
recreates the stable container on `8082`, verifies it, and switches nginx back.
After each switch the script waits for nginx workers with the previous
configuration to finish before it stops the backend those workers were using.
If draining times out, the release fails safely and retains a candidate that
nginx workers could still need.
Any failure restores the stable upstream and removes the candidate container.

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
archive used to build the image, so checkout changes during build cannot change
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

## Сборка на временной ВМ

Для сборки вне Edge передайте в окружении штатного deploy-blue-green.sh переменную WEBSITE_BUILD_SSH_CONFIG с абсолютным путём к доверенному файлу ssh_config. По умолчанию остаётся локальная сборка. Сборщик одноразовый, отдельный для каждого релиза. Доступ к Docker на нём через sudo без пароля. Нужна машина linux/amd64 с Docker, tar и timeout. Используйте отдельный ключ и Host builder с закреплённым ключом хоста в UserKnownHostsFile, IdentitiesOnly yes и StrictHostKeyChecking yes. Проверяйте отпечаток через консоль провайдера.

На сборщик уходит архив коммита без рабочего каталога, переменных окружения сервера и доступа к Git. Используйте только доверенную ВМ, поскольку на Edge импортируется исполняемый образ. При остановке сборщика до загрузки образа релиз прерывается до переключения. Для повтора с локальной сборкой уберите переменную. После завершения удалите временную ВМ, её загрузочный диск, выделенную группу безопасности и ключ. Скрипт сборки сам не создаёт облачные ресурсы.
