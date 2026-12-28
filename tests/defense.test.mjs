import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { CARDS, cardsFor, fieldsOf, pickCard } from '../tools/defense.mjs';
import { VARIANTS } from '../tools/variant.mjs';

test('по 5 карток на кожне з шести ПЗ, щонайменше 3 з них – для рівня «Достатній»', () => {
  assert.deepEqual(Object.keys(CARDS), ['1', '2', '3', '4', '5', '6', 'sw']);
  for (const pz of [1, 2, 3, 4, 5, 6]) {
    assert.equal(CARDS[pz].length, 5);
    assert.ok(cardsFor(pz, fieldsOf(1), { level: 1 }).length >= 3, `ПЗ ${pz}`);
  }
});

test('самостійна робота: для кожного з модулів 1–8 є щонайменше 3 картки, з них хоча б одна саме для модуля', () => {
  for (let m = 1; m <= 8; m++) {
    const cards = cardsFor('sw', fieldsOf(1), { module: m });
    assert.ok(cards.length >= 3, `модуль ${m}`);
    assert.ok(cards.some((c) => c.modules?.includes(m)), `модуль ${m}`);
  }
});

test('усі картки для 30 варіантів і проєктного треку без незаповнених місць', () => {
  for (const x of [...VARIANTS.map((v) => fieldsOf(v.n)), fieldsOf(null)]) {
    for (const [pz, cards] of Object.entries(CARDS)) {
      cards.forEach((card, i) => {
        const { task, check } = card(x);
        assert.doesNotMatch(`${task} ${check}`, /undefined|NaN|\[object/, `ПЗ ${pz}.${i + 1}, ${x.variant?.domain ?? 'загальні'}`);
      });
    }
  }
});

test('нова межа числового поля – всередині старих меж', () => {
  for (const v of VARIANTS) {
    const x = fieldsOf(v.n);
    const task = CARDS[4][1](x).task;
    const max = Number(task.match(/максимум (\d+)/)[1]);
    assert.ok(max > x.Nmin && max < x.Nmax, `${v.domain}: ${max}`);
  }
});

test('--seed дає відтворюваний вибір, без нього – картка з наявних', () => {
  assert.equal(pickCard(4, '7'), pickCard(4, '7'));
  for (let i = 0; i < 20; i++) assert.ok(pickCard(3) >= 0 && pickCard(3) < CARDS[3].length);
  assert.throws(() => pickCard(9), /від 1 до 6/);
  assert.ok(pickCard('sw', '1') < CARDS.sw.length);
  assert.equal(pickCard(4, '7', 3), 1);
});

test('командний рядок: картка з назвами полів варіанту', () => {
  const out = execFileSync(process.execPath, ['tools/defense.mjs', '--pz', '4', '--number', '1', '--all'], { encoding: 'utf8' });
  assert.match(out, /варіант № 1: Кінотеатр/);
  assert.match(out, /Картка 4\.5\./);
  assert.match(out, /priceFrom=50&priceTo=/);
});

test('командний рядок: картка самостійної роботи', () => {
  const out = execFileSync(process.execPath, ['tools/defense.mjs', '--pz', 'sw', '--number', '1', '--module', '8', '--all'], { encoding: 'utf8' });
  assert.match(out, /Захист самостійної роботи/);
  assert.match(out, /Із субтитрами/);
  assert.doesNotMatch(out, /\[модуль 3\]/);
});

test('командний рядок: --level 1 не показує карток рівня «Добрий»', () => {
  const out = execFileSync(process.execPath, ['tools/defense.mjs', '--pz', '6', '--number', '1', '--level', '1', '--all'], { encoding: 'utf8' });
  assert.doesNotMatch(out, /від рівня «Добрий»/);
  assert.doesNotMatch(out, /Картка 6\.1\./);
  const all = execFileSync(process.execPath, ['tools/defense.mjs', '--pz', '6', '--number', '1', '--all'], { encoding: 'utf8' });
  assert.match(all, /Картка 6\.1\. \[від рівня «Добрий»\]/);
});
