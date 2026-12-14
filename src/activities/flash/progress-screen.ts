import { topbar } from '../../components/topbar';
import { h } from '../../core/dom';
import type { Profile } from '../../core/storage';
import { cardFromKey, DECKS, EVERY_CARD, isKnown, KIND_LABELS, KINDS, kindOfKey, knownCount, missedCards, type Kind } from './cards';
import type { FlashData } from './data';

/** Trois niveaux seulement : jamais vue, à revoir (ratée la dernière fois), réussie. */
type Level = 'unseen' | 'learning' | 'known';
export const LEVEL_LABELS: Record<Level, string> = { known: 'Réussies', learning: 'À revoir', unseen: 'Pas encore vues' };
const LEVELS: readonly Level[] = ['known', 'learning', 'unseen'];

export function levelCounts(data: FlashData, kind?: Kind, cards: readonly string[] = EVERY_CARD): Record<Level, number> {
  const state = data.subtractions;
  const keys = kind ? cards.filter((key) => kindOfKey(key) === kind) : cards;
  const known = keys.filter((key) => isKnown(state, key)).length;
  const learning = keys.filter((key) => state[key] !== undefined && !isKnown(state, key)).length;
  return { known, learning, unseen: keys.length - known - learning };
}

const bar = (counts: Record<Level, number>) =>
  h(
    'span',
    { class: 'progress-bar', 'aria-hidden': 'true' },
    ...LEVELS.filter((l) => counts[l] > 0).map((l) => h('span', { class: `m-${l}`, style: `flex-grow: ${counts[l]}` })),
  );

/**
 * Mes progrès : 910 cartes, c'est trop pour une grille. Une barre par cas (« je passe la dizaine »…),
 * aux couleurs des autres activités, et la liste des cartes à revoir.
 */
export function renderFlashProgress(root: HTMLElement, profile: Profile, data: FlashData, onBack: () => void): void {
  const total = levelCounts(data);
  const missed = missedCards(data.subtractions)
    .map(cardFromKey)
    .sort((x, y) => x.a - y.a || x.b - y.b);

  root.append(
    h(
      'section',
      { class: 'screen' },
      topbar('Calcul flash', onBack, profile),
      h('h1', { class: 'title' }, 'Mes progrès'),
      h(
        'p',
        { class: 'big-count' },
        h('strong', {}, String(knownCount(data.subtractions))),
        h('small', {}, `soustractions réussies sur ${EVERY_CARD.length}`),
      ),
      h(
        'ul',
        { class: 'flash-kinds' },
        ...KINDS.map((kind) => {
          const counts = levelCounts(data, kind);
          const size = counts.known + counts.learning + counts.unseen;
          return h(
            'li',
            {},
            h('span', { class: 'card-title' }, `${KIND_LABELS[kind].title}`, h('small', {}, KIND_LABELS[kind].example)),
            bar(counts),
            h('small', {}, `${counts.known} réussie${counts.known > 1 ? 's' : ''} sur ${size}`),
          );
        }),
        // Le paquet « Moins 9 » : ses cartes font partie des trois cas au-dessus.
        ...DECKS.filter((deck) => deck.id !== 'subtractions').map((deck) => {
          const counts = levelCounts(data, undefined, deck.cards);
          return h(
            'li',
            { class: 'flash-deck' },
            h('span', { class: 'card-title' }, `Paquet « ${deck.title} »`, h('small', {}, deck.example)),
            bar(counts),
            h('small', {}, `${counts.known} réussie${counts.known > 1 ? 's' : ''} sur ${deck.cards.length}`),
          );
        }),
      ),
      h(
        'ul',
        { class: 'progress-legend' },
        ...LEVELS.map((level) =>
          h(
            'li',
            {},
            h('span', { class: `legend-swatch m-${level}`, 'aria-hidden': 'true' }),
            LEVEL_LABELS[level],
            h('strong', {}, String(total[level])),
          ),
        ),
      ),
      missed.length > 0 &&
        h(
          'div',
          { class: 'to-practice' },
          h('h2', {}, 'À revoir'),
          h('ul', {}, ...missed.map((q) => h('li', {}, `${q.prompt} = ${q.answer}`))),
        ),
    ),
  );
}
