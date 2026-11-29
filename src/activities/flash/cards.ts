import { boxOf, type LeitnerState } from '../../core/leitner';
import type { QuizQuestion } from '../../core/quiz';
import { shuffle } from '../../core/quiz';

/**
 * Paquet « Soustractions » (CE1) : un nombre de 10 à 99 moins un nombre de 1 à 9.
 * Voir .ai/analyse/22-calcul-flash.md.
 */
export interface Subtraction extends QuizQuestion {
  a: number;
  b: number;
  answer: number;
}

/**
 * Trois cas à savoir faire :
 * - « sans » : on reste dans la dizaine (78 − 6) ;
 * - « ronde » : on part d'une dizaine ronde (50 − 4) ;
 * - « passage » : on passe la dizaine (23 − 7), le cas difficile.
 */
export type Kind = 'sans' | 'ronde' | 'passage';

export function kindOf(a: number, b: number): Kind {
  const units = a % 10;
  return units === 0 ? 'ronde' : units >= b ? 'sans' : 'passage';
}

export const cardKey = (a: number, b: number) => `${a}-${b}`;

/** Les 810 cartes du paquet. */
export const ALL_CARDS: readonly string[] = Array.from({ length: 90 }, (_, i) => i + 10).flatMap((a) =>
  Array.from({ length: 9 }, (_, j) => cardKey(a, j + 1)),
);

export function cardFromKey(key: string): Subtraction {
  const [a, b] = key.split('-').map(Number) as [number, number];
  return { a, b, prompt: `${a} − ${b}`, answer: a - b };
}

export const kindOfKey = (key: string) => {
  const { a, b } = cardFromKey(key);
  return kindOf(a, b);
};

/** Les trois cas, dans l'ordre de difficulté, et comment les dire à un enfant. */
export const KINDS: readonly Kind[] = ['sans', 'ronde', 'passage'];
export const KIND_LABELS: Record<Kind, { title: string; example: string }> = {
  sans: { title: 'Je reste dans la dizaine', example: '78 − 6' },
  ronde: { title: 'Je pars d’une dizaine ronde', example: '50 − 4' },
  passage: { title: 'Je passe la dizaine', example: '23 − 7' },
};

/** Cartes par série. */
export const DECK_SIZE = 20;
/** Une bonne part de passages de dizaine : c'est là que les enfants se trompent. */
const MIX: Record<Kind, number> = { sans: 6, ronde: 4, passage: 10 };
/** Cartes ratées d'une série d'avant reprises dans la suivante, au plus. */
const MAX_MISSED = 8;

/** Cartes ratées lors d'une série d'avant, et pas réussies depuis. */
export function missedCards(state: LeitnerState): string[] {
  return Object.keys(state).filter((key) => boxOf(state, key) === 1);
}

/** Carte réussie du premier coup la dernière fois qu'elle est sortie. */
export const isKnown = (state: LeitnerState, key: string) => state[key] !== undefined && boxOf(state, key) > 1;

/** Cartes réussies du premier coup la dernière fois (`kind` : d'un seul cas). */
export function knownCount(state: LeitnerState, kind?: Kind): number {
  return Object.keys(state).filter((key) => isKnown(state, key) && (!kind || kindOfKey(key) === kind)).length;
}

/**
 * Les cartes d'une série : d'abord celles ratées avant (les plus anciennes en premier),
 * puis des nouvelles pour respecter le mélange des trois cas.
 */
export function pickDeck(state: LeitnerState, random: () => number = Math.random): string[] {
  const missed = missedCards(state)
    .sort((x, y) => state[x]!.lastSeen - state[y]!.lastSeen)
    .slice(0, MAX_MISSED);
  const picked = new Set(missed);
  const count = (kind: Kind) => [...picked].filter((key) => kindOfKey(key) === kind).length;
  // Nouvelles d'abord : une carte jamais vue plutôt qu'une carte déjà réussie.
  const fresh = (kind: Kind) => {
    const pool = shuffle(ALL_CARDS.filter((key) => !picked.has(key) && kindOfKey(key) === kind), random);
    return [...pool.filter((key) => !state[key]), ...pool.filter((key) => state[key])];
  };
  const room = () => Math.max(0, DECK_SIZE - picked.size);
  for (const kind of Object.keys(MIX) as Kind[]) {
    for (const key of fresh(kind).slice(0, Math.min(room(), Math.max(0, MIX[kind] - count(kind))))) picked.add(key);
  }
  // Beaucoup de ratées du même cas : on complète avec des passages de dizaine.
  for (const key of fresh('passage').slice(0, room())) picked.add(key);
  return shuffle([...picked], random);
}
