import { describe, expect, it } from 'vitest';
import type { LeitnerState } from '../../core/leitner';
import { ALL_CARDS, cardFromKey, DECK_SIZE, kindOf, knownCount, missedCards, pickDeck } from './cards';
import { FlashSession } from './session';

const seeded = (seed = 1) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

describe('cartes de soustraction', () => {
  it('810 cartes, de 10 − 1 à 99 − 9, jamais négatives', () => {
    expect(ALL_CARDS).toHaveLength(810);
    expect(ALL_CARDS.map(cardFromKey).every((c) => c.answer >= 1 && c.a < 100 && c.b <= 9)).toBe(true);
    expect(cardFromKey('23-7')).toMatchObject({ prompt: '23 − 7', answer: 16 });
  });

  it('reconnaît les trois cas', () => {
    expect(kindOf(78, 6)).toBe('sans');
    expect(kindOf(50, 4)).toBe('ronde');
    expect(kindOf(23, 7)).toBe('passage');
    expect(kindOf(26, 6)).toBe('sans');
  });

  it('une série : 20 cartes différentes, la moitié passent la dizaine', () => {
    const deck = pickDeck({}, seeded());
    expect(new Set(deck).size).toBe(DECK_SIZE);
    const kinds = deck.map((k) => {
      const { a, b } = cardFromKey(k);
      return kindOf(a, b);
    });
    expect(kinds.filter((k) => k === 'passage')).toHaveLength(10);
    expect(kinds.filter((k) => k === 'ronde')).toHaveLength(4);
    expect(kinds.filter((k) => k === 'sans')).toHaveLength(6);
  });

  it('reprend les cartes ratées avant, 8 au plus, les plus anciennes d’abord', () => {
    const state: LeitnerState = {};
    ALL_CARDS.slice(0, 12).forEach((key, i) => (state[key] = { box: 1, lastSeen: 100 - i }));
    state['78-6'] = { box: 2, lastSeen: 0 };
    expect(missedCards(state)).toHaveLength(12);
    expect(knownCount(state)).toBe(1);
    const deck = pickDeck(state, seeded());
    expect(deck).toHaveLength(DECK_SIZE);
    const kept = ALL_CARDS.slice(0, 12).filter((k) => deck.includes(k));
    expect(kept).toEqual(ALL_CARDS.slice(4, 12));
  });

  it('une carte ratée revient dans la série jusqu’à être trouvée', () => {
    const session = new FlashSession({}, { random: seeded() });
    expect(session.remaining).toBe(20);
    const first = session.current()!;
    session.answer(first.answer + 1, 0);
    expect(session.remaining).toBe(20);
    session.answer(session.current()!.answer, 0);
    expect(session.remaining).toBe(19);
    let guard = 0;
    while (session.current() && guard++ < 50) session.answer(session.current()!.answer, 0);
    expect(session.result()).toMatchObject({ correct: 19, total: 20 });
    expect(session.result().toPractice).toEqual([first]);
  });
});
