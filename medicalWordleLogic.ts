import { MEDICAL_WORDS } from './medicalWords';

export type WordleMark = 'correct' | 'present' | 'absent';

/** Score letters in two passes so repeated letters are not over-counted. */
export function scoreMedicalGuess(guess: string, answer: string): WordleMark[] {
  const marks: WordleMark[] = Array(6).fill('absent');
  const remaining: Record<string, number> = {};
  for (let i = 0; i < 6; i += 1) {
    if (guess[i] === answer[i]) marks[i] = 'correct';
    else remaining[answer[i]] = (remaining[answer[i]] || 0) + 1;
  }
  for (let i = 0; i < 6; i += 1) {
    if (marks[i] !== 'correct' && remaining[guess[i]] > 0) {
      marks[i] = 'present';
      remaining[guess[i]] -= 1;
    }
  }
  return marks;
}

/** Stable daily answer derived from the user's local calendar date. */
export function getMedicalDailyAnswer(date: string): string {
  const [year, month, dayOfMonth] = date.split('-').map(Number);
  const day = Math.floor(Date.UTC(year, month - 1, dayOfMonth) / 86400000);
  const index = ((day * 7919) % MEDICAL_WORDS.length + MEDICAL_WORDS.length) % MEDICAL_WORDS.length;
  return MEDICAL_WORDS[index];
}
