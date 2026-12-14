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

/** Les 810 cartes du paquet « Soustractions ». */
export const ALL_CARDS: readonly string[] = Array.from({ length: 90 }, (_, i) => i + 10).flatMap((a) =>
  Array.from({ length: 9 }, (_, j) => cardKey(a, j + 1)),
);

/** Les « − 9 » au-delà de 100, de 100 − 9 à 199 − 9 (123 − 9), seulement dans « Moins 9 ». */
export const BIG_MINUS_9: readonly string[] = Array.from({ length: 100 }, (_, i) => cardKey(i + 100, 9));

/** Toutes les cartes, tous paquets confondus. */
export const EVERY_CARD: readonly string[] = [...ALL_CARDS, ...BIG_MINUS_9];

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

/** Une part d'un paquet : ses cartes, et combien de chaque cas en tirer par série. */
export interface DeckPart {
  cards: readonly string[];
  mix: Record<Kind, number>;
}

/**
 * Un paquet : les cartes qu'il peut tirer, en une ou plusieurs parts, et le nombre de cartes par série.
 * Les paquets partagent les mêmes cartes : 23 − 9 réussi dans « Moins 9 » l'est aussi dans « Soustractions ».
 */
export interface Deck {
  id: 'subtractions' | 'minus9';
  title: string;
  example: string;
  /** Cartes par série : la somme des mélanges des parts. */
  size: number;
  parts: readonly DeckPart[];
  /** Toutes les cartes des parts. */
  cards: readonly string[];
}

const deck = (id: Deck['id'], title: string, example: string, parts: DeckPart[]): Deck => ({
  id,
  title,
  example,
  parts,
  size: parts.reduce((sum, part) => sum + KINDS.reduce((n, kind) => n + part.mix[kind], 0), 0),
  cards: parts.flatMap((part) => part.cards),
});

export const DECKS: readonly Deck[] = [
  // Une bonne part de passages de dizaine : c'est là que les enfants se trompent.
  deck('subtractions', 'Soustractions', '78 − 6', [{ cards: ALL_CARDS, mix: { sans: 6, ronde: 4, passage: 10 } }]),
  // 30 cartes jusqu'à 99 et 10 de 100 à 199 (demande de la maîtresse).
  // Seulement 9 ou 10 cartes « sans » (19 − 9…) et « ronde » (50 − 9…) par part : on en met moins.
  deck('minus9', 'Moins 9', '45 − 9', [
    { cards: ALL_CARDS.filter((key) => key.endsWith('-9')), mix: { sans: 5, ronde: 5, passage: 20 } },
    { cards: BIG_MINUS_9, mix: { sans: 2, ronde: 2, passage: 6 } },
  ]),
];

/** Cartes par série du paquet « Soustractions ». */
export const DECK_SIZE = DECKS[0]!.size;

/** Cartes ratées d'une série d'avant reprises dans la suivante, au plus. */
const MAX_MISSED = 8;

/** Cartes ratées lors d'une série d'avant, et pas réussies depuis. */
export function missedCards(state: LeitnerState): string[] {
  return Object.keys(state).filter((key) => boxOf(state, key) === 1);
}

/** Carte réussie du premier coup la dernière fois qu'elle est sortie. */
export const isKnown = (state: LeitnerState, key: string) => state[key] !== undefined && boxOf(state, key) > 1;

/** Cartes réussies du premier coup la dernière fois (`kind` : d'un seul cas, `cards` : parmi celles-ci). */
export function knownCount(state: LeitnerState, kind?: Kind, cards?: readonly string[]): number {
  const among = cards && new Set(cards);
  return Object.keys(state).filter(
    (key) => isKnown(state, key) && (!kind || kindOfKey(key) === kind) && (!among || among.has(key)),
  ).length;
}

/**
 * Les cartes d'une série : d'abord celles ratées avant (les plus anciennes en premier),
 * puis des nouvelles pour respecter le mélange des trois cas de chaque part.
 */
export function pickDeck(state: LeitnerState, random: () => number = Math.random, deck: Deck = DECKS[0]!): string[] {
  const inDeck = new Set(deck.cards);
  const missed = missedCards(state)
    .filter((key) => inDeck.has(key))
    .sort((x, y) => state[x]!.lastSeen - state[y]!.lastSeen)
    .slice(0, MAX_MISSED);
  const picked = new Set(missed);
  // Nouvelles d'abord : une carte jamais vue plutôt qu'une carte déjà réussie.
  const fresh = (cards: readonly string[], kind: Kind) => {
    const pool = shuffle(cards.filter((key) => !picked.has(key) && kindOfKey(key) === kind), random);
    return [...pool.filter((key) => !state[key]), ...pool.filter((key) => state[key])];
  };
  const room = () => Math.max(0, deck.size - picked.size);
  for (const { cards, mix } of deck.parts) {
    const inPart = new Set(cards);
    const count = (kind: Kind) => [...picked].filter((key) => inPart.has(key) && kindOfKey(key) === kind).length;
    for (const kind of KINDS) {
      for (const key of fresh(cards, kind).slice(0, Math.min(room(), Math.max(0, mix[kind] - count(kind))))) picked.add(key);
    }
  }
  // Beaucoup de ratées du même cas : on complète avec des passages de dizaine.
  for (const key of fresh(deck.parts[0]!.cards, 'passage').slice(0, room())) picked.add(key);
  return shuffle([...picked], random);
}
