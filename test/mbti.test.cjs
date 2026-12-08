'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { questions } = require('../src/data/mbti-questions');
const { scoreMBTI } = require('../src/engine/mbti');
const axisIds = ['EI', 'SN', 'TF', 'JP'];
const clone = value => JSON.parse(JSON.stringify(value));
const uniform = id => Object.fromEntries(questions.map(q => [q.question_id, id]));
const forType = code => Object.fromEntries(questions.map(q => {
  const axisIndex = axisIds.indexOf(q.choices[0].mbti.axis);
  return [q.question_id, q.choices.find(c => c.mbti.pole === code[axisIndex]).choice_id];
}));

test('36 original situations retain all six lives and stages, nine items per axis', () => {
  const old = require('../src/data').editions.male.questions;
  assert.equal(questions.length, 36);
  assert.equal(new Set(questions.map(q => q.question_id)).size, 36);
  for (const key of ['title', 'story']) assert.equal(new Set(questions.map(q => q[key])).size, 36);
  const totals = Object.fromEntries(axisIds.map(axis => [axis, 0]));
  for (let life = 1; life <= 6; life++) {
    const group = questions.filter(q => q.life_id === `L${life}`);
    assert.deepEqual(group.map(q => q.stage_id), ['S1', 'S2', 'S3', 'S4', 'S5', 'S6']);
    assert.equal(new Set(group.map(q => q.choices[0].mbti.axis)).size, 4);
  }
  for (const q of questions) {
    assert.equal(q.question_id, `M_${q.life_id}_${q.stage_id}_Q1`);
    assert.equal(q.replicate, 1);
    for (const key of ['stage_name', 'title', 'story', 'prompt']) assert.ok(q[key].trim());
    const previous = old.find(o => o.life_id === q.life_id && o.stage_id === q.stage_id && o.replicate === 1);
    assert.equal(q.stage_name, previous.stage_name);
    assert.notEqual(q.story, previous.story);
    assert.deepEqual(q.choices.map(c => c.choice_id), ['A', 'B']);
    const axis = q.choices[0].mbti.axis;
    totals[axis]++;
    assert.deepEqual(q.choices.map(c => c.mbti.pole).sort(), axis.split('').sort());
    assert.ok(q.choices.every(c => c.mbti.axis === axis && c.text.trim()));
    assert.notEqual(q.choices[0].text, q.choices[1].text);
  }
  assert.deepEqual(totals, { EI: 9, SN: 9, TF: 9, JP: 9 });
});

test('A/B directions alternate within each axis and balance 18:18 overall', () => {
  let totalLeft = 0;
  for (const axis of axisIds) {
    const poles = questions.filter(q => q.choices[0].mbti.axis === axis).map(q => q.choices[0].mbti.pole);
    const left = poles.filter(pole => pole === axis[0]).length;
    assert.ok(left === 4 || left === 5);
    totalLeft += left;
    for (let i = 1; i < poles.length; i++) assert.notEqual(poles[i], poles[i - 1]);
  }
  assert.equal(totalLeft, 18);
  for (const id of ['A', 'B']) {
    const result = scoreMBTI(questions, uniform(id));
    assert.equal(result.complete, true);
    for (const axis of axisIds) {
      assert.ok(result.axes[axis].leftCount >= 4);
      assert.ok(result.axes[axis].rightCount >= 4);
    }
  }
});

test('all sixteen extreme types are reachable and require mixed A/B answers', () => {
  const reached = new Set();
  for (const ei of 'EI') for (const sn of 'SN') for (const tf of 'TF') for (const jp of 'JP') {
    const code = ei + sn + tf + jp;
    const answers = forType(code);
    assert.equal(new Set(Object.values(answers)).size, 2);
    const result = scoreMBTI(questions, answers);
    assert.equal(result.complete, true);
    assert.equal(result.code, code);
    assert.deepEqual(result.tiedAxes, []);
    assert.equal(result.evidence.length, 36);
    axisIds.forEach((axis, index) => {
      assert.deepEqual(result.axes[axis], {
        left: axis[0], right: axis[1], leftCount: code[index] === axis[0] ? 9 : 0,
        rightCount: code[index] === axis[1] ? 9 : 0, total: 9,
        percentLeft: code[index] === axis[0] ? 100 : 0, margin: 100
      });
    });
    reached.add(result.code);
  }
  assert.equal(reached.size, 16);
});

test('different inputs change types and evidence; repeats are deterministic and nonmutating', () => {
  const a = forType('ESTJ'), b = forType('INFP');
  const before = JSON.stringify([questions, a, b]);
  const first = scoreMBTI(questions, a), second = scoreMBTI(questions, b);
  assert.notEqual(first.code, second.code);
  assert.notDeepEqual(first.evidence, second.evidence);
  assert.deepEqual(scoreMBTI(questions, a), first);
  assert.equal(JSON.stringify([questions, a, b]), before);
  for (const e of second.evidence) {
    const q = questions.find(q => q.question_id === e.questionId);
    const c = q.choices.find(c => c.choice_id === b[q.question_id]);
    assert.deepEqual(e, { questionId: q.question_id, choiceId: c.choice_id, lifeId: q.life_id,
      title: q.title, choiceText: c.text, axis: c.mbti.axis, pole: c.mbti.pole });
  }
});

test('empty, skipped, illegal and inherited answers cannot complete the report', () => {
  for (const answers of [undefined, null, {}, [], 'A', Object.create(uniform('A'))]) {
    const result = scoreMBTI(questions, answers);
    assert.equal(result.complete, false);
    assert.equal(result.code, null);
    assert.deepEqual(result.evidence, []);
    assert.deepEqual(result.tiedAxes, []);
    for (const axis of Object.values(result.axes)) {
      assert.equal(axis.total, 0);
      assert.equal(axis.percentLeft, null);
      assert.equal(axis.margin, null);
    }
  }
  for (const invalid of [undefined, null, '', 'C', 'D', 'a', ' A ', 0, true, {}, { choice_id: 'A' }, ['A']]) {
    const answers = uniform('A');
    answers[questions[0].question_id] = invalid;
    const result = scoreMBTI(questions, answers);
    assert.equal(result.complete, false);
    assert.equal(result.code, null);
    assert.equal(result.evidence.length, 35);
    assert.equal(result.axes.EI.total, 8);
  }
  const skipped = uniform('A');
  delete skipped[questions[0].question_id];
  assert.equal(scoreMBTI(questions, skipped).code, null);
});

test('changing a selection replaces its vote and crosses a real majority boundary', () => {
  const answers = uniform('A');
  const before = scoreMBTI(questions, answers);
  const q = questions.find(q => q.choices[0].mbti.axis === 'EI' && q.choices[0].mbti.pole === 'E');
  answers[q.question_id] = 'B';
  const after = scoreMBTI(questions, answers);
  assert.equal(before.code[0], 'E');
  assert.equal(after.code[0], 'I');
  assert.equal(after.axes.EI.total, 9);
  assert.equal(after.evidence.length, 36);
  assert.equal(after.evidence.filter(e => e.questionId === q.question_id).length, 1);
  answers[q.question_id] = 'A';
  assert.deepEqual(scoreMBTI(questions, answers), before);
});

test('old IDs and foreign keys never borrow or create a vote', () => {
  const legacy = Object.fromEntries(questions.map(q => [q.question_id.replace(/^M_/, ''), 'A']));
  assert.equal(scoreMBTI(questions, legacy).evidence.length, 0);
  assert.equal(scoreMBTI(questions, legacy).code, null);
  const mixed = { ...legacy, ...uniform('B'), unknown: 'A', M_unknown: 'B' };
  assert.deepEqual(scoreMBTI(questions, mixed), scoreMBTI(questions, uniform('B')));
  const legacyBank = clone(questions);
  legacyBank.forEach(q => { q.question_id = q.question_id.replace(/^M_/, ''); });
  assert.equal(scoreMBTI(legacyBank, legacy).code, null);
  assert.equal(scoreMBTI(legacyBank, legacy).evidence.length, 0);
});

test('invalid banks, duplicate IDs and missing axes cannot produce a type', () => {
  for (const bank of [null, {}, [], [null], questions.concat(null)]) {
    assert.equal(scoreMBTI(bank, uniform('A')).code, null);
  }
  for (const axis of axisIds) {
    const bank = questions.filter(q => q.choices[0].mbti.axis !== axis);
    const result = scoreMBTI(bank, uniform('A'));
    assert.equal(result.complete, false);
    assert.equal(result.code, null);
    assert.equal(result.axes[axis].total, 0);
  }
  const duplicated = questions.concat(clone(questions[0]));
  const result = scoreMBTI(duplicated, uniform('A'));
  assert.equal(result.complete, false);
  assert.equal(result.code, null);
  assert.equal(result.evidence.length, 35);
  assert.equal(result.evidence.some(e => e.questionId === questions[0].question_id), false);
  assert.deepEqual(scoreMBTI(duplicated.slice().reverse(), uniform('A')).axes, result.axes);
});

test('choice validation belongs to each question, including the unselected endpoint', () => {
  const corruptions = [
    q => { q.choices = null; },
    q => { q.choices.pop(); },
    q => { q.choices[1].choice_id = 'A'; },
    q => { q.choices[1].mbti.axis = 'SN'; },
    q => { q.choices[1].mbti.pole = q.choices[0].mbti.pole; },
    q => { q.choices[1].mbti.pole = ''; },
    q => { q.choices[1].mbti.pole = 'EI'; },
    q => { q.choices[1].mbti.pole = null; },
    q => { q.choices[1].mbti.pole = Symbol('E'); },
    q => { q.choices[1].mbti.axis = 'BAD'; },
    q => { q.choices[1].mbti = null; },
    q => { q.choices[1].text = ''; },
    q => { q.life_id = 'L7'; },
    q => { q.stage_id = 'S7'; },
    q => { q.title = ''; }
  ];
  for (const corrupt of corruptions) {
    const bank = clone(questions);
    corrupt(bank[0]);
    const result = scoreMBTI(bank, uniform('A'));
    assert.equal(result.complete, false);
    assert.equal(result.code, null);
    assert.equal(result.evidence.length, 35);
  }
  const reordered = clone(questions);
  reordered.forEach(q => q.choices.reverse());
  assert.deepEqual(scoreMBTI(reordered, uniform('A')), scoreMBTI(questions, uniform('A')));
});

test('even-count measured ties produce X per axis, and missing answers still suppress code', () => {
  // Synthetic even-count banks exercise future modes without duplicating production stories.
  const bank = axisIds.flatMap(axis => questions.filter(q => q.choices[0].mbti.axis === axis).slice(0, 2));
  const answers = Object.fromEntries(bank.map(q => [q.question_id, 'A']));
  const tied = scoreMBTI(bank, answers);
  assert.equal(tied.complete, true);
  assert.equal(tied.code, 'XXXX');
  assert.deepEqual(tied.tiedAxes, axisIds);
  for (const axis of Object.values(tied.axes)) {
    assert.equal(axis.total, 2);
    assert.equal(axis.percentLeft, 50);
    assert.equal(axis.margin, 0);
  }
  const firstEI = bank.find(q => q.choices[0].mbti.axis === 'EI');
  answers[firstEI.question_id] = 'B';
  assert.equal(scoreMBTI(bank, answers).code, 'IXXX');
  delete answers[firstEI.question_id];
  assert.equal(scoreMBTI(bank, answers).complete, false);
  assert.equal(scoreMBTI(bank, answers).code, null);
});
