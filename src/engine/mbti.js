'use strict';

const axisIds = ['EI', 'SN', 'TF', 'JP'];
const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonempty = value => typeof value === 'string' && value.trim().length > 0;

function validQuestion(question) {
  if (!isRecord(question) || !nonempty(question.question_id) || !/^M_\S+$/.test(question.question_id)
      || !/^L[1-6]$/.test(question.life_id) || !/^S[1-6]$/.test(question.stage_id)
      || !nonempty(question.title) || !Array.isArray(question.choices) || question.choices.length !== 2) return false;
  const [a, b] = question.choices;
  if (![a, b].every(choice => isRecord(choice) && nonempty(choice.text) && isRecord(choice.mbti))) return false;
  if (new Set([a.choice_id, b.choice_id]).size !== 2
      || ![a, b].every(choice => choice.choice_id === 'A' || choice.choice_id === 'B')) return false;
  const axis = a.mbti.axis;
  return axisIds.includes(axis) && b.mbti.axis === axis
    && [a, b].every(choice => typeof choice.mbti.pole === 'string' && choice.mbti.pole.length === 1 && axis.includes(choice.mbti.pole))
    && a.mbti.pole !== b.mbti.pole;
}

/**
 * Pure snapshot scoring: answers is { [question_id]: 'A' | 'B' }.
 * Missing, inherited, foreign-ID and invalid answers never count. A malformed
 * bank (including duplicate IDs) cannot yield a code; duplicate IDs contribute
 * no evidence, avoiding an arbitrary first/last duplicate winning.
 * All supplied questions must be valid and answered, with all four axes covered.
 * percentLeft is 0..100; margin is the absolute percentage-point lead (0..100).
 * Both are null with no valid answers on that axis. A measured tie is X, never
 * a default pole. complete describes coverage, so a complete result may have X.
 * The caller selects a complete mode's bank; this function does not invent
 * missing questions or infer a 72-item bank from the 36-item bank.
 */
function scoreMBTI(questions, answers) {
  const bank = Array.isArray(questions) ? questions : [];
  const axes = Object.fromEntries(axisIds.map(axis => [axis, {
    left: axis[0], right: axis[1], leftCount: 0, rightCount: 0,
    total: 0, percentLeft: null, margin: null
  }]));
  const evidence = [];
  const frequencies = new Map();
  for (const question of bank) {
    if (isRecord(question) && typeof question.question_id === 'string') {
      frequencies.set(question.question_id, (frequencies.get(question.question_id) || 0) + 1);
    }
  }
  let validBank = bank.length > 0;
  const validAnswers = isRecord(answers);
  for (const question of bank) {
    if (!validQuestion(question) || frequencies.get(question.question_id) !== 1) {
      validBank = false;
      continue;
    }
    if (!validAnswers || !own(answers, question.question_id)) continue;
    const choiceId = answers[question.question_id];
    if (typeof choiceId !== 'string') continue;
    const choice = question.choices.find(candidate => candidate.choice_id === choiceId);
    if (!choice) continue;
    const { axis, pole } = choice.mbti;
    const counts = axes[axis];
    counts[pole === counts.left ? 'leftCount' : 'rightCount']++;
    counts.total++;
    evidence.push({
      questionId: question.question_id, choiceId, lifeId: question.life_id,
      title: question.title, choiceText: choice.text, axis, pole
    });
  }
  const tiedAxes = [];
  for (const axis of axisIds) {
    const counts = axes[axis];
    if (!counts.total) continue;
    counts.percentLeft = counts.leftCount / counts.total * 100;
    counts.margin = Math.abs(counts.leftCount - counts.rightCount) / counts.total * 100;
    if (counts.leftCount === counts.rightCount) tiedAxes.push(axis);
  }
  const complete = validBank && evidence.length === bank.length && axisIds.every(axis => axes[axis].total > 0);
  const code = complete ? axisIds.map(axis => {
    const counts = axes[axis];
    return counts.leftCount === counts.rightCount ? 'X' : counts.leftCount > counts.rightCount ? counts.left : counts.right;
  }).join('') : null;
  return { complete, code, tiedAxes, axes, evidence };
}

module.exports = { scoreMBTI };
