import { applyOutcome, type LeitnerState } from '../../core/leitner';
import type { Attempt } from '../../core/series';
import { cardKey, type Subtraction } from './cards';

/** Ce qui est gardé pour le Calcul flash, par profil. */
export interface FlashData {
  /** Paquet « Soustractions » : réussie du premier coup → boîte 2 et plus, ratée → boîte 1 (à revoir). */
  subtractions: LeitnerState;
  /** Séries terminées. */
  seriesDone?: number;
}

export function readFlashData(raw: unknown): FlashData {
  const data = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<FlashData>;
  return { ...data, subtractions: { ...data.subtractions } };
}

/** Pas de chrono : seul compte d'avoir trouvé du premier coup. */
export function recordCard(data: FlashData, { question, correct }: Attempt<Subtraction>, now = Date.now()): void {
  applyOutcome(data.subtractions, cardKey(question.a, question.b), correct ? 'fast' : 'wrong', now);
}
