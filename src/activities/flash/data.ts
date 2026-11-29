import { applyOutcome, type LeitnerState } from '../../core/leitner';
import { dayOf } from '../../core/play-days';
import type { Attempt } from '../../core/series';
import { readStickers, type WithStickers } from '../../core/stickers';
import { cardKey, type Subtraction } from './cards';

/** Ce qui est gardé pour le Calcul flash, par profil. */
export interface FlashData extends WithStickers {
  /** Paquet « Soustractions » : réussie du premier coup → boîte 2 et plus, ratée → boîte 1 (à revoir). */
  subtractions: LeitnerState;
  /** Séries terminées. */
  seriesDone?: number;
  /** Jours différents où une série a été terminée, et le dernier (« 2026-11-29 »). */
  daysPlayed?: number;
  lastPlayedDay?: string;
}

export function readFlashData(raw: unknown): FlashData {
  const data = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<FlashData>;
  const copy: FlashData = { ...data, subtractions: { ...data.subtractions } };
  const stickers = readStickers(data.stickers);
  if (stickers) copy.stickers = stickers;
  else delete copy.stickers;
  return copy;
}

/** Pas de chrono : seul compte d'avoir trouvé du premier coup. */
export function recordCard(data: FlashData, { question, correct }: Attempt<Subtraction>, now = Date.now()): void {
  applyOutcome(data.subtractions, cardKey(question.a, question.b), correct ? 'fast' : 'wrong', now);
}

/** Une série finie : une de plus, et un jour de jeu de plus (une fois par jour). */
export function recordSeries(data: FlashData, now = Date.now()): void {
  data.seriesDone = (data.seriesDone ?? 0) + 1;
  const day = dayOf(now);
  if (data.lastPlayedDay === day) return;
  data.lastPlayedDay = day;
  data.daysPlayed = (data.daysPlayed ?? 0) + 1;
}
