import test from 'node:test';
import assert from 'node:assert/strict';
import { MEDICAL_WORDS, validateMedicalWordBank } from './medicalWords';

test('Medical Wordle vocabulary contains unique six-letter English-letter entries', () => {
  const result = validateMedicalWordBank();
  assert.equal(result.invalid.length, 0);
  assert.equal(result.duplicates.length, 0);
  assert.equal(MEDICAL_WORDS.length, 500);
  assert.equal(MEDICAL_WORDS.length, new Set(MEDICAL_WORDS).size);
});
