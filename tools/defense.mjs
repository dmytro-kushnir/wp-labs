#!/usr/bin/env node
// Картки зміни для захисту практичних завдань (Додаток А.5 посібника).
// На захисті студент за 5–10 хвилин вносить у свій застосунок невелику зміну з картки і показує її перевірку:
// так видно, що код зрозумілий авторові, навіть якщо його писали з асистентом AI.
//
// Запуск з кореня репозиторію студента:
//   node tools/defense.mjs --pz 4               – випадкова картка (варіант береться з app/variant.json)
//   node tools/defense.mjs --pz 4 --number 7    – для довільного варіанту
//   node tools/defense.mjs --pz 4 --seed 15     – та сама картка за тим самим --seed (відтворюваний вибір)
//   node tools/defense.mjs --pz 4 --all         – усі картки ПЗ (для підготовки)
//   node tools/defense.mjs --pz sw              – картка для захисту самостійної роботи
// Без app/variant.json і без --number (проєктний трек) поля названо загально: «текстове поле вашої сутності» тощо.
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { parseCli } from './args.mjs';
import { VARIANTS, byRole } from './variant.mjs';

const APP = new URL('../app/', import.meta.url);

/** Назви і межі полів варіанту (або загальні назви для проєктного треку). */
export function fieldsOf(number) {
  const v = VARIANTS.find((x) => x.n === Number(number));
  if (!v) {
    return {
      variant: null, entity: 'запис', title: 'назва', T: 'текстове поле', Tkey: 'text', Tmax: 80, N: 'числове поле', Nkey: 'number',
      Nmin: 0, Nmax: 1000, D: 'поле дати', Dkey: 'date', E: 'поле-перелік', Ekey: 'category', E0: 'перше значення', B: 'булеве поле', Bkey: 'flag',
    };
  }
  const f = Object.fromEntries(['text', 'number', 'date', 'enum', 'bool'].map((r) => [r, byRole(v, r)]));
  return {
    variant: v, entity: v.entity, title: v.titleLabel,
    T: f.text.label, Tkey: f.text.key, Tmax: f.text.maxLength,
    N: f.number.label, Nkey: f.number.key, Nmin: f.number.min, Nmax: f.number.max,
    D: f.date.label, Dkey: f.date.key,
    E: f.enum.label, Ekey: f.enum.key, E0: f.enum.labels?.[f.enum.enum[0]] ?? f.enum.enum[0],
    B: f.bool.label, Bkey: f.bool.key,
  };
}

/** Нова межа числового поля для картки: помітно інша, але в межах того самого порядку величин. */
const newMax = (x) => {
  const step = 10 ** Math.max(0, Math.floor(Math.log10(x.Nmax - x.Nmin)) - 1);   // кругле число: 10 000, 1 000, 50 …
  return Math.round((x.Nmin + (x.Nmax - x.Nmin) / 2) / step) * step;
};

/** Картки за практичними завданнями: task – що зробити, check – як це показати на захисті. */
export const CARDS = {
  1: [
    (x) => ({ task: `Додайте до validateItem перевірку: «${x.T}» не може збігатися з назвою запису (без урахування регістру). Тести дозволеного і забороненого випадку.`, check: 'npm test – нові тести проходять, старі не зламалися.' }),
    (x) => ({ task: `Змініть межу поля «${x.N}»: максимум ${newMax(x)}. Оновіть validateItem і тести на межові значення (${newMax(x)} – можна, більше – помилка).`, check: 'npm test – тести меж проходять.' }),
    (x) => ({ task: `Додайте до класу сутності гетер, що повертає кількість днів від «${x.D}» до заданої дати, і тест з фіксованими датами (без залежності від сьогоднішнього дня).`, check: 'npm test; поясніть, чому тест не має залежати від поточної дати.' }),
    (x) => ({ task: `Додайте сортування за «${x.D}» від найновішого до найстарішого (sortItems) і тест з трьома записами.`, check: 'npm test – порядок записів у тесті правильний.' }),
    () => ({ task: 'Викладач вносить помилку в одну перевірку validateItem. Знайдіть її за повідомленням тесту і виправте.', check: 'npm test – усі тести знову проходять; поясніть, що саме було не так.' }),
  ],
  2: [
    (x) => ({ task: `Додайте перемикач «лише ${x.B}»: список оновлюється без перезавантаження, а стан перемикача зберігається після перезавантаження сторінки.`, check: 'npm run dev – увімкнути, перезавантажити сторінку, перемикач увімкнений.' }),
    () => ({ task: 'Додайте над списком напис «Показано X з Y», що оновлюється під час пошуку і фільтрування.', check: 'npm run dev – ввести пошуковий запит, числа змінюються.' }),
    (x) => ({ task: `Під полем «${x.T}» форми показуйте кількість введених символів і межу ${x.Tmax}; після перевищення – повідомлення біля поля.`, check: 'npm run dev – ввести довгий текст, з’являється повідомлення.' }),
    () => ({ task: 'Додайте кнопку «Очистити фільтри», яка скидає пошук і всі фільтри і показує повний список.', check: 'npm run dev – після очищення видно всі записи.' }),
    (x) => ({ task: `Покажіть на картці «${x.D}» у форматі ДД.ММ.РРРР (Intl.DateTimeFormat з локаллю uk-UA).`, check: 'npm run dev – дати на картках у новому форматі.' }),
  ],
  3: [
    (x) => ({ task: `Додайте на сторінку сортування за «${x.N}» (параметри sort і order запиту до API).`, check: 'npm run mock і npm run dev з ?api=… – у вкладці Network видно запит з sort і order.' }),
    () => ({ task: 'Змініть тайм-аут запиту на 2 с і покажіть повідомлення про тайм-аут.', check: 'npm run mock -- --delay 3000 – повідомлення з’являється, у вкладці Network запит скасовано.' }),
    () => ({ task: 'Під час збереження форми заблокуйте кнопку до відповіді сервера (захист від подвійного надсилання).', check: 'npm run mock -- --delay 2000 – подвійне натискання створює один запис.' }),
    () => ({ task: 'Під списком показуйте час останнього успішного оновлення даних; якщо наступний запит завершився помилкою, залиште попередній список і покажіть попередження замість порожньої сторінки.', check: 'npm run mock -- --fail-rate 0.5 – після збою список не зникає, час оновлення не змінюється.' }),
    (x) => ({ task: `Додайте до сторінки фільтр за «${x.E}» через параметр запиту ${x.Ekey}=… замість фільтрування в браузері.`, check: 'вкладка Network – параметр є в запиті, сервер повертає вже відфільтрований список.' }),
  ],
  4: [
    (x) => ({ task: `Додайте фільтр GET /api/items?${x.Bkey}=true (repository.ts і routes.ts) з параметризованим запитом.`, check: `curl "http://localhost:3000/api/items?${x.Bkey}=true" – лише відповідні записи.` }),
    (x) => ({ task: `Змініть межу поля «${x.N}» у схемі перевірки: максимум ${newMax(x)}.`, check: `curl з ${x.Nkey} більшим за ${newMax(x)} – 400 з деталями по полю ${x.Nkey}; npm run contract проходить.` }),
    (x) => ({ task: `Додайте маршрут GET /api/items/stats – кількість записів для кожного значення «${x.E}» (GROUP BY). Поясніть, чому маршрут має стояти перед /:id.`, check: 'curl http://localhost:3000/api/items/stats' }),
    () => ({ task: 'Нове поле крізь усі шари сервера: необов’язкова «Примітка» (текст до 200 символів) – міграція (db.ts), схема перевірки (schema.ts), репозиторій. Старі записи мають далі читатися.', check: 'перезапуск сервера – старі записи є; POST з приміткою – 201, з приміткою довшою за 200 символів – 400; npm run contract проходить.' }),
    () => ({ task: 'Покажіть, що запит GET /api/items/1%20OR%201=1 не повертає інших записів, і поясніть, що від цього захищає.', check: 'curl – 400 або 404, а не список; покажіть параметризований запит у repository.ts.' }),
  ],
  5: [
    () => ({ task: 'Змініть час життя токена на 2 хвилини і покажіть відповідь на прострочений токен.', check: 'curl з простроченим токеном – 401 з WWW-Authenticate.' }),
    () => ({ task: 'Заборонити реєстрацію з паролем коротшим за 10 символів.', check: 'curl POST /api/auth/register з коротким паролем – 400 з деталями по полю password; npm run contract -- --auth проходить.' }),
    () => ({ task: 'Дозвольте CORS ще для http://localhost:5181 і поясніть, чому для API з входом не підходить значення *.', check: 'curl -i -H "Origin: http://localhost:5181" – заголовок Access-Control-Allow-Origin.' }),
    () => ({ task: 'Розкодуйте payload свого токена (base64url), замініть роль user на admin, закодуйте назад, не змінюючи підпису, і спробуйте видалити запис. Поясніть, що саме перевіряє підпис JWT.', check: 'curl DELETE з підробленим токеном – 401, а не 204.' }),
    () => ({ task: 'Додайте заголовок безпеки Referrer-Policy: no-referrer до всіх відповідей і поясніть його призначення.', check: 'curl -I http://localhost:3000/api/items – заголовок є.' }),
  ],
  6: [
    (x) => ({ task: `Додайте на сторінку списку перемикач «лише ${x.B}», стан якого зберігається в адресі (useSearchParams).`, check: 'npm run client – після перезавантаження сторінки фільтр і адреса збереглися.' }),
    (x) => ({ task: `Додайте у форму перевірку поля «${x.N}»: від ${x.Nmin} до ${newMax(x)} з повідомленням біля поля.`, check: 'npm run client – помилка біля поля; запит не надсилається.' }),
    () => ({ task: 'Додайте сторінку /about з посиланням у меню.', check: 'docker compose up --build – http://localhost:8080/about відкривається напряму (Nginx віддає index.html).' }),
    () => ({ task: 'Після виходу з облікового запису кнопки зміни і видалення зникають без перезавантаження. Поясніть, звідки компоненти беруть стан сесії.', check: 'npm run client – вийти, кнопки зникли.' }),
    () => ({ task: 'Нове поле крізь усі шари: необов’язкова «Примітка» (до 200 символів) у формі з перевіркою біля поля і на сторінці запису; якщо сервер ще не має поля – міграція і схема перевірки.', check: 'npm run client – створити запис з приміткою, вона видна на сторінці запису після перезавантаження.' }),
  ],
  // самостійна робота (--pz sw): для модуля 8 замість полів варіанту – аналогічні поля власного застосунку
  sw: [
    (x) => ({ task: `Додайте у свій модуль фільтр або параметр за «${x.B}» і автоматизований тест для нього.`, check: 'тести модуля проходять (команда з розділу «Самостійна робота» app/README.md).' }),
    () => ({ task: 'Викладач вимикає залежність модуля (сервер API, мережу, ключ моделі, брокер повідомлень). Покажіть, як модуль обробляє збій, і поясніть відповідний код.', check: 'модуль показує зрозуміле повідомлення або працює в обмеженому режимі, а не падає.' }),
    (x) => ({ task: `Змініть межу перевірки «${x.N}» у модулі: максимум ${newMax(x)}, і додайте тест на межове значення.`, check: 'тест межі проходить; для модуля 1 – npm run contract -- --auth --command «…» проходить.' }),
    () => ({ task: 'Покажіть у коді місце, де реалізовано одне з рішень вашого обґрунтування стеку, і змініть його за запитом викладача (наприклад, інший формат відповіді чи інший інтервал повтору).', check: 'зміна працює і тести модуля проходять.' }),
  ],
};

/** Детермінований вибір за --seed або випадковий. */
export function pickCard(pz, seed) {
  const cards = CARDS[pz];
  if (!cards) throw new Error('Номер практичного завдання: --pz від 1 до 6 або sw (самостійна робота)');
  return seed === undefined ? randomInt(cards.length) : Math.abs(Number(seed)) % cards.length;
}

const variantNumber = (number) => {
  if (number) return number;
  const file = new URL('variant.json', APP);
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).number : null;
};

const isMain = process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
if (isMain) {
  try {
    const { values } = parseCli({ options: { pz: { type: 'string' }, number: { type: 'string' }, seed: { type: 'string' }, all: { type: 'boolean', default: false } } }, 'node tools/defense.mjs --pz 4');
    const pz = values.pz === 'sw' ? 'sw' : Number(values.pz);
    if (!CARDS[pz]) throw new Error('Вкажіть номер практичного завдання (1–6) або sw для самостійної роботи, наприклад: node tools/defense.mjs --pz 4');
    const x = fieldsOf(variantNumber(values.number));
    const who = x.variant ? `варіант № ${x.variant.n}: ${x.variant.domain} – сутність «${x.entity}»` : 'загальні назви полів (проєктний трек або варіант ще не визначено)';
    const show = (i) => {
      const card = CARDS[pz][i](x);
      console.log(`Картка ${pz}.${i + 1}. ${card.task}`);
      console.log(`  Перевірка: ${card.check}`);
    };
    console.log(`Захист ${pz === 'sw' ? 'самостійної роботи' : `ПЗ ${pz}`} – ${who}. Час на зміну: до 10 хвилин.`);
    if (values.all) CARDS[pz].forEach((_, i) => show(i));
    else show(pickCard(pz, values.seed));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
