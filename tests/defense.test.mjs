import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { CARDS, fieldsOf, pickCard } from '../tools/defense.mjs';
import { VARIANTS } from '../tools/variant.mjs';

test('по 5 карток на кожне з шести ПЗ', () => {
  assert.deepEqual(Object.keys(CARDS).map(Number), [1, 2, 3, 4, 5, 6]);
  for (const cards of Object.values(CARDS)) assert.equal(cards.length, 5);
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
});

test('командний рядок: картка з назвами полів варіанту', () => {
  const out = execFileSync(process.execPath, ['tools/defense.mjs', '--pz', '4', '--number', '1', '--all'], { encoding: 'utf8' });
  assert.match(out, /варіант № 1: Кінотеатр/);
  assert.match(out, /Картка 4\.5\./);
  assert.match(out, /subtitles=true/);
});
