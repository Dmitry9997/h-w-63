Проект демонстрирует использование двух шаблонизаторов:

- **Pug** для маршрутов `/users` и `/users/:userId`
- **EJS** для маршрутов `/articles` и `/articles/:articleId`

Также реализована авторизация пользователей через **Passport (local strategy)** с хранением сессий.

## Установка

1. Клонировать репозиторий:

```bash
git clone <url-repo>
cd express-template-project
Установить зависимости:

bash
Копировать код
npm install
Запустить сервер:

bash
Копировать код
npm start
Сервер будет доступен по адресу: http://localhost:3000

Структура проекта
bash
Копировать код
/views       # Pug и EJS шаблоны
/public      # CSS, favicon и другие статические файлы
server.js    # Основной сервер
package.json
.gitignore
README.md
Авторизация
Локальная стратегия Passport ищет пользователя по name.

Для теста доступны пользователи:

Name	Email	Password
Alice	alice@mail.com	123456
Bob	bob@mail.com	123456

Для входа используется форма /login с полями Имя и Пароль.

Особенности
Темная и светлая тема через cookie (/set-theme/light или /set-theme/dark)

Маршруты защищены middleware ensureAuthenticated

Logout через /logout
```
