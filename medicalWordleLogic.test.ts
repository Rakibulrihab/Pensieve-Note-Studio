import test from 'node:test';
import assert from 'node:assert/strict';
import { getMedicalDailyAnswer, scoreMedicalGuess } from './medicalWordleLogic';
import { VALID_MEDICAL_WORDS } from './medicalWords';

test('Wordle duplicate-letter scoring does not award a letter more times than it occurs', () => {
  assert.deepEqual(scoreMedicalGuess('letter', 'better'), ['absent', 'correct', 'correct', 'correct', 'correct', 'correct']);
  assert.deepEqual(scoreMedicalGuess('cancer', 'caries'), ['correct', 'correct', 'absent', 'absent', 'correct', 'present']);
});

test('Daily answer is deterministic and always comes from the validated bank', () => {
  const first = getMedicalDailyAnswer('2026-12-27');
  assert.equal(first, getMedicalDailyAnswer('2026-12-27'));
  assert.equal(first.length, 6);
  assert.ok(VALID_MEDICAL_WORDS.has(first));
});
