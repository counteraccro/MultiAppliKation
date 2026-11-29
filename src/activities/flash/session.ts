import type { LeitnerState } from '../../core/leitner';
import { Series, type Attempt } from '../../core/series';
import { cardFromKey, pickDeck, type Subtraction } from './cards';

export interface FlashResult {
  correct: number;
  total: number;
  toPractice: Subtraction[];
}

export interface FlashOptions {
  random?: () => number;
  onFirstAttempt?: (attempt: Attempt<Subtraction>) => void;
}

/** Une série de cartes : une carte réussie s'en va, une carte ratée revient trois cartes plus loin. */
export class FlashSession extends Series<Subtraction> {
  constructor(state: LeitnerState, { random = Math.random, onFirstAttempt }: FlashOptions = {}) {
    super(pickDeck(state, random).map(cardFromKey), { onFirstAttempt });
  }

  result(): FlashResult {
    const attempts = this.attempts();
    return {
      correct: attempts.filter((a) => a.correct).length,
      total: this.total,
      toPractice: attempts.filter((a) => !a.correct).map((a) => a.question),
    };
  }
}
