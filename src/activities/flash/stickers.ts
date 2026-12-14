import { toSticker, unlockRules, type Sticker, type StickerRule } from '../../core/stickers';
import { ALL_CARDS, DECKS, isKnown, knownCount } from './cards';
import type { FlashData } from './data';

/** Une série qui vient de finir. */
export interface FlashEvent {
  correct: number;
  total: number;
  bestStreak: number;
  /** Cartes ratées dans une série d'avant, réussies du premier coup dans celle-ci. */
  recovered: number;
}

type Rule = StickerRule<FlashData, FlashEvent>;

const MINUS_9 = DECKS.find((deck) => deck.id === 'minus9')!.cards;

// L'ordre est celui de l'album. Ne jamais changer un `id` : c'est lui qui est enregistré.
const RULES: Rule[] = [
  {
    id: 'first-series',
    emoji: '🃏',
    name: 'Première série',
    hint: 'Termine ta première série de cartes.',
    won: (data) => (data.seriesDone ?? 0) >= 1,
  },
  {
    id: 'streak-10',
    emoji: '🔥',
    name: 'En feu',
    hint: '10 cartes d’affilée du premier coup.',
    won: (_, event) => event.bestStreak >= 10,
  },
  {
    id: 'perfect',
    emoji: '🎯',
    name: 'Sans faute',
    hint: 'Toutes les cartes d’une série du premier coup.',
    won: (_, event) => event.total >= 20 && event.correct === event.total,
  },
  {
    id: 'recovered',
    emoji: '🩹',
    name: 'Rattrapage',
    hint: 'Réussis une carte que tu avais ratée la fois d’avant.',
    won: (_, event) => event.recovered > 0,
  },
  {
    id: 'passage-25',
    emoji: '🦘',
    name: 'Saute-dizaine',
    hint: 'Réussis 25 calculs où tu passes la dizaine (23 − 7).',
    won: (data) => knownCount(data.subtractions, 'passage') >= 25,
  },
  {
    id: 'minus9-all',
    emoji: '9️⃣',
    name: 'As du 9',
    hint: `Réussis les ${MINUS_9.length} calculs « − 9 » (45 − 9).`,
    won: (data) => MINUS_9.every((key) => isKnown(data.subtractions, key)),
  },
  {
    id: 'series-10',
    emoji: '📚',
    name: '10 séries',
    hint: 'Termine 10 séries de cartes.',
    won: (data) => (data.seriesDone ?? 0) >= 10,
  },
  {
    id: 'days-5',
    emoji: '📅',
    name: '5 jours',
    hint: 'Joue 5 jours différents.',
    won: (data) => (data.daysPlayed ?? 0) >= 5,
  },
  {
    id: 'known-100',
    emoji: '💯',
    name: 'Cent cartes',
    hint: 'Réussis 100 soustractions différentes.',
    won: (data) => knownCount(data.subtractions) >= 100,
  },
  {
    id: 'days-15',
    emoji: '🗓️',
    name: '15 jours',
    hint: 'Joue 15 jours différents.',
    won: (data) => (data.daysPlayed ?? 0) >= 15,
  },
  {
    id: 'known-400',
    emoji: '🏆',
    name: 'Champion',
    hint: 'Réussis 400 soustractions différentes.',
    won: (data) => knownCount(data.subtractions) >= 400,
  },
  {
    id: 'all-cards',
    emoji: '👑',
    name: 'Tout le paquet',
    hint: `Réussis les ${ALL_CARDS.length} soustractions.`,
    won: (data) => knownCount(data.subtractions, undefined, ALL_CARDS) >= ALL_CARDS.length,
  },
];

export const FLASH_STICKERS: readonly Sticker[] = RULES.map(toSticker);

/** Fin de série (le reste déjà enregistré) : colle les autocollants gagnés et renvoie les nouveaux. */
export function unlockFlashStickers(data: FlashData, event: FlashEvent, now = Date.now()): Sticker[] {
  return unlockRules(RULES, data, event, now);
}
