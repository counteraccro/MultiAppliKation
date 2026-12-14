import { describe, expect, it } from 'vitest';
import { ALL_CARDS, cardFromKey, DECKS, kindOf } from './cards';
import { readFlashData, recordSeries, type FlashData } from './data';
import { levelCounts } from './progress-screen';
import { FlashSession } from './session';
import { unlockFlashStickers } from './stickers';

const event = { correct: 15, total: 20, bestStreak: 3, recovered: 0 };
const known = (keys: readonly string[]): FlashData['subtractions'] =>
  Object.fromEntries(keys.map((k) => [k, { box: 2, lastSeen: 0 }]));

describe('autocollants du Calcul flash', () => {
  it('première série, puis rien de plus pour la même série', () => {
    const data = readFlashData(undefined);
    recordSeries(data, 0);
    expect(unlockFlashStickers(data, event).map((s) => s.id)).toEqual(['first-series']);
    expect(unlockFlashStickers(data, event)).toEqual([]);
  });

  it('sans faute, en feu et rattrapage', () => {
    const data = readFlashData({ seriesDone: 1, stickers: { 'first-series': 1 } });
    const ids = unlockFlashStickers(data, { correct: 20, total: 20, bestStreak: 20, recovered: 1 }).map((s) => s.id);
    expect(ids).toEqual(['streak-10', 'perfect', 'recovered']);
  });

  it('saute-dizaine : 25 passages de dizaine réussis', () => {
    const passages = ALL_CARDS.filter((k) => {
      const { a, b } = cardFromKey(k);
      return kindOf(a, b) === 'passage';
    });
    const data = readFlashData({ subtractions: known(passages.slice(0, 24)), stickers: { 'first-series': 1 } });
    expect(unlockFlashStickers(data, event)).toEqual([]);
    data.subtractions = known(passages.slice(0, 25));
    expect(unlockFlashStickers(data, event).map((s) => s.id)).toEqual(['passage-25']);
  });

  it('un jour de jeu compté une seule fois par jour', () => {
    const data = readFlashData(undefined);
    recordSeries(data, new Date(2026, 10, 29, 9).getTime());
    recordSeries(data, new Date(2026, 10, 29, 18).getTime());
    recordSeries(data, new Date(2026, 10, 30, 9).getTime());
    expect(data).toMatchObject({ seriesDone: 3, daysPlayed: 2 });
  });
});

describe('progrès du Calcul flash', () => {
  it('réussies, à revoir, pas encore vues', () => {
    const data = readFlashData({ subtractions: { '78-6': { box: 2, lastSeen: 0 }, '23-7': { box: 1, lastSeen: 0 } } });
    expect(levelCounts(data)).toEqual({ known: 1, learning: 1, unseen: 908 });
    expect(levelCounts(data, 'passage')).toMatchObject({ known: 0, learning: 1 });
  });

  it('une carte ratée avant puis réussie compte comme rattrapée', () => {
    const state = { '59-9': { box: 1, lastSeen: 0 } };
    const session = new FlashSession(state);
    while (session.current()) session.answer(session.current()!.answer, 0);
    expect(session.result().recovered).toBe(1);
  });

  it('As du 9 : les 190 calculs « − 9 » réussis, jusqu’à 199 − 9', () => {
    const minus9 = DECKS.find((d) => d.id === 'minus9')!.cards;
    expect(minus9).toHaveLength(190);
    const data = readFlashData({ subtractions: known(minus9.slice(1)) });
    expect(unlockFlashStickers(data, event).map((s) => s.id)).not.toContain('minus9-all');
    data.subtractions = known(minus9);
    expect(unlockFlashStickers(data, event).map((s) => s.id)).toContain('minus9-all');
  });
});
