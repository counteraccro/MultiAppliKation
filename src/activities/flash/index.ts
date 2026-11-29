import { renderQuestionScreen } from '../../components/question-screen';
import { renderResult } from '../../components/result';
import { topbar } from '../../components/topbar';
import { h } from '../../core/dom';
import type { Attempt } from '../../core/series';
import type { Activity, ActivityContext } from '../types';
import { DECK_SIZE, knownCount, missedCards, type Subtraction } from './cards';
import { readFlashData, recordCard } from './data';
import { FlashSession, type FlashResult } from './session';

/**
 * Calcul flash : des séries de cartes, comme l'appli Anki.
 * Une carte réussie s'en va, une carte ratée revient plus tard, et à la série suivante.
 * Premier paquet : les soustractions du CE1 (voir .ai/analyse/22-calcul-flash.md).
 */
export const flash: Activity = {
  id: 'flash',
  title: 'Calcul flash',
  emoji: '🃏',
  color: '#9b5de5',
  mount: mountFlash,
};

function mountFlash(root: HTMLElement, ctx: ActivityContext): () => void {
  let cleanup: (() => void) | void;

  function show(render: () => (() => void) | void) {
    cleanup?.();
    root.replaceChildren();
    window.scrollTo(0, 0);
    cleanup = render();
  }

  const load = () => readFlashData(ctx.load());

  // Enregistré tout de suite : rien n'est perdu si l'enfant arrête en cours de série.
  const onFirstAttempt = (attempt: Attempt<Subtraction>) => {
    const data = load();
    recordCard(data, attempt);
    ctx.save(data);
  };

  const home = () =>
    show(() => {
      const data = load();
      const missed = missedCards(data.subtractions).length;
      const known = knownCount(data.subtractions);
      root.append(
        h(
          'section',
          { class: 'screen' },
          topbar('Activités', ctx.exit, ctx.profile),
          h('h1', { class: 'title' }, 'Calcul flash'),
          h('p', { class: 'subtitle' }, 'Une carte réussie s’en va. Une carte ratée revient plus tard.'),
          h(
            'div',
            { class: 'mode-buttons decks' },
            h(
              'button',
              { class: 'button mode primary deck', type: 'button', onclick: play },
              h('span', {}, 'Soustractions', h('span', { class: 'deck-grade' }, 'CE1')),
              h('small', {}, `78 − 6 · ${DECK_SIZE} cartes`),
            ),
          ),
          (missed > 0 || known > 0) &&
            h(
              'p',
              { class: 'subtitle' },
              [
                known > 0 && `Tu as déjà réussi ${known} soustraction${known > 1 ? 's' : ''}.`,
                missed > 0 && `${missed} carte${missed > 1 ? 's' : ''} ratée${missed > 1 ? 's' : ''} reviendr${missed > 1 ? 'ont' : 'a'} dans la prochaine série.`,
              ]
                .filter(Boolean)
                .join(' '),
            ),
        ),
      );
    });

  const play = () =>
    show(() => {
      const session = new FlashSession(load().subtractions, { onFirstAttempt });
      return renderQuestionScreen(root, {
        session,
        label: 'Soustractions',
        cards: true,
        onQuit: home,
        onDone: () => showResult(session.result()),
      });
    });

  function showResult(result: FlashResult) {
    const data = load();
    data.seriesDone = (data.seriesDone ?? 0) + 1;
    ctx.save(data);
    const all = result.correct === result.total;
    show(() =>
      renderResult(root, {
        title: 'Soustractions',
        celebrate: all,
        highlight: h(
          'p',
          { class: 'big-count' },
          h('strong', {}, `${result.correct} / ${result.total}`),
          h('small', {}, 'du premier coup'),
        ),
        message: all
          ? 'Toutes les cartes du premier coup, bravo !'
          : 'Toutes les cartes sont trouvées ! Celles que tu as ratées reviendront dans la prochaine série.',
        toPractice: result.toPractice.map((q) => `${q.prompt} = ${q.answer}`),
        actions: [
          { label: `Encore ${DECK_SIZE} cartes`, primary: true, onClick: play },
          { label: 'Calcul flash', onClick: home },
        ],
      }),
    );
  }

  home();
  return () => cleanup?.();
}
