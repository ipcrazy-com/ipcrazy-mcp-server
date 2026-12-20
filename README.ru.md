![IPCrazy MCP Server — Панель управления прокси для AI-агентов](assets/banner.png)

**Language:** [English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Русский](README.ru.md)

# @ipcrazy/mcp-server — Официальный Agent Skill и MCP-сервер IPCrazy

Лёгкий официальный **Model Context Protocol (MCP) сервер** без внешних зависимостей и **Agent Skill** (`SKILL.md` + `references/`) для управления глобальной **HTTP(S) и SOCKS5** прокси-инфраструктурой **IPCrazy** — динамическими резидентными прокси (229+ стран и регионов) и статическими ISP / Native / Carrier Native прокси — прямо из AI-агентов и IDE.

Подключайтесь через **удалённый Streamable HTTP MCP без установки** (`https://ipcrazy.com/api/v1/mcp`) или запускайте **локальный stdio MCP-сервер** (`npx -y @ipcrazy/mcp-server`). Оба варианта предоставляют идентичный набор из **22 MCP-инструментов (16 для чтения + 6 для записи)**.

---

## Возможности

- **Удалённый HTTP без установки или локальный Stdio**: подключайтесь напрямую к `https://ipcrazy.com/api/v1/mcp` по Streamable HTTP или запускайте локально на Node.js `>= 20.11.0` без единой runtime-зависимости.
- **22 production-инструмента MCP**: проверка баланса и транзакций, управление субаккаунтами динамического трафика и автопополнением, генерация ротируемых и sticky-сессий (1–120 мин) HTTP(S)/SOCKS5, проверка наличия статических ISP-адресов в реальном времени, расчёт стоимости и подтверждённые покупки или продления с баланса кошелька.
- **Встроенный Agent Skill**: установка навыка `ipcrazy-proxy` (`SKILL.md`, `references/tools.md`, `references/safety-rules.md`) одной командой для Claude Code, Codex, Cursor и универсальных `.agents`-клиентов.
- **Финансовые и security-ограничения из коробки**: клиентские API-ключи с ограниченной областью действия, приоритет операций чтения и обязательная проверка точной суммы `quoteStoreOrder` → `expected_amount` перед любым списанием.

---

## 1. Получение API-ключа IPCrazy

1. Войдите в личный кабинет IPCrazy и откройте **[Интеграции для AI-агентов и MCP](https://ipcrazy.com/dashboard/integrations/agent)** (или раздел **[API-ключи](https://ipcrazy.com/dashboard/api-keys)**).
2. Создайте API-ключ аккаунта (`ipc_live_...`).
3. Сохраните его в локальных переменных окружения — **никогда не вставляйте API-ключи в чат и не коммитьте их в репозиторий**:

```bash
export IPCRAZY_API_KEY="ipc_live_<ваш-api-ключ>"
export IPCRAZY_API_ORIGIN="https://ipcrazy.com"   # Необязательно (по умолчанию: https://ipcrazy.com)
```

> **Windows (PowerShell):**
> ```powershell
> $env:IPCRAZY_API_KEY = "ipc_live_<ваш-api-ключ>"
> $env:IPCRAZY_API_ORIGIN = "https://ipcrazy.com"
> ```

---

## 2. Быстрый старт

### Вариант A: Удалённый MCP без установки (Streamable HTTP)

Укажите в любом MCP-клиенте с поддержкой Streamable HTTP:

- **URL эндпоинта:** `https://ipcrazy.com/api/v1/mcp`
- **Заголовок авторизации:** `Authorization: Bearer <IPCRAZY_API_KEY>`

### Вариант B: Локальный Stdio MCP (`npx` / глобальный CLI)

Требуется **Node.js `>= 20.11.0`**.

Запуск напрямую через `npx` (без предварительной установки):

```bash
npx -y @ipcrazy/mcp-server
```

Или глобальная установка:

```bash
npm install --global @ipcrazy/mcp-server
# либо напрямую из GitHub:
# npm install --global github:ipcrazy-com/ipcrazy-mcp-server
```

### Помощник настройки и флаги CLI

Флаг `--setup` выводит локальные пути к Node, исполняемому файлу, каталогам навыков и готовые фрагменты конфигурации для Codex, Claude Code и Cursor:

```bash
npx -y @ipcrazy/mcp-server --setup
# или при глобальной установке:
ipcrazy-mcp --setup
```

Установка встроенного **IPCrazy Agent Skill** в ваш AI-клиент:

```bash
ipcrazy-mcp --install-skill claude   # ~/.claude/skills/ipcrazy-proxy
ipcrazy-mcp --install-skill codex    # ~/.codex/skills/ipcrazy-proxy
ipcrazy-mcp --install-skill cursor   # ~/.cursor/skills/ipcrazy-proxy
ipcrazy-mcp --install-skill agents   # ~/.agents/skills/ipcrazy-proxy
```

| Флаг | Описание |
|---|---|
| *(без флагов)* | Запуск локального stdio MCP-сервера (автоопределение NDJSON и `Content-Length`) |
| `--setup` | Вывод локальных путей и команд регистрации для Codex, Claude Code и Cursor |
| `--install-skill <client>` | Установка встроенного Agent Skill (`codex`, `claude`, `cursor` или `agents`) |
| `--version`, `-v` | Вывод версии пакета |
| `--help`, `-h` | Справка по CLI |

---

## 3. Конфигурации для популярных клиентов

### Claude Desktop

Добавьте в `claude_desktop_config.json` (macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`, Windows: `%APPDATA%\Claude\claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "ipcrazy": {
      "command": "npx",
      "args": ["-y", "@ipcrazy/mcp-server"],
      "env": {
        "IPCRAZY_API_ORIGIN": "https://ipcrazy.com",
        "IPCRAZY_API_KEY": "ipc_live_<ваш-api-ключ>"
      }
    }
  }
}
```

### Claude Code

**Удалённый Streamable HTTP (рекомендуется):**

```bash
claude mcp add --transport http --scope user ipcrazy https://ipcrazy.com/api/v1/mcp \
  --header "Authorization: Bearer $IPCRAZY_API_KEY"
```

**Локальный Stdio:**

```bash
claude mcp add --scope user --transport stdio ipcrazy -- npx -y @ipcrazy/mcp-server
```

Установка Agent Skill для Claude Code:

```bash
npx -y @ipcrazy/mcp-server --install-skill claude
```

### Cursor

Добавьте в `~/.cursor/mcp.json` (или `.cursor/mcp.json` в корне проекта).

**Локальный Stdio (читает локальные переменные окружения):**

```json
{
  "mcpServers": {
    "ipcrazy": {
      "command": "npx",
      "args": ["-y", "@ipcrazy/mcp-server"],
      "env": {
        "IPCRAZY_API_ORIGIN": "https://ipcrazy.com",
        "IPCRAZY_API_KEY": "${env:IPCRAZY_API_KEY}"
      }
    }
  }
}
```

**Удалённый Streamable HTTP:**

```json
{
  "mcpServers": {
    "ipcrazy": {
      "url": "https://ipcrazy.com/api/v1/mcp",
      "headers": {
        "Authorization": "Bearer ${env:IPCRAZY_API_KEY}"
      }
    }
  }
}
```

### Codex

Добавьте в `~/.codex/config.toml`:

```toml
[mcp_servers.ipcrazy]
command = "npx"
args = ["-y", "@ipcrazy/mcp-server"]
env_vars = ["IPCRAZY_API_ORIGIN", "IPCRAZY_API_KEY"]
```

Установка Agent Skill для Codex:

```bash
npx -y @ipcrazy/mcp-server --install-skill codex
```

### Windsurf

Добавьте в `~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "ipcrazy": {
      "command": "npx",
      "args": ["-y", "@ipcrazy/mcp-server"],
      "env": {
        "IPCRAZY_API_ORIGIN": "https://ipcrazy.com",
        "IPCRAZY_API_KEY": "ipc_live_<ваш-api-ключ>"
      }
    }
  }
}
```

### OpenCode

Добавьте в `opencode.json`:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "ipcrazy": {
      "type": "local",
      "command": ["npx", "-y", "@ipcrazy/mcp-server"],
      "environment": {
        "IPCRAZY_API_ORIGIN": "https://ipcrazy.com",
        "IPCRAZY_API_KEY": "{env:IPCRAZY_API_KEY}"
      }
    }
  }
}
```

---

## 4. Справочник MCP-инструментов (22 инструмента)

Все 22 инструмента (**16 для чтения** + **6 для записи**) одинаково доступны через Remote Streamable HTTP и Local Stdio. Полное описание см. в [`skill/references/tools.md`](skill/references/tools.md) и [`bundle-manifest.json`](bundle-manifest.json).

### Аккаунт и кошелёк (3 — Чтение)

| Инструмент | Доступ | Назначение |
|---|---|---|
| `getDashboardSummary` | Чтение | Сводка по балансу кошелька, активным статическим прокси, остатку динамических ГБ и недавним заказам |
| `getWalletBalance` | Чтение | Доступный и ожидающий зачисления баланс кошелька в USD |
| `listWalletTransactions` | Чтение | История операций кошелька (пополнения, покупки, продления, возвраты) |

### Динамический резидентный трафик и субаккаунты (5 — Чтение, 3 — Запись)

| Инструмент | Доступ | Назначение |
|---|---|---|
| `listDynamicOverview` | Чтение | Список динамических субаккаунтов, остаток ГБ, квоты, права и статус подключения |
| `listDynamicRegions` | Чтение | Доступные страны, регионы/штаты и города (`COUNTRY` / `PROVINCE` / `CITY`) |
| `listDynamicDailyUsage` | Чтение | Ежедневный расход динамического трафика (ГБ) за период и по выбранному субаккаунту |
| `generateDynamicProxyCredentials` | Чтение | Генерация хоста, порта, логина и пароля HTTP(S)/SOCKS5 (`ROTATING` или `STICKY` 1–120 мин) |
| `getDynamicAutoRefill` | Чтение | Чтение настроек автопополнения динамического трафика с баланса кошелька |
| `createDynamicSubaccount` | Запись | Создание динамического субаккаунта с квотой в ГБ (идемпотентно) |
| `updateDynamicSubaccount` | Запись | Изменение имени, квоты ГБ или пауза/возобновление субаккаунта (требуется `version`) |
| `updateDynamicAutoRefill` | Запись | Включение, изменение или отключение правил автопополнения динамического трафика |

### Каталог, наличие, расчёт и заказы (5 — Чтение, 1 — Запись с контролем списания)

| Инструмент | Доступ | Назначение |
|---|---|---|
| `getStoreCatalog` | Чтение | Актуальные тарифы динамического трафика и регионы/цены статических ISP / Native / Carrier Native |
| `getStaticInventory` | Чтение | Проверка наличия в реальном времени для `ISP`, `ISP_NATIVE` и `ISP_CARRIER_NATIVE` |
| `quoteStoreOrder` | Чтение | Авторитетный расчёт стоимости в USD (`dynamic`, `static`, `renewal` и опциональный `promo_code`) |
| `listOrders` | Чтение | Список заказов на покупку и продление |
| `getOrderDetail` | Чтение | Полная спецификация и статус оплаты конкретного заказа |
| `checkoutStoreOrder` | **Запись (контроль списания)** | Оформление заказа или продления с баланса кошелька с точным `expected_amount` из `quoteStoreOrder` |

### Статические ISP-ресурсы и продления (3 — Чтение, 2 — Запись)

| Инструмент | Доступ | Назначение |
|---|---|---|
| `listStaticResources` | Чтение | Список ваших статических прокси, их статусов, сроков действия, автопродления и заметок |
| `getStaticProxyCredentials` | Чтение | Получение реального хоста, порта, протокола, логина и пароля активного статического прокси |
| `getStaticRenewalForecast` | Чтение | Прогноз предстоящих автопродлений статических прокси и ожидаемая сумма в USD |
| `setStaticAutoRenew` | Запись | Включение/отключение автопродления и выбор периода (`7` / `30` / `90` дней при наличии) |
| `setStaticResourceNote` | Запись | Добавление или обновление пользовательской заметки для статического прокси |

---

## 5. Правила безопасности и подтверждения

Встроенный Agent Skill ([`skill/SKILL.md`](skill/SKILL.md) и [`skill/references/safety-rules.md`](skill/references/safety-rules.md)) обеспечивает строгие защитные правила:

1. **Сначала чтение**: перед любыми изменениями агент проверяет текущее состояние через read-only инструменты (`getDashboardSummary`, `getWalletBalance`, `listDynamicOverview`, `listStaticResources`, `getStoreCatalog`, `getStaticInventory`).
2. **Обязательный расчёт и подтверждение перед списанием**: `checkoutStoreOrder` никогда не вызывается без предварительной проверки баланса/наличия, вызова `quoteStoreOrder`, показа пользователю точного тарифа, региона, количества, срока и итоговой суммы в USD, получения явного подтверждения и передачи точного `expected_amount`. При изменении цены сервер безопасно отклонит запрос с ошибкой `PRICE_CHANGED`.
3. **Ограниченные права API-ключа**: ключи `ipc_live_...` имеют доступ только к клиентским операциям с прокси, просмотру кошелька, заказам и MCP — они не могут вызывать админ-API, менять пароль/MFA или выпускать/отзывать другие ключи.
4. **Защита секретов**: `IPCRAZY_API_KEY` хранится только в локальных переменных окружения. Пароли прокси в сводках маскируются (например, `****abcd`), если вы явно не запросили готовые учётные данные.
5. **Точные адреса шлюзов**: хост, порт, протокол, логин и пароль всегда считываются из `generateDynamicProxyCredentials` или `getStaticProxyCredentials` — шлюз никогда не угадывается по статическому выходному IP.
6. **B2B-политика инфраструктуры**: IPCrazy предоставляет зарубежную HTTP(S) и SOCKS5 прокси-инфраструктуру для электронной коммерции, локализационного QA, проверки рекламы, SEO/SERP-мониторинга, маркетинговых исследований и AI-конвейеров сбора данных. Исходящие SMTP-порты (`25`, `465`, `587`) заблокированы на статических ISP-тарифах в рамках антиспам-политики.

---

## 6. Примеры запросов на естественном языке

После подключения вы можете общаться с AI-агентом обычными фразами:

- *«Проверь мой баланс кошелька IPCrazy, остаток динамического резидентного трафика и статические ISP-прокси, истекающие в ближайшие 7 дней.»*
- *«Сгенерируй sticky-учётные данные HTTP на 30 минут для Калифорнии (США) через мой субаккаунт `scraper-prod`.»*
- *«Проверь наличие статических прокси `ISP_NATIVE` в Великобритании и Японии и рассчитай стоимость 2 IP на 30 дней — пока не покупай.»*
- *«Создай новый динамический субаккаунт `qa-eu` с квотой 15 ГБ.»*
- *«Покажи прогноз предстоящих автопродлений и включи автопродление на 30 дней для моего статического прокси на Восточном побережье США.»*
- *«Добавь заметку `SERP-worker-02` к моему немецкому статическому ISP-прокси и выведи строку подключения SOCKS5.»*

---

## 7. Устранение неполадок

| Симптом / Ошибка | Причина и решение |
|---|---|
| `Missing IPCRAZY_API_KEY environment variable` (`-32001`) | Не задана переменная `IPCRAZY_API_KEY`. Укажите её в локальном окружении или в блоке `env` клиента и перезапустите клиент. |
| `IPCrazy API key was rejected (HTTP 401)` | Ключ недействителен или отозван. Проверьте статус ключа и верификацию аккаунта на [ipcrazy.com/dashboard/api-keys](https://ipcrazy.com/dashboard/api-keys). |
| `IPCRAZY_API_ORIGIN must use https://` (`-32002`) | В `IPCRAZY_API_ORIGIN` должен быть указан только HTTPS-origin (например, `https://ipcrazy.com`), без суффикса `/api/v1` и без учётных данных. |
| `PRICE_CHANGED` при `checkoutStoreOrder` | Цена или расчёт промокода изменились с момента расчёта. Повторите `quoteStoreOrder`, подтвердите новую сумму и повторите с обновлённым `expected_amount`. |
| Ошибка синтаксиса или версии Node при запуске `npx` | Обновите Node.js до версии **`>= 20.11.0`** (проверьте через `node -v`). |
| AI-клиент не видит навык `ipcrazy-proxy` | Выполните `ipcrazy-mcp --install-skill <claude\|codex\|cursor\|agents>` и перезапустите AI-клиент. |

---

## 8. Разработка и тестирование

```bash
npm test
npm run setup
```

---

## Ссылки и поддержка

- **Сайт:** [https://ipcrazy.com](https://ipcrazy.com)
- **Документация:** [https://docs.ipcrazy.com](https://docs.ipcrazy.com)
- **Панель Agent & MCP:** [https://ipcrazy.com/dashboard/integrations/agent](https://ipcrazy.com/dashboard/integrations/agent)
- **X (Twitter):** [https://x.com/IPCrazy_com](https://x.com/IPCrazy_com)

## Лицензия

MIT © [IPCrazy](https://ipcrazy.com)
