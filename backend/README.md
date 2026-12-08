# Aurora Backend 10.40 — Спецификация (Этап 3)

Серверная часть для **Fortnite Chapter 1, Season X (10.40)** на **Node.js**.

## Модули

1. **Aurora ID Auth (`/api/auth/*`):**
   - Основной вход через **Discord OAuth2** + резервная регистрация по **Email + пароль**.
   - Выдача JWT-сессий и одноразовых `exchange_code` (TTL 60 сек) для безопасного запуска клиента.
2. **Fortnite MCP & Profiles (`/fortnite/api/game/v2/profile/*`):**
   - Эмуляция профилей `athena`, `common_core`, `common_public`, `creative`, `collections`.
   - Персистентное хранение шкафчика (скины, эмоции, кирки, обёртки Season X) и статистики.
3. **In-Game Aurora Styling (`contentpages` + Storefront):**
   - Кастомные новости **Aurora MOTD** внутри лобби 10.40 в стиле **Daylight Frost** (белый/голубой акцент Zero Point, чистая типографика).
   - Управляемый фон лобби Season X (`Season10` / Zero Point).
   - Ротация ежедневного и еженедельного магазина без реальных платежей (`V-Bucks` начисляются бесплатно за матчи и задания).
4. **CloudStorage & XMPP:**
   - Системные `.ini`-настройки (отдача/лут-пул/плейлисты `Solo`, `Duo`, `Arena`) и XMPP-брокер для пати, статусов друзей и матчмейкера.
