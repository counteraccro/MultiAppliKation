import type { LeitnerState } from '../../core/leitner';
import { Series, type Attempt } from '../../core/series';
import { cardFromKey, cardKey, DECKS, missedCards, pickDeck, type Deck, type Subtraction } from './cards';

export interface FlashResult {
  correct: number;
  total: number;
  toPractice: Subtraction[];
  /** Cartes ratées dans une série d'avant, réussies du premier coup cette fois. */
  recovered: number;
}

export interface FlashOptions {
  random?: () => number;
  /** Le paquet joué (« Soustractions » par défaut). */
  deck?: Deck;
  onFirstAttempt?: (attempt: Attempt<Subtraction>) => void;
}

/** Une série de cartes : une carte réussie s'en va, une carte ratée revient trois cartes plus loin. */
export class FlashSession extends Series<Subtraction> {
  private readonly missedBefore: Set<string>;

  constructor(state: LeitnerState, { random = Math.random, onFirstAttempt, deck = DECKS[0]! }: FlashOptions = {}) {
    super(pickDeck(state, random, deck).map(cardFromKey), { onFirstAttempt });
    this.missedBefore = new Set(missedCards(state));
  }

  result(): FlashResult {
    const attempts = this.attempts();
    return {
      correct: attempts.filter((a) => a.correct).length,
      total: this.total,
      toPractice: attempts.filter((a) => !a.correct).map((a) => a.question),
      recovered: attempts.filter((a) => a.correct && this.missedBefore.has(cardKey(a.question.a, a.question.b))).length,
    };
  }
}
