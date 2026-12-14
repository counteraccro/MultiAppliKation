import { describe, expect, it } from 'vitest';
import type { LeitnerState } from '../../core/leitner';
import { ALL_CARDS, cardFromKey, DECK_SIZE, DECKS, kindOf, knownCount, missedCards, pickDeck } from './cards';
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

  it('le paquet « Moins 9 » : 190 cartes, de 10 − 9 à 199 − 9, séries de 40', () => {
    const minus9 = DECKS.find((d) => d.id === 'minus9')!;
    expect(minus9.cards).toHaveLength(190);
    expect(minus9.size).toBe(40);
    expect(minus9.cards.map(cardFromKey).every((c) => c.b === 9 && c.a >= 10 && c.a < 200)).toBe(true);
    expect(cardFromKey('123-9')).toMatchObject({ prompt: '123 − 9', answer: 114 });
    const deck = pickDeck({}, seeded(), minus9);
    expect(new Set(deck).size).toBe(40);
    expect(deck.every((k) => k.endsWith('-9'))).toBe(true);
    const big = deck.filter((k) => cardFromKey(k).a >= 100);
    expect(big).toHaveLength(10);
    const passages = (keys: string[]) => keys.filter((k) => kindOf(...(k.split('-').map(Number) as [number, number])) === 'passage');
    expect(passages(deck)).toHaveLength(26);
    expect(passages(big)).toHaveLength(6);
  });

  it('« Soustractions » ne tire jamais au-delà de 99', () => {
    for (let seed = 1; seed < 20; seed++) expect(pickDeck({}, seeded(seed)).every((k) => cardFromKey(k).a < 100)).toBe(true);
  });

  it('« Moins 9 » ne reprend que ses cartes ratées, et une série s’y joue', () => {
    const state: LeitnerState = { '23-7': { box: 1, lastSeen: 0 }, '23-9': { box: 1, lastSeen: 0 } };
    const minus9 = DECKS.find((d) => d.id === 'minus9')!;
    const deck = pickDeck(state, seeded(), minus9);
    expect(deck).toContain('23-9');
    expect(deck).not.toContain('23-7');
    const session = new FlashSession(state, { random: seeded(), deck: minus9 });
    expect(session.current()!.b).toBe(9);
  });
});
