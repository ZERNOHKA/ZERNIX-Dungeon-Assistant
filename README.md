# ZERNIX Dungeon Assistant

Помощник для мастера D&D 2024. Перед игрой можно набросать сцену, придумать персонажа и подобрать награду, а удачные результаты сохранить на следующую сессию.

[Открыть веб-версию](https://app.zernix.ru/) · [Запустить раннюю версию локально](#локальный-запуск-публичной-версии)

Здесь ранний код на React и Electron. Текущая веб-версия развивается в закрытом репозитории. Скриншоты и ссылки на исходники ниже относятся к ранней версии.

![Экран подготовки сессии в ранней версии](assets/screenshots/screen_main.png)

## Мой вклад

- Разработал интерфейс подготовки сессий на React и TypeScript, включая историю и избранное.
- Разделил интерфейс и логику генерации сессий, персонажей и наград.
- Для desktop-версии связал интерфейс с локальным хранением SQLite через Electron IPC.

## Генерация награды и сохранение в избранное

1. Мастер задаёт параметры и нажимает кнопку генерации в [React-интерфейсе](https://github.com/ZERNOHKA/ZERNIX-Dungeon-Assistant/blob/b78142ede849bd4fb98e2828a3916c83972eadd4/src/zernix/views/loot/LootGeneratorView.tsx#L224-L233).
2. В desktop-версии [клиентский адаптер](https://github.com/ZERNOHKA/ZERNIX-Dungeon-Assistant/blob/b78142ede849bd4fb98e2828a3916c83972eadd4/src/zernix/generators/lootBridge.ts#L150-L165) вызывает обработчик через Electron IPC. [Генератор](https://github.com/ZERNOHKA/ZERNIX-Dungeon-Assistant/blob/b78142ede849bd4fb98e2828a3916c83972eadd4/electron/loot-core.mjs#L271-L310) использует SQLite как источник предметов.
3. После получения результата интерфейс показывает карточку. Кнопка «В избранное» обновляет [данные пользователя](https://github.com/ZERNOHKA/ZERNIX-Dungeon-Assistant/blob/b78142ede849bd4fb98e2828a3916c83972eadd4/src/context/ZernixUserDataContext.tsx#L127-L161), которые сохраняются в [localStorage](https://github.com/ZERNOHKA/ZERNIX-Dungeon-Assistant/blob/b78142ede849bd4fb98e2828a3916c83972eadd4/src/lib/zernixUserStorage.ts#L261-L264).

**Backend.** Node.js, Express, REST API и SQL (SQLite). [Маршрут `POST /api/v1/generate-loot`](https://github.com/ZERNOHKA/ZERNIX-Dungeon-Assistant/blob/b78142ede849bd4fb98e2828a3916c83972eadd4/electron/zernix-api-server.cjs#L43-L65) предоставляет HTTP-доступ к генерации: проверяет API-ключ, вызывает обработчик и возвращает результат в JSON. Desktop-интерфейс обращается к генератору через IPC.

## Другие экраны

| Награды | Персонажи | Режим за игровым столом |
| --- | --- | --- |
| ![Награды](assets/screenshots/screen_loot.png) | ![Персонажи](assets/screenshots/screen_npc.png) | ![Active Table](assets/screenshots/screen_lock.png) |

## Локальный запуск публичной версии

Понадобятся Node.js 22.18+ и npm. Для проверки заметок использую встроенный тестовый раннер Node.js.

```bash
npm ci
npm run dev
```

Заметки сохраняются в этом браузере при вводе. Если запись не удалась, можно скопировать текст или повторить сохранение. При ошибке чтения приложение оставляет прежние данные нетронутыми.

Команда `npm test` запускает проверки генератора NPC и [локального хранения](tests/user-storage.test.mjs). Отдельно проверить запись заметок, переполнение хранилища и чтение старых данных можно через `npm run test:storage`.

Production-сборка:

```bash
npm run build
```

Electron-версия:

```bash
npm run electron
```

Часть desktop-ресурсов базы данных намеренно не включена в публичный срез. Доступные сценарии сборки и проверки перечислены в `package.json` и `scripts/`.

Код интерфейса лежит в [`src/`](src/), генераторы и модели в [`src/zernix/`](src/zernix/), а Electron, IPC и SQLite в [`electron/`](electron/).
