# wp-labs

Програмне забезпечення до навчального посібника **«Веб-програмування. Теорія та практика розроблення вебзастосунків»**
(Д. О. Кушнір, НУ «Львівська політехніка», кафедра ЕОМ) для студентів спеціальності F7 «Комп’ютерна інженерія».

Шість практичних завдань (ПЗ) – послідовні етапи одного вебзастосунку-каталогу для предметної області студента.
Тексти програм, надруковані в Додатку Б посібника, відповідають тегу `posibnyk-2027`.

| ПЗ | Етап | Посібник | Зразок |
|---|---|---|---|
| 1 | Модуль предметної області мовою JavaScript з автоматизованими тестами | 2.9 | `demo/src/domain` |
| 2 | Інтерфейс каталогу: DOM, події, форми, `localStorage` | 3.8 | `demo/src/ui`, `demo/src/store` |
| 3 | Асинхронний HTTP-клієнт: Fetch API, тайм-аути, скасування, mock-сервер | 3.9 | `demo/src/api`, `demo/src/store` |
| 4 | REST API з базою даних за контрактом OpenAPI (Express + TypeScript, SQLite, контрактні тести) | 4.8 | `demo/server` |
| 5 | Автентифікація, авторизація та захист API; ключ пристрою IoT, Wokwi | 5.7 | `demo/server`, `demo/vulnerable`, `wokwi` |
| 6 | Клієнт на React (Vite, React Router), Docker і docker compose, безперервна інтеграція | 6.8 | `demo/client`, `Dockerfile`, `compose.yaml` |

## Структура

```
app/                  ваш застосунок – працюєте лише тут (README.md у цьому каталозі – чекліст і звіт)
demo/                 зразок «Бібліотека»: приклади з посібника, читайте, але не копіюйте без адаптації
tools/                сервер сторінок, mock-сервер API, генератор варіанту, контрактні тести, імітатор пристрою
Dockerfile, compose.yaml, docker/   контейнери сервера API і вебсервера Nginx (ПЗ 6)
contract/             openapi.yaml – контракт API; postman/ – контрактні тести (колекція генерується build-collection.mjs)
tests/                тести інструментів курсу
wokwi/iot-node/       приклад вузла IoT для симулятора Wokwi (ESP32, DHT22, MicroPython)
```

## Початок роботи (студенту)

Потрібні **Node.js 24 LTS** (мінімум 22.18, https://nodejs.org/uk/download), **Git** і акаунт **GitHub**.

1. Створіть на GitHub **порожній приватний** репозиторій (без README і ліцензії), наприклад `wp-catalog`,
   і додайте викладача як співавтора (**Settings → Collaborators**). Приватний – щоб вашу роботу не бачили інші.
   Перенесіть у нього вміст репозиторію курсу одним зі способів (результат однаковий):

   **а) Архів ZIP – найпростіше.** Кнопка **Code → Download ZIP**, розпакувати і в розпакованому каталозі виконати:
   ```
   git init
   git add .
   git commit -m "Початок роботи"
   git branch -M main
   git remote add origin https://github.com/<ваш-логін>/wp-catalog.git
   git push -u origin main
   ```

   **б) Клонування** – зручніше отримувати оновлення курсу:
   ```
   git clone https://github.com/dmytro-kushnir/wp-labs.git wp-catalog
   cd wp-catalog
   git remote rename origin course
   git remote add origin https://github.com/<ваш-логін>/wp-catalog.git
   git push -u origin main
   ```
   Історія комітів курсу зберігається, а оновлення можна отримати командами з розділу «Оновлення матеріалів курсу».

   Кнопку **Fork** не використовуйте: форк відкритого репозиторію завжди публічний, і вашу роботу бачитимуть усі.
2. Встановіть залежності і визначте свій варіант (номер у журналі і прізвище латиницею):
   ```
   npm ci
   node tools/variant.mjs PETRENKO --number 7 --write
   npm test
   ```
   `npm ci` встановлює точно ті версії, що зафіксовано в `package-lock.json` (як у CI і Docker).
   `npm install <пакет>` потрібен лише тоді, коли ви додаєте нову бібліотеку; закомітьте змінений `package-lock.json`.

   Попередження `deprecated` і кілька вразливостей у звіті `npm ci` стосуються лише **Newman** (засіб запуску
   контрактних тестів) і його застарілих залежностей. Newman виконується тільки на вашому комп’ютері і в CI
   з колекцією курсу, а в образ сервера не потрапляє: `npm audit --omit=dev` показує 0 вразливостей.
   `npm audit fix --force` не запускайте – він «виправляє» відкатом newman до старої версії 4.
3. Далі – за посібником, у каталозі `app/`. Після кожного `git push` на GitHub (вкладка **Actions**) запускаються тести.

Усі команди виконуються з кореня репозиторію:

| Команда | Що робить |
|---|---|
| `npm test` | тести вашого застосунку (`app/`) |
| `npm run dev` | сторінка `app/`: http://localhost:5180 |
| `npm run mock` | mock-сервер API: http://localhost:3000/api/items |
| `npm run mock -- --fail-rate 0.3 --delay 1000` | mock-сервер з імітацією збоїв (30 %) і затримкою 1 с (типово 300 мс) |
| `npm run typecheck` | перевірка типів (з ПЗ 3) |
| `npm run server` | власний сервер API `app/server` (ПЗ 4): http://localhost:3000/api/items, документація /docs |
| `npm run contract` | контрактні тести власного сервера (ПЗ 4); `npm run contract -- --mock` – перевірка `app/fixtures.json` на mock-сервері; `npm run contract -- --auth` – з перевірками входу і ролей (ПЗ 5) |
| `node tools/device.mjs --simulate 5 --key wp_…` | імітатор пристрою IoT (ПЗ 5); `--replay лог.txt` – показники з логу Serial Monitor Wokwi (каталог `wokwi/`) |
| `npm run client`, `npm run build` | клієнт React `app/client` (ПЗ 6): http://localhost:5185, збирання в `app/client/dist` |
| `docker compose up --build` | застосунок у контейнерах (ПЗ 6): http://localhost:8080; секрети – у `.env` (зразок `.env.example`) |
| `npm run demo:client`, `APP=demo docker compose -p wp-demo up --build` | клієнт React і контейнери демонстраційного застосунку |
| `npm run demo:xss`, `npm run demo:xss:csp` | навчальна сторінка з вразливістю XSS без CSP (порт 5182) і з CSP (порт 5183) |
| `npm run demo:dev`, `npm run demo:mock`, `npm run demo:server` | зразок «Бібліотека»: сторінка http://localhost:5181, API (mock або сервер ПЗ 4) на порту 3001 |

### Сторінка з даними на сервері (з ПЗ 3)

Без параметрів сторінка `app/` зберігає дані в `localStorage` браузера (ПЗ 2). Щоб вона працювала з API,
потрібні два термінали:

1. Перший – сервер API на порту 3000: `npm run mock` (ПЗ 3) **або** `npm run server` (з ПЗ 4).
   Одночасно лише один із них: порт 3000 може зайняти тільки один процес.
2. Другий – сторінка: `npm run dev`.
3. У браузері: http://localhost:5180/?api=http://localhost:3000

Зразок «Бібліотека» так само: `npm run demo:mock` або `npm run demo:server`, потім `npm run demo:dev`
і http://localhost:5181/?api=http://localhost:3001.

### Відкрити застосунок з телефону (ПЗ 6)

Сервери розроблення (`npm run dev`, `mock`, `server`) слухають лише ваш комп’ютер (127.0.0.1): до ПЗ 5 в API
немає входу, і в спільній мережі Wi-Fi будь-хто міг би змінити ваші дані. Відкритий для локальної мережі лише
застосунок у контейнерах: Nginx на порту 8080 віддає клієнт і передає запити `/api/` серверу, тому телефону
достатньо однієї адреси.

1. `docker compose up --build`
2. Дізнатися адресу комп’ютера в мережі: macOS – `ipconfig getifaddr en0`, Windows – `ipconfig`, Linux – `hostname -I`.
3. На телефоні в тій самій мережі Wi-Fi: `http://<адреса>:8080` (наприклад, http://192.168.1.23:8080).
   Якщо сторінка не відкривається, дозвольте вхідні з’єднання для Docker у брандмауері.

Так зручно перевірити макет на справжньому екрані. Service Worker (модуль PWA самостійної роботи) за адресою
`http://192.168…` не працює – браузер вимагає HTTPS; для PWA використовуйте розгортання з ПЗ 6.

Справжня плата ESP32 (ПЗ 5, IoT-варіант) надсилає показники безпосередньо серверу API: `HOST=0.0.0.0 npm run server`
(каталог `wokwi/`). Запускайте так лише в домашній мережі і зупиняйте після перевірки.

### Оновлення матеріалів курсу

Оновлення курсу змінюють лише каталоги `tools/`, `contract/` і `demo/`; каталог `app/` з вашою роботою вони не зачіпають.

- **Архів ZIP:** завантажте свіжий ZIP і замініть у своєму репозиторії ці три каталоги.
- **Клонування** (віддалений репозиторій `course`):
  ```
  git fetch course
  git checkout course/main -- tools contract demo
  git commit -m "Оновлення матеріалів курсу"
  ```

## Для викладача

```
node tools/variant.mjs PETRENKO --number 7   # варіант студента
node tools/variant.mjs --list group.txt      # таблиця на групу: у файлі рядки «номер ПРІЗВИЩЕ»
npm run check                                # тести інструментів і демо, перевірка типів
```
